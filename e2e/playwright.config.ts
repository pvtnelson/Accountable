import { defineConfig } from "@playwright/test";

// Separate ports so the tests never clash with a running dev copy.
const apiPort = "8100";
const webPort = "5273";

export default defineConfig({
  testDir: ".",
  testMatch: "*.spec.ts",
  use: { baseURL: `http://127.0.0.1:${webPort}` },
  webServer: {
    command: "npm run dev",
    cwd: "..",
    url: `http://127.0.0.1:${webPort}`,
    reuseExistingServer: false,
    env: {
      UVICORN_PORT: apiPort,
      ACCOUNTABLE_WEB_PORT: webPort,
      ACCOUNTABLE_DB: "data/e2e.db",
    },
  },
});
