---
name: browser-testing
description: Run or add browser-level smoke tests, including loading an unpacked extension, checking injected UI and framed-page rendering. Use when verify needs UI or end-to-end evidence for a SPEC item.
---

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

# Skill: Browser testing

UI and extension smoke tests in a real browser context, using the browser automation tool the project already has.

## Use when

Verify needs evidence that the extension loads, injects UI, or renders its responsive preview or device grid.

## Procedure

1. Find the existing browser-test configuration and tests.
2. Prefer stable selectors and explicit waits over fixed timeouts.
3. For extensions, load the unpacked package (for example `extension-mv3/`) the way the repository already does it, normally through a persistent browser context with the extension path passed as a launch argument.
4. Run the narrowest test file that covers the SPEC item.
5. Keep screenshots or traces for failures.

## Rules

- One smoke path per critical SPEC item is enough until the feature is stable.
- Do not assert on third-party page content that has nothing to do with the extension.
- Pages that forbid framing will fail the device grid. Use `example.com` or a local fixture for positive cases.

## Evidence to return

- Command run
- Pass or fail
- Trace or screenshot path on failure
- Console errors that belong to the extension (ignore noise from other extensions)
