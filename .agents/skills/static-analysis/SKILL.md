---
name: static-analysis
description: Run lint and static-analysis scanners on changed files and report issue counts and rule ids. Use when verify needs hygiene evidence or a SPEC item requires a clean static pass.
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

# Skill: Static analysis

Lint and scanner checks, run locally, including in a container where the project defines one.

## Use when

Verify asks for hygiene evidence on changed files, or the SPEC requires a clean static pass.

## Procedure

1. Prefer project scripts (`npm run lint`, a Makefile target, or a compose file the project provides).
2. If the scanner runs in a container, run that exact compose file or script. Do not invent flags.
3. Scope the run to changed files when the tool supports it.
4. Treat only new issues on touched code as blockers unless the SPEC says otherwise.

## Available scanners

- `npm run lint` — ESLint over the repo.
- `npm run dry` — structural duplicate scan over `src` (dry-4-js).
- `npm run crap` — CRAP metric report from jest LCOV coverage (crap4js).

- Do not disable rules to pass a single change without SPEC agreement.
- Record rule ids and file locations for every failure.

## Evidence to return

- Command run
- Issue count and top findings on changed files
- Confirmation of a clean result when passing
