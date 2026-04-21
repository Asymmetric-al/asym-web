import { defineConfig } from "@playwright/test";
import { desktopChromiumProject, sharedConfig } from "./playwright.shared";

export default defineConfig({
  ...sharedConfig,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report-visual" }],
  ],
  testMatch: ["**/visual/**/*.spec.ts"],
  projects: [desktopChromiumProject],
});
