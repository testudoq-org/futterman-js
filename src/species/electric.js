const getDefaultConfig = (randomizer, window) => {
    const document = window.document;
    const body = document.body;

    const defaultEventTypes = [
        'pointerdown',
        'pointerup',
        'keydown',
        'keyup',
        'focus',
        'blur',
        'resize',
        'visibilitychange',
    ];

    const defaultTargetSelector = 'a, button, input, select, textarea, [role="button"], [onclick], [tabindex]';

    // Predicate gate for which elements may be targeted by the event storm.
    const defaultCanFire = () => {
        return true;
    };

    const defaultShowAction = () => {
        const documentElement = document.documentElement;
        const x = Math.floor((documentElement.clientWidth || 0) / 2);
        const y = Math.floor((documentElement.clientHeight || 0) / 2);

        const electricSignal = document.createElement('div');
        electricSignal.style.zIndex = 2000;
        electricSignal.style.border = '3px solid cyan';
        electricSignal.style['border-radius'] = '50%'; // Chrome
        electricSignal.style.borderRadius = '50%'; // Mozilla
        electricSignal.style.width = '40px';
        electricSignal.style.height = '40px';
        electricSignal.style['box-sizing'] = 'border-box';
        electricSignal.style.position = 'absolute';
        electricSignal.style.webkitTransition = 'opacity 1s ease-out';
        electricSignal.style.mozTransition = 'opacity 1s ease-out';
        electricSignal.style.transition = 'opacity 1s ease-out';
        electricSignal.style.left = x - 20 + 'px';
        electricSignal.style.top = y - 20 + 'px';
        electricSignal.style.textAlign = 'center';
        electricSignal.style.paddingTop = '7px';
        electricSignal.style.color = 'cyan';
        electricSignal.style.fontSize = '20px';
        electricSignal.textContent = 'E';

        const element = body.appendChild(electricSignal);
        setTimeout(() => {
            body.removeChild(element);
        }, 1000);
        setTimeout(() => {
            element.style.opacity = 0;
        }, 50);
    };

    return {
        eventsPerBurst: 5,
        burstCount: 3,
        eventTypes: defaultEventTypes,
        targetSelector: defaultTargetSelector,
        canFire: defaultCanFire,
        showAction: defaultShowAction,
        log: false,
    };
};

export default (userConfig = {}) =>
    ({ logger, randomizer, window }) => {
        const document = window.document;
        const config = { ...getDefaultConfig(randomizer, window), ...userConfig };

        const dispatch = (eventType, target) => {
            const event = document.createEvent('Events');
            event.initEvent(eventType, true, true);

            if (eventType === 'resize') {
                window.dispatchEvent(event);
            } else if (eventType === 'visibilitychange') {
                document.dispatchEvent(event);
            } else if (target && target.dispatchEvent) {
                target.dispatchEvent(event);
            }
        };

        return () => {
            const targets = Array.from(document.querySelectorAll(config.targetSelector)).filter((element) =>
                config.canFire(element),
            );
            if (targets.length === 0) return;

            for (let burst = 0; burst < config.burstCount; burst++) {
                for (let i = 0; i < config.eventsPerBurst; i++) {
                    const eventType = randomizer.pick(config.eventTypes);
                    const target = randomizer.pick(targets);
                    dispatch(eventType, target);
                }
            }

            if (typeof config.showAction === 'function') {
                config.showAction();
            }

            if (logger && config.log) {
                logger.log('gremlin', 'electric  ', config.burstCount, 'bursts of', config.eventsPerBurst, 'events');
            }
        };
    };
