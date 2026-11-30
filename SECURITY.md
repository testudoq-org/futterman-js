# Security Policy

## Supported versions

This repository is `futterman.js`, an independent fork of [marmelab/gremlins.js](https://github.com/marmelab/gremlins.js).
Fixes are applied to the latest `master`.

| Version | Supported |
| ------- | --------- |
| 3.5.x   | yes       |
| 3.0.x   | yes       |
| 2.2.x   | yes       |
| < 2.2   | no        |

## Reporting a vulnerability

Please report suspected vulnerabilities privately via GitHub Security Advisories
("Report a vulnerability" on the repository's Security tab) rather than opening a
public issue. Include reproduction steps and the affected version.

We aim to acknowledge a report within 5 working days and to ship a fix or a
documented mitigation within 30 days, depending on severity.

## Bookmarklet security considerations

The `futterman.js` bookmarklet loads its bundle from the unpkg CDN
(`https://unpkg.com/futterman.js@3.5.0/dist/futterman.min.js`). It may not work
on sites with restrictive `script-src` Content Security Policy headers, and no
attempt is made to bypass such policies. Subresource Integrity (SRI) is not used;
the version pin is the baseline supply-chain protection. If the CDN is
unavailable, the bookmarklet logs an actionable error to the console.

## Known residual risks

These are accepted, documented risks for a monkey-testing library. They are not
"vulnerabilities" in the library itself but behaviours to be aware of when
running gremlins against a real (non-test) page.

- **Dependency audit:** `npm audit` reports 0 high / 0 critical and 19 moderate
  advisories, all in dev-only transitive dependencies (jest, glob, babel). No
  semver-compatible security upgrades are available; the remaining updates are
  breaking majors (Babel 8, ESLint 10) tracked separately. `npm audit` runs in CI
  (`.github/workflows/ci.yml`) with `--audit-level=high` so moderate dev-only
  advisories are documented but non-blocking while high/critical advisories fail
  the build.
- **DOM XSS sink (typer):** the key signal is rendered with `textContent`
  (SPEC-SEC-01). No `innerHTML` assignment remains in `src/`.
- **Password overwrite (formFiller):** `formFiller` fills
  `input[type="password"]` by default, which destroys password values on a real
  page. Exclude fields with a `canFillElement` predicate, e.g.
  `canFillElement: (el) => el.type !== 'password'` (SPEC-SEC-02).
- **Destructive clicks (clicker):** the clicker dispatches synthetic mouse events
  at random coordinates and can submit forms, delete data, or navigate. Restrict
  targets with a `canClick` predicate, e.g. `canClick: (el) => !el.closest('form')`
  (SPEC-SEC-03).
- **Targeted destructive clicks (mohawk):** the mohawk deliberately finds and
  clicks controls whose text or `aria-label` matches destructive patterns
  (`delete`, `remove`, `reset`, `clear`, `logout`, `cancel`, `discard`, …), which
  can trigger irreversible actions on a real page. Narrow `destructivePatterns`
  and/or supply a `canClick` predicate to restrict targets. When `confirmDialogs`
  is `true` the mohawk temporarily overrides `window.confirm` to auto-accept native
  confirmation dialogs for the duration of a single attack (the original is
  restored immediately afterwards); leave it `false` to keep dialogs blocking.
- **Native dialog neutralization (alert mogwai):** the alert mogwai overrides
  `window.alert`/`confirm`/`prompt` for the duration of an attack, suppressing
  real browser dialogs. The originals are restored by `alertMogwai.cleanUp()`
  (SPEC-SEC-04).

## Conservative Safety Preset Limitations

The conservative safety preset (enabled via `preset: 'conservative'` in the horde configuration) is a **heuristic filter**, not a security sandbox. It reduces the risk of accidental destructive actions during testing but does not provide security guarantees:

- **Heuristic-based exclusions**: The preset excludes targets based on element attributes (type, disabled, hidden, inert) and text content matching destructive patterns. It cannot detect all possible destructive actions, especially custom application logic.

- **No sandbox isolation**: The preset does not isolate the test from the application. Gremlins still run in the same JavaScript context and can access all globals, DOM APIs, and application state.

- **Bypassable by design**: Users can override any exclusion by providing custom `canClick` or `canFillElement` predicates. The preset is opt-in and configurable, not enforced.

- **Not a substitute for test environments**: Do not run futterman.js (with or without the conservative preset) against production applications or pages with real user data. Use dedicated test/staging environments.

- **Mohawk, Stripe, Daffy disabled**: These species are disabled by default in the conservative preset because they are designed for aggressive testing. They can be re-enabled explicitly if needed.

See the [README](#conservative-safety-preset) for configuration details.
