const getDefaultConfig = (randomizer, window) => {
    const document = window.document;
    const body = document.body;

    const defaultPreferInteractive = (element) => {
        if (!element || typeof element.matches !== 'function') return false;
        return element.matches('a, button, input, select, textarea, [role="button"], [onclick], [tabindex]');
    };

    const defaultShowAction = (x, y) => {
        const stripeSignal = document.createElement('div');
        stripeSignal.style.zIndex = 2000;
        stripeSignal.style.border = '3px solid purple';
        // todo clean chrome/mozilla hack
        stripeSignal.style['border-radius'] = '50%'; // Chrome
        stripeSignal.style.borderRadius = '50%'; // Mozilla
        stripeSignal.style.width = '40px';
        stripeSignal.style.height = '40px';
        stripeSignal.style['box-sizing'] = 'border-box';
        stripeSignal.style.position = 'absolute';
        stripeSignal.style.webkitTransition = 'opacity 1s ease-out';
        stripeSignal.style.mozTransition = 'opacity 1s ease-out';
        stripeSignal.style.transition = 'opacity 1s ease-out';
        stripeSignal.style.left = x - 20 + 'px';
        stripeSignal.style.top = y - 20 + 'px';
        stripeSignal.style.textAlign = 'center';
        stripeSignal.style.paddingTop = '7px';
        stripeSignal.style.color = 'purple';
        stripeSignal.style.fontSize = '20px';
        stripeSignal.textContent = 'S';

        const element = body.appendChild(stripeSignal);
        setTimeout(() => {
            body.removeChild(element);
        }, 1000);
        setTimeout(() => {
            element.style.opacity = 0;
        }, 50);
    };

    return {
        maxActionsPerAttack: 3,
        preferInteractive: defaultPreferInteractive,
        showAction: defaultShowAction,
        maxNbTries: 10,
        log: false,
    };
};

export default (userConfig = {}) =>
    ({ logger, randomizer, window }) => {
        const document = window.document;
        const config = { ...getDefaultConfig(randomizer, window), ...userConfig };

        const triggerClick = (element) => {
            const evt = document.createEvent('MouseEvents');
            evt.initMouseEvent('click', true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
            element.dispatchEvent(evt);
            return 'click';
        };

        const triggerFill = (element) => {
            const character = randomizer.character();
            const newValue = (element.value || '') + character;
            element.value = newValue;
            const event = new window.Event('input', { bubbles: true });
            element.dispatchEvent(event);
            return 'fill';
        };

        const triggerScroll = () => {
            const documentElement = document.documentElement;
            const x = randomizer.natural({ max: Math.max(0, documentElement.clientWidth - 1) });
            const y = randomizer.natural({ max: Math.max(0, documentElement.clientHeight - 1) });
            window.scrollTo(x, y);
            return 'scroll';
        };

        const triggerType = (element) => {
            const key = randomizer.natural({ min: 3, max: 254 });
            const keyboardEvent = document.createEvent('Events');
            keyboardEvent.initEvent('keypress', true, true);
            keyboardEvent.keyCode = key;
            keyboardEvent.which = key;
            if (element.dispatchEvent) {
                element.dispatchEvent(keyboardEvent);
            }
            return 'type';
        };

        return () => {
            let targetElement;
            let nbTries = 0;

            do {
                const candidates = document.querySelectorAll(
                    'a, button, input, select, textarea, [role="button"], [onclick], [tabindex]',
                );
                if (candidates.length === 0) return;
                targetElement = randomizer.pick(candidates);
                nbTries++;
                if (nbTries > config.maxNbTries) return;
            } while (!targetElement || !config.preferInteractive(targetElement));

            const nbActions = randomizer.integer({ min: 2, max: config.maxActionsPerAttack });
            const performed = [];

            // one bound micro-action list: click / fill / scroll / type
            const microActions = [
                () => triggerClick(targetElement),
                () => triggerFill(targetElement),
                () => triggerScroll(),
                () => triggerType(targetElement),
            ];

            for (let i = 0; i < nbActions; i++) {
                const action = randomizer.pick(microActions);
                performed.push(action());
            }

            if (typeof config.showAction === 'function') {
                const rect =
                    targetElement && targetElement.getBoundingClientRect
                        ? targetElement.getBoundingClientRect()
                        : { left: 0, top: 0 };
                config.showAction(rect.left, rect.top);
            }

            if (logger && config.log) {
                logger.log('gremlin', 'stripe    ', performed.join(','), 'on', targetElement);
            }
        };
    };
