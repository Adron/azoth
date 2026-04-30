---
name: azoth-doc-style
description: Where documentation lives in this repo, what each location is for, and how to write for the two audiences (library users vs library developers). Load before adding or updating docs.
---

# Azoth Documentation Style

Two audiences, two docsets:

- **Users of the library** — building apps with Azoth.
- **Developers of the library** — working on Azoth itself.

Pick the right home before writing.

## Audience map — where to put what

### User-facing (people who `npm install azoth`)

| Location | What goes there |
|---|---|
| [README.md](../../../README.md) | One-paragraph pitch, install, packages table, top-level concepts, links into `docs/`. **Keep short.** |
| [docs/intro.md](../../../docs/intro.md) | Getting started: install, Vite plugin, first component, async children. The on-ramp. |
| [docs/MENTAL-MODEL.md](../../../docs/MENTAL-MODEL.md) | The deep "why" — JSX-as-DOM, component-as-constructor, contrasts with React. Long-form. |
| [docs/hypermedia.md](../../../docs/hypermedia.md) | The architectural philosophy. `ui = ui-prev + Δ` vs `ui = fn(state)`. |
| [docs/async-rendering-patterns.md](../../../docs/async-rendering-patterns.md) | Channel / Render / Act — the canonical three patterns. |
| [docs/ASYNC-PATTERNS.md](../../../docs/ASYNC-PATTERNS.md) | Practical recipes from production use. |
| [docs/maya.md](../../../docs/maya.md) | Maya runtime API reference — public surface only. |
| [docs/index.md](../../../docs/index.md) | VitePress home page. Marketing-y; minimal. |

The site is built by VitePress: `pnpm start:docs` to preview, config in `docs/.vitepress/`.

### Developer-facing (people working on Azoth)

| Location | What goes there |
|---|---|
| [CLAUDE.md](../../../CLAUDE.md) | Repo-wide working notes for agents (and humans). House style, mental model essentials, "what NOT to do." |
| [TODO.md](../../../TODO.md) | Cross-package roadmap items. Append, don't rewrite, when adding. |
| [packages/<pkg>/README.md](../../../packages/) | Package-level overview, current scope, status. |
| [packages/thoth/COMPILER.md](../../../packages/thoth/COMPILER.md) | Compiler internals: pipeline, template extraction, hash strategy. |
| [packages/azoth/JSX-TYPES.md](../../../packages/azoth/JSX-TYPES.md) | TypeScript JSX type design + known limitations. |
| [packages/vite-plugin/TSX-SUPPORT.md](../../../packages/vite-plugin/TSX-SUPPORT.md) | How `.tsx` is pre-processed before Thoth. |
| [packages/vahalla/README.md](../../../packages/vahalla/README.md) | E2E test conventions, fixture pattern, when to add tests. |

## Decision matrix — "I just shipped a feature, what do I update?"

Walk this top-down:

1. **Does it change the public API any user calls?**
   - Yes → update `docs/intro.md` (if it affects getting started) and the relevant `docs/*.md` reference. Update `README.md` only if it changes the headline pitch.
2. **Does it change a package's public surface?**
   - Yes → update that package's `README.md`.
3. **Does it change compiler output, internal data structures, or build behavior?**
   - Yes → update the relevant developer doc (`COMPILER.md`, `TSX-SUPPORT.md`, etc.).
4. **Does it document an Azoth-specific behavior worth capturing as a permanent example?**
   - Yes → add a vahalla test in [packages/vahalla/components.test.tsx](../../../packages/vahalla/components.test.tsx) and consider a brief mention in `MENTAL-MODEL.md` or `intro.md`.
5. **Did it change house style, lint, test conventions, or the package map?**
   - Yes → update `CLAUDE.md`.
6. **Is it on the roadmap and now done?**
   - Yes → remove or mark complete in `TODO.md`.

If steps 1–4 all answer "no," there is probably nothing user-facing to write. Don't manufacture docs.

## Voice and style

- **Direct, low-ceremony.** Existing docs are conversational and opinionated. Match that. No "In this section, we will..." filler.
- **Show DOM thinking, not framework thinking.** Code examples use real DOM APIs (`element.focus()`, `addEventListener`, `classList`). Avoid React-isms unless explicitly contrasting.
- **Code examples are JSX-first.** A short, runnable JSX snippet beats prose.
- **Inline snapshots in test docs** — when documenting a behavior in vahalla, use `toMatchInlineSnapshot` with `/* HTML */` prefix so the snapshot is the doc.
- **Contrast with React when it clarifies.** `MENTAL-MODEL.md` does this well — copy the pattern.
- **No emoji** in docs unless the user asks. House style avoids them.
- **Tables for catalog content** (packages, audience map, behavior matrix). Not for prose.
- **Headings should be answerable as questions.** "Why extract HTML?" beats "HTML extraction."

## Prose rules of thumb

- One idea per paragraph.
- Lead with the conclusion. Reasoning follows.
- Concrete before abstract. Show the snippet, then explain the principle.
- Link liberally to source files using markdown relative links. Readers should be able to verify claims by clicking.

## Markdown specifics

- ATX headings (`#`, `##`).
- Fenced code blocks with language tag (` ```jsx `, ` ```js `, ` ```bash `).
- Inline code for identifiers, file names, and keys.
- Relative links from the doc's location, e.g. from `docs/intro.md` use `/MENTAL-MODEL`-style routes (VitePress) or relative paths from project root for cross-tree links from READMEs.

## Update vs append

- **Append** to `TODO.md` and per-package READMEs as scope grows.
- **Update in place** for `MENTAL-MODEL.md`, `intro.md`, `README.md` — these are not changelogs; they should always describe the *current* state.
- **Don't duplicate.** If the canonical source is `MENTAL-MODEL.md`, link to it from `README.md` instead of repeating it.

## Pre-merge checklist for documentation changes

- [ ] Right audience, right file (matrix above).
- [ ] Code samples actually compile / would actually run.
- [ ] Cross-links use relative paths and resolve.
- [ ] No duplication of content already in another doc.
- [ ] `pnpm start:docs` renders without errors (for VitePress changes).
- [ ] If behavior is captured here, a test in vahalla also captures it (truth lives in tests).
