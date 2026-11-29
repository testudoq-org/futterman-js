import gizmo from './gizmo';

jest.useFakeTimers('legacy');
jest.spyOn(global, 'setTimeout');

describe('gizmo', () => {
    let config;
    let stopMock;
    let consoleErrorSpy;
    let windowErrorSpy = jest.fn();

    beforeEach(() => {
        stopMock = jest.fn();
        consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
        window.onerror = windowErrorSpy;
        config = {
            logger: console,
            stop: stopMock,
            window,
        };
    });

    it('should call console.error with right args', () => {
        const mogwais = gizmo()(config);

        mogwais();

        console.error('first error');

        expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
        expect(consoleErrorSpy).toHaveBeenCalledWith('first error');
    });

    it('should call window.error with right args', () => {
        const mogwais = gizmo()(config);

        mogwais();

        window.onerror('first error', 'https://foo.bar', 10);

        expect(windowErrorSpy).toHaveBeenCalledTimes(1);
        expect(windowErrorSpy).toHaveBeenCalledWith('first error', 'https://foo.bar', 10);
    });

    it('should call stop when maxErrors is reached', () => {
        const mogwais = gizmo({ maxErrors: 2 })(config);

        mogwais();

        console.error('first error');
        console.error('second', 'error');

        expect(consoleErrorSpy).toHaveBeenCalledTimes(2);
        expect(consoleErrorSpy).toHaveBeenNthCalledWith(1, 'first error');
        expect(consoleErrorSpy).toHaveBeenNthCalledWith(2, 'second', 'error');

        expect(stopMock).toHaveBeenCalledTimes(1);

        expect(setTimeout).toHaveBeenCalledTimes(1);
        expect(setTimeout).toHaveBeenLastCalledWith(expect.any(Function), 4);
    });

    it('COV-06: gizmo stops without logger and does not throw', () => {
        const noLoggerConfig = {
            stop: stopMock,
            window,
        };

        const mogwais = gizmo({ maxErrors: 2 })(noLoggerConfig);

        expect(() => {
            mogwais();
            console.error('first error');
            console.error('second', 'error');
        }).not.toThrow();

        expect(stopMock).toHaveBeenCalledTimes(1);
    });

    it('COV-06: gizmo warns via logger after maxErrors once the timer callback fires', () => {
        const logger = { warn: jest.fn() };
        const loggerConfig = {
            logger,
            stop: stopMock,
            window,
        };

        const mogwais = gizmo({ maxErrors: 2 })(loggerConfig);

        mogwais();

        console.error('first error');
        console.error('second', 'error');

        expect(stopMock).toHaveBeenCalledTimes(1);
        expect(setTimeout).toHaveBeenCalledTimes(1);
        expect(setTimeout).toHaveBeenLastCalledWith(expect.any(Function), 4);

        const timerCallback = setTimeout.mock.calls[0][0];
        timerCallback();

        expect(logger.warn).toHaveBeenCalledTimes(1);
        expect(logger.warn).toHaveBeenCalledWith('mogwai ', 'gizmo     ', 'stopped test execution after ', 2, 'errors');
    });

    it('COV-06: gizmo cleanUp restores window.onerror and console.error', () => {
        const mogwais = gizmo()(config);

        mogwais();

        const restored = mogwais.cleanUp();

        expect(restored).toBe(mogwais);
        expect(window.onerror).toBe(windowErrorSpy);
        expect(typeof console.error).toBe('function');
    });
});
