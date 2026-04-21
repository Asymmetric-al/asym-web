import { expect, test, type Locator, type Page } from "@playwright/test";
import { activate, waitForUi } from "./support/ui";

const HASH_TOLERANCE_PX = 40;
const HASH_SETTLE_TIMEOUT_MS = 10_000;

function isMobileProject(projectName: string): boolean {
  return projectName.startsWith("mobile");
}

async function getScrollOffsetPx(page: Page): Promise<number> {
  return page.evaluate(() => {
    const value = window.getComputedStyle(
      document.documentElement
    ).scrollPaddingTop;
    const parsed = Number.parseFloat(value);

    return Number.isFinite(parsed) ? parsed : 0;
  });
}

async function getDocumentScrollTop(page: Page): Promise<number> {
  return page.evaluate(() =>
    Math.max(
      window.scrollY,
      document.documentElement.scrollTop,
      document.body.scrollTop
    )
  );
}

async function getElementScrollTop(locator: Locator): Promise<number> {
  return locator.evaluate((element) => element.scrollTop);
}

async function expectTargetAtSharedOffset(
  page: Page,
  locator: Locator
): Promise<void> {
  await expect
    .poll(async () => {
      const [offset, top] = await Promise.all([
        getScrollOffsetPx(page),
        locator.evaluate((element) =>
          Math.round(element.getBoundingClientRect().top)
        ),
      ]);

      return Math.abs(top - offset) <= HASH_TOLERANCE_PX;
    }, { timeout: HASH_SETTLE_TIMEOUT_MS })
    .toBe(true);
}

async function activateControl(
  locator: Locator,
  projectName: string
): Promise<void> {
  await locator.scrollIntoViewIfNeeded();

  if (projectName.startsWith("mobile")) {
    await activate(locator, projectName);
    return;
  }

  await locator.evaluate((element: HTMLElement) => element.click());
}

test.describe("scroll behavior", () => {
  test.describe.configure({ timeout: 60_000 });

  test.describe("Lenis enabled", () => {
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(
        isMobileProject(testInfo.project.name),
        "Scroll coverage runs on desktop browsers only."
      );

      await page.emulateMedia({ reducedMotion: "no-preference" });
    });

    test("same-page anchors on /join respect the shared offset", async ({
      page,
    }, testInfo) => {
      await page.goto("/join", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", { name: /^View roles$/i }),
        testInfo.project.name
      );

      await expect
        .poll(() => page.url(), { timeout: HASH_SETTLE_TIMEOUT_MS })
        .toMatch(/\/join#roles$/);
      await expectTargetAtSharedOffset(page, page.locator("#roles"));
    });

    test("terms table of contents links land with the shared offset", async ({
      page,
    }, testInfo) => {
      await page.goto("/terms", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", { name: /13\. changes/i }),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/\/terms#changes$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#changes"));
    });

    test("cross-route hashes bridge from /faq to /platform", async ({
      page,
    }, testInfo) => {
      await page.goto("/faq", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", {
          name: /See the Donor and Missionary Portal Walkthrough/i,
        }).first(),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/\/platform#portal-walkthrough$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(
        page,
        page.locator("#portal-walkthrough")
      );
    });

    test("skip link still restores focus when Lenis is active", async ({
      page,
      browserName,
    }) => {
      test.skip(
        browserName === "webkit",
        "WebKit requires OS-level full keyboard access before Tab will focus links."
      );

      await page.goto("/", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("link", { name: /skip to main content/i })
      ).toBeFocused();

      await page.keyboard.press("Enter");

      await expect(page).toHaveURL(/#main-content$/);
      await expect(page.locator("#main-content")).toBeFocused();
    });

    test("direct deep-link loads settle on the QA harness target", async ({
      page,
    }) => {
      await page.goto("/qa/scroll#section-gamma", {
        waitUntil: "domcontentloaded",
      });
      await waitForUi(page);

      await expect(page).toHaveURL(/\/qa\/scroll#section-gamma$/);
      await expectTargetAtSharedOffset(page, page.locator("#section-gamma"));
    });

    test("back and forward preserve hash-target landings on the QA harness", async ({
      page,
    }, testInfo) => {
      await page.goto("/qa/scroll", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", { name: /jump to beta/i }),
        testInfo.project.name
      );
      await expect(page).toHaveURL(/#section-beta$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#section-beta"));

      await activateControl(
        page.getByRole("link", { name: /jump to delta/i }),
        testInfo.project.name
      );
      await expect(page).toHaveURL(/#section-delta$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#section-delta"));

      await page.goBack();
      await expect(page).toHaveURL(/#section-beta$/);
      await expectTargetAtSharedOffset(page, page.locator("#section-beta"));

      await page.goForward();
      await expect(page).toHaveURL(/#section-delta$/);
      await expectTargetAtSharedOffset(page, page.locator("#section-delta"));
    });

    test("header state and reading progress update with scroll and reset on route change", async ({
      page,
    }, testInfo) => {
      await page.goto("/qa/scroll", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      const banner = page.getByRole("banner");
      const readingProgress = page.getByTestId("reading-progress");

      await expect(banner).toHaveAttribute("data-scroll-state", "top");
      await expect(readingProgress).toBeVisible();

      await activateControl(
        page.getByRole("link", { name: /jump to delta/i }),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/#section-delta$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#section-delta"));
      await expect(banner).toHaveAttribute("data-scroll-state", "scrolled");
      await expect
        .poll(async () =>
          Number.parseFloat(
            (await readingProgress.getAttribute("data-scroll-progress")) ?? "0"
          )
        )
        .toBeGreaterThan(0.2);

      await activateControl(
        page.getByRole("link", { name: /leave harness/i }),
        testInfo.project.name
      );
      await waitForUi(page);

      await expect(page).toHaveURL(/\/faq$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expect(readingProgress).toHaveCount(0);
    });

    test("nested scroll surfaces consume wheel input before the page moves", async ({
      page,
    }) => {
      await page.goto("/qa/scroll#nested-scroll", {
        waitUntil: "domcontentloaded",
      });
      await waitForUi(page);

      const nestedSection = page.locator("#nested-scroll");
      const nestedPanel = page.getByLabel("Nested scroll panel");

      await expectTargetAtSharedOffset(page, nestedSection);

      const pageScrollBefore = await getDocumentScrollTop(page);
      const panelScrollBefore = await getElementScrollTop(nestedPanel);

      await nestedPanel.hover();
      await page.mouse.wheel(0, 900);

      await expect
        .poll(() => getElementScrollTop(nestedPanel))
        .toBeGreaterThan(panelScrollBefore + 120);
      await expect
        .poll(() => getDocumentScrollTop(page))
        .toBeLessThan(pageScrollBefore + 24);

      await page.mouse.move(24, 180);
      await page.mouse.wheel(0, 700);

      await expect
        .poll(() => getDocumentScrollTop(page))
        .toBeGreaterThan(pageScrollBefore + 140);
    });

    test("invalid hash controls fail safely and do not break later navigation", async ({
      page,
    }, testInfo) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (error) => {
        pageErrors.push(error.message);
      });

      await page.goto("/qa/scroll", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", { name: /broken anchor/i }),
        testInfo.project.name
      );
      await expect(
        page.getByRole("heading", { level: 1, name: /scroll qa harness/i })
      ).toBeVisible();

      await activateControl(
        page.getByRole("link", { name: /jump to gamma/i }),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/#section-gamma$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#section-gamma"));
      expect(pageErrors).toEqual([]);
    });

    test("stale pending hash handoffs do not poison later plain navigation", async ({
      page,
    }) => {
      await page.goto("/faq", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await page.evaluate(() => {
        window.sessionStorage.setItem(
          "asym.pending-hash-scroll",
          JSON.stringify({
            hash: "#section-delta",
            path: "/qa/scroll",
          })
        );
      });

      await page.goto("/join", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await page.goto("/qa/scroll", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await expect(page).toHaveURL(/\/qa\/scroll$/);
      await expect.poll(() => getDocumentScrollTop(page)).toBeLessThan(180);
      await expect(page.locator("#section-delta")).not.toBeInViewport();
    });
  });

  test.describe("Reduced motion fallback", () => {
    test.beforeEach(async ({ page }, testInfo) => {
      test.skip(
        isMobileProject(testInfo.project.name),
        "Scroll coverage runs on desktop browsers only."
      );

      await page.emulateMedia({ reducedMotion: "reduce" });
    });

    test("direct deep-link loads still honor the shared offset natively", async ({
      page,
    }) => {
      await page.goto("/qa/scroll#section-gamma", {
        waitUntil: "domcontentloaded",
      });
      await waitForUi(page);

      await expect(page).toHaveURL(/\/qa\/scroll#section-gamma$/);
      await expectTargetAtSharedOffset(page, page.locator("#section-gamma"));
      await expect(page.getByTestId("reading-progress")).toHaveCount(0);
    });

    test("same-page anchor links still work when Lenis is bypassed", async ({
      page,
    }, testInfo) => {
      await page.goto("/qa/scroll", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", { name: /jump to gamma/i }),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/#section-gamma$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(page, page.locator("#section-gamma"));
      await expect(page.getByTestId("reading-progress")).toHaveCount(0);
    });

    test("cross-route hashes still land correctly without Lenis", async ({
      page,
    }, testInfo) => {
      await page.goto("/faq", { waitUntil: "domcontentloaded" });
      await waitForUi(page);

      await activateControl(
        page.getByRole("link", {
          name: /See the Donor and Missionary Portal Walkthrough/i,
        }).first(),
        testInfo.project.name
      );

      await expect(page).toHaveURL(/\/platform#portal-walkthrough$/, {
        timeout: HASH_SETTLE_TIMEOUT_MS,
      });
      await expectTargetAtSharedOffset(
        page,
        page.locator("#portal-walkthrough")
      );
    });
  });
});
