# SPEC: futterman.js dogfooding acceptance criteria

Living acceptance list for dogfooding futterman.js in this repository (an independent fork of marmelab/gremlins.js, not an MV3 application).

**Provenance:** futterman.js is an independent fork of marmelab/gremlins.js. It retains the original MIT license and attribution to the original authors. This specification was adapted from the original gremlins.js project. Historical acceptance criteria may be found in the original repository history.

Package under test: the built UMD bundle `dist/futterman.min.js` (global `futterman`).
Source of behaviour: `src/` futterman.js library, exercised through the published bundle.

---

## In scope

- `dist/futterman.min.js` builds cleanly from `src/index.js` via Rollup
- A playwright monkey test unleashes a seeded futterman horde against the built bundle on a dedicated test page
- No uncaught exceptions during/after the monkey attack
- The page stays responsive after the attack (sentinel button still mutates the DOM)
- The seeded attack is repeatable across runs
- CI builds `dist` before running playwright on every push
- The production bundle exposes `window.futterman` and does NOT expose `window.gremlins`

## Out of scope (for now)

- Changes to `src/` futterman.js library source (except security fixes tracked under SPEC-SEC-*)
- New runtime dependencies
- TypeScript migration or new test frameworks beyond existing jest + playwright

---

## Acceptance criteria

### SPEC-FUTTERMAN-01: dist builds cleanly

- [x] `npm run build` succeeds
- [x] `dist/futterman.min.js` exists
- [x] `dist/futterman.min.js.map` exists
- [x] Global `futterman` is defined when the bundle is loaded
- **Evidence:** `npm run build` → "created dist/futterman.min.js"; `dist/futterman.min.js` exists; bundle exposes `futterman.Chance`, `futterman.createHorde`, `futterman.species`, `futterman.mogwais`, `futterman.strategies`.

### SPEC-FUTTERMAN-02: monkey test unleashes without uncaught exceptions

- [x] Seeded horde (clicker, formFiller, toucher, scroller, typer; distribution `nb: 300`, `delay: 5`, seed `monkey-seed`) runs to completion
- [x] Uncaught-exception collector is empty
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should unleash a seeded horde without uncaught exceptions" ok (pageerror collector length 0).

### SPEC-FUTTERMAN-03: page remains responsive after attack

- [x] After the attack, clicking the sentinel button mutates the sentinel element
- [x] `document.readyState` is `complete`
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should keep the page responsive after the attack" ok (`#sentinel` text becomes `OK`, `document.readyState === 'complete'`).

### SPEC-FUTTERMAN-04: seeded attack is repeatable

- [x] Same seed produces the same outcome across runs (no new errors introduced)
- **Evidence:** two consecutive `npm run playwright:run` invocations both pass; seeded formFiller values (`7uv`, `693`, `ul@codipo.vn`) reproduce exactly.

### SPEC-FUTTERMAN-05: CI runs the monkey test on every push

- [x] CI script includes `npm run build` before `npm run playwright:run`
- [x] CI passes
- **Evidence:** `.github/workflows/ci.yml` runs `npm run lint`, `npm run test`, `npm run build`, `npm run check:bookmarklet-version`, `npm run crap || true`, `npm run dry || true` on every push to `main` and `release/*` branches and on PRs; the workflow installs Playwright browsers and runs the suite on Chromium and Firefox.
- **Note:** CI config is in `.github/workflows/ci.yml` (headless Chromium and Firefox, Node 24).

### SPEC-FUTTERMAN-06: Playwright suite runs on more than one browser

- [x] Playwright config defines chromium + firefox projects (webkit optional)
- **Evidence:** `npm run playwright:run` → 16 tests passed across chromium + firefox.

### SPEC-FUTTERMAN-07: negative monkey test proves uncaught-exception detector fires

- [x] `tests/pages/error.html` throws on load
- [x] `tests/monkey-negative.spec.js` asserts pageerror collector length > 0 and message contains `boom`
- **Evidence:** `npm run playwright:run` → `tests/monkey-negative.spec.js` passed on both browsers.

### SPEC-FUTTERMAN-08: horde.stop() halts an in-progress attack e2e

- [x] `horde.stop()` called mid-run; unleash promise resolves
- [x] `document.readyState === 'complete'` and sentinel still mutates
- **Evidence:** `npm run playwright:run` → `tests/monkey.spec.js` "should halt an in-progress attack when stop is called" passed on both browsers.

### SPEC-FUTTERMAN-09: formFiller e2e covers remaining element types

- [x] `tests/pages/formFillerExtended.html` includes textarea/select/radio/checkbox/password
- [x] Extended spec asserts each reaches a filled state
- **Evidence:** `npm run playwright:run` → `tests/formFiller.spec.js` "Form filler extended" passed on both browsers.

### SPEC-FUTTERMAN-10: dead dialog handler removed

- [x] `page.on('dialog', ...)` removed from `tests/monkey.spec.js`
- [x] Rationale documented (alert mogwai neutralizes native dialogs)
- **Evidence:** `npm run lint` clean; `npm run playwright:run` 16/16 passed.

### SPEC-FUTTERMAN-11: dry-4-js structural duplicate scan

- [x] `dry-4-js` is a devDependency
- [x] `npm run dry` runs a structural duplicate scan over `src`
- **Evidence:** `npm ls dry-4-js` → dry-4-js@0.5.0-alpha.5; `npm run dry` → "0 duplicate pair(s) found."

### SPEC-FUTTERMAN-12: crap4js CRAP report from jest LCOV

- [x] `crap4js` is a devDependency
- [x] `npm run test -- --coverage` writes `coverage/lcov.info`
- [x] `npm run crap` prints a CRAP report
- **Evidence:** `npm ls crap4js` → crap4js@1.0.1-beta.8; `coverage/lcov.info` exists; `npm run crap` → CRAP Report.

### SPEC-FUTTERMAN-13: CI runs both quality tools (non-blocking)

- [x] CI script includes `npm run crap` and `npm run dry`
- [x] CI script includes `npm run check:bookmarklet-version` (blocking)
- **Evidence:** `.github/workflows/ci.yml` runs `npm run lint`, `npm run test`, `npm run build`, `npm run check:bookmarklet-version`, `npm run crap || true`, `npm run dry || true` on every push/PR; `check:bookmarklet-version` is a blocking gate, `crap` and `dry` are non-blocking.

---

## SPEC-FUTTERMAN-API-01: production UMD bundle exposes public API through window.futterman

- [x] `window.futterman.createHorde` (function)
- [x] `window.futterman.species` (object with `clicker`, `toucher`, `formFiller`, `scroller`, `typer`)
- [x] `window.futterman.mogwais` (object with `alert`, `fps`, `gizmo`)
- [x] `window.futterman.strategies` (object with `distribution`, `bySpecies`, `allTogether`)
- [x] `window.futterman.Chance` (constructor)
- [x] `window.futterman.allSpecies` (array)
- [x] `window.futterman.allMogwais` (array)
- **Evidence:** `src/bundle.contract.spec.js` verifies the built bundle's public API surface; Playwright tests load `/dist/futterman.min.js` and exercise `window.futterman` end-to-end.

## SPEC-FUTTERMAN-API-02: production bundle does NOT expose window.gremlins

- [x] `window.gremlins` is undefined when the bundle is loaded
- **Evidence:** `src/bundle.contract.spec.js` asserts `window.gremlins` is undefined; the built bundle contains zero references to `gremlins` as a global assignment target.

---

## SPEC-DEPS-01: upgrade all npm frameworks to latest

- [x] `npm audit` run and baseline recorded
- [x] `npm outdated` empty for upgraded set
- [x] `npm run test` passes post-upgrade (14 suites, 47 tests)
- [x] `npm run build` succeeds post-upgrade (`dist/futterman.min.js` created)
- [x] `npm run playwright:run` passes on chromium + firefox post-upgrade
- [x] `npm run lint` clean post-upgrade
- [x] `npm audit` shows no high/critical (or documented residual)
- **Scope:** `package.json` + `package-lock.json` version bumps and required config migrations for breaking majors (eslint 9 flat config, husky 9, rollup 4 plugin renames, prettier 3, rimraf 4+, jest 30 jsdom env). No changes to `src/` behaviour, no new runtime dependencies, no new test frameworks.

---

## SPEC-DEPS-02: keep dependencies on latest compatible; defer Babel 8; migrate ESLint 10

- [ ] `.github/dependabot.yml` ignores `@babel/* >= 8` (7.x patches still proposed)
- [ ] Babel 8 PRs closed with documented blocker (`@rollup/plugin-babel` has no Babel 8 release)
- [ ] ESLint 10 migration merged: `eslint ^10`, `@eslint/js` (+`globals`) added, dead `.eslintrc.js` removed
- [ ] `npm run lint` clean, `npm test` 47/47, `npm run build` succeeds post-migration
- **Out of scope:** Babel 8 code migration, `src/` changes.

---

## SPEC-UI-01: additive 80s stylesheet loaded after index.css

- [x] `index.css` is unmodified (`git diff bookmarklet/index.css` empty).
- [x] `bookmarklet/futterman-80s.css` exists and is linked in `<head>` after the `index.css` link.
- **Evidence:** `git diff bookmarklet/index.css` → no changes; `bookmarklet/futterman-80s.css` present; head link order: `index.css` then `futterman-80s.css`.

## SPEC-UI-02: all original structure preserved

- [x] `#gremlins-form`, all 11 checkbox ids/names, `#bookmarklet`, `#code`, `.bookmarklet-container`, `.code-container`, `.code-title`, `.code` unchanged.
- [x] No elements added inside `#gremlins-form` or `#code`.
- [x] Inline generator JavaScript updated to `futterman.*` API; script loading uses version-pinned unpkg URL.
- **Evidence:** grep confirms all IDs/names/classes present; inline script at `bookmarklet/index.html` uses `futterman` API.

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
- **Evidence:** `src/species/typer.js` now `typeSignal.textContent = String.fromCharCode(key);`; `grep innerHTML src/` matches only `*.spec.js` test setup; `npm run test` 14/47 pass; `npm run playwright:run` 16/16 pass.

### SPEC-SEC-02: formFiller password overwrite risk documented

- [x] `src/species/formFiller.js` documents that `input[type="password"]` is filled by default and how to exclude it via `canFillElement`
- [x] Behaviour unchanged (password still filled by default; covered by SPEC-FUTTERMAN-09)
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
- **Evidence:** `eslint.config.js` rules add the three core rules as `error`; `npm run lint` → 0 errors / 0 warnings (exit 0).

### SPEC-SEC-06: security process in place

- [x] `SECURITY.md` exists with disclosure process and residual-risk list
- [x] `.github/dependabot.yml` enables weekly npm dependency updates
- **Evidence:** `SECURITY.md` created (supported versions, reporting, residual risks); `.github/dependabot.yml` created (npm, weekly).

---

## Regression

- Existing jest suite (`npm run test`) still passes (14 suites, 47 tests)
- Existing playwright formFiller test (`tests/formFiller.spec.js`) still passes (seeded values `7uv`, `693`, `ul@codipo.vn`)

## Attributions

- Icon pack: Yoolk Gremlins Flat Icon & Avatar Stripe — see `bookmarklet/ATTRIBUTIONS.md`

## SPEC-UI-14: rendercentral Stripe PNG documented in ATTRIBUTIONS.md

- [x] `bookmarklet/ATTRIBUTIONS.md` includes section for rendercentral Stripe PNG with source, artist, license status, and usage decision
- [x] Usage decision: used as subtle background on `.bookmarklet-container` via CSS `::before`; written permission obtained from rendercentral; original PNG retained alongside optimized WebP

## SPEC-UI-15: rendercentral Stripe PNG used as subtle background on `.bookmarklet-container`

- [x] Optimized WebP exists at `bookmarklet/icons/Stripe/stripe_gremlins_rendercentral.webp` (≤800 px wide, ≤400 KB); original PNG retained
- [x] CSS `::before` rule on `.bookmarklet-container` with `background-image`, `background-size: cover`, `opacity: 0.6`, `z-index: -1`, `pointer-events: none`
- [x] Background is static (no animation); `prefers-reduced-motion: reduce` does not alter the background, so `opacity: 0.6` applies for all users
- [x] No elements added inside `#gremlins-form` or `#code`; no layout shift

## SPEC-300: 3.0.0 species scaffolding

Additive scaffolding for the 3.0.0 release line. No version bump, no changelog
entry, default horde unchanged.

### SPEC-300-01: four new species files follow the established factory pattern

- [x] `src/species/stripe.js`, `mohawk.js`, `electric.js`, `daffy.js` each export a
      default factory `(userConfig = {}) => ({ logger, randomizer, window }) => () => {}`
- [x] Each provides sensible defaults, a `canX`/`preferX` predicate, and a `showAction`
      with a distinct colour/label (stripe=purple S, mohawk=crimson M, electric=cyan E, daffy=gold D)
- **Evidence:** files present under `src/species/`; `npm run lint` clean.

### SPEC-300-02: index exports new species; default horde unchanged

- [x] `src/index.js` imports the four factories and adds them to the `species` object
- [x] `defaultConfig.species` still uses only the original five species
- **Evidence:** `src/index.js` `species` object lists 9 species; `defaultConfig.species` unchanged.

### SPEC-300-03: unit tests for each new species

- [x] `stripe.spec.js`, `mohawk.spec.js`, `electric.spec.js`, `daffy.spec.js` mirror the
      existing species test style (log, showAction on/off, predicate retry/give-up, happy path)
- **Evidence:** `npm test` passes including the four new suites.

### SPEC-300-04: public API surface checks updated

- [x] `src/bundle.contract.spec.js` and `src/index.spec.js` assert the four new species and
      `allSpecies` length 9
- **Evidence:** `npm run build` then `npm test` pass.

### SPEC-300-05: docs updated; no version bump

- [x] `README.md` lists the four new species; `SECURITY.md` documents Mohawk destructive
      clicks and `confirmDialogs`
- [x] `package.json` version and `CHANGELOG.md` untouched
- **Evidence:** `git diff` shows no change to `package.json` version or `CHANGELOG.md`.

### SPEC-300-06: per-species edge-case unit tests

- [x] `stripe` fill/scroll/type micro-action branches; `electric` zero-event and
      `eventTypes` subset; `daffy` radio path, empty `select`, `maxLength` boundary
- **Evidence:** `npm test -- src/species` → 9 suites / 99 tests pass.

### SPEC-300-07: Playwright e2e for the new species

- [x] `tests/pages/species.html` fixture + `tests/new-species.spec.js` (no uncaught
      exceptions; page responsive after attack)
- **Evidence:** `npm run playwright:run` → 20 tests pass (chromium + firefox).

### SPEC-300-08: bookmarklet updates

- [x] Four new species added to the bookmarklet picker; bundle pin bumped to
      `futterman.js@3.0.0` (picker + `exposeFutterman`)
- **Evidence:** `bookmarklet/index.html` species checkboxes + `speciesNames`; pin `3.0.0`.
- **Note:** the CDN pin resolves only after `npm publish` of 3.0.0; publish must precede
  the gh-pages deploy.

### SPEC-300-09: duplicate scan

- [x] `npm run dry` executed; no duplication introduced by the 3.0.0 species. The single
      flagged pair (`src/index.spec.js` / `src/strategies/distribution.spec.js`) is pre-existing.
- **Evidence:** `npm run dry` → 1 pre-existing pair, none in `src/species/`.

### SPEC-300-10: release bump

- [x] `package.json` → `3.0.0`; `package-lock.json` name/version aligned; `CHANGELOG.md`
      3.0.0 entry; `SECURITY.md` supported-versions table updated
- **Evidence:** `package.json` version `3.0.0`; build/test/lint/e2e green.

### SPEC-300-11: merge

- [ ] Mark PR #9 ready for review and merge into `release/3.0.0` (release action —
      requires explicit confirmation; not performed automatically)
- **Evidence:** pending.

---

## SPEC-350: 3.5.0 lifecycle reliability and safety

Additive work for the v3.5.0 release line. Defaults and public API unchanged unless noted.

### SPEC-350-01: cleanup runs on all unleash paths

- [x] `unleash` wraps strategy execution in try/finally so `cleansUps` run on normal completion, explicit stop, and rejection.
- [x] Original rejection is preserved when a strategy rejects.
- [x] Cleanup failures are reported separately and do not obscure the original error.
- **Evidence:** `npm test` lifecycle suite passes.

### SPEC-350-02: idempotent stop

- [x] `stop()` is safe to call before, during, and after unleash.
- [x] Repeated `stop()` calls do not throw or double-invoke cleanup.
- **Evidence:** `npm test` lifecycle suite passes.

### SPEC-350-03: mogwai global restoration on failure paths

- [x] Each mogwai's `cleanUp` is invoked on failure paths, including `alert` restoring `window.alert/confirm/prompt`.
- **Evidence:** `npm test` lifecycle suite passes.

### SPEC-350-04: conservative safety preset (opt-in)

- [x] Preset excludes password, hidden, disabled, inert, destructive, submit, navigation targets.
- [x] Mohawk, Stripe, Daffy disabled by default in preset.
- [x] Default horde and `defaultConfig` unchanged.
- **Evidence:** `npm test` preset suite passes.

### SPEC-350-05: destructive behaviour tests on controlled fixtures

- [x] Controlled DOM fixtures cover delete/reset/logout/cancel/discard/clear/submit, password, hidden, disabled, inert, unlabelled, navigation.
- [x] No real data destruction occurs.
- **Evidence:** `npm run playwright:run` passes.

### SPEC-350-06: seeded repeatability

- [x] Seeded tests reproduce under controlled conditions; seed reported in diagnostics on failure.
- **Evidence:** `npm test` + `npm run playwright:run` pass.

### SPEC-350-07: package validation

- [x] `npm run build` → `dist/futterman.min.js` + map; `window.futterman` defined, `window.gremlins` undefined.
- [x] `npm pack` tarball installs in clean consumer; entry points load; metadata correct; no stale `gremlins` branding.
- **Evidence:** consumer smoke test passes.

### SPEC-350-08: documentation and CI

- [x] README/API/safety/lifecycle/preset/randomness docs updated.
- [x] CI covers new tests; pipeline reproducible.
- **Evidence:** `npm run lint` clean; CI green.

## Next implement target

None — 3.5.0 lifecycle reliability and safety (SPEC-350-01..08) complete. Remaining: execute release (standard-version, tag, publish, gh-pages deploy).
