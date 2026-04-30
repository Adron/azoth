---
name: azoth-vitest-patterns
description: How tests are organized and run in this repo (Vitest browser mode + a few node-mode files), how to use shared fixtures, snapshot conventions, and where each kind of test belongs. Load before writing, fixing, or running tests.
---

# Azoth Testing Patterns

Vitest 4, browser mode, headless Chrome via WebDriverIO. A small set of files run in node mode. Tests live next to the code.

## Run them

```bash
pnpm test                                    # full suite (headless by default)
pnpm test packages/maya/compose              # focus on a directory
pnpm test packages/maya/compose/compose.test.js   # one file
pnpm test -- -u                              # update inline snapshots
pnpm test:CI                                 # full + lint, CI=true
```

`vite.config.js` sets `browser.headless: true` and uses `webdriverio()` with Chrome. Don't disable headless without a reason — non-headless requires a display.

## File naming + placement

- **Colocated.** `compose.js` → `compose.test.js` in the same directory.
- **Browser-mode default.** Most tests are `.test.js` / `.test.jsx` / `.test.tsx` and use the DOM.
- **Node-mode exceptions** are listed explicitly in `vite.config.js` `test.exclude`:
  - [packages/jsonic/json-stream.test.js](../../../packages/jsonic/json-stream.test.js)
  - [packages/vite-plugin/index.test.js](../../../packages/vite-plugin/index.test.js)
  - [vite-test/plugin.test.js](../../../vite-test/plugin.test.js)
  - These touch parsers, build tooling, or filesystems and don't need a browser. If you add a new node-only test, add its path to that exclude list.

## Where each kind of test belongs

| Kind | Location | Use it for |
|---|---|---|
| **Compiler unit** | [packages/thoth/compiler.test.js](../../../packages/thoth/compiler.test.js), `transform/*.test.js` | JSX→code transformation, hash stability, source maps |
| **Runtime unit** | `packages/maya/{compose,renderer,blocks}/*.test.js` | compose dispatch, renderer behavior, list blocks |
| **Async unit** | `packages/chronos/{channels,generators}/*.test.{js,jsx}` | channel/branch/tee/generator semantics |
| **Vite plugin unit** | [packages/vite-plugin/index.test.js](../../../packages/vite-plugin/index.test.js) | transform IDs, options, virtual modules |
| **Streaming JSON unit** | [packages/jsonic/json-stream.test.js](../../../packages/jsonic/json-stream.test.js) | parser correctness |
| **Developer-facing JSX** | [packages/vahalla/](../../../packages/vahalla/) | end-to-end JSX-as-DOM, component patterns, regressions |
| **Build pipeline** | [vite-test/plugin.test.js](../../../vite-test/plugin.test.js) | Azoth in a real Vite build |

If a behavior is verifiable at the unit level, **prefer the unit test**. Vahalla is for things that genuinely require the full pipeline (compile + runtime + DOM).

## Test style

Single-behavior tests, AAA structure, inline snapshots.

```js
import { describe, test } from 'vitest';
import { compose } from './compose.js';
import { elementWithAnchor } from 'test-utils/elements';

describe('compose', () => {
    test('replaces prior text on second call', ({ expect }) => {
        const { dom, anchor } = elementWithAnchor();
        compose(anchor, 'first');
        compose(anchor, 'second');
        expect(dom).toMatchInlineSnapshot(`
          <div>
            second
            <!--1-->
          </div>
        `);
    });
});
```

Conventions:

- `expect` from the **test context** (`({ expect })`) — preferred over the global import.
- `toMatchInlineSnapshot` for DOM/HTML output. Run with `-- -u` to (re)generate.
- For browser-mode `.tsx` tests in vahalla, prefix the snapshot with `/* HTML */` so editors syntax-highlight:
  ```ts
  expect(fixture(el)).toMatchInlineSnapshot(/* HTML */ `"<p>hi</p>"`);
  ```
- One observable behavior per test. If a test asserts three unrelated things, split it.
- Tests should read top-to-bottom as a story. No setup files unless absolutely needed.

## Shared fixtures

`test-utils/` is aliased to `test-utils` in vite.config.js. Use it.

```js
import {
    $anchor, $text, $element,
    elementWithAnchor, elementWithText,
    elementWithTextAnchor, elementWithTextAnchorText,
    elementWithAnchorText,
    elements,        // array of factory functions
} from 'test-utils/elements';
```

`elements` is the standard "run this against every anchor configuration" sweep — see [packages/maya/compose/compose.test.js](../../../packages/maya/compose/compose.test.js) for the pattern.

For sleep / async timing, prefer Promise-based waits over arbitrary `setTimeout`.

## End-to-end (Vahalla)

[packages/vahalla/](../../../packages/vahalla/) is for the developer-facing JSX surface. Add tests there when:

- You're documenting an Azoth-specific behavior that differs from React (e.g., `<Component/>` vs `Component()`).
- You're capturing a regression that requires the compiler + runtime together.
- You're verifying a component pattern (slottable, nested composition).

The fixture is just `document.body`:

```ts
function fixture(node: Node): string {
    document.body.innerHTML = '';
    document.body.append(node);
    return document.body.innerHTML;
}
```

Use `.tsx` for vahalla files; the test config supports it. See [packages/vahalla/README.md](../../../packages/vahalla/README.md).

## Fixing tests vs fixing code

When a test fails, decide first **which** is wrong:

- If the test's assertion is wrong (stale snapshot, behavior intentionally changed, copy-paste typo) → fix the test, regenerate snapshots if needed (`-- -u`), commit the rationale.
- If the code is wrong (bug, regression) → fix the code, leave the test as is.
- If the test is correct and the change is intentional (new spec) → update the test deliberately, do not mass-`-u` snapshots without inspecting the diff.

**Never** `-- -u` to make red tests green without reading the snapshot diff.

## Adding a new test

1. Pick the right home (table above).
2. Write the smallest test that captures the behavior.
3. Use `test-utils/elements` if you need DOM fixtures.
4. Generate inline snapshots with `pnpm test <path> -- -u`.
5. Run focused: `pnpm test <path>`. Then full: `pnpm test`.
6. `pnpm lint` clean.
7. If the test must run in node mode, add its path to `vite.config.js` `test.exclude`.

## Pre-merge checklist

- [ ] New behavior has a unit test colocated with the source.
- [ ] Test name describes the observable behavior, not the implementation.
- [ ] Snapshots inspected (not auto-generated then ignored).
- [ ] `pnpm test` green end-to-end (headless).
- [ ] `pnpm lint` clean.
