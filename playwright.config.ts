import { defineConfig, devices } from "@playwright/test";

const jsonReportPath = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  retries: 0,
  timeout: 30_000,
  reporter: jsonReportPath
    ? [["list"], ["json", { outputFile: jsonReportPath }]]
    : [["list"], ["json", { outputFile: "playwright-report.json" }]],
  use: {
    baseURL:
      process.env.UI_BASE_URL ||
      process.env.BASE_URL ||
      "http://127.0.0.1:5173",
    headless: true,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
