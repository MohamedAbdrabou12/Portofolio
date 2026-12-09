import { defineConfig, devices } from '@playwright/test'

/**
 * Visitor journeys against a running stack (frontend + API + database).
 * Start `npm run dev` and the backend, or point E2E_BASE_URL at a preview or deployment.
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://127.0.0.1:5173',
    reducedMotion: 'reduce',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
})
