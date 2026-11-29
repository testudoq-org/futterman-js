import mohawk from './mohawk';

jest.useFakeTimers('legacy');
jest.spyOn(global, 'setTimeout');

describe('mohawk', () => {
    let consoleMock;
    let chanceMock;
    let config;
    let originalConfirm;

    const makeButton = (text, aria) => {
        const button = document.createElement('button');
        button.setAttribute('id', 'myid');
        if (text !== undefined) button.textContent = text;
        if (aria !== undefined) button.setAttribute('aria-label', aria);
        document.body.appendChild(button);
        return button;
    };

    beforeEach(() => {
        consoleMock = { log: jest.fn() };
        chanceMock = {
            pick: jest.fn((arr) => arr[0]),
        };
        originalConfirm = window.confirm;

        document.body.innerHTML = '';

        config = {
            logger: consoleMock,
            randomizer: chanceMock,
            window,
        };
    });

    afterEach(() => {
        document.body.innerHTML = '';
        window.confirm = originalConfirm;
    });

    it('should log the mohawk', () => {
        const button = makeButton('Delete');
        const species = mohawk({ log: true })(config);

        species();

        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'mohawk    ', 'destructive click on', button);
    });

    it("should click a destructive button but don't show element when showAction is false", () => {
        const button = makeButton('Delete');
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = mohawk({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(1);
        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should click a destructive button and add a signal element by default', () => {
        makeButton('Reset');
        const species = mohawk()(config);

        species();

        expect(document.getElementsByTagName('div')).toHaveLength(1);
        expect(setTimeout).toHaveBeenCalledTimes(2);
    });

    it('should run the showAction timers and remove the signal element', () => {
        makeButton('Reset');
        const species = mohawk()(config);

        species();

        setTimeout.mock.calls.forEach(([fn]) => fn());

        expect(document.getElementsByTagName('div')).toHaveLength(0);
    });

    it('should match a destructive element by its text', () => {
        const button = makeButton('Remove account');
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = mohawk({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });

    it('should match a destructive element by its aria-label', () => {
        const button = makeButton('ok', 'logout');
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const species = mohawk({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });

    it('should ignore non-destructive elements and give up after maxNbTries', () => {
        const button = makeButton('Submit');
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const canClickSpy = jest.fn(() => true);
        const species = mohawk({ canClick: canClickSpy, maxNbTries: 2, showAction: false })(config);

        species();

        expect(canClickSpy).toHaveBeenCalledTimes(2);
        expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should give up after maxNbTries when canClick returns false', () => {
        const button = makeButton('Delete');
        const dispatchSpy = jest.spyOn(button, 'dispatchEvent');
        const canClickSpy = jest.fn(() => false);
        const species = mohawk({ canClick: canClickSpy, maxNbTries: 2, showAction: false })(config);

        species();

        expect(canClickSpy).toHaveBeenCalledTimes(2);
        expect(dispatchSpy).not.toHaveBeenCalled();
    });

    it('should auto-accept confirmation dialogs when confirmDialogs is true and restore the original', () => {
        const button = makeButton('Delete');
        const confirmSpy = jest.fn(() => 'original');
        window.confirm = confirmSpy;
        let confirmResult;
        button.addEventListener('click', () => {
            confirmResult = window.confirm('sure?');
        });

        const species = mohawk({ confirmDialogs: true, showAction: false })(config);
        species();

        expect(confirmResult).toBe(true);
        expect(window.confirm).toBe(confirmSpy);
    });

    it('should leave the confirmation dialog untouched when confirmDialogs is false', () => {
        const button = makeButton('Delete');
        const confirmSpy = jest.fn(() => 'original');
        window.confirm = confirmSpy;
        let confirmResult;
        button.addEventListener('click', () => {
            confirmResult = window.confirm('sure?');
        });

        const species = mohawk({ confirmDialogs: false, showAction: false })(config);
        species();

        expect(confirmResult).toBe('original');
        expect(window.confirm).toBe(confirmSpy);
    });

    it('should return early when there is no button or link', () => {
        document.body.innerHTML = '';
        const species = mohawk({ showAction: false })(config);

        species();

        expect(chanceMock.pick).not.toHaveBeenCalled();
    });
});
