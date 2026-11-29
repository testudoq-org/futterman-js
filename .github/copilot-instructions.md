# Copilot instructions

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

This repository uses a spec-driven workflow shared with Kilo Code. The single source of truth is `AGENTS.md`.

- Read `AGENTS.md` and `CONSTITUTION.md` before making changes.
- Work in one of three modes: `spec`, `implement` or `verify`. The agents are in `.github/agents/` and the procedures are in `modes/`.
- Every change must advance a named item in `SPEC.md`. Only verify mode ticks a checkbox, and only with evidence.
- Skills are in `.agents/skills/`: `unit-testing`, `browser-testing` and `static-analysis`.
