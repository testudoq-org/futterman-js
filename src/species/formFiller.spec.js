import formFiller from './formFiller';

jest.useFakeTimers('legacy');

describe('formFiller', () => {
    let consoleMock;
    let chanceMock;
    let config;

    beforeEach(() => {
        jest.useFakeTimers('legacy');

        consoleMock = { log: jest.fn() };
        chanceMock = {
            character: jest.fn(() => 'x'),
            email: jest.fn(() => 'test@example.com'),
            pick: jest.fn((arr) => arr[0]),
            natural: jest.fn(({ max }) => max),
        };

        config = {
            logger: consoleMock,
            randomizer: chanceMock,
            window,
        };

        consoleMock.log.mockClear();
        chanceMock.character.mockClear();
        chanceMock.email.mockClear();
        chanceMock.pick.mockClear();
        chanceMock.natural.mockClear();
    });

    afterEach(() => {
        document.body.innerHTML = '';
    });

    // Existing tests
    it('should log the formFiller', () => {
        const inputText = document.createElement('input');
        inputText.setAttribute('type', 'text');
        inputText.setAttribute('id', 'myid');
        document.body.appendChild(inputText);

        const species = formFiller({ log: true })(config);
        species();

        expect(consoleMock.log).toHaveBeenCalledTimes(1);
        expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'formFiller', 'input', 'x', 'in', inputText);
    });

    it("should fill element but don't show element", () => {
        const inputText = document.createElement('input');
        inputText.setAttribute('type', 'text');
        inputText.setAttribute('id', 'myid');
        document.body.appendChild(inputText);

        const species = formFiller({ showAction: false })(config);
        species();

        expect(inputText.value).toBe('x');
    });

    it("should try to fill twice on element but can't fill at the end", () => {
        const inputText = document.createElement('input');
        inputText.setAttribute('type', 'text');
        inputText.setAttribute('id', 'myid');
        document.body.appendChild(inputText);

        const canFillElementSpy = jest.fn(() => false);
        const species = formFiller({ canFillElement: canFillElementSpy, maxNbTries: 2 })(config);
        species();

        expect(canFillElementSpy).toHaveBeenCalledTimes(2);
        expect(inputText.value).toBe('');
    });

    it('should fill element and add new element', () => {
        const inputText = document.createElement('input');
        inputText.setAttribute('type', 'text');
        inputText.setAttribute('id', 'myid');
        document.body.appendChild(inputText);

        const species = formFiller()(config);
        species();

        expect(inputText.value).toBe('x');
    });

    // New tests for extended element types
    describe('fillTextAreaElement', () => {
        it('should fill textarea element', () => {
            const textarea = document.createElement('textarea');
            textarea.setAttribute('id', 'mytextarea');
            textarea.value = 'initial';
            document.body.appendChild(textarea);

            chanceMock.pick.mockReturnValue(textarea);
            chanceMock.character.mockReturnValue('y');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(textarea.value).toBe('initialy');
            expect(chanceMock.character).toHaveBeenCalled();
        });
    });

    describe('fillNumberElement', () => {
        it('should fill number input with digit', () => {
            const inputNumber = document.createElement('input');
            inputNumber.setAttribute('type', 'number');
            inputNumber.setAttribute('id', 'mynumber');
            inputNumber.value = '123';
            document.body.appendChild(inputNumber);

            chanceMock.pick.mockReturnValue(inputNumber);
            chanceMock.character.mockReturnValue('4');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputNumber.value).toBe('1234');
            expect(chanceMock.character).toHaveBeenCalledWith({ pool: '0123456789' });
        });
    });

    describe('fillSelect', () => {
        it('should select random option', () => {
            const select = document.createElement('select');
            select.setAttribute('id', 'myselect');
            const option1 = document.createElement('option');
            option1.value = 'opt1';
            option1.textContent = 'Option 1';
            const option2 = document.createElement('option');
            option2.value = 'opt2';
            option2.textContent = 'Option 2';
            select.appendChild(option1);
            select.appendChild(option2);
            document.body.appendChild(select);

            chanceMock.pick
                .mockReturnValueOnce(select) // First call: pick the select element
                .mockReturnValueOnce(option2); // Second call: pick the option

            const species = formFiller({ showAction: false })(config);
            species();

            expect(option1.selected).toBe(false);
            expect(option2.selected).toBe(true);
        });

        it('should do nothing for select with no options', () => {
            const select = document.createElement('select');
            select.setAttribute('id', 'emptyselect');
            document.body.appendChild(select);

            chanceMock.pick.mockReturnValue(select);

            const species = formFiller({ showAction: false })(config);
            species();

            expect(select.querySelectorAll('option').length).toBe(0);
        });
    });

    describe('fillRadio', () => {
        it('should click radio input', () => {
            const inputRadio = document.createElement('input');
            inputRadio.setAttribute('type', 'radio');
            inputRadio.setAttribute('id', 'myradio');
            inputRadio.value = 'radio-value';
            document.body.appendChild(inputRadio);

            const dispatchEventSpy = jest.fn();
            inputRadio.dispatchEvent = dispatchEventSpy;

            chanceMock.pick.mockReturnValue(inputRadio);

            const species = formFiller({ showAction: false })(config);
            species();

            expect(dispatchEventSpy).toHaveBeenCalled();
            const event = dispatchEventSpy.mock.calls[0][0];
            expect(event.type).toBe('click');
        });
    });

    describe('fillCheckbox', () => {
        it('should click checkbox input', () => {
            const inputCheckbox = document.createElement('input');
            inputCheckbox.setAttribute('type', 'checkbox');
            inputCheckbox.setAttribute('id', 'mycheckbox');
            inputCheckbox.value = 'checkbox-value';
            document.body.appendChild(inputCheckbox);

            const dispatchEventSpy = jest.fn();
            inputCheckbox.dispatchEvent = dispatchEventSpy;

            chanceMock.pick.mockReturnValue(inputCheckbox);

            const species = formFiller({ showAction: false })(config);
            species();

            expect(dispatchEventSpy).toHaveBeenCalled();
            const event = dispatchEventSpy.mock.calls[0][0];
            expect(event.type).toBe('click');
        });
    });

    describe('fillEmail', () => {
        it('should fill email input', () => {
            const inputEmail = document.createElement('input');
            inputEmail.setAttribute('type', 'email');
            inputEmail.setAttribute('id', 'myemail');
            inputEmail.value = '';
            document.body.appendChild(inputEmail);

            chanceMock.pick.mockReturnValue(inputEmail);
            chanceMock.email.mockReturnValue('new@example.com');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputEmail.value).toBe('new@example.com');
            expect(chanceMock.email).toHaveBeenCalled();
        });
    });

    describe('fillTextElement for input:not([type])', () => {
        it('should fill input without type attribute', () => {
            const inputNoType = document.createElement('input');
            inputNoType.setAttribute('id', 'mynotype');
            inputNoType.value = 'start';
            document.body.appendChild(inputNoType);

            chanceMock.pick.mockReturnValue(inputNoType);
            chanceMock.character.mockReturnValue('z');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputNoType.value).toBe('startz');
            expect(chanceMock.character).toHaveBeenCalled();
        });
    });

    describe('fillPasswordElement', () => {
        it('should fill password input (uses fillTextElement)', () => {
            const inputPassword = document.createElement('input');
            inputPassword.setAttribute('type', 'password');
            inputPassword.setAttribute('id', 'mypassword');
            inputPassword.value = 'secret';
            document.body.appendChild(inputPassword);

            chanceMock.pick.mockReturnValue(inputPassword);
            chanceMock.character.mockReturnValue('p');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputPassword.value).toBe('secretp');
            expect(chanceMock.character).toHaveBeenCalled();
        });
    });

    describe('element selection', () => {
        it('should pick random element from matching elements', () => {
            const input1 = document.createElement('input');
            input1.setAttribute('type', 'text');
            input1.setAttribute('id', 'input1');
            const input2 = document.createElement('input');
            input2.setAttribute('type', 'text');
            input2.setAttribute('id', 'input2');
            document.body.appendChild(input1);
            document.body.appendChild(input2);

            chanceMock.pick.mockReturnValue(input2);

            const species = formFiller({ showAction: false })(config);
            species();

            expect(input1.value).toBe('');
            expect(input2.value).toBe('x');
            expect(chanceMock.pick).toHaveBeenCalled();
        });

        it('should return early if no matching elements', () => {
            // No form elements in body
            const species = formFiller({ showAction: false })(config);
            species();

            // Should not throw
            expect(chanceMock.pick).not.toHaveBeenCalled();
        });

        it('should retry up to maxNbTries when canFillElement returns false', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            let callCount = 0;
            const canFillElementSpy = jest.fn(() => {
                callCount++;
                return callCount > 2;
            });

            chanceMock.pick.mockReturnValue(inputText);

            const species = formFiller({ canFillElement: canFillElementSpy, maxNbTries: 5 })(config);
            species();

            expect(canFillElementSpy).toHaveBeenCalledTimes(3);
            expect(inputText.value).toBe('x');
        });

        it('should give up after maxNbTries', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            const canFillElementSpy = jest.fn(() => false);
            chanceMock.pick.mockReturnValue(inputText);

            const species = formFiller({ canFillElement: canFillElementSpy, maxNbTries: 3 })(config);
            species();

            expect(canFillElementSpy).toHaveBeenCalledTimes(3);
            expect(inputText.value).toBe('');
        });
    });

    describe('showAction', () => {
        it('should add red border to filled element', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            const species = formFiller()(config);
            species();

            expect(inputText.style.border).toBe('1px solid red');
        });

        it('should restore original border after 500ms', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            inputText.style.border = '2px solid blue';
            document.body.appendChild(inputText);

            const species = formFiller()(config);
            species();
            jest.advanceTimersByTime(500);

            expect(inputText.style.border).toBe('2px solid blue');
        });

        it('should not modify border when showAction is false', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputText.style.border).toBe('');
        });
    });

    describe('triggerSimulatedOnChange', () => {
        it('should dispatch input event with simulated flag', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            inputText.value = 'old';
            document.body.appendChild(inputText);

            const dispatchEventSpy = jest.fn();
            inputText.dispatchEvent = dispatchEventSpy;

            chanceMock.pick.mockReturnValue(inputText);
            chanceMock.character.mockReturnValue('x');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(dispatchEventSpy).toHaveBeenCalled();
            const event = dispatchEventSpy.mock.calls[0][0];
            expect(event.type).toBe('input');
            expect(event.bubbles).toBe(true);
            expect(event.simulated).toBe(true);
        });

        it('should set _valueTracker for React 16+', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            inputText.value = 'old';
            inputText._valueTracker = { setValue: jest.fn() };
            document.body.appendChild(inputText);

            chanceMock.pick.mockReturnValue(inputText);
            chanceMock.character.mockReturnValue('x');

            const species = formFiller({ showAction: false })(config);
            species();

            expect(inputText._valueTracker.setValue).toHaveBeenCalledWith('old');
        });
    });

    describe('log', () => {
        it('should log when log config is true', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            chanceMock.pick.mockReturnValue(inputText);
            chanceMock.character.mockReturnValue('x');

            const species = formFiller({ log: true })(config);
            species();

            expect(consoleMock.log).toHaveBeenCalledWith('gremlin', 'formFiller', 'input', 'x', 'in', inputText);
        });

        it('should not log when log config is false', () => {
            const inputText = document.createElement('input');
            inputText.setAttribute('type', 'text');
            inputText.setAttribute('id', 'myid');
            document.body.appendChild(inputText);

            chanceMock.pick.mockReturnValue(inputText);
            chanceMock.character.mockReturnValue('x');

            const species = formFiller({ log: false })(config);
            species();

            expect(consoleMock.log).not.toHaveBeenCalled();
        });
    });
});
