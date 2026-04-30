---
description: Run Vitest headlessly. With no argument runs the full suite; with a path runs focused.
argument-hint: [path or package — e.g. packages/maya/compose]
allowed-tools: Bash(pnpm test:*), Bash(pnpm lint:*)
---

Run the focused or full Vitest suite headlessly. Tests are configured for headless Chrome via WebDriverIO in `vite.config.js`; do not pass watch flags or override headless.

If `$ARGUMENTS` is empty, run the full suite:
```
pnpm test
```

If `$ARGUMENTS` is non-empty, treat it as a path or filter and run focused:
```
pnpm test $ARGUMENTS
```

After the run completes, summarize:
- Pass / fail counts.
- For any failure: file, test name, and the assertion that failed (concise — full output is in scrollback).
- If anything failed, suggest whether to dispatch the `tester` agent (`/tester`) to investigate, or fix manually if it's a one-line obvious break.

Do **not** auto-update snapshots (`-- -u`). Snapshot updates are a deliberate human/agent decision after reading the diff.
