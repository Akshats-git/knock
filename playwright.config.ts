import { defineConfig, devices } from "@playwright/test";

// Runs the browser suite against KNOCK_TEST_URL, or starts the dev server on port 3000
// (reusing one that is already running).
const baseURL = process.env.KNOCK_TEST_URL || "http://localhost:3000";

export default defineConfig({
  testDir: "./tests",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: "list",
  use: { baseURL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: process.env.KNOCK_TEST_URL
    ? undefined
    : { command: "pnpm dev", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
