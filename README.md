# Azoth

Azoth is a JavaScript UI framework that compiles JSX to actual DOM literals — not virtual descriptions. There is no virtual DOM, no diffing, no reconciliation. JSX expressions evaluate to real DOM nodes you can use with any Web Platform API.

Azoth fills two gaps in the web platform:

1. **DOM literals in JavaScript** — `<p>hello</p>` yields an actual `HTMLParagraphElement`
2. **Async-to-DOM integration** — Promises, async generators, streams, and observables pipe directly into the DOM

The result is a hypermedia architecture where UI evolves through event-driven deltas rather than state-driven re-renders.

## Quick Look

```jsx
// JSX returns real DOM nodes
const el = <p>Hello {name}</p>;
el.classList.add('greeting'); // Standard DOM API — just works

// Async data flows directly into the template
async function* StatusFeed() {
    yield <span>Connecting...</span>;
    for await (const status of eventSource) {
        yield <span>{status.message}</span>;
    }
}

const app = <div>{StatusFeed()}</div>;
document.body.append(app);
```

## Getting Started

Azoth uses Vite for development and builds:

```bash
npm install azoth
```

Add the Azoth plugin to your `vite.config.js`:

```js
import { defineConfig } from 'vite';
import azoth from 'azoth/vite-plugin';

export default defineConfig({
    plugins: [azoth()],
});
```

## Packages

package | purpose | status
---|---|---
[thoth](packages/thoth) | JSX compiler (Acorn-based). Transforms JSX into DOM templates + binding code | stable
[maya](packages/maya) | Runtime. DOM composition, rendering, and list management | stable
[chronos](packages/chronos) | Async utilities. Channels, generators, tee, branch | beta
[vite-plugin](packages/vite-plugin) | Vite integration for the Azoth compiler pipeline | stable
[jsonic](packages/jsonic) | Streaming JSON parser | alpha

## Projects

project | purpose | status
---|---|---
[sandbox](sandbox) | Developer scratchpad and demos | available
[test-utils](test-utils) | Shared test helpers | available
[vite-test](vite-test) | End-to-end Vite build pipeline test | available
[vahalla](packages/vahalla) | Browser-based integration tests (Vitest + Chrome) | available
[docs](docs) | Project documentation (VitePress) | in progress

## Key Concepts

- **JSX as DOM Literals** — Compiled JSX produces real DOM nodes, not virtual descriptions
- **Component = Constructor** — Component functions run once, return DOM. Closures just work
- **Layout Management** — Focus on "what layout change happens when data arrives," not "what state do I need"
- **Async is First-Class** — Promises, generators, streams, and observables are valid JSX children
- **Platform Alignment** — Direct access to all Web Platform APIs with no framework boundary
- **Channels** — Connect async data sources to DOM rendering via `channel()` or `<Channel>`

## Development

```bash
pnpm install
pnpm start          # Run sandbox dev server
pnpm start:docs     # Run docs site (VitePress)
pnpm test           # Run tests (Vitest browser mode)
pnpm lint           # Run ESLint on packages
```

## Documentation

See the [docs](docs/) folder for detailed documentation:

- [Mental Model](docs/MENTAL-MODEL.md) — Comprehensive guide to how Azoth thinks
- [Hypermedia](docs/hypermedia.md) — The hypermedia architecture philosophy
- [Async Rendering Patterns](docs/async-rendering-patterns.md) — Channel, Render, and Act patterns
- [Async Data Patterns](docs/ASYNC-PATTERNS.md) — Practical patterns from production use
- [Maya Runtime](docs/maya.md) — Runtime API reference

## License

MIT

