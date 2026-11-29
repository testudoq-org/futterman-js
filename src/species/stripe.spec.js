import stripe from './stripe';

jest.useFakeTimers('legacy');
jest.spyOn(global, 'setTimeout');

describe('stripe', () => {
    let consoleMock;
    let chanceMock;
    let config;
    let button;

    beforeEach(() => {
        consoleMock = { log: jest.fn() };
        chanceMock = {
            integer: ({ max }) => max,
            natural: ({ max }) => max,
            character: () => 'x',
            pick: jest.fn((arr) => arr[0]),
        };

        document.body.innerHTML = '';
        button = document.createElement('button');
        button.setAttribute('id', 'myid');
        button.textContent = 'go';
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

    it('should log the stripe', () => {
        const species = stripe({ log: true })(config);

        species();

        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'stripe    ', 'click,click,click', 'on', button);
    });

    it("should attack but don't show element when showAction is false", () => {
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = stripe({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(3);
        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should attack and add a signal element by default', () => {
        const species = stripe()(config);

        species();

        expect(document.getElementsByTagName('div')).toHaveLength(1);
        expect(setTimeout).toHaveBeenCalledTimes(2);
        expect(setTimeout).toHaveBeenNthCalledWith(1, expect.any(Function), 1000);
        expect(setTimeout).toHaveBeenNthCalledWith(2, expect.any(Function), 50);
    });

    it('should run the showAction timers and remove the signal element', () => {
        const species = stripe()(config);

        species();

        setTimeout.mock.calls.forEach(([fn]) => fn());

        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should perform maxActionsPerAttack micro-actions', () => {
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = stripe({ maxActionsPerAttack: 4, showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(4);
    });

    it('should perform at least two micro-actions', () => {
        chanceMock.integer = ({ min }) => min;
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = stripe({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(2);
    });

    it('should give up after maxNbTries when preferInteractive returns false', () => {
        const preferInteractiveSpy = jest.fn(() => false);
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = stripe({ preferInteractive: preferInteractiveSpy, maxNbTries: 2, showAction: false })(config);

        species();

        expect(preferInteractiveSpy).toHaveBeenCalledTimes(2);
        expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should return early when there is no interactive element', () => {
        document.body.innerHTML = '';
        const species = stripe({ showAction: false })(config);

        species();

        expect(chanceMock.pick).not.toHaveBeenCalled();
    });

    // Force a specific micro-action branch: the action list is the only
    // 4-element array of functions passed to pick().
    const pickAction = (index) => (arr) => {
        if (Array.isArray(arr) && arr.length === 4 && typeof arr[0] === 'function') return arr[index];
        return arr[0];
    };

    it('should fill the target element when the fill micro-action is chosen', () => {
        chanceMock.pick = pickAction(1);
        const species = stripe({ showAction: false, maxActionsPerAttack: 3 })(config);

        species();

        expect(button.value).toBe('xxx');
    });

    it('should scroll the window when the scroll micro-action is chosen', () => {
        chanceMock.pick = pickAction(2);
        const scrollSpy = jest.fn();
        Object.defineProperty(window, 'scrollTo', { value: scrollSpy, writable: true });
        const species = stripe({ showAction: false, maxActionsPerAttack: 3 })(config);

        species();

        expect(scrollSpy).toHaveBeenCalledTimes(3);
    });

    it('should type on the target element when the type micro-action is chosen', () => {
        chanceMock.pick = pickAction(3);
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = stripe({ showAction: false, maxActionsPerAttack: 3 })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(3);
    });
});
