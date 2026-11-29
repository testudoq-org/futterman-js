# Traceability matrix

Maps requirements (SPEC/COV ids) to tests, the AI mode/skill that owns them, the
evidence command, and current status. Test blocks are prefixed with their id so
`rg "COV-05"` / `rg "SPEC-FUTTERMAN-05"` lists the exact tests.

Convention: `describe('ID: ...')` / `it('ID: ...')` in `*.spec.js`.

| Requirement       | Test (file:test)                                                   | Mode/Skill (AI prompt)   | Evidence command             | Status                           |
| ----------------- | ------------------------------------------------------------------ | ------------------------ | ---------------------------- | -------------------------------- |
| COV-05            | `src/strategies/bySpecies.spec.js:COV-05: bySpecies stop() branch` | implement / unit-testing | `npm run test -- --coverage` | implemented                      |
| COV-06            | `src/mogwais/gizmo.spec.js:COV-06: gizmo ...`                      | implement / unit-testing | `npm run test -- --coverage` | implemented                      |
| COV-07            | `src/species/typer.spec.js:COV-07: typer ...`                      | implement / unit-testing | `npm run test -- --coverage` | implemented                      |
| SPEC-FUTTERMAN-01 | `src/bundle.contract.spec.js`                                      | implement / unit-testing | `npm run build`              | implemented                      |
| SPEC-FUTTERMAN-02 | `tests/monkey.spec.js`                                             | verify / browser-testing | `npm run playwright:run`     | implemented                      |
| SPEC-FUTTERMAN-05 | `.github/workflows/ci.yml`                                         | implement                | CI workflow run              | implemented                      |
| SPEC-FUTTERMAN-13 | `.github/workflows/ci.yml`                                         | implement                | CI workflow run              | implemented                      |
| Quality ratchet   | `scripts/coverage-ratchet.js` + `quality-baseline.json`            | implement                | `npm run ratchet:coverage`   | implemented                      |
| SPEC-SEC-05       | `eslint.config.js`                                                 | verify / static-analysis | `npm run lint`               | implemented                      |
| SPEC-FUTTERMAN-11 | `src/**` (dry-4-js)                                                | verify                   | `npm run dry`                | implemented                      |
| SPEC-FUTTERMAN-12 | `coverage/lcov.info` (crap4js)                                     | verify                   | `npm run crap`               | implemented (non-blocking in CI) |

## How to read

- `Mode/Skill` names the Kilo mode (`spec`/`implement`/`verify` in `modes/`) and
  skill (`unit-testing`/`browser-testing`/`static-analysis` in `.agents/skills/`)
  that owns the item. This makes the existing implicit test→requirement→prompt
  chain explicit (SPEC plan §6).
- Review this matrix in the same PR that changes a SPEC item or its tests.
