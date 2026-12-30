import { defineConfig, devices } from "@playwright/test";

/**
 * Browser tests of OLIVED Studio (studio.spec.ts) and the public website (site.spec.ts). They run on their own copy of the Studio, never on the one you work in:
 * the API on port 4100 with the TEST database (emptied first, see olived-backend/src/scripts/e2e-server.ts)
 * and the site on port 3100 in its own .next-e2e folder. Edge, already on Windows, runs them.
 *
 *   npx playwright test            all tests: desktop, phone and iPhone
 *   npx playwright test --ui       watch them run
 */
const SITE = "http://localhost:3100";
const API = "http://localhost:4100";

// The cookie question is answered, so it does not cover what a test clicks. Its own test starts without this.
const answered = { cookies: [{ name: "olived_cookies", value: "no", domain: "localhost", path: "/", expires: -1, httpOnly: false, secure: false, sameSite: "Lax" as const }], origins: [] };

export default defineConfig({
  testDir: "e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: SITE,
    storageState: answered,
    channel: "msedge",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Edge"], channel: "msedge", viewport: { width: 1440, height: 900 } } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "msedge" } },
    // Safari's own engine. Once per computer: npx playwright install webkit
    { name: "iphone", use: { ...devices["iPhone 15"], channel: undefined } },
  ],
  webServer: [
    {
      command: "npx tsx src/scripts/e2e-server.ts",
      cwd: "../olived-backend",
      url: `${API}/api/health`,
      env: { E2E_API_PORT: "4100", E2E_SITE: SITE },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: "npx next dev -p 3100",
      url: `${SITE}/studio/login`,
      env: { NEXT_DIST_DIR: ".next-e2e", NEXT_PUBLIC_API_URL: API },
      reuseExistingServer: false,
      timeout: 240_000,
    },
  ],
});
