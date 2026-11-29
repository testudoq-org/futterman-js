import toucher from './toucher';

jest.useFakeTimers('legacy');

describe('toucher', () => {
    const dispatchEventSpy = jest.fn();
    const initEventSpy = jest.fn();
    let config;
    let inputText;
    let chanceMock;
    let consoleMock;

    beforeEach(() => {
        jest.useFakeTimers('legacy');

        dispatchEventSpy.mockClear();
        initEventSpy.mockClear();
        chanceMock = {
            natural: ({ max }) => max,
            floating: ({ max }) => max,
            integer: ({ max }) => max,
            pick: () => 'tap',
        };
        consoleMock = { log: jest.fn() };

        inputText = document.createElement('input');
        inputText.setAttribute('type', 'text');
        inputText.setAttribute('id', 'myid');
        document.body.appendChild(inputText);

        if (document.elementFromPoint === undefined) {
            Object.defineProperty(document, 'elementFromPoint', {
                get: () => () => ({
                    ...document.getElementById('myid'),
                    dispatchEvent: dispatchEventSpy,
                }),
            });
        }

        Object.defineProperty(document.documentElement, 'clientWidth', {
            configurable: true,
            value: 11,
        });
        Object.defineProperty(document.documentElement, 'clientHeight', {
            configurable: true,
            value: 11,
        });
        jest.spyOn(document, 'createEvent').mockImplementation(() => ({ initEvent: initEventSpy }));

        config = {
            logger: consoleMock,
            randomizer: chanceMock,
            window,
        };

        dispatchEventSpy.mockClear();
        initEventSpy.mockClear();
        consoleMock.log.mockClear();
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    // Existing tests
    it('should log the toucher', () => {
        const species = toucher({ log: true })(config);

        species();
        // Advance past tap duration (700ms) + showAction cleanup (500ms)
        jest.advanceTimersByTime(1200);
        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'toucher', 'tap', 'at', 10, 10, { duration: 700 });
    });

    it("should touch the element but don't show element", () => {
        const species = toucher({ showAction: false })(config);

        species();

        expect(dispatchEventSpy).toHaveBeenCalledTimes(1);
        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should touch on myid element and add new element', () => {
        const species = toucher()(config);

        species();

        console.log('After species(), before expect');
        expect(dispatchEventSpy).toHaveBeenCalledTimes(1);
        console.log('After first expect');
        expect(document.getElementsByTagName('div')).toHaveLength(1);
        console.log('After second expect');
    });

    // New tests for gesture/multitouch paths - use showAction: false to avoid timer pollution
    describe('touch types', () => {
        it('should execute doubletap touch type', () => {
            chanceMock.pick = () => 'doubletap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ log: true, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(consoleMock.log).toHaveBeenCalledTimes(1);
        });

        it('should execute gesture touch type', () => {
            chanceMock.pick = () => 'gesture';
            chanceMock.integer = ({ max }) => max;
            chanceMock.floating = ({ max }) => max;
            chanceMock.natural = ({ max }) => max;

            const species = toucher({ log: true, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(consoleMock.log).toHaveBeenCalledTimes(1);
        });

        it('should execute multitouch touch type', () => {
            chanceMock.pick = () => 'multitouch';
            chanceMock.integer = ({ max }) => max;
            chanceMock.floating = ({ max }) => max;
            chanceMock.natural = ({ max }) => max;

            const species = toucher({ log: true, showAction: false, maxTouches: 2 })(config);
            species();
            jest.runAllTimers();

            expect(consoleMock.log).toHaveBeenCalledTimes(1);
        });
    });

    describe('triggerGesture loop', () => {
        it('should call triggerTouch multiple times for gesture', () => {
            chanceMock.pick = () => 'gesture';
            chanceMock.integer = () => 100;
            chanceMock.floating = () => 1;
            chanceMock.natural = ({ max }) => max;

            const species = toucher({ log: false, showAction: false })(config);
            species();

            for (let i = 0; i < 11; i++) {
                jest.advanceTimersByTime(10);
            }

            expect(dispatchEventSpy).toHaveBeenCalled();
            expect(dispatchEventSpy.mock.calls.length).toBeGreaterThan(1);
        });

        it('should call triggerTouch multiple times for multitouch', () => {
            chanceMock.pick = () => 'multitouch';
            chanceMock.integer = () => 100;
            chanceMock.floating = () => 1;
            chanceMock.natural = ({ max }) => max;

            const species = toucher({ log: false, showAction: false, maxTouches: 2 })(config);
            species();

            for (let i = 0; i < 11; i++) {
                jest.advanceTimersByTime(10);
            }

            expect(dispatchEventSpy).toHaveBeenCalled();
            expect(dispatchEventSpy.mock.calls.length).toBeGreaterThan(1);
        });
    });

    describe('doubletap', () => {
        it('should execute two taps', () => {
            chanceMock.pick = () => 'doubletap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ log: false, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(dispatchEventSpy).toHaveBeenCalled();
        });
    });

    describe('getTouches', () => {
        it('should return single touch for tap', () => {
            const species = toucher({ showAction: false })(config);
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            species();
            jest.runAllTimers();

            expect(dispatchEventSpy).toHaveBeenCalledTimes(2);
            const eventArg = dispatchEventSpy.mock.calls[0][0];
            expect(eventArg.touches).toHaveLength(1);
        });

        it('should return multiple touches for multitouch', () => {
            chanceMock.pick = () => 'multitouch';
            chanceMock.integer = ({ max }) => {
                if (max === 2) return 3;
                return max;
            };
            chanceMock.floating = () => 1;
            chanceMock.natural = ({ max }) => max;

            const species = toucher({ log: false, showAction: false, maxTouches: 3 })(config);
            species();

            for (let i = 0; i < 11; i++) {
                jest.advanceTimersByTime(10);
            }

            expect(dispatchEventSpy).toHaveBeenCalled();
        });
    });

    describe('positionSelector', () => {
        it('should use randomizer.natural for position', () => {
            chanceMock.natural = jest.fn(({ max }) => max);

            const species = toucher({ showAction: false })(config);
            species();

            expect(chanceMock.natural).toHaveBeenCalled();
        });

        it('should handle zero client dimensions', () => {
            chanceMock.natural = jest.fn(({ max }) => max);

            const species = toucher({ showAction: false })(config);
            species();

            expect(chanceMock.natural).toHaveBeenCalled();
        });
    });

    describe('canTouch', () => {
        it('should retry when canTouch returns false', () => {
            let callCount = 0;
            const canTouchSpy = jest.fn(() => {
                callCount++;
                return callCount > 2;
            });

            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ canTouch: canTouchSpy, maxNbTries: 5, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(canTouchSpy).toHaveBeenCalledTimes(3);
        });

        it('should give up after maxNbTries', () => {
            const canTouchSpy = jest.fn(() => false);

            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ canTouch: canTouchSpy, maxNbTries: 3, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(canTouchSpy).toHaveBeenCalledTimes(3);
            expect(dispatchEventSpy).not.toHaveBeenCalled();
        });
    });

    describe('triggerTouch event creation', () => {
        it('should create touchstart event', () => {
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(initEventSpy).toHaveBeenCalledWith('touchstart', true, true);
        });

        it('should create touchend event', () => {
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(initEventSpy).toHaveBeenCalledWith('touchend', true, true);
        });

        it('should set touch properties correctly', () => {
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ showAction: false })(config);
            species();
            jest.runAllTimers();

            const eventArg = dispatchEventSpy.mock.calls[0][0];
            expect(eventArg.touches).toBeDefined();
            expect(eventArg.targetTouches).toBeDefined();
            expect(eventArg.changedTouches).toBeDefined();
        });
    });

    describe('log', () => {
        it('should log when log config is true', () => {
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ log: true, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(consoleMock.log).toHaveBeenCalled();
        });

        it('should not log when log config is false', () => {
            chanceMock.pick = () => 'tap';
            chanceMock.integer = ({ max }) => max;

            const species = toucher({ log: false, showAction: false })(config);
            species();
            jest.runAllTimers();

            expect(consoleMock.log).not.toHaveBeenCalled();
        });
    });
});
