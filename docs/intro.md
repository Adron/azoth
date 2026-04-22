# Getting Started

Azoth is a JavaScript UI framework that compiles JSX to actual DOM literals. There is no virtual DOM, no diffing, no reconciliation. JSX expressions evaluate to real DOM nodes you can use with any Web Platform API.

## What Makes Azoth Different

Azoth fills two gaps in the web platform:

1. **DOM literals in JavaScript** --- `<p>hello</p>` yields an actual `HTMLParagraphElement`
2. **Async-to-DOM integration** --- Promises, async generators, streams, and observables pipe directly into the DOM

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

## Installation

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

## JSX is DOM

When you write JSX in Azoth, the expression evaluates to an actual DOM node. This is not a description or instruction --- it is the real DOM node, ready to use.

```jsx
const list = <ul><li>one</li><li>two</li></ul>;
const items = [...list.children];  // Works immediately
list.querySelector('li').classList.add('first');  // Standard DOM
```

**Contrast with React:** React JSX returns a plain object (`{ type: 'p', props: {...} }`) that describes what to render. A reconciler later creates/updates actual DOM. In Azoth, the compiled code IS the runtime --- there is no framework layer mediating between your code and the DOM.

## Component = Constructor

Component functions run once and return DOM. Closures just work. No `useRef`, `useCallback`, or `useMemo` needed.

```jsx
const StatCard = ({ label, value }) => {
    let wasFocused = false;
    const handlePointerDown = (e) => {
        wasFocused = document.activeElement === e.currentTarget;
    };
    const handleClick = (e) => {
        if (wasFocused) e.currentTarget.blur();
    };

    return (
        <div class="stat-card">
            <span class="stat-label" tabindex="0"
                onpointerdown={handlePointerDown}
                onclick={handleClick}>
                {label}
            </span>
            <span class="stat-value">{value}</span>
        </div>
    );
};
```

Notice: `document.activeElement`, `e.currentTarget.blur()`, `onpointerdown` --- all native DOM APIs. Instance-scoped state via closure, no framework hooks required.

## Async is First-Class

Azoth accepts asynchronous data structures in JSX child expressions:

```jsx
async function* Items() {
    yield <p>Loading...</p>;
    yield <ul><li>one</li></ul>;
    yield <ul><li>one</li><li>two</li></ul>;
}

<div>{Items()}</div>
```

Each yield delivers JSX (DOM), not just values. The DOM starts with a comment anchor, then each yield replaces the previous content.

### Channels

The `channel()` function connects async data sources to DOM rendering:

```jsx
import { channel } from 'azoth/chronos/channels';

channel(fetchProfile(), ProfileCard, { start: <Loading /> });
```

Or use the component syntax:

```jsx
<Channel async={fetchProfile()} as={ProfileCard}>
    <Loading />
</Channel>
```

## Packages

| Package | Purpose | Status |
|---|---|---|
| [thoth](https://github.com/azothjs/azoth/tree/main/packages/thoth) | JSX compiler (Acorn-based). Transforms JSX into DOM templates + binding code | stable |
| [maya](https://github.com/azothjs/azoth/tree/main/packages/maya) | Runtime. DOM composition, rendering, and list management | stable |
| [chronos](https://github.com/azothjs/azoth/tree/main/packages/chronos) | Async utilities. Channels, generators, tee, branch | beta |
| [vite-plugin](https://github.com/azothjs/azoth/tree/main/packages/vite-plugin) | Vite integration for the Azoth compiler pipeline | stable |
| [jsonic](https://github.com/azothjs/azoth/tree/main/packages/jsonic) | Streaming JSON parser | alpha |

## Development

```bash
pnpm install
pnpm start          # Run sandbox dev server
pnpm start:docs     # Run docs site (VitePress)
pnpm test           # Run tests (Vitest browser mode)
pnpm lint           # Run ESLint on packages
```

## Next Steps

- [Mental Model](/MENTAL-MODEL) --- Comprehensive guide to how Azoth thinks
- [Hypermedia](/hypermedia) --- The hypermedia architecture philosophy
- [Async Rendering Patterns](/async-rendering-patterns) --- Channel, Render, and Act patterns
- [Async Data Patterns](/ASYNC-PATTERNS) --- Practical patterns from production use
- [Maya Runtime](/maya) --- Runtime API reference
