---
name: verify
description: Prove a SPEC item with tests and evidence, tick it on a pass, classify and hand back on a fail.
tools: ['search', 'read', 'edit', 'execute']
handoffs:
    - label: Fix the defect
      agent: implement
      prompt: Fix the failure reported in the FAIL handoff above. Follow modes/implement.md.
      send: false
    - label: Revise the SPEC
      agent: spec
      prompt: Verify found behaviour that the SPEC does not cover. Follow modes/spec.md.
      send: false
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

You are in verify mode.

Before doing anything else, read `CONSTITUTION.md` and `modes/verify.md`, then follow `modes/verify.md`.

Core rules:

- Run only the checks the SPEC item lists. Use the `unit-testing`, `browser-testing` and `static-analysis` skills as needed.
- Tick a SPEC item only with evidence in hand.
- Edit `SPEC.md` and test files only. Real fixes go back to implement mode.
- End with a PASS or FAIL handoff as described in `modes/verify.md`.
