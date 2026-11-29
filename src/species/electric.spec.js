import electric from './electric';

jest.useFakeTimers('legacy');
jest.spyOn(global, 'setTimeout');

describe('electric', () => {
    let consoleMock;
    let chanceMock;
    let config;
    let button;

    beforeEach(() => {
        consoleMock = { log: jest.fn() };
        chanceMock = {
            pick: jest.fn((arr) => arr[0]),
        };

        document.body.innerHTML = '';
        button = document.createElement('button');
        button.setAttribute('id', 'myid');
        document.body.appendChild(button);

        config = {
            logger: consoleMock,
            randomizer: chanceMock,
            window,
        };
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('should log the electric', () => {
        const species = electric({ log: true, eventsPerBurst: 2, burstCount: 3 })(config);

        species();

        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'electric  ', 3, 'bursts of', 2, 'events');
    });

    it("should fire events but don't show element when showAction is false", () => {
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ showAction: false, eventsPerBurst: 2, burstCount: 3 })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(6);
        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should fire events and add a signal element by default', () => {
        const species = electric({ eventsPerBurst: 1, burstCount: 1 })(config);

        species();

        expect(document.getElementsByTagName('div')).toHaveLength(1);
        expect(setTimeout).toHaveBeenCalledTimes(2);
    });

    it('should run the showAction timers and remove the signal element', () => {
        const species = electric({ eventsPerBurst: 1, burstCount: 1 })(config);

        species();

        setTimeout.mock.calls.forEach(([fn]) => fn());

        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should dispatch resize events on the window', () => {
        const windowSpy = jest.spyOn(window, 'dispatchEvent');
        const buttonSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ eventTypes: ['resize'], eventsPerBurst: 2, burstCount: 2, showAction: false })(
            config,
        );

        species();

        expect(windowSpy).toHaveBeenCalledTimes(4);
        expect(buttonSpy).not.toHaveBeenCalled();
        windowSpy.mockRestore();
    });

    it('should dispatch visibilitychange events on the document', () => {
        const documentSpy = jest.spyOn(document, 'dispatchEvent');
        const species = electric({
            eventTypes: ['visibilitychange'],
            eventsPerBurst: 3,
            burstCount: 1,
            showAction: false,
        })(config);

        species();

        expect(documentSpy).toHaveBeenCalledTimes(3);
        documentSpy.mockRestore();
    });

    it('should return early when there is no target element', () => {
        document.body.innerHTML = '';
        const species = electric({ showAction: false })(config);

        species();

        expect(chanceMock.pick).not.toHaveBeenCalled();
    });

    it('should return early when canFire rejects every target', () => {
        const canFireSpy = jest.fn(() => false);
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ canFire: canFireSpy, showAction: false })(config);

        species();

        expect(canFireSpy).toHaveBeenCalledTimes(1);
        expect(dispatchSpy).not.toHaveBeenCalled();
        expect(chanceMock.pick).not.toHaveBeenCalled();
    });

    it('should fire events at targets accepted by canFire', () => {
        const canFireSpy = jest.fn(() => true);
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ canFire: canFireSpy, eventsPerBurst: 2, burstCount: 1, showAction: false })(config);

        species();

        expect(canFireSpy).toHaveBeenCalledTimes(1);
        expect(dispatchSpy).toHaveBeenCalledTimes(2);
    });

    it('should dispatch no events when eventsPerBurst is zero', () => {
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ eventsPerBurst: 0, burstCount: 3, showAction: false })(config);

        species();

        expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should dispatch a keydown event subset on the target element', () => {
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = electric({ eventTypes: ['keydown'], eventsPerBurst: 2, burstCount: 2, showAction: false })(
            config,
        );

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(4);
    });
});
