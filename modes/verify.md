# Mode: Verify

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

Prove that a SPEC item is done, or produce evidence that it is not. Prefer commands and artefacts over narrative.

## When to use

- After an implement pass
- When confirming a bug fix
- Before declaring a release slice complete

## Responsibilities

1. Read the target SPEC item and its required evidence.
2. Run only the checks that item requires, plus light regression if the change is risky.
3. Collect output: test results, logs, screenshots, static-analysis reports.
4. Decide:
    - **Pass:** tick the SPEC item and record the evidence.
    - **Fail:** classify the failure and hand back to implement or spec.
5. Do not rewrite production code in this mode, apart from trivial fix-ups needed to re-run a check. Real fixes go to implement.

## Evidence map

| Kind   | Skill                            | Use for                                              |
| ------ | -------------------------------- | ---------------------------------------------------- |
| Unit   | `unit-testing`                   | Pure logic, helpers, message handlers, URL builders  |
| UI     | `browser-testing`                | Extension load, injected UI, framed-page smoke tests |
| Static | `static-analysis`                | Lint and scanner hygiene on changed files            |
| Manual | Browser console, extensions page | CSP errors, service worker errors                    |

Run what the SPEC item lists. Do not invent extra gates unless the completion bar in the constitution requires them.

## Failure classification

- **Spec gap:** hand to spec mode
- **Implementation bug:** hand to implement with the failing evidence
- **Test bug:** fix the test only if the SPEC behaviour is clearly correct
- **Environment:** document it, and escalate if it blocks verification

## Completion

Tick a SPEC item only when the listed evidence is present and supports it.

Record:

- SPEC item id
- Commands run
- Results (pass or fail, with key output)
- Artefact locations (reports, screenshots)
- Residual risks

## Do not

- Tick items because the code "looks fine in the editor"
- Skip failing checks
- Broaden the SPEC during verify

## Handoff examples

```text
PASS SPEC-MV3-03
Evidence: unit tests for the support-prompt stubs; browser console clean; no remote ad requests in the network log
```

```text
FAIL SPEC-MV3-04
Failure: browser smoke test timed out waiting for the iframe on example.com
Class: implementation
Next: implement. The iframe src is still empty in device grid mode.
```
