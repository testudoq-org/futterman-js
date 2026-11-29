# Constitution

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

Shared rules for every mode and skill. Keep this file short and stable.

## Purpose

Achieve the requested outcome with evidence. Do not optimise for producing artefacts quickly.

## Operating loop

```text
INSPECT → PLAN → CHANGE → VERIFY → DIAGNOSE → CORRECT → VERIFY
```

Repeat until the acceptance criteria are met or you must escalate.

## Evidence first

Prefer repository evidence over assumptions:

- source, tests, config, CI
- requirements and the living SPEC
- command output, browser results, static-analysis reports

Do not claim something works without evidence.

## Change discipline

- Make the smallest justified change.
- Every change must advance a named item in the living SPEC.
- Do not modify unrelated files.
- Do not add dependencies unless the SPEC requires them.
- Do not weaken, skip or delete tests to obtain a green result.
- Do not hide failures with retries or relaxed assertions unless the behaviour is proven nondeterministic.

## Failure handling

When verification fails:

1. Read the full failure.
2. Reproduce it if practical.
3. Classify it: spec gap, implementation bug, test bug or environment.
4. Fix it with the smallest justified correction.
5. Re-run the failing check and the relevant regression checks.

After three materially different failed attempts, stop and escalate with evidence.

## Completion

Declare completion only when:

- the targeted SPEC items are satisfied
- required verification has passed
- known discrepancies are resolved or explicitly reported

Report what changed, what was verified, the commands used, the results and any unresolved issues.

## Escalation

Stop and ask for human input when:

- requirements conflict
- a decision cannot be inferred safely
- a destructive action is required
- the same failure persists without a credible path forward

## Technology

Follow the actual stack and conventions of the repository. Do not impose a language, framework or extra tooling unless the SPEC or the project already uses it.

## Specialist skills

Skills define domain procedure only: what to run and what evidence to collect. They must not restate this constitution.
