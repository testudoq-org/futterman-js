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
-   **Evidence:** `.travis.yml` script is `npm run test && npm run build && npx playwright install && npm run playwright:run`.
-   **Note:** CI run could not be executed locally; the config is in place for Travis to run headless Chromium.

### SPEC-GREMLINS-06: Playwright suite runs on more than one browser

-   [x] Playwright config defines chromium + firefox projects (webkit optional)
-   [x] `.travis.yml` installs all browsers before running
-   **Evidence:** `npm run playwright:run` → 16 tests passed across chromium + firefox.

### SPEC-GREMLINS-07: negative monkey test proves uncaught-exception detector fires

-   [x] `tests/pages/error.html` throws on load
-   [x] `tests/monkey-negative.spec.js` asserts pageerror collector length > 0 and message contains `boom`
-   **Evidence:** `npm run playwright:run` → `tests/monkey-negative.spec.js` passed on both browsers.

### SPEC-GREMLINS-08: horde.stop() halts an in-progress attack e2e

-   [x] `horde.stop()` called mid-run; unleash promise resolves
-   [x] `document.readyState === 'complete'` and sentinel still mutates
-   **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should halt an in-progress attack when stop is called" passed on both browsers.

### SPEC-GREMLINS-09: formFiller e2e covers remaining element types

-   [x] `tests/pages/formFillerExtended.html` includes textarea/select/radio/checkbox/password
-   [x] Extended spec asserts each reaches a filled state
-   **Evidence:** `npm run playwright:run` → `tests/formFiller.spec.js` "Form filler extended" passed on both browsers.

### SPEC-GREMLINS-10: dead dialog handler removed

-   [x] `page.on('dialog', ...)` removed from `tests/monkey.spec.js`
-   [x] Rationale documented (alert mogwai neutralizes native dialogs)
-   **Evidence:** `npm run lint` clean; `npm run playwright:run` 16/16 passed.

### SPEC-GREMLINS-11: dry-4-js structural duplicate scan

-   [x] `dry-4-js` is a devDependency
-   [x] `npm run dry` runs a structural duplicate scan over `src`
-   **Evidence:** `npm ls dry-4-js` → dry-4-js@0.5.0-alpha.5; `npm run dry` → "0 duplicate pair(s) found."

### SPEC-GREMLINS-12: crap4js CRAP report from jest LCOV

-   [x] `crap4js` is a devDependency
-   [x] `npm run test -- --coverage` writes `coverage/lcov.info`
-   [x] `npm run crap` prints a CRAP report
-   **Evidence:** `npm ls crap4js` → crap4js@1.0.1-beta.8; `coverage/lcov.info` exists; `npm run crap` → CRAP Report (1 high-risk function).

### SPEC-GREMLINS-13: CI runs both quality tools (non-blocking)

-   [x] `.travis.yml` script includes `npm run crap` and `npm run dry`
-   **Evidence:** `.travis.yml` script now includes `npm run crap || true` and `npm run dry || true`.

---

## SPEC-DEPS-01: upgrade all npm frameworks to latest

-   [ ] `npm audit` run and baseline recorded
-   [ ] `npm outdated` empty for upgraded set
-   [ ] `npm run test` passes post-upgrade (13 suites, 37 tests)
-   [ ] `npm run build` succeeds post-upgrade (`dist/gremlins.min.js` created)
-   [ ] `npm run playwright:run` passes on chromium + firefox post-upgrade
-   [ ] `npm run lint` clean post-upgrade
-   [ ] `npm audit` shows no high/critical (or documented residual)
-   **Scope:** `package.json` + `package-lock.json` version bumps and required config migrations for breaking majors (eslint 9 flat config, husky 9, rollup 4 plugin renames, prettier 3, rimraf 4+, jest 30 jsdom env). No changes to `src/` behaviour, no new runtime dependencies, no new test frameworks.
-   **Evidence:** (to be filled during verify)

---

## Regression

-   Existing jest suite (`npm run test`) still passes (13 suites, 37 tests)
-   Existing playwright formFiller test (`tests/formFiller.spec.js`) still passes (seeded values `7uv`, `693`, `ul@codipo.vn`)

## Next implement target

SPEC-DEPS-01 (upgrade all npm frameworks to latest).
