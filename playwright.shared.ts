import { devices, type PlaywrightTestConfig } from "@playwright/test";

export const port = 3001;
const baseURL = `http://127.0.0.1:${port}`;

export const desktopChromiumProject = {
  name: "chromium",
  use: { ...devices["Desktop Chrome"] },
};

export const sharedConfig = {
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report" }],
  ],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    command: `npm run build && npx next start -H 127.0.0.1 -p ${port}`,
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
} satisfies PlaywrightTestConfig;
