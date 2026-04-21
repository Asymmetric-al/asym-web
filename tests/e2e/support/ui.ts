import { expect, type Locator, type Page } from "@playwright/test";

export async function activate(
  locator: Locator,
  projectName: string
): Promise<void> {
  if (projectName.startsWith("mobile")) {
    await locator.tap();
    return;
  }

  if (projectName === "webkit") {
    await locator.evaluate((element: HTMLElement) => element.click());
    return;
  }

  await locator.click();
}

export async function waitForUi(page: Page): Promise<void> {
  try {
    await expect
      .poll(
        () =>
          page.evaluate(() =>
            document.documentElement.getAttribute("data-ui-ready")
          ),
        { timeout: 5_000 }
      )
      .toBe("true");
    return;
  } catch {
    await page.waitForLoadState("load");
    await page.waitForTimeout(250);
  }
}
