const { test, expect } = require('@playwright/test');

const seed = 'new-species-seed';

// The horde must be created and unleashed inside the browser: window.futterman
// (Chance, createHorde, species, mogwais, strategies) cannot cross the
// Node/browser serialization boundary.
async function unleashNewSpecies(page) {
    return page.evaluate((hordeSeed) => {
        const futterman = window.futterman;
        const horde = futterman.createHorde({
            species: [
                futterman.species.stripe(),
                futterman.species.mohawk(),
                futterman.species.electric(),
                futterman.species.daffy(),
            ],
            mogwais: [futterman.mogwais.alert(), futterman.mogwais.fps(), futterman.mogwais.gizmo()],
            strategies: [futterman.strategies.distribution({ nb: 60, delay: 5 })],
            window: window,
            randomizer: new futterman.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seed);
}

test.describe('New species (3.0.0)', () => {
    let exceptions;

    test.beforeEach(async ({ page }) => {
        exceptions = [];
        // Playwright equivalent of cy.on('uncaught:exception', ...).
        page.on('pageerror', (err) => exceptions.push(err));
        // The alert mogwai replaces native alert/confirm/prompt with loggers,
        // so no real dialog ever fires; the dialog handler is intentionally omitted.
        await page.goto('/tests/pages/species.html');
    });

    test('should unleash the new species without uncaught exceptions', async ({ page }) => {
        await unleashNewSpecies(page);
        expect(exceptions).toHaveLength(0);
    });

    test('should keep the page responsive after the attack', async ({ page }) => {
        await unleashNewSpecies(page);
        await page.click('#sentinel-button');
        await expect(page.locator('#sentinel')).toHaveText('OK');
        expect(await page.evaluate(() => document.readyState)).toBe('complete');
    });
});
