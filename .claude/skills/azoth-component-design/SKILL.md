---
name: azoth-component-design
description: SOLID / KISS / YAGNI applied specifically to Azoth components. Load when designing new components, refactoring existing ones, or reviewing structural choices.
---

# Designing Azoth Components

These principles are universal, but their **application** in Azoth differs from React/Solid because the runtime model is different. A component is a constructor that returns DOM — not a render function that maps state to a virtual tree. That changes what "good design" looks like.

## SOLID, the Azoth interpretation

### Single Responsibility
A component should produce one well-defined chunk of DOM. If a component is doing both "fetch user data" and "lay out a profile card," split them: a leaf component renders the layout from props; a parent wires it to a `Promise` or `Channel` for the async data. Composition is cheap because the outputs are real DOM.

### Open/Closed
Extend by **composition**, not by adding option flags. The two extension points:
1. **Props** — pass data and behavior in.
2. **Slottable** — pass DOM children in.

If you find yourself adding a 5th boolean prop to a component, replace it with a slottable.

### Liskov Substitution
Components are functions returning DOM. Anything that satisfies "callable returning DOM/value-compose-accepts" is interchangeable. Render objects (`{ render(props, slottable) }`) substitute for component functions cleanly. Don't enforce class hierarchies.

### Interface Segregation
Don't take a giant `data` prop and pluck five fields out. Take the five fields. Destructuring is safe in JSX invocation because `<X />` passes `{}`. Smaller prop surfaces mean clearer call sites and fewer reasons to re-touch the component.

### Dependency Inversion
Pass dependencies (data sources, channels, callbacks) as props. The component shouldn't reach into module globals for its data. Async dependencies — Promises, channels, async iterables — are first-class JSX children, so wiring them through is natural.

## KISS

The platform (DOM + JS) is already good. Most "framework features" exist because the framework broke something the platform did fine. In Azoth, prefer:

- **Closures over hooks.** Local variables in a component body are instance state. That's enough.
- **DOM APIs over wrappers.** `element.focus()`, `element.classList`, `addEventListener` — use them.
- **Real events over synthetic ones.** `onpointerdown`, `onclick` listeners receive native `Event`s.
- **Plain functions over classes** — unless you specifically want the class form for a render object or because the constructor model maps cleanly.

If a component needs more than ~50 lines, consider whether it should be two components.

## YAGNI

Specific to Azoth, the temptation is to port patterns from state-driven frameworks. Don't, until a real use case forces it.

- No "store" abstraction. If two components share data, lift it to a closure they both close over, or pass it via props/channels.
- No effect-system. Effects in Azoth are: do the work in the component body (it runs once), or subscribe via a channel.
- No memoization. Components run once; there's nothing to memoize.
- No "key" prop machinery for ordinary lists. Azoth has explicit list primitives in [packages/maya/blocks/KeyedBlock.js](../../../packages/maya/blocks/KeyedBlock.js) when you need keyed identity.
- No `forwardRef` / `useImperativeHandle`. The component returns the DOM. The caller has the DOM.

When in doubt: **does the platform already do this?** Usually yes.

## Concrete patterns

### Async data into a slot
```jsx
import { channel } from 'azoth/chronos/channels';
const view = <div>{channel(fetchUser(), UserCard, { start: <Loading /> })}</div>;
```
The channel handles the lifecycle; the component is pure layout.

### Slottable + props together
```jsx
const Card = ({ title }, slottable) => (
    <section class="card">
        <h2>{title}</h2>
        {slottable}
    </section>
);

const page = <Card title="Stats"><Chart data={data} /></Card>;
```

### Instance-scoped state
```jsx
const Counter = ({ start = 0 }) => {
    let n = start;
    const view = <span>{n}</span>;
    const inc = () => { n++; view.textContent = n; };
    return <button onclick={inc}>{view}</button>;
};
```
No reactivity machinery; direct DOM mutation is the update.

## Smell tests

If you see any of these, pause:

- A component takes `state` and a `setState` callback → you're emulating React. Consider channels or direct DOM mutation.
- A component re-creates DOM on every event → it should mutate in place or replace via channel.
- Multiple boolean props to toggle visual variants → likely wants a slottable or composition.
- Logic mixed with layout in one ~200-line function → split into sub-components or extract helpers to a `.js` file alongside.
- Reaching into `document` to find your own elements → keep references via closure when you create them.

## Pre-merge checklist

- [ ] One responsibility per component.
- [ ] Dependencies passed via props (not module-level imports of mutable state).
- [ ] No re-render thinking; updates are explicit DOM mutations or channel-driven.
- [ ] Component runs once; closures hold instance state.
- [ ] No invented abstraction without a current concrete use case (YAGNI).
- [ ] Conforms to [azoth-jsx-conventions](../azoth-jsx-conventions/SKILL.md) and `pnpm lint` is clean.
- [ ] Tests cover the unit ([azoth-vitest-patterns](../azoth-vitest-patterns/SKILL.md)).
