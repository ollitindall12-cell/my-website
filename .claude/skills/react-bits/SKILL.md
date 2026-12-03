---
name: react-bits
description: Find and add React Bits components (reactbits.dev), a free library of animated React UI. 217 components across text animations (split, blur, decrypt, scramble, count-up), animations and cursor effects, UI components (carousels, docks, galleries, cards, menus), micro-interactions (buttons, switches, loaders) and WebGL/canvas backgrounds (aurora, particles, waves, shaders). Use when the user asks for React Bits by name, or wants an animated text effect, an eye-catching hero or background, a fancy component or micro-interaction in a React or Next.js project.
---

# React Bits

React Bits is a free collection of animated React components, licensed MIT + Commons Clause: free to use in apps and sites, but the components may not be resold or redistributed as a component library or product of their own. Each component ships in four flavors, kept in sync:

| Flavor | Suffix |
|---|---|
| JavaScript + plain CSS | `-JS-CSS` |
| JavaScript + Tailwind | `-JS-TW` |
| TypeScript + plain CSS | `-TS-CSS` |
| TypeScript + Tailwind | `-TS-TW` |

Components are copied into the project as source files, not installed as a package, so they can be edited freely.

## Finding a component

The full catalog with one-line descriptions, docs links, CLI names and npm dependencies is in `references/catalog.md` (217 entries, grouped under Text Animations, Animations, Components, Micro, Backgrounds). Search it rather than reading it all:

```bash
grep -i "<keyword>" references/catalog.md
```

Run from this skill's directory, or use the file's absolute path. Pick by what the user describes ("glitchy heading", "particle background", "magnetic button"), suggest two or three options with their docs links when the choice is a matter of taste, and let the user look at the live demos on reactbits.dev.

## Adding a component

1. **Detect the flavor** from the project: `tsconfig.json` → TS, otherwise JS; `tailwindcss` in `package.json` (or a Tailwind config / `@import "tailwindcss"`) → TW, otherwise CSS.
2. **Add it with the project's CLI.** If the project has `components.json` (shadcn), use shadcn; otherwise jsrepo works anywhere:

   ```bash
   npx shadcn@latest add https://reactbits.dev/r/<Component>-<LANG>-<STYLE>
   ```

   ```bash
   npx jsrepo@latest add https://reactbits.dev/r/<Component>-<LANG>-<STYLE>
   ```

   `<Component>` is the PascalCase CLI name from the catalog, e.g. `SplitText-TS-TW`. If the CLI can't reach reactbits.dev, say so and offer to write the component by hand from its docs page instead of inventing its code.
3. **Install the dependencies** listed for it in the catalog (`Deps:`), with the project's package manager. The CLIs usually do this, but check `package.json` afterwards. Common ones: `motion`, `gsap` (+ `@gsap/react`), `ogl`, `three` (+ `@react-three/fiber`, `@react-three/drei`), `matter-js`, `@hugeicons/react` + `@hugeicons/core-free-icons`.
4. **Use it.** Read the added file for its props and defaults before wiring it up; don't guess prop names.

## Working with the code

- **Next.js App Router:** almost every component uses hooks, refs or the DOM. Make sure the component file (or the file that renders it) starts with `'use client'`.
- **WebGL backgrounds** (`ogl`, `three`) need a parent with a real size: give the container an explicit height (e.g. `h-screen` / `height: 100vh`) and `position: relative`, or nothing renders. Put content above them with `position: relative; z-index: 1`.
- **Performance:** keep heavy shader backgrounds to one per page, and pause or unmount them when off-screen on long pages.
- **Reduced motion:** wrap decorative animation so users with `prefers-reduced-motion: reduce` get a static version.
- **GSAP-based components** work with the installed `gsap-*` skills; use `useGSAP` from `@gsap/react` for cleanup in React.

## Other frameworks

React Bits is React-only. Point users to the official ports instead: Vue Bits (vue-bits.dev), Svelte Bits (sveltebits.xyz), Solid Bits (solid-bits.dev).

## Not covered

React Bits Pro (paid blocks, templates and agent skills) is a separate product and is not part of this skill. Only mention it if the user asks.
