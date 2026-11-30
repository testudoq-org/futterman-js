<div align="center">
<h1>futterman.js</h1>

<img
    height="80"
    width="80"
    alt="futterman"
    src="https://raw.githubusercontent.com/testudoq-org/futterman-js/master/other/gremlins.png"
/>

<p>A monkey testing library written in JavaScript, for Node.js and the browser. Use it to check the robustness of web applications by unleashing a horde of undisciplined gremlins.</p>

<p><em>futterman.js is an independent fork of marmelab/gremlins.js. It retains the original MIT license and attribution to the original authors. This project is independently maintained and is not affiliated with or endorsed by marmelab.</em></p>

<br />

[**Generate bookmarklet**](https://testudoq-org.github.io/futterman-js/) | [Install docs](#Installation)

<br />
</div>

<hr />

[![version](https://img.shields.io/npm/v/futterman.js.svg?style=flat-square)](https://www.npmjs.com/package/futterman.js)
[![downloads](https://img.shields.io/npm/dm/futterman.js.svg?style=flat-square)](https://www.npmtrends.com/futterman.js)

[![PRs Welcome](https://img.shields.io/badge/prs-welcome-brightgreen.svg?style=flat-square)](https://github.com/testudoq-org/futterman-js/pulls?q=is%3Apr+is%3Aopen+sort%3Aupdated-desc)
[![Code of Conduct](https://img.shields.io/badge/code%20of-conduct-ff69b4.svg?style=flat-square)](https://github.com/testudoq-org/futterman-js/blob/master/CODE_OF_CONDUCT.md)
[![MIT License](https://img.shields.io/npm/l/futterman.js.svg?style=flat-square)](https://github.com/testudoq-org/futterman-js/blob/master/LICENSE)

[![Tweet](https://img.shields.io/twitter/url/https/github.com/testudoq-org/futterman-js.svg?style=social)](https://twitter.com/intent/tweet?text=check%20out%20futterman.js%20https%3a%2f%2fgithub.com%2ftestudoq-org%2ffutterman-js%20%f0%9f%91%8d)

<div align="center">
<img
    width="500"
    alt="TodoMVC attacked by futterman"
    src="http://static.marmelab.com/todo.gif"
/>
</div>

> Kate: _What are they, Billy?_
>
> Billy Peltzer: _They're gremlins, Kate, just like Mr. Futterman said._

## Table of Contents

<!-- prettier-ignore-start -->
<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Purpose](#purpose)
- [What futterman.js does and does not do](#what-futtermanjs-does-and-does-not-do)
- [Installation](#installation)
- [Browser usage](#browser-usage)
- [Basic Usage](#basic-usage)
- [Advanced Usage](#advanced-usage)
  - [Setting Futterman and Mogwais To Use In A Test](#setting-futterman-and-mogwais-to-use-in-a-test)
  - [Configuring Futterman](#configuring-futterman)
  - [Seeding The Randomizer](#seeding-the-randomizer)
  - [Executing Code Before or After The Attack](#executing-code-before-or-after-the-attack)
  - [Setting Up a Strategy](#setting-up-a-strategy)
  - [Stopping The Attack](#stopping-the-attack)
  - [Conservative Safety Preset](#conservative-safety-preset)
  - [Lifecycle Reliability](#lifecycle-reliability)
  - [Seeded Repeatability](#seeded-repeatability)
  - [Package Validation](#package-validation)
  - [Customizing The Logger](#customizing-the-logger)
  - [Cypress](#cypress)
  - [Playwright](#playwright)
- [Bookmarklet](#bookmarklet)
- [Examples](#examples)
- [Limitations](#limitations)
- [Security considerations](#security-considerations)
- [Docs](#docs)
  - [Issues](#issues)
  - [🐛 Bugs](#-bugs)
  - [💡 Feature Requests](#-feature-requests)
- [Contributing](#contributing)
- [License & attribution](#license--attribution)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->
<!-- prettier-ignore-end -->

## Purpose

While developing an HTML5 application, did you anticipate uncommon user interactions? Did you manage to detect and patch all memory leaks? If not, the application may break sooner or later. If n random actions can make an application fail, it's better to acknowledge it during testing, rather than letting users discover it.

futterman.js simulates random user actions: gremlins click anywhere in the window, enter random data in forms, or move the mouse over elements that don't expect it. Their goal: triggering JavaScript errors, or making the application fail. If gremlins can't break an application, congrats! The application is robust enough to be released to real users.

This practice, also known as [Monkey testing](http://en.wikipedia.org/wiki/Monkey_test) or [Fuzz testing](http://en.wikipedia.org/wiki/Fuzz_testing), is very common in mobile application development (see for instance the [Android Monkey program](http://developer.android.com/tools/help/monkey.html)). Now that frontend (MV\*, d3.js, Backbone.js, Angular.js, etc.) and backend (Node.js) development use persistent JavaScript applications, this technique becomes valuable for web applications.

## What futterman.js does and does not do

futterman.js provides a `futterman` global (UMD bundle) and a CommonJS/ESM entry point (`dist/futterman.min.js`) exposing:

- `futterman.createHorde(config)` — build and unleash a horde
- `futterman.species` — clicker, toucher, formFiller, scroller, typer, stripe, mohawk, electric, daffy
- `futterman.mogwais` — alert, fps, gizmo
- `futterman.strategies` — distribution, bySpecies, allTogether
- `futterman.Chance` — seeded randomizer
- `futterman.allSpecies` / `futterman.allMogwais` — full lists

futterman.js does **not** provide:

- A legacy `window.gremlins` global (clean break from the upstream API)
- TypeScript types
- A CDN-hosted bundle you can hotlink without version pinning (use `unpkg.com/futterman.js@<version>/dist/futterman.min.js`)

## Installation

This module is distributed via [npm](https://www.npmjs.com/) which is bundled with [node](https://nodejs.org/en/) and should be installed as one of your project's `dependencies`:

```
npm i futterman.js
```

This library has `dependencies` listings for `chance`.

## Browser usage

Load the built UMD bundle in a `<script>` tag. It exposes the `futterman` global:

```html
<script src="https://unpkg.com/futterman.js@3.5.0/dist/futterman.min.js"></script>
<script>
    const horde = futterman.createHorde();
    horde.unleash();
</script>
```

Or install via npm and require/import:

```js
const { createHorde } = require('futterman.js');
const horde = createHorde();
horde.unleash();
```

## Basic Usage

A futterman _horde_ is an army of specialized gremlins ready to mess up your application. _unleash_ the gremlins to start the stress test:

```js
const horde = futterman.createHorde();
horde.unleash();
// gremlins will act randomly, at 10 ms interval, 1000 times
```

`futterman.js` provides several gremlin _species_: some click everywhere on the page, others enter data in form inputs, others scroll the window in every possible direction, etc.

You will see traces of the gremlins actions on the screen (they leave red traces) and in the console log:

```
gremlin formFiller input 5 in <input type=​"number" name=​"age">​
gremlin formFiller input pzdoyzshh0k9@o8cpskdb73nmi.r7r in <input type=​"email" name=​"email">​
gremlin clicker    click at 1219 301
gremlin scroller   scroll to 100 25
...
```

A horde also contains _mogwais_, which are harmless gremlins (or, you could say that gremlins are harmful mogwais). Mogwais only monitor the activity of the application and record it on the logger. For instance, the "fps" mogwai monitors the number of frame per second, every 500ms:

```
mogwai  fps  33.21
mogwai  fps  59.45
mogwai  fps  12.67
...
```

Mogwais also report when gremlins break the application. For instance, if the number of frames per seconds drops below 10, the fps mogwai will log an error:

```
mogwai  fps  12.67
mogwai  fps  23.56
err > mogwai  fps  7.54 < err
mogwai  fps  15.76
...
```

After 10 errors, a special mogwai stops the test. He's called _Gizmo_, and he prevents gremlins from breaking applications bad. After all, once gremlins have found the first 10 errors, you already know what you have to do to make your application more robust.

If not stopped by Gizmo, the default horde stops after roughly 1 minute. You can increase the number of gremlins actions to make the attack last longer:

```js
const horde = futterman.createHorde({
    strategies: [futterman.strategies.allTogether({ nb: 10000 })],
});
horde.unleash();
// gremlins will attack at 10 ms interval, 10,000 times
```

Gremlins, just like mogwais, are simple JavaScript functions. If `futterman.js` doesn't provide the gremlin that can break your application, it's very easy to develop it:

```js
// Create a new custom gremlin to blur an input randomly selected
function customGremlin({ logger, randomizer, window }) {
    // Code executed once at initialization
    logger.log('Input blur gremlin initialized');
    // Return a function that will be executed at each attack
    return function attack() {
        var inputs = document.querySelectorAll('input');
        var element = randomizer.pick(element);
        element.blur();
        window.alert('attack done');
    };
}

// Add it to your horde
const horde = futterman.createHorde({
    species: [customGremlin],
});
```

Everything in `futterman.js` is configurable ; you will find it very easy to extend and adapt to you use cases.

## Advanced Usage

### Setting Futterman and Mogwais To Use In A Test

By default, all gremlins and mogwais species are added to the horde.

You can also choose to add only the gremlins species you want, using a custom configuration object:

```js
futterman
    .createHorde({
        species: [
            futterman.species.formFiller(),
            futterman.species.clicker({
                clickTypes: ['click'],
            }),
            futterman.species.toucher(),
        ],
    })
    .unleash();
```

If you just want to add your own gremlins in addition to the default ones, use the `allSpecies` constant:

```js
futterman
    .createHorde({
        species: [...futterman.allSpecies, customGremlin],
    })
    .unleash();
```

To add just the mogwais you want, use the `mogwai` configuration and `allMogwais()` constant the same way.

`futterman.js` currently provides a few gremlins and mogwais:

- [clickerGremlin](src/species/clicker.js) clicks anywhere on the visible area of the document
- [toucherGremlin](src/species/toucher.js) touches anywhere on the visible area of the document
- [formFillerGremlin](src/species/formFiller.js) fills forms by entering data, selecting options, clicking checkboxes, etc
- [scrollerGremlin](src/species/scroller.js) scrolls the viewport to reveal another part of the document
- [typerGremlin](src/species/typer.js) types keys on the keyboard
- [stripeGremlin](src/species/stripe.js) pack leader that performs 2–4 rapid micro-actions (click, fill, scroll, type) per attack (configurable via `maxActionsPerAttack`, default 3), preferring interactive elements
- [mohawkGremlin](src/species/mohawk.js) clicks destructive controls (delete, remove, reset, logout, …) and can optionally auto-accept confirmation dialogs
- [electricGremlin](src/species/electric.js) fires rapid synthetic event bursts (pointer, key, focus/blur, resize, visibilitychange) to stress event handlers
- [daffyGremlin](src/species/daffy.js) enters chaotic input (non-ASCII, emoji, RTL, zero-width, control chars) and toggles options in odd sequences
- [alertMogwai](src/mogwais/alert.js) prevents calls to alert() from blocking the test
- [fpsMogwai](src/mogwais/fps.js) logs the number of frames per seconds (FPS) of the browser
- [gizmoMogwai](src/mogwais/gizmo.js) can stop the gremlins when they go too far

### Configuring Futterman

All the gremlins and mogwais provided by `futterman.js` are _configurable_, i.e. you can alter the way they work by injecting a custom configuration.

For instance, the clicker gremlin is a function that take an object as custom configuration:

```js
const customClicker = futterman.species.clicker({
    // which mouse event types will be triggered
    clickTypes: ['click'],
    // Click only if parent is has class test-class
    canClick: (element) => element.parentElement.className === 'test-class',
    // by default, the clicker gremlin shows its action by a red circle
    // overriding showAction() with an empty function makes the gremlin action invisible
    showAction: (x, y) => {},
});
futterman.createHorde({
    species: [customClicker],
});
```

Each particular gremlin or mogwai has its own customization methods, check the source for details.

### Seeding The Randomizer

If you want the attack to be repeatable, you need to seed the random number generator :

```js
// seed the randomizer
horde.createHorde({
    randomizer: new futterman.Chance(1234);
});
```

### Executing Code Before or After The Attack

Before starting the attack, you may want to execute custom code. This is especially useful to:

- Start a profiler
- Disable some features to better target the test
- Bootstrap the application

Fortunately, `unleashHorde` is a Promise. So if you want to execute code before and after the unleash just do:

```js
const horde = futterman.createHorde();

console.profile('futterman');
horde.unleash().then(() => {
    console.profileEnd();
});
```

### Setting Up a Strategy

By default, gremlins will attack in random order, in a uniform distribution, separated by a delay of 10ms. This attack strategy is called the [distribution](src/strategies/distribution.js) strategy. You can customize it using the strategies custom object:

```js
const distributionStrategy = futterman.strategies.distribution({
    distribution: [0.3, 0.3, 0.3, 0.1], // the first three gremlins have more chances to be executed than the last
    delay: 50, // wait 50 ms between each action
});
```

Note that if using default gremlins, there are [five type of gremlins](https://github.com/testudoq-org/futterman-js/blob/master/src/index.js#L52). The previous example would give a 0 value to last gremlin specie.

You can also use another strategy. A strategy is just a function expecting one parameter: an array of gremlins. Two other strategies are bundled ([allTogether](src/strategies/allTogether.js) and [bySpecies](src/strategies/bySpecies.js)), and it should be fairly easy to implement a custom strategy for more sophisticated attack scenarios.

### Stopping The Attack

The horde can stop the attack in case of emergency using the `horde.stop()` method Gizmo uses this method to prevent further damages to the application after 10 errors, and you can use it, too, if you don't want the attack to continue.

### Conservative Safety Preset

futterman.js provides a **conservative safety preset** that can be enabled to reduce the risk of destructive actions during testing. This preset is opt-in and does not affect the default horde behavior.

```js
const horde = futterman.createHorde({
    preset: 'conservative',
});
horde.unleash();
```

When the conservative preset is enabled:

- **Excluded click targets**: The clicker will not click on elements that are:
    - Password fields (`input[type="password"]`)
    - Hidden elements (`type="hidden"`, `display: none`, `visibility: hidden`, `hidden` attribute)
    - Disabled elements (`disabled` attribute)
    - Inert elements (`inert` attribute)
    - Destructive controls (buttons/links with text matching delete, remove, reset, clear, logout, cancel, discard, submit)
    - Navigation links (`<a href>`)
    - Form submit buttons (`type="submit"`)

- **Excluded fill targets**: The formFiller will not fill:
    - Password fields
    - Hidden elements
    - Disabled elements
    - Inert elements

- **Disabled species**: The following species are disabled by default in the conservative preset:
    - `mohawk` (destructive clicker)
    - `stripe` (pack leader with rapid micro-actions)
    - `daffy` (chaotic input generator)

You can override any of these exclusions by providing your own `canClick` or `canFillElement` predicates in the species configuration. The preset provides sensible defaults but is not a security sandbox — it is a heuristic filter to reduce accidental damage during testing.

### Lifecycle Reliability

futterman.js v3.5.0 introduces robust lifecycle management for the horde:

- **Try/finally cleanup**: The `unleash()` method wraps strategy execution in a try/finally block, ensuring that cleanup functions (mogwai `cleanUp` methods, alert restoration) run on all paths — normal completion, explicit `stop()`, and rejection.

- **Idempotent stop**: The `horde.stop()` method is safe to call before, during, and after `unleash()`. Repeated calls do not throw or double-invoke cleanup.

- **Mogwai global restoration**: Each mogwai's `cleanUp` is invoked on failure paths, including the alert mogwai restoring `window.alert`, `window.confirm`, and `window.prompt` to their original implementations.

- **Error preservation**: When a strategy rejects, the original rejection is preserved. Cleanup failures are reported separately and do not obscure the original error.

### Seeded Repeatability

For reproducible test runs, seed the randomizer using `futterman.Chance`:

```js
const horde = futterman.createHorde({
    randomizer: new futterman.Chance('my-seed-123'),
});
horde.unleash();
```

The same seed will produce the exact same sequence of gremlin actions across runs. This is essential for debugging flaky tests and reproducing failures. The seed value is included in test failure diagnostics to aid diagnosis.

### Package Validation

The futterman.js package is validated before each release:

- `npm run build` produces `dist/futterman.min.js` and its source map
- The UMD bundle exposes `window.futterman` and does **not** expose `window.gremlins`
- `npm pack` creates a tarball that installs cleanly in a consumer project
- Entry points load correctly; package metadata is correct
- No stale `gremlins` branding remains in the published package
- The `LICENSE` file is included in the package

### Customizing The Logger

By default, futterman.js logs all gremlin actions and mogwai observations in the console. If you prefer using an alternative logging method (for instance, storing gremlins activity in LocalStorage and sending it in Ajax once every 10 seconds), just provide a logger object with 4 methods (log, info, warn, and error) to the `logger()` method:

```js
const customLogger = {
    log: function (msg) {
        /* .. */
    },
    info: function (msg) {
        /* .. */
    },
    warn: function (msg) {
        /* .. */
    },
    error: function (msg) {
        /* .. */
    },
};
horde.createHorde({ logger: customLogger });
```

### Cypress

To run futterman.js inside a cypress test, you need to provide the tested window:

```js
import { createHorde } from 'futterman.js';

describe('Run futterman.js inside a cypress test', () => {
    let horde;
    beforeEach(() =>
        cy.window().then((testedWindow) => {
            horde = createHorde({ window: testedWindow });
        }),
    );
    it('should run futterman.js', () => {
        return cy.wrap(horde.unleash()).then(() => {
            /* ... */
        });
    });
});
```

### Playwright

To run futterman.js with Playwright, you can load it as an init script.

```js
const { test } = require('@playwright/test');

test('run futterman.js', async ({ page }) => {
    await page.addInitScript({
        path: './node_modules/futterman.js/dist/futterman.min.js',
    });
    await page.goto('https://playwright.dev');
    await page.evaluate(() => futterman.createHorde().unleash());
});
```

## Bookmarklet

futterman.js is also available as a **bookmarklet**. Go to the [bookmarklet page](https://testudoq-org.github.io/futterman-js/), grab it, and unleash hordes on any web page.

The bookmarklet lets you pick which species, mogwais, and strategies to include, then generates a `javascript:` bookmarklet you can drag to your bookmarks toolbar. Clicking it on any page loads the futterman.js bundle from the unpkg CDN (version-pinned to `futterman.js@3.5.0`) and unleashes the configured horde.

## Examples

The `tests/pages/` directory contains example pages used by the Playwright suite:

- `monkey.html` — text, number, email inputs plus links and buttons
- `formFiller.html` — text, number, email inputs
- `formFillerExtended.html` — textarea, select, radio, checkbox, password

## Limitations

- The bookmarklet loads its bundle from a CDN and may not work on sites with restrictive `script-src` Content Security Policy headers.
- The legacy `window.gremlins` global is intentionally not supported.
- futterman.js is a testing/fuzzing tool. Do not run it against production applications or pages with real user data.

## Security considerations

See [SECURITY.md](SECURITY.md) for the disclosure process, supported versions, and residual risks (DOM XSS sink, password overwrite, destructive clicks, dialog neutralization).

## Docs

### Issues

_Looking to contribute? Look for the [Good First Issue](https://github.com/testudoq-org/futterman-js/issues?q=is%3aissue+is%3aopen+sort%3areactions-%2b1-desc) label._

### 🐛 Bugs

Please file an issue for bugs, missing documentation, or unexpected behavior.

[**See Bugs**](https://github.com/testudoq-org/futterman-js/issues?q=is%3aissue+is%3aopen+label%3abug+sort%3acreated-desc)

### 💡 Feature Requests

Please file an issue to suggest new features. Vote on feature requests by adding a 👍. This helps maintainers prioritize what to work on.

[**See Feature Requests**](https://github.com/testudoq-org/futterman-js/issues?q=is%3aissue+sort%3areactions-%2b1-desc+label%3aenhancement+is%3aopen)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines on reporting issues and submitting pull requests.

## License & attribution

futterman.js is licensed under the [MIT Licence](LICENSE).

The original library, marmelab/gremlins.js, is copyright (c) 2014 marmelab and is licensed under the MIT License. futterman.js is an independent fork that retains the original MIT license and attribution. See [bookmarklet/ATTRIBUTIONS.md](bookmarklet/ATTRIBUTIONS.md) for icon and artwork attributions.
