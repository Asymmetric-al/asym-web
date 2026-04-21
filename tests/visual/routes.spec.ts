import { expect, test } from "@playwright/test";
import { waitForUi } from "../e2e/support/ui";
import { routeFixtures } from "../fixtures/routes";

const themes = [
  { colorScheme: "light" as const, name: "light" },
  { colorScheme: "dark" as const, name: "dark" },
];

test.describe("route visuals", () => {
  test.describe.configure({ timeout: 120_000 });

  for (const theme of themes) {
    test.describe(theme.name, () => {
      for (const route of routeFixtures) {
        test(`${route.slug} matches the ${theme.name} baseline`, async ({
          page,
        }) => {
          await page.emulateMedia({
            colorScheme: theme.colorScheme,
            reducedMotion: "reduce",
          });

          await page.goto(route.path, { waitUntil: "domcontentloaded" });
          await waitForUi(page);
          await expect(
            page.getByRole("heading", { level: 1 }).first()
          ).toBeVisible();
          await page.waitForTimeout(150);

          await expect(page).toHaveScreenshot(
            `${route.slug}-${theme.name}.png`,
            {
              fullPage: true,
              timeout: 120_000,
            }
          );
        });
      }
    });
  }
});
