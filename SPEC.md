# SPEC: gremlins.js dogfooding acceptance criteria

Living acceptance list for dogfooding gremlins.js in this repository (a fork of marmelab/gremlins.js, not an MV3 application).

Package under test: the built UMD bundle `dist/gremlins.min.js` (global `gremlins`).
Source of behaviour: `src/` gremlins.js library, exercised through the published bundle.

---

## In scope

-   `dist/gremlins.min.js` builds cleanly from `src/index.js` via Rollup
-   A playwright monkey test unleashes a seeded gremlins horde against the built bundle on a dedicated test page
-   No uncaught exceptions during/after the monkey attack
-   The page stays responsive after the attack (sentinel button still mutates the DOM)
-   The seeded attack is repeatable across runs
-   CI builds `dist` before running playwright on every push

## Out of scope (for now)

-   Changes to `src/` gremlins.js library source
-   New runtime dependencies
-   TypeScript migration or new test frameworks beyond existing jest + playwright

---

## Acceptance criteria

### SPEC-GREMLINS-01: dist builds cleanly

-   [x] `npm run build` succeeds
-   [x] `dist/gremlins.min.js` exists
-   [x] Global `gremlins` is defined when the bundle is loaded
-   **Evidence:** `npm run build` → "created dist/gremlins.min.js in 2.4s"; `dist/gremlins.min.js` exists; bundle exposes `gremlins.Chance`, `gremlins.createHorde`, `gremlins.species`, `gremlins.mogwais`, `gremlins.strategies`.

### SPEC-GREMLINS-02: monkey test unleashes without uncaught exceptions

-   [x] Seeded horde (clicker, formFiller, toucher, scroller, typer; distribution `nb: 300`, `delay: 5`, seed `monkey-seed`) runs to completion
-   [x] Uncaught-exception collector is empty
-   **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should unleash a seeded horde without uncaught exceptions" ok (pageerror collector length 0).

### SPEC-GREMLINS-03: page remains responsive after attack

-   [x] After the attack, clicking the sentinel button mutates the sentinel element
-   [x] `document.readyState` is `complete`
-   **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should keep the page responsive after the attack" ok (`#sentinel` text becomes `OK`, `document.readyState === 'complete'`).

### SPEC-GREMLINS-04: seeded attack is repeatable

-   [x] Same seed produces the same outcome across runs (no new errors introduced)
-   **Evidence:** two consecutive `npm run playwright:run` invocations both pass (5/5 tests green each run); seeded formFiller values (`7uv`, `693`, `ul@codipo.vn`) reproduce exactly.

### SPEC-GREMLINS-05: CI runs the monkey test on every push

-   [x] `.travis.yml` script includes `npm run build` before `npm run playwright:run`
-   [ ] CI passes
-   **Evidence:** `.travis.yml` script is `npm run test && npm run build && npx playwright install chromium && npm run playwright:run`.
-   **Note:** CI run could not be executed locally; the config is in place for Travis to run headless Chromium.

### SPEC-GREMLINS-06: Playwright suite runs on more than one browser

-   [ ] Playwright config defines chromium + firefox projects (webkit optional)
-   [ ] `.travis.yml` installs all browsers before running
-   **Evidence:** TBD

### SPEC-GREMLINS-07: negative monkey test proves uncaught-exception detector fires

-   [ ] `tests/pages/error.html` throws on load
-   [ ] `tests/monkey-negative.spec.js` asserts pageerror collector length > 0 and message contains `boom`
-   **Evidence:** TBD

### SPEC-GREMLINS-08: horde.stop() halts an in-progress attack e2e

-   [ ] `horde.stop()` called mid-run; unleash promise resolves
-   [ ] `document.readyState === 'complete'` and sentinel still mutates
-   **Evidence:** TBD

### SPEC-GREMLINS-09: formFiller e2e covers remaining element types

-   [ ] `tests/pages/formFillerExtended.html` includes textarea/select/radio/checkbox/password
-   [ ] Extended spec asserts each reaches a filled state
-   **Evidence:** TBD

### SPEC-GREMLINS-10: dead dialog handler removed

-   [ ] `page.on('dialog', ...)` removed from `tests/monkey.spec.js`
-   [ ] Rationale documented (alert mogwai neutralizes native dialogs)
-   **Evidence:** TBD

---

## Regression

-   Existing jest suite (`npm run test`) still passes (13 suites, 37 tests)
-   Existing playwright formFiller test (`tests/formFiller.spec.js`) still passes (seeded values `7uv`, `693`, `ul@codipo.vn`)

## Next implement target

SPEC-GREMLINS-06 through SPEC-GREMLINS-10 added unticked; implement per plan.
