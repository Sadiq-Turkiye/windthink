import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173', launchOptions: { executablePath: 'C:/Users/zaido/AppData/Local/ms-playwright/chromium-1234/chrome-win64/chrome.exe' } },
})
