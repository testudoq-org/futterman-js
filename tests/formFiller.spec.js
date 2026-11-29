const { test, expect } = require('@playwright/test');

const seed = 'formFiller';

// The horde must run inside the browser (window.futterman cannot cross the
// Node/browser boundary), so createHorde + unleash happen in one evaluate call.
async function unleashFormFiller(page) {
    return page.evaluate((hordeSeed) => {
        const futterman = window.futterman;
        const horde = futterman.createHorde({
            species: [futterman.species.formFiller()],
            strategies: [futterman.strategies.bySpecies({ nb: 10 })],
            window: window,
            randomizer: new futterman.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seed);
}

const seedExtended = 'formFillerExtended';

async function unleashFormFillerExtended(page) {
    return page.evaluate((hordeSeed) => {
        const futterman = window.futterman;
        const horde = futterman.createHorde({
            species: [futterman.species.formFiller()],
            strategies: [futterman.strategies.bySpecies({ nb: 10 })],
            window: window,
            randomizer: new futterman.Chance(hordeSeed),
        });
        return horde.unleash();
    }, seedExtended);
}

test.describe('Form filler extended', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/tests/pages/formFillerExtended.html');
    });

    test('should fill extended element types', async ({ page }) => {
        await unleashFormFillerExtended(page);
        await expect(page.locator('textarea')).not.toHaveValue('');
        await expect(page.locator('select')).not.toHaveValue('');
        const radios = page.locator('input[type="radio"]');
        const radioChecked = await radios.evaluateAll((els) => els.some((e) => e.checked));
        expect(radioChecked).toBe(true);
        await expect(page.locator('input[type="password"]')).not.toHaveValue('');
    });
});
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
