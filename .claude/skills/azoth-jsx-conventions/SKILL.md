---
name: azoth-jsx-conventions
description: Azoth-specific JSX behaviors and house style. Load before writing or editing any .jsx/.tsx in this repo, or when reviewing component code.
---

# Azoth JSX Conventions

Azoth JSX is **not** React JSX. The expression `<p>hello</p>` evaluates to an `HTMLParagraphElement` — there is no virtual DOM. Many React habits are wrong here. This skill captures the rules that actually bite.

## The mental model in one paragraph

A component is a **constructor**: it runs once, returns DOM, and any local variables become instance state via closure. There is no re-render. There are no hooks. The DOM is the source of truth; updates happen by replacing or rebinding subtrees in response to async events. If you find yourself wanting `useState`/`useEffect`, you are solving a problem Azoth doesn't have.

## Component signature

Components are `(props, slottable) => DOM` (or DOM-producing value).

```jsx
const Card = (props, slottable) => <div class="card">{slottable}</div>;
const Title = ({ title }) => <h2>{title}</h2>;
```

- `slottable` is the JSX-body children, **not** `props.children`. Pass children by nesting in JSX, receive them as the second arg.
- A component may return a DOM `Node`, a string/number (becomes text node), `null`/`undefined`/`true`/`false`/`''` (renders nothing), or any value `compose` accepts (Promise, async iterable, ReadableStream, array of those). See [packages/maya/compose/compose.js](../../../packages/maya/compose/compose.js).

## Invocation: `<Component />` vs `Component()`

Behavior differs and matters:

| Form | What `props` is |
|---|---|
| `<Component />` | `{}` (empty object — destructuring is always safe) |
| `<Component foo={bar} />` | `{ foo: bar }` |
| `Component()` | `undefined` |
| `Component({ foo: bar })` | `{ foo: bar }` |

**Always invoke via JSX** unless you have a specific reason to call the function directly. Documented in [packages/vahalla/components.test.tsx](../../../packages/vahalla/components.test.tsx).

## Attribute pitfalls

- **`class={var}` does NOT work for dynamic class.** Bindings assign to DOM properties, and the property name is `className`, not `class`. Use `className={var}`. Static `class="foo"` is fine and idiomatic.
- **Property names, not attribute names**, win for dynamic bindings. e.g. `htmlFor`, `tabIndex`. (Static attributes are fine in HTML form.)
- **Event handlers are real DOM listeners** — `onclick`, `onpointerdown`, `oninput`. They receive native events, not synthetic ones. `e.currentTarget` is the actual element.
- **No JSX spread of children** (`{...someArray}` as a child) — pass an array directly: `{someArray}`.

## Async children — first-class

`compose` accepts these directly as JSX children, no wrapping required:

- `Promise<X>` → renders `X` when resolved.
- `AsyncIterable<X>` (incl. async generators) → renders the latest yielded `X`, replacing prior.
- `ReadableStream<X>` → pipes chunks through compose.
- `Array<X>` → renders each child in order.
- `{ render: (props, slottable) => X }` → "render object" duck type, treated like a component.
- `IGNORE` symbol (`Symbol.for('azoth.compose.IGNORE')`) → keeps prior content (no-op).

Plain JS objects without a `render` method **throw**. The error message hints at the likely cause (forgot to return; missing `render`).

## Components run once — closures are your friend

```jsx
const Tooltip = () => {
    let wasFocused = false;
    const onPointerDown = (e) => { wasFocused = document.activeElement === e.currentTarget; };
    const onClick = (e) => { if(wasFocused) e.currentTarget.blur(); };
    return <span tabindex="0" onpointerdown={onPointerDown} onclick={onClick}>tip</span>;
};
```

`wasFocused` is per-instance because each `<Tooltip />` invocation has its own closure. No `useRef`. No re-render.

## House style (ESLint enforced)

The full set is in [eslint.config.js](../../../eslint.config.js). The non-obvious ones:

- 4-space indent, single quotes, semicolons.
- `eqeqeq: always` — never `==`/`!=`.
- `no-console: warn` — don't commit `console.log`.
- `object-curly-spacing: always` — `{ foo }`.
- **No space after control keywords**: `if(x)`, `for(x)`, `while(x)`, `switch(x)`, `catch(e)`, `await(thing)`. Adding the space is the most common lint failure.
- `space-before-function-paren`: anonymous/named never, async arrow always — `function foo()`, `async () =>`.

Run `pnpm lint` before declaring done.

## File extensions

- `.js` — plain JS, no JSX.
- `.jsx` — JSX, no TypeScript.
- `.tsx` — JSX + TypeScript. Pre-processed by esbuild (`jsx: 'preserve'`) before Thoth compiles. See [packages/vite-plugin/TSX-SUPPORT.md](../../../packages/vite-plugin/TSX-SUPPORT.md).

## Type assertions for DOM APIs

`JSX.Element` is `Node`. To call type-specific DOM APIs in `.tsx`:

```tsx
const input = <input type="text" /> as HTMLInputElement;
input.focus();
```

This is sound — Azoth literally creates that element type at runtime. See [packages/azoth/JSX-TYPES.md](../../../packages/azoth/JSX-TYPES.md).

## Quick checklist before declaring a JSX change done

- [ ] Component signature is `(props, slottable)` if children are needed.
- [ ] No `class={var}` for dynamic class — used `className={var}` instead.
- [ ] No virtual-DOM-think creeping in (no "re-render", no "diff").
- [ ] No `console.log`, no `==`, no space after `if`/`for`/`while`/`switch`/`catch`/`await`.
- [ ] `pnpm lint` clean.
- [ ] Affected tests run green (`pnpm test <path>`).
