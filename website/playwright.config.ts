import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '*.spec.ts',
  workers: 1,
  timeout: 90_000,
  use: {
    reducedMotion: "reduce",
    baseURL: 'http://127.0.0.1:4191',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: { command: 'npm run preview -- --host 127.0.0.1 --port 4191 --strictPort', url: 'http://127.0.0.1:4191', reuseExistingServer: false },
})
