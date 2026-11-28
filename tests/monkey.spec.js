const { test, expect } = require('@playwright/test');

const seed = 'monkey-seed';

// All horde logic must run inside the browser: window.gremlins (Chance,
// createHorde, species, mogwais, strategies) cannot cross the Node/browser
// serialization boundary, so the horde is created and unleashed in one
// page.evaluate call.
async function unleashHorde(page) {
    return page.evaluate((hordeSeed) => {
        const gremlins = window.gremlins;
        const horde = gremlins.createHorde({
            species: [
                gremlins.species.clicker(),
                gremlins.species.formFiller(),
                gremlins.species.toucher(),
                gremlins.species.scroller(),
                gremlins.species.typer(),
            ],
            mogwais: [gremlins.mogwais.alert(), gremlins.mogwais.fps(), gremlins.mogwais.gizmo()],
            strategies: [gremlins.strategies.distribution({ nb: 300, delay: 5 })],
            window: window,
            randomizer: new gremlins.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seed);
}

async function stopHorde(page) {
    return page.evaluate(async (hordeSeed) => {
        const gremlins = window.gremlins;
        const horde = gremlins.createHorde({
            species: [
                gremlins.species.clicker(),
                gremlins.species.formFiller(),
                gremlins.species.toucher(),
                gremlins.species.scroller(),
                gremlins.species.typer(),
            ],
            mogwais: [gremlins.mogwais.alert(), gremlins.mogwais.fps(), gremlins.mogwais.gizmo()],
            strategies: [gremlins.strategies.distribution({ nb: 300, delay: 5 })],
            window: window,
            randomizer: new gremlins.Chance(hordeSeed),
        });
        const promise = horde.unleash();
        horde.stop();
        await promise;
        return document.readyState;
    }, seed);
}
test.describe('Monkey', () => {
    let exceptions;

    test.beforeEach(async ({ page }) => {
        exceptions = [];
        // Playwright equivalent of cy.on('uncaught:exception', ...).
        page.on('pageerror', (err) => exceptions.push(err));
        // The alert/confirm/prompt mogwais can surface blocking dialogs;
        // dismiss them so the run never hangs.
        page.on('dialog', (dialog) => dialog.dismiss());
        await page.goto('/tests/pages/monkey.html');
    });

    test('should unleash a seeded horde without uncaught exceptions', async ({ page }) => {
        await unleashHorde(page);
        expect(exceptions).toHaveLength(0);
    });

    test('should keep the page responsive after the attack', async ({ page }) => {
        await unleashHorde(page);
        await page.click('#sentinel-button');
        await expect(page.locator('#sentinel')).toHaveText('OK');
        expect(await page.evaluate(() => document.readyState)).toBe('complete');
    });

    test('should halt an in-progress attack when stop is called', async ({ page }) => {
        const readyState = await stopHorde(page);
        expect(readyState).toBe('complete');
        await page.click('#sentinel-button');
        await expect(page.locator('#sentinel')).toHaveText('OK');
    });
});
