import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 0,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'test-results/html' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
  ],
  use: {
    baseURL: 'https://www.saucedemo.com',
    trace: 'on',
    screenshot: 'only-on-failure',
    video: 'on',
    testIdAttribute: 'data-test',
    launchOptions: {
      slowMo: 1000, // หน่วง 1 วินาทีต่อ action
    },
    headless: false, // เปิด browser ให้เห็น
  },
  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'Firefox', use: { ...devices['Desktop Firefox'], channel: 'firefox' } },
    { name: 'Safari', use: { ...devices['Desktop Safari'] } },
    { name: 'Microsoft Edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
  ],
});
