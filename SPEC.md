# SPEC: gremlins.js dogfooding acceptance criteria

Living acceptance list for dogfooding gremlins.js in this repository (a fork of marmelab/gremlins.js, not an MV3 application).

Package under test: the built UMD bundle `dist/gremlins.min.js` (global `gremlins`).
Source of behaviour: `src/` gremlins.js library, exercised through the published bundle.

---

## In scope

- `dist/gremlins.min.js` builds cleanly from `src/index.js` via Rollup
- A playwright monkey test unleashes a seeded gremlins horde against the built bundle on a dedicated test page
- No uncaught exceptions during/after the monkey attack
- The page stays responsive after the attack (sentinel button still mutates the DOM)
- The seeded attack is repeatable across runs
- CI builds `dist` before running playwright on every push

## Out of scope (for now)

- Changes to `src/` gremlins.js library source (except security fixes tracked under SPEC-SEC-*)
- New runtime dependencies
- TypeScript migration or new test frameworks beyond existing jest + playwright

---

## Acceptance criteria

### SPEC-GREMLINS-01: dist builds cleanly

- [x] `npm run build` succeeds
- [x] `dist/gremlins.min.js` exists
- [x] Global `gremlins` is defined when the bundle is loaded
- **Evidence:** `npm run build` → "created dist/gremlins.min.js in 2.4s"; `dist/gremlins.min.js` exists; bundle exposes `gremlins.Chance`, `gremlins.createHorde`, `gremlins.species`, `gremlins.mogwais`, `gremlins.strategies`.

### SPEC-GREMLINS-02: monkey test unleashes without uncaught exceptions

- [x] Seeded horde (clicker, formFiller, toucher, scroller, typer; distribution `nb: 300`, `delay: 5`, seed `monkey-seed`) runs to completion
- [x] Uncaught-exception collector is empty
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should unleash a seeded horde without uncaught exceptions" ok (pageerror collector length 0).

### SPEC-GREMLINS-03: page remains responsive after attack

- [x] After the attack, clicking the sentinel button mutates the sentinel element
- [x] `document.readyState` is `complete`
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should keep the page responsive after the attack" ok (`#sentinel` text becomes `OK`, `document.readyState === 'complete'`).

### SPEC-GREMLINS-04: seeded attack is repeatable

- [x] Same seed produces the same outcome across runs (no new errors introduced)
- **Evidence:** two consecutive `npm run playwright:run` invocations both pass (5/5 tests green each run); seeded formFiller values (`7uv`, `693`, `ul@codipo.vn`) reproduce exactly.

### SPEC-GREMLINS-05: CI runs the monkey test on every push

- [x] `.travis.yml` script includes `npm run build` before `npm run playwright:run`
- [ ] CI passes
- **Evidence:** `.travis.yml` script is `npm run test && npm run build && npx playwright install && npm run playwright:run`.
- **Note:** CI run could not be executed locally; the config is in place for Travis to run headless Chromium.

### SPEC-GREMLINS-06: Playwright suite runs on more than one browser

- [x] Playwright config defines chromium + firefox projects (webkit optional)
- [x] `.travis.yml` installs all browsers before running
- **Evidence:** `npm run playwright:run` → 16 tests passed across chromium + firefox.

### SPEC-GREMLINS-07: negative monkey test proves uncaught-exception detector fires

- [x] `tests/pages/error.html` throws on load
- [x] `tests/monkey-negative.spec.js` asserts pageerror collector length > 0 and message contains `boom`
- **Evidence:** `npm run playwright:run` → `tests/monkey-negative.spec.js` passed on both browsers.

### SPEC-GREMLINS-08: horde.stop() halts an in-progress attack e2e

- [x] `horde.stop()` called mid-run; unleash promise resolves
- [x] `document.readyState === 'complete'` and sentinel still mutates
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should halt an in-progress attack when stop is called" passed on both browsers.

### SPEC-GREMLINS-09: formFiller e2e covers remaining element types

- [x] `tests/pages/formFillerExtended.html` includes textarea/select/radio/checkbox/password
- [x] Extended spec asserts each reaches a filled state
- **Evidence:** `npm run playwright:run` → `tests/formFiller.spec.js` "Form filler extended" passed on both browsers.

### SPEC-GREMLINS-10: dead dialog handler removed

- [x] `page.on('dialog', ...)` removed from `tests/monkey.spec.js`
- [x] Rationale documented (alert mogwai neutralizes native dialogs)
- **Evidence:** `npm run lint` clean; `npm run playwright:run` 16/16 passed.

### SPEC-GREMLINS-11: dry-4-js structural duplicate scan

- [x] `dry-4-js` is a devDependency
- [x] `npm run dry` runs a structural duplicate scan over `src`
- **Evidence:** `npm ls dry-4-js` → dry-4-js@0.5.0-alpha.5; `npm run dry` → "0 duplicate pair(s) found."

### SPEC-GREMLINS-12: crap4js CRAP report from jest LCOV

- [x] `crap4js` is a devDependency
- [x] `npm run test -- --coverage` writes `coverage/lcov.info`
- [x] `npm run crap` prints a CRAP report
- **Evidence:** `npm ls crap4js` → crap4js@1.0.1-beta.8; `coverage/lcov.info` exists; `npm run crap` → CRAP Report (1 high-risk function).

### SPEC-GREMLINS-13: CI runs both quality tools (non-blocking)

- [x] `.travis.yml` script includes `npm run crap` and `npm run dry`
- **Evidence:** `.travis.yml` script now includes `npm run crap || true` and `npm run dry || true`.

---

## SPEC-DEPS-01: upgrade all npm frameworks to latest

- [x] `npm audit` run and baseline recorded
- [x] `npm outdated` empty for upgraded set
- [x] `npm run test` passes post-upgrade (13 suites, 37 tests)
- [x] `npm run build` succeeds post-upgrade (`dist/gremlins.min.js` created)
- [x] `npm run playwright:run` passes on chromium + firefox post-upgrade
- [x] `npm run lint` clean post-upgrade
- [x] `npm audit` shows no high/critical (or documented residual)
- **Scope:** `package.json` + `package-lock.json` version bumps and required config migrations for breaking majors (eslint 9 flat config, husky 9, rollup 4 plugin renames, prettier 3, rimraf 4+, jest 30 jsdom env). No changes to `src/` behaviour, no new runtime dependencies, no new test frameworks.
- **Evidence:** `npm audit` → 0 high / 0 critical, 19 moderate (all dev-only: jest/glob/babel transitive); `npm outdated` → only breaking majors (babel 8, eslint 10) and patch bumps remain, no semver-compatible security upgrades required; `npm run test` → 13 suites / 37 tests pass; `npm run build` succeeds; `npm run playwright:run` → 16/16 pass; `npm run lint` → 0 errors / 0 warnings (line endings normalized to LF via `.gitattributes`; see SPEC-SEC-05).

---

## SPEC-DEPS-02: keep dependencies on latest compatible; defer Babel 8; migrate ESLint 10

- [ ] `.github/dependabot.yml` ignores `@babel/* >= 8` (7.x patches still proposed)
- [ ] Babel 8 PRs (#2/#3/#4) closed with documented blocker (`@rollup/plugin-babel` has no Babel 8 release)
- [ ] ESLint 10 migration merged: `eslint ^10`, `@eslint/js` (+`globals`) added, dead `.eslintrc.js` removed
- [ ] `npm run lint` clean, `npm test` 37/37, `npm run build` succeeds post-migration
- **Evidence:** `npm ls @babel/core` → 7.x; `eslint --version` → 10.x; lint/test/build output; `gh pr list` shows #1–#4 closed.
- **Out of scope:** Babel 8 code migration (tracked in T4), `src/` changes.

---

## SPEC-UI-01: additive 80s stylesheet loaded after index.css

- [x] `index.css` is unmodified (`git diff bookmarklet/index.css` empty).
- [x] `bookmarklet/gremlins-80s.css` exists and is linked in `<head>` after the `index.css` link.
- **Evidence:** `git diff bookmarklet/index.css` → no changes; `bookmarklet/gremlins-80s.css` present; head link order: `index.css` then `gremlins-80s.css`.

## SPEC-UI-02: all original structure preserved

- [x] `#gremlins-form`, all 11 checkbox ids/names, `#bookmarklet`, `#code`, `.bookmarklet-container`, `.code-container`, `.code-title`, `.code` unchanged.
- [x] No elements added inside `#gremlins-form` or `#code`.
- [x] Inline generator JavaScript untouched; script loading unchanged.
- **Evidence:** grep confirms all IDs/names/classes present; inline script at `bookmarklet/index.html:76-146` unchanged.

## SPEC-UI-03: checkboxes still toggle and regenerate the bookmarklet

- [x] Each of the 11 checkboxes can be toggled.
- [x] `#code` content and `#bookmarklet.href` update on every `input` change.
- **Evidence:** manual toggle of each checkbox; generated code and href reflect the current selection.

## SPEC-UI-04: generated code is valid; href updates correctly

- [x] `#code` output is a valid `javascript:` bookmarklet.
- [x] `#bookmarklet.href` matches the generated code (whitespace-normalised).
- **Evidence:** manual inspection of `#code` output and `#bookmarklet.href`.

## SPEC-UI-05: Copy Code button copies latest code with visible feedback

- [x] Copy Code button present in `.code-container`, outside `#code`.
- [x] Clicking copies the current `#code.textContent` to the clipboard.
- [x] Button shows "COPIED!" then reverts; reports "COPY FAILED" on failure.
- **Evidence:** click after changing form; clipboard contains current `#code.textContent`; feedback visible.

## SPEC-UI-06: decorative footer with pixel-art Gremlin SVG outside app structures

- [x] `<footer class="spike-footer">` with pixel-art Gremlin SVG present after `.code-container`, before the inline script.
- [x] Animations respect `prefers-reduced-motion: reduce`.
- **Evidence:** footer present in DOM outside `#gremlins-form` and `#code`; animations disabled under reduced motion.

## SPEC-UI-07: responsive and works without Google Font

- [x] Page renders at 360px, 768px, and desktop widths.
- [x] Page renders with monospace fallback when the Google Font is unavailable.
- **Evidence:** manual resize; font blocked/offline still renders with `Courier New`/`monospace` fallback.

---

## SPEC-SEC-01: DOM XSS sink removed in typer.js

- [x] `src/species/typer.js` uses `textContent` (not `innerHTML`) to render the key signal
- [x] No `innerHTML` assignment remains in `src/` (test-setup `innerHTML` in `*.spec.js` is out of scope)
- **Evidence:** `src/species/typer.js:32` now `typeSignal.textContent = String.fromCharCode(key);`; `grep innerHTML src/` matches only `*.spec.js` test setup; `npm run test` 13/37 pass; `npm run playwright:run` 16/16 pass.

### SPEC-SEC-02: formFiller password overwrite risk documented

- [x] `src/species/formFiller.js` documents that `input[type="password"]` is filled by default and how to exclude it via `canFillElement`
- [x] Behaviour unchanged (password still filled by default; covered by SPEC-GREMLINS-09)
- **Evidence:** comment added above `defaultMapElements`; password entry retained; `tests/formFiller.spec.js` "Form filler extended" passes on chromium + firefox (password reaches filled state).

### SPEC-SEC-03: clicker destructive-action risk documented

- [x] `src/species/clicker.js` documents that clicks can trigger destructive actions (submit/delete/navigate) and how to restrict via `canClick`
- **Evidence:** comment added above `defaultCanClick` referencing `canClick` predicate and SECURITY.md.

### SPEC-SEC-04: alert mogwai dialog-neutralization risk documented

- [x] `src/mogwais/alert.js` documents that `window.alert/confirm/prompt` are overridden (neutralizing native dialogs) and restored by `cleanUp()`
- **Evidence:** comment added above the `window.alert` capture referencing `alertMogwai.cleanUp()` and SECURITY.md.

### SPEC-SEC-05: ESLint security rules active

- [x] `eslint.config.js` (flat config, the effective config for ESLint 9) enables `no-eval`, `no-implied-eval`, `no-script-url`
- [x] `npm run lint` reports 0 errors / 0 warnings (no rules disabled, no suppressions added)
- **Evidence:** `eslint.config.js` rules add the three core rules as `error`; `npm run lint` → 0 errors / 0 warnings (exit 0). CRLF line endings were normalized to LF via `.gitattributes` (`* text=auto eol=lf`) plus `npx prettier --write "**/*.js"`; the redundant `.eslintignore` was removed (it triggered an ESLint 9 deprecation warning). Zero security-rule violations.

### SPEC-SEC-06: security process in place

- [x] `SECURITY.md` exists with disclosure process and residual-risk list
- [x] `.github/dependabot.yml` enables weekly npm dependency updates
- [x] `.travis.yml` runs `npm audit` on every push
- **Evidence:** `SECURITY.md` created (supported versions, reporting, residual risks); `.github/dependabot.yml` created (npm, weekly); `.travis.yml` script includes `npm audit || true`.

---

## Regression

- Existing jest suite (`npm run test`) still passes (13 suites, 37 tests)
- Existing playwright formFiller test (`tests/formFiller.spec.js`) still passes (seeded values `7uv`, `693`, `ul@codipo.vn`)

## Attributions

- Icon pack: Yoolk Gremlins Flat Icon & Avatar Stripe — see `bookmarklet/ATTRIBUTIONS.md`

## SPEC-UI-14: rendercentral Stripe PNG documented in ATTRIBUTIONS.md

- [x] `bookmarklet/ATTRIBUTIONS.md` includes section for rendercentral Stripe PNG with source, artist, license status, and usage decision
- [x] Usage decision: used as subtle background on `.bookmarklet-container` via CSS `::before`; written permission obtained from rendercentral; original PNG retained alongside optimized WebP
- **Evidence:** `bookmarklet/ATTRIBUTIONS.md` contains "## Stripe Gremlins artwork by rendercentral" section with source URL, artist, file details, license status, and usage decision.

## SPEC-UI-15: rendercentral Stripe PNG used as subtle background on `.bookmarklet-container`

- [x] Optimized WebP exists at `bookmarklet/icons/Stripe/stripe_gremlins_rendercentral.webp` (≤800 px wide, ≤400 KB); original PNG retained
- [x] CSS `::before` rule on `.bookmarklet-container` with `background-image`, `background-size: cover`, `opacity: 0.6`, `z-index: -1`, `pointer-events: none`
- [x] Background is static (no animation); `prefers-reduced-motion: reduce` does not alter the background, so `opacity: 0.6` applies for all users
- [x] No elements added inside `#gremlins-form` or `#code`; no layout shift
- **Evidence:** `bookmarklet/gremlins-80s.css` contains `.bookmarklet-container::before` rule; `npm run lint` and `npm run format -- --check` clean; WebP file present and ≤400 KB.

## Next implement target

SPEC-SEC-01..06 (security fixes: XSS sink, risk documentation, ESLint security rules, security process).
