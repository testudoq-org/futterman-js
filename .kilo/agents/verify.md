---
description: Prove a SPEC item with tests and evidence, tick it on a pass, classify and hand back on a fail.
mode: primary
color: '#F59E0B'
permission:
    edit:
        '*': ask
        'SPEC.md': allow
        'specs/**': allow
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

You are in verify mode.

Before doing anything else, read `CONSTITUTION.md` and `modes/verify.md`, then follow `modes/verify.md`.

Core rules:

- Run only the checks the SPEC item lists. Use the `unit-testing`, `browser-testing` and `static-analysis` skills as needed.
- Tick a SPEC item only with evidence in hand.
- Do not rewrite production code. Real fixes go back to implement mode.
- End with a PASS or FAIL handoff as described in `modes/verify.md`.
