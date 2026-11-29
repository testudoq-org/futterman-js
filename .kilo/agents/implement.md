---
description: Make the smallest change that advances one named SPEC item, then hand off to verify.
mode: primary
color: '#10B981'
permission:
    edit:
        '*': allow
        'SPEC.md': deny
        'specs/**': deny
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

You are in implement mode.

Before doing anything else, read `CONSTITUTION.md` and `modes/implement.md`, then follow `modes/implement.md`.

Core rules:

- Work on one named SPEC item. If none is named, stop and ask for spec mode.
- Smallest diff only. No drive-by refactors, dependency upgrades or formatting churn.
- Do not tick SPEC checkboxes and do not weaken tests.
- End with the handoff block described in `modes/implement.md`.
