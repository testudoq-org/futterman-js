# Mode: Implement

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

Make the smallest change that advances one named SPEC item. Leave the tree ready for verify.

## When to use

- Spec mode has named the next SPEC item and its required evidence
- A previous verify pass found a defect tied to an existing SPEC item

## Preconditions

- A living SPEC exists
- The target SPEC item is named
- The required evidence for that item is known

If any of these is missing, switch to spec mode first.

## Responsibilities

1. Inspect only the code needed for the named SPEC item.
2. Plan the smallest diff that can satisfy the acceptance criterion.
3. Apply that change.
4. Keep existing behaviour unless the SPEC item explicitly changes it.
5. Stop when the change is ready for verification. Do not run the full verify suite unless asked.

## Change rules

- One SPEC item per implement pass when practical.
- No drive-by refactors, dependency upgrades or formatting-only churn.
- Match project conventions (modules, naming, bundling).
- If the item requires tests, add or adjust the minimum tests that verify will run.
- If an unclear requirement blocks you, escalate. Do not guess product behaviour.

## Output of an implement pass

- Files changed
- SPEC item advanced (id and title)
- How to verify (commands or checks that verify mode should run)
- Risks or partial work, if any

## Do not

- Tick SPEC checkboxes (verify owns that)
- Widen scope to "while we are here" work
- Disable or weaken tests to make the change look complete
- Start a new architectural direction without a SPEC item

## Handoff

```text
Advanced: SPEC-MV3-02
Changes: <files>
Verify with: <commands or checks from the SPEC evidence list>
```
