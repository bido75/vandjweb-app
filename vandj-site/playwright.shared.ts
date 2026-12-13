import { defineConfig, devices } from "@playwright/test";

export function siteConfig(command: string, port: number) {
  const baseURL = `http://127.0.0.1:${port}`;
  return defineConfig({
    testDir: "tests/e2e",
    timeout: 300_000,
    fullyParallel: true,
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI ? "github" : "list",
    use: { baseURL, actionTimeout: 15_000, trace: "on-first-retry" },
    projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
    webServer: {
      command,
      url: baseURL,
      reuseExistingServer: false,
      timeout: 180_000,
      env: {
        NEXT_PUBLIC_ASSISTANT_ENABLED: "true",
        NEXT_PUBLIC_QUOTE_API_URL: baseURL,
        QUOTE_API_URL: baseURL,
      },
    },
  });
}
