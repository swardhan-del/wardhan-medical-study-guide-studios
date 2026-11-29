import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: /universal-learning\.spec\.ts/,
  workers: 1,
  use: {
    browserName: "webkit",
    baseURL: "http://127.0.0.1:3111",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "webkit-desktop",
      use: { viewport: { width: 1440, height: 1000 } },
    },
    { name: "webkit-mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command:
      "node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 3111",
    url: "http://127.0.0.1:3111",
    reuseExistingServer: false,
  },
});
