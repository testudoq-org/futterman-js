const { defineConfig } = require('@playwright/test');

const PORT = 4173;
const BASE_URL = `http://localhost:${PORT}`;

module.exports = defineConfig({
    testDir: './tests',
    fullyParallel: false,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: 'list',
    timeout: 60000,
    use: {
        baseURL: BASE_URL,
        browserName: 'chromium',
        headless: true,
        trace: 'retain-on-failure',
    },
    projects: [
        { name: 'chromium', use: { browserName: 'chromium' } },
        { name: 'firefox', use: { browserName: 'firefox' } },
    ],
    webServer: {
        command: `npx serve . -l ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
    },
});
