import { createHorde } from './index';
import alertFactory from './mogwais/alert';
import executeInSeries from './utils/executeInSeries';

jest.useFakeTimers('legacy');
jest.mock('./utils/executeInSeries', () => {
    const actual = jest.requireActual('./utils/executeInSeries');
    return jest.fn((callables, args) => actual(callables, args));
});

describe('lifecycle', () => {
    let consoleMock;
    let chanceMock;
    let mockSpecies;
    let mockMogwais;
    let mockStrategies;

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
        mockSpecies = [
            jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined)),
            jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined)),
        ];
        mockMogwais = [
            jest.fn().mockReturnValue({
                cleanUp: jest.fn().mockResolvedValue(undefined),
            }),
        ];
        const createMockStrategy = () => {
            const strategyFn = jest.fn().mockResolvedValue(undefined);
            strategyFn.stop = jest.fn();
            return strategyFn;
        };
        mockStrategies = [
            jest.fn().mockReturnValue(createMockStrategy()),
            jest.fn().mockReturnValue(createMockStrategy()),
        ];
        executeInSeries.mockClear();
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
    });

    const makeHorde = (overrides = {}) =>
        createHorde({
            species: mockSpecies,
            mogwais: mockMogwais,
            strategies: mockStrategies,
            logger: consoleMock,
            randomizer: chanceMock,
            window,
            ...overrides,
        });

    it('runs cleanups on normal completion', async () => {
        const horde = makeHorde();
        await horde.unleash();
        // cleanUp invoked via executeInSeries
        expect(executeInSeries).toHaveBeenCalled();
    });

    it('preserves original rejection when a strategy rejects', async () => {
        const err = new Error('strategy boom');
        const createFailingStrategy = () => {
            const fn = jest.fn().mockRejectedValue(err);
            fn.stop = jest.fn();
            return fn;
        };
        const failingStrategies = [jest.fn().mockReturnValue(createFailingStrategy())];
        const horde = makeHorde({ strategies: failingStrategies });
        await expect(horde.unleash()).rejects.toThrow('strategy boom');
    });

    it('runs cleanups even when a strategy rejects', async () => {
        const err = new Error('strategy boom');
        const createFailingStrategy = () => {
            const fn = jest.fn().mockRejectedValue(err);
            fn.stop = jest.fn();
            return fn;
        };
        const failingStrategies = [jest.fn().mockReturnValue(createFailingStrategy())];
        const horde = makeHorde({ strategies: failingStrategies });
        try {
            await horde.unleash();
        } catch {
            /* expected */
        }
        // executeInSeries called twice: beforeHorde + cleansUps
        expect(executeInSeries.mock.calls.length).toBeGreaterThanOrEqual(2);
    });

    it('reports a cleanup failure and re-throws it', async () => {
        const cleanupErr = new Error('cleanup boom');
        // First call (beforeHorde) resolves; second call (cleansUps) rejects.
        executeInSeries
            .mockImplementationOnce(() => undefined)
            .mockImplementationOnce(() => {
                throw cleanupErr;
            });
        const horde = makeHorde();
        await expect(horde.unleash()).rejects.toThrow('cleanup boom');
    });

    it('stop is safe before unleash', () => {
        const horde = makeHorde();
        expect(() => horde.stop()).not.toThrow();
    });

    it('stop is idempotent', () => {
        const horde = makeHorde();
        horde.stop();
        expect(() => horde.stop()).not.toThrow();
    });

    it('stop does not throw when strategy has no stop', () => {
        const noStopStrategies = [jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined))];
        const horde = makeHorde({ strategies: noStopStrategies });
        expect(() => horde.stop()).not.toThrow();
    });

    it('alert mogwai restores window.alert/confirm/prompt on failure', async () => {
        const origAlert = window.alert;
        const origConfirm = window.confirm;
        const origPrompt = window.prompt;
        const alertMogwai = alertFactory()({ logger: consoleMock, randomizer: chanceMock, window });
        // trigger override
        alertMogwai();
        expect(window.alert).not.toBe(origAlert);
        // simulate failure path cleanup
        alertMogwai.cleanUp();
        expect(window.alert).toBe(origAlert);
        expect(window.confirm).toBe(origConfirm);
        expect(window.prompt).toBe(origPrompt);
    });
});
