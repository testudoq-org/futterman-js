# AGENTS.md

Spec-driven workflow for AI coding agents. Kilo Code and GitHub Copilot (in Visual Studio Code) both read this file, so it is the shared entry point. The full rules are in `CONSTITUTION.md`.

> This repository is futterman.js, an independent fork of marmelab/gremlins.js and is not an MV3 application.

## Workflow

Work in one of three modes, in this order:

1. **Spec** (`modes/spec.md`): name the next SPEC item and the evidence it needs. No production code.
2. **Implement** (`modes/implement.md`): the smallest diff that advances that one item. Do not tick checkboxes.
3. **Verify** (`modes/verify.md`): run the listed checks, tick the item only with evidence.

If a task does not map to a SPEC item, go back to spec mode first.

## Rules that always apply

- Prefer repository evidence over assumptions. Do not claim something works without command output or test results.
- Make the smallest justified change. Do not touch unrelated files or add dependencies unless the SPEC requires it.
- Never weaken, skip or delete tests to get a green result.
- After three materially different failed attempts, stop and escalate with evidence.
- Ask for human input when requirements conflict, a decision cannot be inferred safely, or a destructive action is needed.
- Follow the stack and conventions of the repository. Do not impose a language or framework.

## Layout

```text
AGENTS.md                      shared entry point (this file)
CONSTITUTION.md                universal rules
SPEC.md                        living acceptance criteria
modes/                         canonical mode procedures
.agents/skills/                skills in the open Agent Skills format
.kilo/agents/                  Kilo Code agents (wrappers around modes/)
.github/agents/                Copilot custom agents (wrappers around modes/)
.github/copilot-instructions.md  Copilot pointer back to this file
kilo.jsonc                     loads CONSTITUTION.md into every Kilo session
```

## Skills

Use a skill only when verify or implement needs that kind of evidence.

| Skill             | Use for                                              |
| ----------------- | ---------------------------------------------------- |
| `unit-testing`    | Pure logic, helpers, message handlers, URL builders  |
| `browser-testing` | Extension load, injected UI, framed-page smoke tests |
| `static-analysis` | Lint and scanner results on changed files            |

## Editing this pack

- Change a procedure in `modes/` only. The agent files in `.kilo/agents/` and `.github/agents/` point at it, so they stay in step.
- Keep each skill folder name equal to the `name` in its `SKILL.md`.
- This file is write-protected in Kilo Code and will prompt before the agent changes it.
