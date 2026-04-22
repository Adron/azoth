---
layout: home

hero:
  name: The Azoth Project
  text: Fullstack Hypermedia
  tagline: Infinite Possibilities. Build the Web.
  actions:
    - theme: brand
      text: Get Started
      link: /intro
    - theme: alt
      text: Mental Model
      link: /MENTAL-MODEL

features:
  - title: JSX as DOM Literals
    details: JSX compiles to actual DOM nodes, not virtual descriptions. Use any Web Platform API directly on your JSX output.
  - title: Async is First-Class
    details: Promises, async generators, streams, and observables are valid JSX children. Async data flows directly into the DOM.
  - title: No Virtual DOM
    details: No diffing, no reconciliation, no synthetic events. HTML is parsed by the browser's native HTML parser and bound directly.
  - title: Component = Constructor
    details: Component functions run once and return DOM. Closures just work. No useRef, useCallback, or useMemo needed.
  - title: Layout Management
    details: Think in layout deltas, not state. Focus on what layout change happens when data arrives, not what data to store.
  - title: Platform Aligned
    details: Azoth fills gaps in the web platform rather than replacing it. Use any browser API, any DOM method, any JavaScript pattern.
---
