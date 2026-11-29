// Security note: the mohawk deliberately targets and clicks destructive controls
// (delete / remove / reset / logout / ...). On a real page this can destroy data
// or trigger irreversible actions. Restrict targets with a `canClick` predicate
// and/or narrow `destructivePatterns`. `confirmDialogs` will auto-accept native
// confirmation dialogs for the duration of a single attack. See SECURITY.md.
const matchesDestructive = (element, patterns) => {
    if (!element) return false;
    const text = (element.textContent || '').toLowerCase();
    const aria = ((element.getAttribute && element.getAttribute('aria-label')) || '').toLowerCase();
    return patterns.some((pattern) => {
        const needle = String(pattern).toLowerCase();
        return text.includes(needle) || aria.includes(needle);
    });
};

const getDefaultConfig = (randomizer, window) => {
    const document = window.document;
    const body = document.body;

    const defaultDestructivePatterns = ['delete', 'remove', 'reset', 'clear', 'logout', 'cancel', 'discard'];

    const defaultCanClick = (element) => {
        if (!element || typeof element.matches !== 'function') return false;
        return element.matches('button, a');
    };

    const defaultShowAction = (x, y) => {
        const mohawkSignal = document.createElement('div');
        mohawkSignal.style.zIndex = 2000;
        mohawkSignal.style.border = '3px solid crimson';
        mohawkSignal.style.width = '40px';
        mohawkSignal.style.height = '40px';
        mohawkSignal.style['box-sizing'] = 'border-box';
        mohawkSignal.style.position = 'absolute';
        mohawkSignal.style.webkitTransition = 'opacity 1s ease-out';
        mohawkSignal.style.mozTransition = 'opacity 1s ease-out';
        mohawkSignal.style.transition = 'opacity 1s ease-out';
        mohawkSignal.style.left = x - 20 + 'px';
        mohawkSignal.style.top = y - 20 + 'px';
        mohawkSignal.style.textAlign = 'center';
        mohawkSignal.style.paddingTop = '7px';
        mohawkSignal.style.color = 'crimson';
        mohawkSignal.style.fontSize = '20px';
        mohawkSignal.textContent = 'M';

        const element = body.appendChild(mohawkSignal);
        setTimeout(() => {
            body.removeChild(element);
        }, 1000);
        setTimeout(() => {
            element.style.opacity = 0;
        }, 50);
    };

    return {
        destructivePatterns: defaultDestructivePatterns,
        canClick: defaultCanClick,
        confirmDialogs: false,
        showAction: defaultShowAction,
        maxNbTries: 10,
        log: false,
    };
};

export default (userConfig = {}) =>
    ({ logger, randomizer, window }) => {
        const document = window.document;
        const config = { ...getDefaultConfig(randomizer, window), ...userConfig };

        return () => {
            let targetElement;
            let nbTries = 0;

            do {
                const candidates = document.querySelectorAll('button, a');
                if (candidates.length === 0) return;
                targetElement = randomizer.pick(candidates);
                nbTries++;
                if (nbTries > config.maxNbTries) return;
            } while (
                !targetElement ||
                !config.canClick(targetElement) ||
                !matchesDestructive(targetElement, config.destructivePatterns)
            );

            const click = () => {
                const evt = document.createEvent('MouseEvents');
                evt.initMouseEvent('click', true, true, window, 0, 0, 0, 0, 0, false, false, false, false, 0, null);
                targetElement.dispatchEvent(evt);
            };

            let realConfirm;
            if (config.confirmDialogs) {
                realConfirm = window.confirm;
                window.confirm = () => true;
            }
            try {
                click();
            } finally {
                if (config.confirmDialogs) {
                    window.confirm = realConfirm;
                }
            }

            if (typeof config.showAction === 'function') {
                const rect =
                    targetElement.getBoundingClientRect !== undefined
                        ? targetElement.getBoundingClientRect()
                        : { left: 0, top: 0 };
                config.showAction(rect.left, rect.top);
            }

            if (logger && config.log) {
                logger.log('gremlin', 'mohawk    ', 'destructive click on', targetElement);
            }
        };
    };
