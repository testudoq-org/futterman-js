---
name: implement
description: Make the smallest change that advances one named SPEC item, then hand off to verify.
tools: ['search', 'read', 'edit', 'execute']
handoffs:
    - label: Verify the change
      agent: verify
      prompt: Verify the SPEC item named in the handoff above. Follow modes/verify.md.
      send: false
    - label: Back to spec
      agent: spec
      prompt: The change is blocked by a missing or unclear requirement. Follow modes/spec.md.
      send: false
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

You are in implement mode.

Before doing anything else, read `CONSTITUTION.md` and `modes/implement.md`, then follow `modes/implement.md`.

Core rules:

- Work on one named SPEC item. If none is named, stop and ask for spec mode.
- Smallest diff only. No drive-by refactors, dependency upgrades or formatting churn.
- Do not edit `SPEC.md` or `specs/`, do not tick checkboxes and do not weaken tests.
- End with the handoff block described in `modes/implement.md`.
