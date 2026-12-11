import { defineConfig, devices } from '@playwright/test';
import { apiOrigin, frontendOrigin } from './e2e/settings';

export default defineConfig({
  testDir: './e2e',
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: frontendOrigin,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command:
      'vite build --outDir node_modules/.cache/posts-e2e --emptyOutDir && ' +
      'vite preview --outDir node_modules/.cache/posts-e2e --host 127.0.0.1 --port 4317 --strictPort',
    url: frontendOrigin,
    env: { VITE_API_URL: `${apiOrigin}/api` },
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 3000 },
  },
});
