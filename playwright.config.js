const { defineConfig, devices } = require('@playwright/test');

// Uses its own ports and database, so it never touches a running dev setup.
module.exports = defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.js',
  workers: 1,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:5180', trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Desktop Chrome'], viewport: { width: 375, height: 812 } } },
  ],
  webServer: [
    {
      command: 'node e2e/start-test-api.js',
      url: 'http://127.0.0.1:3100/vehicles',
      // Never reuse a running server: it could be connected to real data.
      reuseExistingServer: false,
    },
    {
      command: 'npm run dev --prefix client',
      url: 'http://localhost:5180',
      reuseExistingServer: false,
      env: { VITE_PORT: '5180', VITE_API_URL: 'http://127.0.0.1:3100' },
    },
  ],
});
