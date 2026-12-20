import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: '**/tests/*.spec.ts',
  workers: 1,
  timeout: 75000,
  expect: { timeout: 4000 },
  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:4173/',
    launchOptions: {
      executablePath: process.env.CHROME_PATH || '/usr/bin/chromium',
      args: ['--no-sandbox', '--disable-dev-shm-usage'],
    },
    viewport: { width: 1366, height: 900 },
  },
})
