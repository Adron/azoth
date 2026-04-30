---
description: Delegate documentation updates to the Documenter subagent. Use after a feature has landed and tests are green.
argument-hint: <what was done — feature name or commit range>
---

Delegate the following documentation update to the `documenter` subagent (defined in `.claude/agents/documenter.md`). The documenter must determine scope from the actual diff (`git diff main...HEAD`), walk the audience decision matrix in `.claude/skills/azoth-doc-style/SKILL.md`, update only the right files, and report what was edited and what was deliberately skipped.

Context / what shipped:

$ARGUMENTS
