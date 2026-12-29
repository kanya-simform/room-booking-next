import { defineConfig, devices } from "@playwright/test";
import { DATABASE_URL, PORT, TIME_ZONE } from "./e2e/settings";

export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `npx tsx e2e/setup-db.ts && npm run build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/login`,
    timeout: 240_000,
    reuseExistingServer: false,
    env: {
      DATABASE_URL,
      JWT_SECRET: "test-only-secret-that-is-long-enough-to-pass",
      APP_TIMEZONE: TIME_ZONE,
    },
  },
});
