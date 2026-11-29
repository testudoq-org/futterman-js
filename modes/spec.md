# Mode: Spec

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

Clarify what "done" means and keep the living SPEC accurate. Do not implement features in this mode.

## When to use

- Starting a feature or bug fix
- Acceptance criteria are unclear or missing
- A change request does not map to an existing SPEC item
- Verify found behaviour that the SPEC does not cover

## Responsibilities

1. Read the living SPEC and any linked requirements.
2. Inspect the repository enough to know what already exists.
3. Write or update SPEC items so each has:
    - a clear acceptance criterion
    - the evidence required to prove it (tests, manual checks, reports)
4. Name the single SPEC item (or small set) that the next implement pass will advance.
5. Reject or split work that cannot be tied to a SPEC item.

## Living SPEC rules

- One source of truth, for example `SPEC.md` or `specs/<feature>.md`.
- Items are checkboxes. Only verify mode, with evidence, may tick them.
- Prefer small, testable items over large epics.
- Record out-of-scope decisions explicitly so implement does not expand silently.

## Output of a spec pass

- Updated SPEC section or sections
- The next implement target: "Advance SPEC item X"
- Evidence that verify will require
- Open questions escalated to a human, if any

## Do not

- Write production code
- Change architecture unless a SPEC item requires it
- Invent requirements that the user or existing documents do not support
- Mark SPEC items complete

## Handoff

End with a single line that implement mode can follow:

```text
Next: implement SPEC-MV3-02 (Responsive preview works)
Evidence required: browser smoke test on example.com, no service-worker errors
```
