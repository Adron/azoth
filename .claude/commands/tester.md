---
description: Delegate test-writing or test-fixing to the Tester subagent (Vitest browser mode, headless).
argument-hint: <test task — file path, behavior to cover, or failure to investigate>
---

Delegate the following task to the `tester` subagent (defined in `.claude/agents/tester.md`). The tester must read `CLAUDE.md` and the vitest-patterns skill before writing tests, run headless via `pnpm test`, inspect snapshot diffs before regenerating, and report coverage added.

Task:

$ARGUMENTS
