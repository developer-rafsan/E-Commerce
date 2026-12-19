import { defineConfig } from "@playwright/test";

const externalURL = process.env.PLAYWRIGHT_BASE_URL;

export default defineConfig({
  testDir: "./tests",
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: externalURL ?? "http://127.0.0.1:4001",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
    launchOptions: {
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE,
    },
  },
  webServer: externalURL ? undefined : {
    command: "npm run start",
    url: "http://127.0.0.1:4001",
    reuseExistingServer: false,
    timeout: 120_000,
    env: { CI: "true", DISABLE_RATE_LIMITS: "true", RESEND_API_KEY: "", RESEND_FROM: "", AUTH_RESEND_KEY: "", AUTH_RESEND_FROM: "" },
  },
});
