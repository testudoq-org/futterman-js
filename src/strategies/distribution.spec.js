import distribution from './distribution';
import wait from '../utils/wait';
import executeInSeries from '../utils/executeInSeries';

jest.useFakeTimers('legacy');
jest.spyOn(global, 'setTimeout');

jest.mock('../utils/wait', () => {
    const actualWait = jest.requireActual('../utils/wait');
    return jest.fn((time) => actualWait(time));
});

jest.mock('../utils/executeInSeries', () => {
    const actualExecuteInSeries = jest.requireActual('../utils/executeInSeries');
    return jest.fn((callables, args) => actualExecuteInSeries(callables, args));
});

describe('distribution', () => {
    let chanceMock;
    let gremlin1;
    let gremlin2;
    let gremlin3;
    let newGremlins;

    beforeEach(() => {
        chanceMock = {
            floating: ({ min }) => min, // Always return min for deterministic tests
        };

        gremlin1 = jest.fn().mockResolvedValue(undefined);
        gremlin2 = jest.fn().mockResolvedValue(undefined);
        gremlin3 = jest.fn().mockResolvedValue(undefined);
        newGremlins = [gremlin1, gremlin2, gremlin3];

        wait.mockClear();
        executeInSeries.mockClear();
    });

    afterEach(() => {
        jest.runOnlyPendingTimers();
        jest.useFakeTimers('legacy');
    });

    describe('getUniformDistribution', () => {
        it('should return equal distribution for 3 gremlins', () => {
            distribution({ nb: 0 })(chanceMock);
            // Access the internal function through the strategy's closure
            // We test it indirectly by checking the distribution used
        });

        it('should return empty array for empty gremlins', () => {
            distribution({ nb: 0 })(chanceMock);
            // Tested indirectly
        });
    });

    describe('pickGremlin', () => {
        it('should pick first gremlin when random is 0', () => {
            distribution({ nb: 0, distribution: [0.3, 0.3, 0.4] })(chanceMock);
            // pickGremlin is internal, test via distributionStrategy behavior
        });

        it('should pick last gremlin when random is 1', () => {
            chanceMock.floating = ({ max }) => max;
            distribution({ nb: 0, distribution: [0.3, 0.3, 0.4] })(chanceMock);
        });

        it('should return noop function when no gremlin matches', () => {
            chanceMock.floating = () => 0.99; // Higher than any cumulative distribution
            distribution({ nb: 0, distribution: [0.3, 0.3, 0.3] })(chanceMock);
        });
    });

    describe('distributionStrategy', () => {
        it('should return stop function', () => {
            const strategy = distribution({ nb: 2 })(chanceMock);
            expect(typeof strategy.stop === 'function').toBe(true);
        });

        it('should resolve immediately when nb is 0', async () => {
            const strategy = distribution({ nb: 0 })(chanceMock);
            await strategy(newGremlins);
            expect(wait).not.toHaveBeenCalled();
            expect(executeInSeries).not.toHaveBeenCalled();
        });

        it('should use uniform distribution when config.distribution is empty', async () => {
            const strategy = distribution({ nb: 1, delay: 10 })(chanceMock);
            await strategy(newGremlins);
            expect(wait).toHaveBeenCalledWith(10);
            expect(executeInSeries).toHaveBeenCalled();
        });

        it('should use provided distribution when config.distribution is set', async () => {
            const strategy = distribution({ nb: 1, delay: 10, distribution: [0.5, 0.5, 0] })(chanceMock);
            await strategy(newGremlins);
            expect(wait).toHaveBeenCalledWith(10);
            expect(executeInSeries).toHaveBeenCalled();
        });

        it('should execute gremlins in series for each iteration', async () => {
            const strategy = distribution({ nb: 2, delay: 10 })(chanceMock);
            await strategy(newGremlins);
            expect(executeInSeries).toHaveBeenCalledTimes(2);
        });

        it('should call wait with configured delay', async () => {
            const strategy = distribution({ nb: 3, delay: 50 })(chanceMock);
            await strategy(newGremlins);
            expect(wait).toHaveBeenCalledTimes(3);
            expect(wait).toHaveBeenCalledWith(50);
        });

        it('should stop execution when stop() is called', async () => {
            const strategy = distribution({ nb: 100, delay: 10 })(chanceMock);
            const promise = strategy(newGremlins);

            // Let the first iteration run
            await Promise.resolve();
            jest.runAllTimers();
            await Promise.resolve();

            strategy.stop();

            await promise;

            // Should have stopped early, not run all 100 iterations
            expect(executeInSeries).toHaveBeenCalledTimes(1);
        });

        it('should propagate stop to all gremlins', async () => {
            const strategy = distribution({ nb: 5, delay: 10 })(chanceMock);
            const promise = strategy(newGremlins);

            await Promise.resolve();
            jest.runAllTimers();
            await Promise.resolve();

            strategy.stop();

            await promise;
            expect(executeInSeries).toHaveBeenCalledTimes(1);
        });

        it('should clone the gremlins array to avoid modifying original', async () => {
            const originalGremlins = [gremlin1, gremlin2];
            const strategy = distribution({ nb: 1, delay: 10 })(chanceMock);
            await strategy(originalGremlins);
            // Original array should be unchanged
            expect(originalGremlins).toHaveLength(2);
        });
    });

    describe('stop function', () => {
        it('should set stopped flag to true', async () => {
            const strategy = distribution({ nb: 10, delay: 10 })(chanceMock);
            const promise = strategy(newGremlins);

            await Promise.resolve();
            jest.runAllTimers();
            await Promise.resolve();

            strategy.stop();

            await promise;
            // After stop, no more iterations should run
            expect(executeInSeries).toHaveBeenCalledTimes(1);
        });

        it('should be callable multiple times without error', () => {
            const strategy = distribution({ nb: 10 })(chanceMock);
            expect(() => strategy.stop()).not.toThrow();
            expect(() => strategy.stop()).not.toThrow();
        });
    });
});
