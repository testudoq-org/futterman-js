import { createHorde } from './index';
import { conservativePreset, isExcludedClickTarget, isExcludedFillTarget } from './preset';
import mohawk from './species/mohawk';
import stripe from './species/stripe';
import daffy from './species/daffy';

jest.useFakeTimers('legacy');

describe('preset', () => {
    let consoleMock;
    let chanceMock;

    beforeEach(() => {
        jest.useFakeTimers('legacy');
        consoleMock = { log: jest.fn(), warn: jest.fn() };
        chanceMock = {
            floating: ({ min }) => min,
            integer: ({ max }) => max,
            natural: ({ max }) => max,
            pick: (arr) => arr[0],
            character: () => 'x',
            email: () => 'test@example.com',
        };
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
    });

    const el = (tag, attrs = {}) => {
        const element = document.createElement(tag);
        Object.entries(attrs).forEach(([name, value]) => {
            if (name === 'textContent') {
                element.textContent = value;
            } else {
                element.setAttribute(name, value);
            }
        });
        return element;
    };

    describe('default horde unchanged', () => {
        it('creates a usable horde when no preset is given', () => {
            const horde = createHorde({ logger: consoleMock, randomizer: chanceMock, window });
            expect(typeof horde.unleash).toBe('function');
            expect(typeof horde.stop).toBe('function');
        });

        it('conservative preset without species applies the preset species', () => {
            const horde = createHorde({ preset: 'conservative', logger: consoleMock, randomizer: chanceMock, window });
            expect(typeof horde.unleash).toBe('function');
            expect(typeof horde.stop).toBe('function');
        });

        it('conservative preset is opt-in and keeps user species when provided', () => {
            const mockSpecies = [jest.fn().mockReturnValue(jest.fn())];
            const horde = createHorde({
                preset: 'conservative',
                species: mockSpecies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });
            expect(typeof horde.unleash).toBe('function');
        });
    });

    describe('conservative preset species', () => {
        it('uses exactly the five safe species', () => {
            const { species } = conservativePreset();
            expect(species).toHaveLength(5);
            expect(species.every((specie) => typeof specie === 'function')).toBe(true);
        });

        it('does not include mohawk, stripe or daffy', () => {
            const { species } = conservativePreset();
            expect(species).not.toContain(mohawk);
            expect(species).not.toContain(stripe);
            expect(species).not.toContain(daffy);
        });

        it('produces usable gremlin factories', () => {
            const { species } = conservativePreset();
            const gremlins = species.map((specie) => specie({ logger: consoleMock, randomizer: chanceMock, window }));
            expect(gremlins).toHaveLength(5);
            expect(gremlins.every((gremlin) => typeof gremlin === 'function')).toBe(true);
        });
    });

    describe('isExcludedClickTarget', () => {
        it('excludes destructive-action buttons', () => {
            expect(isExcludedClickTarget(el('button', { textContent: 'Delete' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Reset' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Cancel' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Discard' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Clear' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Logout' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', { textContent: 'Sign out' }))).toBe(true);
        });

        it('excludes submit buttons and navigation links', () => {
            expect(isExcludedClickTarget(el('button', { type: 'submit' }))).toBe(true);
            expect(isExcludedClickTarget(el('button', {}))).toBe(true); // button defaults to submit
            expect(isExcludedClickTarget(el('input', { type: 'submit' }))).toBe(true);
            expect(isExcludedClickTarget(el('a', { href: '/logout' }))).toBe(true);
        });

        it('excludes disabled, inert, hidden and password targets', () => {
            expect(isExcludedClickTarget(el('button', { disabled: '' }))).toBe(true);
            expect(isExcludedClickTarget(el('div', { inert: '' }))).toBe(true);
            expect(isExcludedClickTarget(el('input', { type: 'hidden' }))).toBe(true);
            expect(isExcludedClickTarget(el('input', { type: 'password' }))).toBe(true);
        });

        it('does not exclude safe targets', () => {
            expect(isExcludedClickTarget(el('button', { type: 'button', textContent: 'Safe' }))).toBe(false);
            expect(isExcludedClickTarget(el('input', { type: 'text' }))).toBe(false);
            expect(isExcludedClickTarget(el('textarea', {}))).toBe(false);
            expect(isExcludedClickTarget(el('a', {}))).toBe(false); // no href
            expect(isExcludedClickTarget(null)).toBe(false);
            expect(isExcludedClickTarget(undefined)).toBe(false);
        });
    });

    describe('isExcludedFillTarget', () => {
        it('excludes password, hidden, disabled and inert inputs', () => {
            expect(isExcludedFillTarget(el('input', { type: 'password' }))).toBe(true);
            expect(isExcludedFillTarget(el('input', { type: 'hidden' }))).toBe(true);
            expect(isExcludedFillTarget(el('input', { disabled: '' }))).toBe(true);
            expect(isExcludedFillTarget(el('input', { inert: '' }))).toBe(true);
        });

        it('does not exclude fillable fields', () => {
            expect(isExcludedFillTarget(el('input', { type: 'text' }))).toBe(false);
            expect(isExcludedFillTarget(el('textarea', {}))).toBe(false);
            expect(isExcludedFillTarget(el('select', {}))).toBe(false);
            expect(isExcludedFillTarget(null)).toBe(false);
            expect(isExcludedFillTarget(undefined)).toBe(false);
        });
    });
});
