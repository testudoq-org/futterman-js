const getDefaultConfig = () => {
    // Pools of "wrong" characters: non-ASCII, RTL, zero-width, control, emoji.
    const defaultChaosCharsets = {
        nonAscii: 'áéíóúñü\u00e9\u00e8\u00ea',
        rtl: '\u0623\u0628\u062c\u062f\u0647\u0648\u0632',
        zeroWidth: '\u200B\u200C\u200D\uFEFF',
        control: '\u0000\u0001\u0002\u0003\u001F',
        emoji: '\uD83D\uDE00\uD83D\uDE0E\uD83C\uDF89\uD83D\uDC1B\uD83C\uDF7E',
    };

    const defaultShowAction = (element) => {
        if (typeof element.attributes['data-old-border'] === 'undefined') {
            element.attributes['data-old-border'] = element.style.border;
        }

        const oldBorder = element.attributes['data-old-border'];
        element.style.border = '1px solid gold';

        setTimeout(() => {
            element.style.border = oldBorder;
        }, 500);
    };

    const defaultCanFillElement = () => {
        return true;
    };

    return {
        chaosCharsets: defaultChaosCharsets,
        maxLength: 50,
        includeEmoji: true,
        canFillElement: defaultCanFillElement,
        showAction: defaultShowAction,
        maxNbTries: 10,
        log: false,
    };
};

export default (userConfig = {}) =>
    ({ logger, randomizer, window }) => {
        const document = window.document;
        const config = { ...getDefaultConfig(randomizer, window), ...userConfig };

        /**
         * Hacky function to trigger react, angular & vue.js onChange on input
         * (mirrors formFiller so chaotic input is observed by frameworks).
         */
        const triggerSimulatedOnChange = (element, newValue, prototype) => {
            const lastValue = element.value;
            element.value = newValue;

            const nativeInputValueSetter = Object.getOwnPropertyDescriptor(prototype, 'value').set;
            nativeInputValueSetter.call(element, newValue);
            const event = new window.Event('input', { bubbles: true });

            // React 15
            event.simulated = true;
            // React >= 16
            let tracker = element._valueTracker;
            if (tracker) {
                tracker.setValue(lastValue);
            }
            element.dispatchEvent(event);
        };

        const buildChaosString = () => {
            const charsets = Object.entries(config.chaosCharsets)
                .filter(([name, pool]) => pool && (config.includeEmoji || name !== 'emoji'))
                .map(([, pool]) => pool);
            if (charsets.length === 0) return '';

            const length = randomizer.integer({ min: 1, max: config.maxLength });
            let result = '';
            for (let i = 0; i < length; i++) {
                const pool = randomizer.pick(charsets);
                result += randomizer.character({ pool });
            }
            return result;
        };

        const fillChaos = (element) => {
            const chaos = buildChaosString();
            const prototype =
                element.tagName === 'TEXTAREA'
                    ? window.HTMLTextAreaElement.prototype
                    : window.HTMLInputElement.prototype;
            triggerSimulatedOnChange(element, chaos, prototype);
            return chaos;
        };

        const selectUnexpected = (element) => {
            const options = element.querySelectorAll('option');
            if (options.length === 0) return;
            const randomOption = randomizer.pick(options);
            options.forEach((option) => {
                option.selected = option.value === randomOption.value;
            });
        };

        const toggleOdd = (element) => {
            const times = randomizer.pick([1, 3, 5]);
            for (let i = 0; i < times; i++) {
                const evt = document.createEvent('MouseEvents');
                evt.initMouseEvent('click', true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
                element.dispatchEvent(evt);
            }
        };

        return () => {
            let element;
            let nbTries = 0;

            do {
                const fields = document.querySelectorAll(
                    'input[type="text"], textarea, input:not([type]), select, input[type="checkbox"], input[type="radio"]',
                );
                if (fields.length === 0) return;
                element = randomizer.pick(fields);
                nbTries++;
                if (nbTries > config.maxNbTries) return;
            } while (!element || !config.canFillElement(element));

            const type = (element.getAttribute('type') || '').toLowerCase();
            let detail;

            if (element.tagName === 'SELECT') {
                selectUnexpected(element);
                detail = 'select';
            } else if (type === 'checkbox' || type === 'radio') {
                toggleOdd(element);
                detail = 'toggle';
            } else {
                detail = fillChaos(element);
            }

            if (typeof config.showAction === 'function') {
                config.showAction(element);
            }

            if (logger && config.log) {
                logger.log('gremlin', 'daffy     ', detail, 'in', element);
            }
        };
    };
