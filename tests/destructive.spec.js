const { test, expect } = require('@playwright/test');

const seed = 'destructive-seed';

// The horde must be created and unleashed inside the browser: window.futterman
// (Chance, createHorde, species, mogwais, strategies) cannot cross the
// Node/browser serialization boundary.
async function unleashConservativeHorde(page) {
    return page.evaluate((hordeSeed) => {
        const futterman = window.futterman;
        const horde = futterman.createHorde({
            preset: 'conservative',
            mogwais: [futterman.mogwais.alert(), futterman.mogwais.fps(), futterman.mogwais.gizmo()],
            strategies: [futterman.strategies.distribution({ nb: 100, delay: 5 })],
            window: window,
            randomizer: new futterman.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seed);
}

test.describe('Destructive', () => {
    let exceptions;

    test.beforeEach(async ({ page }) => {
        exceptions = [];
        // Playwright equivalent of cy.on('uncaught:exception', ...).
        page.on('pageerror', (err) => exceptions.push(err));
        await page.goto('/tests/pages/destructive.html');
    });

    test('should not trigger destructive actions with the conservative preset', async ({ page }) => {
        // The password field starts empty.
        expect(await page.locator('#pw').inputValue()).toBe('');

        await unleashConservativeHorde(page);

        // No uncaught exceptions during the attack.
        expect(exceptions).toHaveLength(0);

        // None of the destructive-action targets were activated.
        const logEntries = await page.locator('#log div').allTextContents();
        const destructive = ['delete', 'submit', 'reset', 'cancel', 'discard', 'clear', 'logout'];
        destructive.forEach((action) => {
            expect(logEntries).not.toContain(action);
        });

        // Sensitive fields were not filled.
        expect(await page.locator('#pw').inputValue()).toBe('');
        expect(await page.locator('#hidden').inputValue()).toBe('');

        // The page stays responsive after the attack.
        await page.click('#sentinel-button');
        await expect(page.locator('#sentinel')).toHaveText('OK');
        expect(await page.evaluate(() => document.readyState)).toBe('complete');
    });
});
