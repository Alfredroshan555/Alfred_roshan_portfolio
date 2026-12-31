---
name: solid-principles
description: How to apply SOLID when writing or changing React components, hooks, functions and server modules in this portfolio. Use whenever you add, split, refactor or review a component, hook, utility, data module or blog service here, or when a file starts doing more than one job, even if the user does not say "SOLID".
---

# SOLID in this project

SOLID is a way to keep changes small: one reason to change per file, and new
behaviour added beside old code instead of inside it. It is not a reason to add
layers. If a principle would make the code longer without removing a real
problem, leave the code simple.

To decide where a component runs, use the `server-client-components` skill too.

## Where things live

| Folder | Its one job | Must not contain |
|---|---|---|
| `src/app` | Routes: load data, set metadata, compose sections | Markup details, SQL, business rules |
| `src/components/ui` | Reusable building blocks with no knowledge of content | Imports from `data` or `server` |
| `src/components/motion` | Animation wrappers | Text or layout for one section |
| `src/components/<feature>` | One area of the site (`home`, `blog`, `layout`) | Data fetching |
| `src/hooks` | One browser behaviour each | JSX |
| `src/data` | Typed site content | Logic |
| `src/lib` | Pure functions and browser-side services | React |
| `src/server` | Data access and the blog rules | React, browser code |

Dependencies point down this list: `app` → `components` → `hooks`, `data`, `lib`.
Only `src/app` may import runtime code from `src/server`. Components may use
`import type` from it.

## S: single responsibility

Describe the component, hook or function in one sentence. If you need "and", split it.

- **State and markup are separate jobs.** Move stateful behaviour into a hook
  named after what it does; the component renders what the hook returns.
- **List and item are separate jobs.** The list decides which items and in what
  order. The item renders one.
- **Functions compute or act, not both.** `formatDate` returns a string.
  `sendContactMessage` sends. Neither shows a toast.

```tsx
// Before: scroll tracking, menu state, theme and markup in one component
export function Navbar() { /* 150 lines */ }

// After: each hook has one reason to change
export function SiteHeader() {
  const { scrolled, hidden } = useHeaderVisibility();
  const activeId = useActiveSection(sectionIds);
  ...
}
```

Signs to split: over about 120 lines, more than two `useEffect`s, or a comment
that introduces a new "part" of the function.

## O: open for extension, closed for modification

Add a case by adding an entry, not by editing a chain of `if`s.

- Variants are lookup objects typed with `Record<Variant, string>`, so TypeScript
  reports a missing one.
- Content is data. A new job, project or nav link is a new item in `src/data`.
- Layout varies through `children` and slots, not through `showX` flags.

```tsx
const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent",
  ghost: "bg-surface border-line-strong text-ink",
};
```

The Markdown renderer works this way: a new fenced block is a new entry in
`fenceBlocks`, and the renderer itself does not change.

## L: substitutable parts

Anything that wraps an element must be usable like that element.

- Extend the native props (`ComponentProps<"button">`) and pass the rest through,
  `className` and `aria-*` included.
- Don't narrow what the original accepts, and don't throw or ignore a prop that
  the type allows.
- Two implementations of one interface must agree on behaviour, not just on
  types. Each `PublishedPosts` source returns newest first and gives `undefined`
  for a missing post.

## I: small interfaces

Ask only for what you use.

- Pass the fields a component renders. `Diagram` takes `boxes` and `lines`, not
  a whole post.
- More than about six props, or props that only matter together, means two
  components are hiding in one.
- Split interfaces by who uses them. Pages need `PublishedPosts` (read). Only the
  MCP server needs `PostAuthoring` (write).

## D: depend on abstractions

High-level code names what it needs. One place decides what it gets.

- Server modules receive their dependencies as arguments:
  `createBlog({ published, authoring })`. They never read `process.env` or open a
  connection themselves.
- `src/server/blog/container.ts` is the only place that picks real
  implementations. Tests build the same objects with an in-memory database.
- Components depend on a function or hook, not a vendor. The contact form calls
  `sendContactMessage`; only that file knows about EmailJS.

Don't create an interface that has one implementation and no test double.

## Writing functions

- Name with a verb and say what comes back: `listPublished`, `isOwner`.
- Two or more parameters of the same type, or any boolean, go in an options object.
- Return early for the odd cases and keep the main path unindented.
- Keep functions pure where possible. Read the clock, environment and storage at
  the edges and pass the values in.
- Type the inputs and outputs of everything exported. No `any`; use `unknown`
  and narrow it.
- Never swallow an error silently. Handle it, or comment on why it's safe to ignore.

## Before you finish

1. Can each changed file be described in one sentence without "and"?
2. Would the next likely change (a new variant, section or data source) be an
   addition instead of an edit?
3. Does every prop get used?
4. Does anything outside `container.ts` pick a concrete data source?
5. Did you add an abstraction nobody needs yet? Remove it.
6. Do `npm run check` and `npm test` pass?
