import { expect, test } from "@playwright/test";
import { activate, waitForUi } from "./support/ui";

test.describe("marketing site smoke tests", () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("theme toggle applies dark mode", async ({ page }) => {
    const projectName = test.info().project.name;
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    const themeToggle = page
      .locator('button[aria-label="Change color theme"]:visible')
      .first();

    await expect(themeToggle).toBeVisible();
    await activate(themeToggle, projectName);
    await expect(themeToggle).toHaveAttribute("aria-expanded", "true");

    const menu = page
      .locator('[data-slot="dropdown-menu-content"]:visible')
      .first();
    await expect(menu).toBeVisible();
    await menu.getByRole("menuitem", { name: /^Dark$/i }).click();

    await expect(page.locator("html")).toHaveClass(/dark/);
  });

  test("platform tabs switch visible content", async ({ page }) => {
    const projectName = test.info().project.name;
    await page.goto("/platform", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    const tabsList = page.getByRole("tablist", {
      name: /mission control modules/i,
    });
    const mobilizeTab = tabsList.getByRole("tab", { name: /Mobilize/i });
    const mobilizePanel = page.getByRole("tabpanel", { name: /Mobilize/i });

    await expect(tabsList).toHaveAttribute("data-pretext-ready", "true");
    await mobilizeTab.scrollIntoViewIfNeeded();
    await activate(mobilizeTab, projectName);

    await expect(mobilizeTab).toHaveAttribute("aria-selected", "true");
    await expect(mobilizePanel).toBeVisible();
    await expect(mobilizePanel).toContainText(
      /Visual workflow orchestration for candidates, onboarding, and deployment using Zapier's ecosystem without spaghetti logic\./i
    );
  });

  test("platform tabs upgrade to measured trigger heights without client errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    const notFoundResponses: string[] = [];
    const genericResourceLoadError =
      "Failed to load resource: the server responded with a status of 404 (Not Found)";
    const ignoredLocal404Paths = new Set([
      "/_vercel/insights/script.js",
      "/_vercel/speed-insights/script.js",
    ]);

    page.on("console", (message) => {
      if (message.type() === "error") {
        consoleErrors.push(message.text());
      }
    });
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });
    page.on("response", (response) => {
      if (response.status() === 404) {
        notFoundResponses.push(new URL(response.url()).pathname);
      }
    });

    await page.goto("/platform", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    const tabsList = page.getByRole("tablist", {
      name: /mission control modules/i,
    });
    await expect(tabsList).toHaveAttribute("data-pretext-ready", "true");

    const triggers = tabsList.locator('[role="tab"]');
    expect(await triggers.count()).toBeGreaterThan(1);
    await expect(triggers.first()).toHaveAttribute(
      "data-pretext-ready",
      "true"
    );

    const triggerMeasurements = await triggers.evaluateAll((elements) =>
      elements.map((element) => {
        const styles = window.getComputedStyle(element);
        const minHeight = Number.parseFloat(styles.minHeight);
        const variableHeight = Number.parseFloat(
          styles.getPropertyValue("--platform-tab-trigger-min-height")
        );

        return {
          renderedHeight: Math.round(element.getBoundingClientRect().height),
          minHeight: Number.isFinite(minHeight) ? Math.round(minHeight) : null,
          variableHeight: Number.isFinite(variableHeight)
            ? Math.round(variableHeight)
            : null,
        };
      })
    );

    expect(
      new Set(triggerMeasurements.map((item) => item.renderedHeight)).size
    ).toBe(1);
    expect(
      new Set(triggerMeasurements.map((item) => item.variableHeight)).size
    ).toBe(1);
    expect(triggerMeasurements[0]?.minHeight).toBeGreaterThanOrEqual(144);
    expect(triggerMeasurements[0]?.variableHeight).toBeGreaterThanOrEqual(144);
    expect(triggerMeasurements[0]?.renderedHeight).toBeGreaterThanOrEqual(144);

    const unexpected404s = notFoundResponses.filter(
      (pathname) => !ignoredLocal404Paths.has(pathname)
    );
    const unexpectedConsoleErrors = consoleErrors.filter(
      (message) =>
        message !== genericResourceLoadError || unexpected404s.length > 0
    );

    expect(unexpected404s).toEqual([]);
    expect(unexpectedConsoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("give FAQ expands the answer body", async ({ page }) => {
    const projectName = test.info().project.name;
    await page.goto("/give", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    const trigger = page.getByRole("button", {
      name: /Can I give via check or DAF\?/i,
    });

    await trigger.scrollIntoViewIfNeeded();
    await activate(trigger, projectName);
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    const answer = trigger
      .locator('xpath=ancestor::*[@data-slot="accordion-item"][1]')
      .locator('[data-slot="accordion-content"]');

    await expect(answer).toBeVisible();
    await expect(answer).toContainText(/info@asymmetric\.al/i);
  });

  test("missing routes land on the custom not-found page", async ({ page }) => {
    await page.goto("/does-not-exist", { waitUntil: "domcontentloaded" });

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /The page is missing, but the path forward is clear\./i,
      })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Contact us/i }).first()
    ).toBeVisible();
  });

  test("route errors render the boundary and enqueue telemetry", async ({
    page,
  }) => {
    await page.goto("/qa/error", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    await page.getByRole("button", { name: /Trigger route error/i }).click();

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Something failed inside the current page\./i,
      })
    ).toBeVisible();

    await expect
      .poll(async () =>
        page.evaluate(() =>
          (window.vaq ?? []).some(
            ([event, payload]) =>
              event === "event" &&
              typeof payload === "object" &&
              payload !== null &&
              "name" in payload &&
              payload.name === "route_error"
          )
        )
      )
      .toBe(true);
  });
});
