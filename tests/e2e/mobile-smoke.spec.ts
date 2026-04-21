import { expect, test } from "@playwright/test";
import { activate, waitForUi } from "./support/ui";

test.describe("mobile smoke tests", () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ page }, testInfo) => {
    test.skip(
      !testInfo.project.name.startsWith("mobile"),
      "Mobile smoke runs on mobile Playwright projects only."
    );

    await page.emulateMedia({ reducedMotion: "reduce" });
  });

  test("mobile navigation opens and routes to platform", async ({ page }) => {
    const projectName = test.info().project.name;

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await waitForUi(page);

    const menuTrigger = page.getByRole("button", { name: /open menu/i });
    const mobileMenu = page.getByRole("dialog").last();

    await expect(menuTrigger).toBeVisible();
    await activate(menuTrigger, projectName);
    await expect(mobileMenu).toBeVisible({ timeout: 10_000 });
    await expect(
      mobileMenu.getByRole("heading", {
        level: 2,
        name: /mission operating system/i,
      })
    ).toBeVisible();

    await mobileMenu.getByRole("link", { name: /^Platform$/i }).click();

    await expect(page).toHaveURL(/\/platform$/);
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /One mission-built system instead of a pile of tools\./i,
      })
    ).toBeVisible();
  });
});
