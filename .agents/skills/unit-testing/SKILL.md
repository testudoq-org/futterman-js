---
name: unit-testing
description: Run or add unit tests for pure logic, helpers, message handlers and URL builders, then report pass or fail evidence. Use when verify or implement needs unit-level proof for a SPEC item.
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

# Skill: Unit testing

Unit and component tests, using whichever runner the project already has.

## Use when

Verify (or implement) needs evidence for pure logic, helpers, reducers, message handlers or URL construction.

## Procedure

1. Find the existing test configuration and the script that runs it (`package.json`, runner config files).
2. Place tests next to the source or under the test folder the project already uses.
3. Keep tests small and deterministic. Mock platform APIs (for example the extension runtime) at the boundary.
4. Run the narrowest command that covers the SPEC item, scoped to one file where the runner allows it.
5. Capture the exit code and any failing assertions.

## Rules

- Do not delete or skip tests to get a green result.
- Do not add heavy integration tests here. Use the `browser-testing` skill for UI and end-to-end checks.
- Match the module system of the project.

## Evidence to return

- Command run
- Pass or fail summary
- Relevant failure output, if any
