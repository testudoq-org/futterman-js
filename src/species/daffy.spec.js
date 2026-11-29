import daffy from './daffy';

jest.useFakeTimers('legacy');

describe('daffy', () => {
    let consoleMock;
    let chanceMock;
    let config;

    const makeInput = (type) => {
        const input = document.createElement('input');
        if (type) input.setAttribute('type', type);
        input.setAttribute('id', 'myid');
        document.body.appendChild(input);
        return input;
    };

    beforeEach(() => {
        consoleMock = { log: jest.fn() };
        chanceMock = {
            integer: ({ max }) => max,
            character: () => 'x',
            pick: jest.fn((arr) => arr[0]),
        };

        document.body.innerHTML = '';

        config = {
            logger: consoleMock,
            randomizer: chanceMock,
            window,
        };
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    it('should log the daffy', () => {
        const input = makeInput('text');
        const species = daffy({ log: true, maxLength: 3 })(config);

        species();

        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'daffy     ', 'xxx', 'in', input);
    });

    it("should fill chaos but don't show element when showAction is false", () => {
        const input = makeInput('text');
        const species = daffy({ showAction: false, maxLength: 3 })(config);

        species();

        expect(input.value).toBe('xxx');
        expect(input.style.border).toBe('');
    });

    it('should fill chaos and show a gold border by default', () => {
        const input = makeInput('text');
        const species = daffy({ maxLength: 3 })(config);

        species();

        expect(input.value).toBe('xxx');
        expect(input.style.border).toBe('1px solid gold');
    });

    it('should run the showAction timer and restore the border', () => {
        const input = makeInput('text');
        const species = daffy({ maxLength: 3 })(config);

        species();

        jest.runAllTimers();

        expect(input.style.border).toBe('');
    });

    it('should update the value tracker when the element has one', () => {
        const input = makeInput('text');
        input._valueTracker = { setValue: jest.fn() };
        const species = daffy({ showAction: false, maxLength: 3 })(config);

        species();

        expect(input._valueTracker.setValue).toHaveBeenCalled();
    });

    it('should cap the chaos string at maxLength', () => {
        const input = makeInput('text');
        const species = daffy({ showAction: false, maxLength: 5 })(config);

        species();

        expect(input.value).toHaveLength(5);
    });

    it('should include the emoji charset by default', () => {
        makeInput('text');
        const species = daffy({ showAction: false, maxLength: 2 })(config);

        species();

        const charsetsArg = chanceMock.pick.mock.calls.map((c) => c[0]).find((a) => Array.isArray(a));
        expect(charsetsArg.some((pool) => pool.includes('\uD83D\uDE00'))).toBe(true);
    });

    it('should exclude the emoji charset when includeEmoji is false', () => {
        makeInput('text');
        const species = daffy({ showAction: false, maxLength: 2, includeEmoji: false })(config);

        species();

        const charsetsArg = chanceMock.pick.mock.calls.map((c) => c[0]).find((a) => Array.isArray(a));
        expect(charsetsArg.some((pool) => pool.includes('\uD83D\uDE00'))).toBe(false);
    });

    it('should select an unexpected option for a select element', () => {
        const select = document.createElement('select');
        const option1 = document.createElement('option');
        option1.value = 'opt1';
        const option2 = document.createElement('option');
        option2.value = 'opt2';
        select.appendChild(option1);
        select.appendChild(option2);
        document.body.appendChild(select);

        const species = daffy({ showAction: false })(config);
        species();

        expect(option1.selected).toBe(true);
        expect(option2.selected).toBe(false);
    });

    it('should toggle a checkbox an odd number of times', () => {
        const checkbox = makeInput('checkbox');
        const dispatchSpy = jest.spyOn(checkbox, 'dispatchEvent');
        const species = daffy({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });

    it('should give up after maxNbTries when canFillElement returns false', () => {
        const input = makeInput('text');
        const canFillElementSpy = jest.fn(() => false);
        const species = daffy({ canFillElement: canFillElementSpy, maxNbTries: 2, showAction: false })(config);

        species();

        expect(canFillElementSpy).toHaveBeenCalledTimes(2);
        expect(input.value).toBe('');
    });

    it('should return early when there is no fillable field', () => {
        document.body.innerHTML = '';
        const species = daffy({ showAction: false })(config);

        species();

        expect(chanceMock.pick).not.toHaveBeenCalled();
    });

    it('should toggle a radio an odd number of times', () => {
        const radio = makeInput('radio');
        const dispatchSpy = jest.spyOn(radio, 'dispatchEvent');
        const species = daffy({ showAction: false })(config);

        species();

        expect(dispatchSpy).toHaveBeenCalledTimes(1);
    });

    it('should do nothing for a select with no options', () => {
        const select = document.createElement('select');
        document.body.appendChild(select);
        const species = daffy({ showAction: false })(config);

        expect(() => species()).not.toThrow();
        expect(select.value).toBe('');
    });

    it('should cap the chaos string at a maxLength of one', () => {
        const input = makeInput('text');
        const species = daffy({ showAction: false, maxLength: 1 })(config);

        species();

        expect(input.value).toHaveLength(1);
    });
});
