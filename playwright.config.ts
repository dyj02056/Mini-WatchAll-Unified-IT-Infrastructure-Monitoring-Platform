import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  use: { launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined }, baseURL: "http://localhost:3100", viewport: { width: 1440, height: 1000 } },
  webServer: { command: "npx next start -p 3100", url: "http://localhost:3100", reuseExistingServer: false, timeout: 60_000 },
});
