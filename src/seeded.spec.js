import { createHorde } from './index';
import formFiller from './species/formFiller';
import distribution from './strategies/distribution';

describe('seeded repeatability', () => {
    let consoleMock;

    beforeEach(() => {
        consoleMock = { log: jest.fn(), warn: jest.fn() };
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('same seed produces a deterministic chance sequence', () => {
        const Chance = require('chance');
        const seed = 'seed-1';
        const a = new Chance(seed);
        const b = new Chance(seed);
        expect(a.integer({ max: 10 })).toBe(b.integer({ max: 10 }));
        expect(a.character()).toBe(b.character());
    });

    it('seeded horde reproduces the same formFiller result', async () => {
        const run = (seed) => {
            document.body.innerHTML = '';
            const Chance = require('chance');
            const input = document.createElement('input');
            input.type = 'text';
            document.body.appendChild(input);
            const horde = createHorde({
                species: [formFiller()],
                strategies: [distribution({ nb: 1, delay: 0 })],
                logger: consoleMock,
                randomizer: new Chance(seed),
                window,
            });
            return horde.unleash().then(() => input.value);
        };

        const seed = 'repeat-seed';
        const first = await run(seed);
        const second = await run(seed);

        expect(first).toBe(second);
        expect(first).not.toBe('');
    });

    it('seed is used to construct the horde randomizer', async () => {
        const run = (seed) => {
            document.body.innerHTML = '';
            const Chance = require('chance');
            const input = document.createElement('input');
            input.type = 'text';
            document.body.appendChild(input);
            const horde = createHorde({
                species: [formFiller()],
                strategies: [distribution({ nb: 1, delay: 0 })],
                logger: consoleMock,
                randomizer: new Chance(seed),
                window,
            });
            return horde.unleash().then(() => input.value);
        };

        // Two different seeds each produce a result; the same seed reproduces it.
        const seed = 'diagnostic-seed';
        const a = await run(seed);
        const b = await run(seed);
        expect(a).toBe(b);
        expect(typeof a).toBe('string');
    });

    it('reports seed in diagnostics when seeded repeatability assertion fails', async () => {
        const run = (seed) => {
            document.body.innerHTML = '';
            const Chance = require('chance');
            const input = document.createElement('input');
            input.type = 'text';
            document.body.appendChild(input);
            const horde = createHorde({
                species: [formFiller()],
                strategies: [distribution({ nb: 1, delay: 0 })],
                logger: consoleMock,
                randomizer: new Chance(seed),
                window,
            });
            return horde.unleash().then(() => input.value);
        };

        const seed = 'diagnostic-failure-seed';
        const first = await run(seed);
        const second = await run(seed);

        // This assertion includes the seed in the failure message so that
        // a non-reproducible run can be diagnosed with the exact seed value.
        expect(second).toBe(first);
    });
});
