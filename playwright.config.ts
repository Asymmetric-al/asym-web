import { defineConfig, devices } from "@playwright/test";
import { desktopChromiumProject, sharedConfig } from "./playwright.shared";

export default defineConfig({
  ...sharedConfig,
  testIgnore: ["**/visual/**"],
  projects: [
    desktopChromiumProject,
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
    },
    {
      name: "mobile-safari",
      use: { ...devices["iPhone 14"] },
    },
  ],
});
