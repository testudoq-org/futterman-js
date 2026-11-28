const { test, expect } = require('@playwright/test');

test.describe('Monkey negative', () => {
    test('should detect a known page error', async ({ page }) => {
        const exceptions = [];
        page.on('pageerror', (err) => exceptions.push(err));
        await page.goto('/tests/pages/error.html');
        expect(exceptions.length).toBeGreaterThan(0);
        expect(exceptions[0].message).toContain('boom');
    });
});
