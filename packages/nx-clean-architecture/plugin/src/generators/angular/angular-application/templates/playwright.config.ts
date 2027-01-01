import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:<%= port %>' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
  webServer: [
    {
      command: 'pnpm nx serve-e2e <%= name %>',
      url: 'http://localhost:<%= port %>',
      reuseExistingServer: false,
    },
  ],
});
