const { test, expect } = require('@playwright/test');

const seed = 'formFiller';

// The horde must run inside the browser (window.gremlins cannot cross the
// Node/browser boundary), so createHorde + unleash happen in one evaluate call.
async function unleashFormFiller(page) {
    return page.evaluate((hordeSeed) => {
        const gremlins = window.gremlins;
        const horde = gremlins.createHorde({
            species: [gremlins.species.formFiller()],
            strategies: [gremlins.strategies.bySpecies({ nb: 10 })],
            window: window,
            randomizer: new gremlins.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seed);
}

test.describe('Form filler', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/tests/pages/formFiller.html');
    });

    test('should fill text input with seeded value', async ({ page }) => {
        await unleashFormFiller(page);
        await expect(page.locator('input[type="text"]')).toHaveValue('7uv');
    });

    test('should fill number input with seeded value', async ({ page }) => {
        await unleashFormFiller(page);
        await expect(page.locator('input[type="number"]')).toHaveValue('693');
    });

    test('should fill email input with seeded value', async ({ page }) => {
        await unleashFormFiller(page);
        await expect(page.locator('input[type="email"]')).toHaveValue('ul@codipo.vn');
    });
});
