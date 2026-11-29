import { createHorde, species, allSpecies, mogwais, allMogwais, strategies, Chance } from './index';
import executeInSeries from './utils/executeInSeries';

jest.useFakeTimers('legacy');
jest.mock('./utils/executeInSeries', () => {
    const actual = jest.requireActual('./utils/executeInSeries');
    return jest.fn((callables, args) => actual(callables, args));
});

describe('index', () => {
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

        // Mock species: functions that return gremlin functions
        mockSpecies = [
            jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined)),
            jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined)),
        ];

        // Mock mogwais: functions that return mogwai objects with cleanUp
        mockMogwais = [
            jest.fn().mockReturnValue({
                cleanUp: jest.fn().mockResolvedValue(undefined),
            }),
        ];

        // Mock strategies: functions that take randomizer and return strategy FUNCTIONS with stop property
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

    describe('createHorde', () => {
        it('should return object with unleash and stop methods', () => {
            const horde = createHorde({
                species: mockSpecies,
                mogwais: mockMogwais,
                strategies: mockStrategies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });

            expect(typeof horde.unleash).toBe('function');
            expect(typeof horde.stop).toBe('function');
        });

        it('should use default config when no userConfig provided', () => {
            const horde = createHorde({ logger: consoleMock, randomizer: chanceMock, window });
            expect(typeof horde.unleash).toBe('function');
            expect(typeof horde.stop).toBe('function');
        });

        it('should merge userConfig with defaultConfig', () => {
            const customSpecies = [jest.fn().mockReturnValue(jest.fn().mockResolvedValue(undefined))];
            const horde = createHorde({
                species: customSpecies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });
            expect(typeof horde.unleash).toBe('function');
        });

        it('should call each species with speciesConfig', () => {
            createHorde({
                species: mockSpecies,
                mogwais: mockMogwais,
                strategies: mockStrategies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });

            expect(mockSpecies[0]).toHaveBeenCalledWith(
                expect.objectContaining({
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                }),
            );
            expect(mockSpecies[1]).toHaveBeenCalledWith(
                expect.objectContaining({
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                }),
            );
        });

        it('should call each strategy with randomizer', () => {
            createHorde({
                species: mockSpecies,
                mogwais: mockMogwais,
                strategies: mockStrategies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });

            expect(mockStrategies[0]).toHaveBeenCalledWith(chanceMock);
            expect(mockStrategies[1]).toHaveBeenCalledWith(chanceMock);
        });

        it('should call each mogwai with mogwaisConfig including stop', () => {
            createHorde({
                species: mockSpecies,
                mogwais: mockMogwais,
                strategies: mockStrategies,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });

            expect(mockMogwais[0]).toHaveBeenCalledWith(
                expect.objectContaining({
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                    stop: expect.any(Function),
                }),
            );
        });

        it('should propagate stop to all strategies', () => {
            const stopSpy1 = jest.fn();
            const stopSpy2 = jest.fn();
            const strategyFn1 = jest.fn().mockResolvedValue(undefined);
            strategyFn1.stop = stopSpy1;
            const strategyFn2 = jest.fn().mockResolvedValue(undefined);
            strategyFn2.stop = stopSpy2;
            const strategiesWithStop = [jest.fn().mockReturnValue(strategyFn1), jest.fn().mockReturnValue(strategyFn2)];

            const horde = createHorde({
                species: mockSpecies,
                mogwais: mockMogwais,
                strategies: strategiesWithStop,
                logger: consoleMock,
                randomizer: chanceMock,
                window,
            });

            horde.stop();

            expect(stopSpy1).toHaveBeenCalled();
            expect(stopSpy2).toHaveBeenCalled();
        });

        describe('unleash', () => {
            it('should execute mogwais in series before strategies', async () => {
                const mogwai1Cleanup = jest.fn().mockResolvedValue(undefined);
                const mogwai2Cleanup = jest.fn().mockResolvedValue(undefined);

                const horde = createHorde({
                    species: mockSpecies,
                    mogwais: [() => ({ cleanUp: mogwai1Cleanup }), () => ({ cleanUp: mogwai2Cleanup })],
                    strategies: [
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                    ],
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                });

                await horde.unleash();

                expect(executeInSeries).toHaveBeenCalled();
                const firstCall = executeInSeries.mock.calls[0];
                expect(firstCall[0]).toHaveLength(2);
            });

            it('should execute strategies with species', async () => {
                const strategyFn = jest.fn().mockResolvedValue(undefined);
                const strategiesWithFn = [jest.fn().mockReturnValue(strategyFn)];

                const horde = createHorde({
                    species: mockSpecies,
                    mogwais: mockMogwais,
                    strategies: strategiesWithFn,
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                });

                await horde.unleash();

                expect(strategiesWithFn[0]).toHaveBeenCalledWith(chanceMock);
                expect(strategyFn).toHaveBeenCalledWith(expect.arrayContaining([expect.any(Function)]));
            });

            it('should execute cleanUp functions after strategies', async () => {
                const cleanup1 = jest.fn().mockResolvedValue(undefined);
                const cleanup2 = jest.fn().mockResolvedValue(undefined);

                const horde = createHorde({
                    species: mockSpecies,
                    mogwais: [() => ({ cleanUp: cleanup1 }), () => ({ cleanUp: cleanup2 })],
                    strategies: [
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                    ],
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                });

                await horde.unleash();

                expect(executeInSeries).toHaveBeenCalledTimes(2);
                const secondCall = executeInSeries.mock.calls[1];
                expect(secondCall[0]).toHaveLength(2);
            });

            it('should filter out non-function cleanUps', async () => {
                const cleanup1 = jest.fn().mockResolvedValue(undefined);

                const horde = createHorde({
                    species: mockSpecies,
                    mogwais: [() => ({ cleanUp: cleanup1 }), () => ({ cleanUp: 'not a function' }), () => ({})],
                    strategies: [
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                        jest.fn().mockReturnValue(() => {
                            const fn = jest.fn().mockResolvedValue(undefined);
                            fn.stop = jest.fn();
                            return fn;
                        }),
                    ],
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                });

                await horde.unleash();

                const secondCall = executeInSeries.mock.calls[1];
                expect(secondCall[0]).toHaveLength(1);
            });

            it('should handle stop during unleash', async () => {
                let resolveStrategy;
                const strategyPromise = new Promise((resolve) => {
                    resolveStrategy = resolve;
                });
                const strategyFn = jest.fn().mockReturnValue(strategyPromise);
                strategyFn.stop = jest.fn();
                const strategiesWithFn = [jest.fn().mockReturnValue(strategyFn)];

                const horde = createHorde({
                    species: mockSpecies,
                    mogwais: mockMogwais,
                    strategies: strategiesWithFn,
                    logger: consoleMock,
                    randomizer: chanceMock,
                    window,
                });

                const unleashPromise = horde.unleash();

                // Give time for strategy to start
                await Promise.resolve();

                horde.stop();

                // Resolve the strategy to allow unleash to complete
                resolveStrategy();

                await unleashPromise;

                expect(strategyFn).toHaveBeenCalled();
            });
        });
    });

    describe('exports', () => {
        it('should export species object with all species', () => {
            expect(species).toHaveProperty('clicker');
            expect(species).toHaveProperty('toucher');
            expect(species).toHaveProperty('formFiller');
            expect(species).toHaveProperty('scroller');
            expect(species).toHaveProperty('typer');
            expect(species).toHaveProperty('stripe');
            expect(species).toHaveProperty('mohawk');
            expect(species).toHaveProperty('electric');
            expect(species).toHaveProperty('daffy');
        });

        it('should export allSpecies as array of instantiated species', () => {
            expect(Array.isArray(allSpecies)).toBe(true);
            expect(allSpecies.length).toBe(9);
            allSpecies.forEach((specie) => {
                expect(typeof specie).toBe('function');
            });
        });

        it('should export mogwais object with all mogwais', () => {
            expect(mogwais).toHaveProperty('alert');
            expect(mogwais).toHaveProperty('fps');
            expect(mogwais).toHaveProperty('gizmo');
        });

        it('should export allMogwais as array of instantiated mogwais', () => {
            expect(Array.isArray(allMogwais)).toBe(true);
            expect(allMogwais.length).toBe(3);
            allMogwais.forEach((mogwai) => {
                expect(typeof mogwai).toBe('function');
            });
        });

        it('should export strategies object with all strategies', () => {
            expect(strategies).toHaveProperty('distribution');
            expect(strategies).toHaveProperty('bySpecies');
            expect(strategies).toHaveProperty('allTogether');
        });

        it('should export Chance constructor', () => {
            expect(Chance).toBeDefined();
            expect(typeof Chance).toBe('function');
        });
    });
});
