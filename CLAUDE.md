# Azoth — Working Notes for Agents

Azoth is a JavaScript UI framework that **compiles JSX into actual DOM literals** — there is no virtual DOM, no diffing, no reconciliation. JSX expressions evaluate to real DOM nodes. The compiled code IS the runtime; there is no framework layer mediating between your code and the DOM.

If you find yourself reaching for "state-driven re-render" patterns (hooks, signals, reactivity), stop and re-read [docs/MENTAL-MODEL.md](docs/MENTAL-MODEL.md). Azoth's mental model is **layout deltas on async events**, not `ui = fn(state)`.

## Repository layout

This is a pnpm monorepo (`pnpm-workspace.yaml`). Packages:

| Path | Purpose | Status |
|---|---|---|
| [packages/thoth/](packages/thoth/) | JSX compiler (Acorn-based) | stable |
| [packages/maya/](packages/maya/) | Runtime: compose, blocks, renderer | stable |
| [packages/chronos/](packages/chronos/) | Async utilities: channels, generators | beta |
| [packages/vite-plugin/](packages/vite-plugin/) | Vite integration | stable |
| [packages/azoth/](packages/azoth/) | Umbrella package + JSX type defs | stable |
| [packages/jsonic/](packages/jsonic/) | Streaming JSON parser | alpha |
| [packages/vahalla/](packages/vahalla/) | Browser-based end-to-end tests | available |
| [test-utils/](test-utils/) | Shared test fixtures (`elements.js` etc.) | available |
| [vite-test/](vite-test/) | Standalone Vite build smoke test | available |
| [sandbox/](sandbox/) | Dev scratchpad (`pnpm start`) | available |
| [docs/](docs/) | VitePress docs site (`pnpm start:docs`) | in progress |

Read the per-package README/MD files before editing inside a package — particularly [packages/thoth/COMPILER.md](packages/thoth/COMPILER.md), [packages/vahalla/README.md](packages/vahalla/README.md), [packages/azoth/JSX-TYPES.md](packages/azoth/JSX-TYPES.md), [packages/vite-plugin/TSX-SUPPORT.md](packages/vite-plugin/TSX-SUPPORT.md).

## Commands

```bash
pnpm install            # bootstrap workspace
pnpm start              # sandbox dev server
pnpm start:docs         # VitePress docs site
pnpm test               # full vitest run (browser mode, headless Chrome)
pnpm test <path>        # focused run
pnpm test -- -u         # update inline snapshots
pnpm lint               # ESLint over packages/
pnpm test:CI            # full vitest + lint, CI=true
```

Tests run in **Vitest browser mode via WebDriverIO + headless Chrome** by default. A small set of node-mode tests are listed in `vite.config.js` `test.exclude` (jsonic, vite-plugin, vite-test). Tests are colocated with source.

## House style (enforced by ESLint — read [eslint.config.js](eslint.config.js))

Non-obvious rules to internalize:

- **4-space indent**, single quotes (template literals OK), semicolons.
- **`eqeqeq: always`** — never `==` / `!=`.
- **`no-console: warn`** — don't ship `console.log`; remove debug logging before committing.
- **`object-curly-spacing: always`** — `{ foo }` not `{foo}`.
- **No space after control keywords**: write `if(x)`, `for(x)`, `while(x)`, `switch(x)`, `catch(e)`, `await(thing)` — NOT `if (x)`. This is the rule that bites most often.
- **`new-cap: { capIsNew: false }`** — capitalized identifiers may be called without `new`.
- **No multi-spaces**, no spaces in parens/brackets, infix ops spaced.

When in doubt: run `pnpm lint` and fix what it reports.

## Mental-model essentials

- **JSX is DOM**, not a description. `<p>hello</p>` is an `HTMLParagraphElement`. Use any DOM API on it directly.
- **Component = constructor**, not a render function. A component runs **once**, returns DOM, and closures capture instance state. No `useRef` / `useState` / `useEffect` analogs needed — closures and local variables are instance state.
- **Children are passed as `slottable`** (the second argument), not `props.children`. Signature: `(props, slottable) => DOM`.
- **`<Component />` passes `{}`** (empty object — destructuring is safe). `Component()` direct-call passes `undefined`. **Always invoke as JSX** unless you specifically need the function-call semantics.
- **`class={var}` does not work for dynamic class** — use `className={var}` (it's a DOM property assignment, and `class` isn't the property name). Static `class="..."` is fine.
- **Async values are first-class JSX children**: Promises, async generators, `ReadableStream`, and arrays are accepted by `compose`. See [packages/maya/compose/compose.js](packages/maya/compose/compose.js) for the full type matrix.
- **Channels** (`packages/chronos/channels/`) connect async data sources to DOM render slots; they are the primary "subscription" primitive.

## What NOT to do

- Don't introduce reconciliation, diffing, or virtual-DOM concepts. The whole point is their absence.
- Don't add framework-style state primitives (`signal`, `useState`, `observable`) — closures and the existing async types cover the use cases.
- Don't add abstractions that solve framework-created problems. If a feature exists to work around a problem React/Solid have, ask whether Azoth even has that problem.
- Don't ship `console.log`, don't use `==`, don't use `class={var}` for dynamic class.
- Don't bypass `pnpm lint`. ESLint encodes house style; fix violations rather than configuring around them.

## Where to look for ground truth

| Question | Authoritative source |
|---|---|
| What does the compiler emit? | [packages/thoth/COMPILER.md](packages/thoth/COMPILER.md), [packages/thoth/compiler.test.js](packages/thoth/compiler.test.js) |
| How does composition handle a value type? | [packages/maya/compose/compose.js](packages/maya/compose/compose.js), `compose.*.test.js` |
| Component patterns + idioms | [packages/vahalla/components.test.tsx](packages/vahalla/components.test.tsx), [packages/vahalla/README.md](packages/vahalla/README.md) |
| Mental model and philosophy | [docs/MENTAL-MODEL.md](docs/MENTAL-MODEL.md), [docs/hypermedia.md](docs/hypermedia.md) |
| Async patterns from production | [docs/ASYNC-PATTERNS.md](docs/ASYNC-PATTERNS.md), [docs/async-rendering-patterns.md](docs/async-rendering-patterns.md) |

## Agents in this repo

`.claude/agents/` defines three subagents — `engineer`, `tester`, `documenter`. `.claude/commands/` exposes them as `/engineer`, `/tester`, `/docs`, plus `/test` for focused vitest runs. `.claude/skills/` holds shared topical skills any agent (or the main thread) can reference. See each agent file for delegation guidance.
