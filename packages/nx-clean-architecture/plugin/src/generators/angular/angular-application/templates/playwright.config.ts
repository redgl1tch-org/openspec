import { defineConfig } from '@playwright/test';

export default defineConfig({
  workers: 1,
  use: { baseURL: 'http://localhost:<%= port %>' },
  webServer: [
    {
      command: 'pnpm nx serve-e2e <%= name %>',
      url: 'http://localhost:<%= port %>',
      reuseExistingServer: false,
    },
  ],
});
