---
name: server-client-components
description: How to split Server and Client Components in this Next.js App Router portfolio, load data, and keep browser JavaScript small. Use whenever you create or edit anything in src/app or src/components, add "use client", use state, effects, browser APIs or framer-motion, fetch blog data, change caching or revalidation, or debug a hydration or "functions cannot be passed to Client Components" error.
---

# Server and Client Components

Everything is a Server Component until it needs the browser. Then only the
smallest part that needs it becomes a Client Component.

This project's Next.js version may be newer than your training data. Check
`node_modules/next/dist/docs/` before using an API you are unsure of, starting
with `app/getting-started/server-and-client-components.md`.

## Choose

| The component needs | Use |
|---|---|
| Posts, files, database, secrets | Server |
| Static text, layout, links, images, SVG | Server |
| `useState`, `useEffect`, event handlers | Client |
| `window`, `localStorage`, observers, clipboard | Client |
| framer-motion, react-hook-form, react-toastify | Client |

Client Components also render on the server for the first HTML. "Client" means
the code is *also* sent to the browser, so the first render must not read
`window` or `document`.

## Put the boundary at the leaves

`"use client"` marks an entry point: everything that file imports joins the
browser bundle. Before adding it to a section, find the piece that moves or
responds, and extract that.

```tsx
// Avoid: a whole section ships to the browser because one button has state
"use client";
export function Contact() { const [copied, setCopied] = useState(false); ... }

// Prefer: the section stays on the server
export function ContactSection() {
  return <ContactItem ...><CopyButton value={profile.email} /></ContactItem>;
}
```

- Add the directive only to files that server code imports directly. Files used
  only by Client Components, hooks included, don't need it, but hooks may carry it
  to make a wrong import fail clearly.
- Never put it in a `page.tsx`, `layout.tsx` or an `index.ts` that re-exports.
  `error.tsx` is the exception: Next.js requires it there.

## Pass server content through client wrappers

A Client Component can't import a Server Component, but it can receive one as
`children`. The animation wrappers work this way: the wrapper ships to the
browser, and the text inside it does not become component code.

```tsx
// Server Component
<Reveal>
  <h3>{step.title}</h3>
</Reveal>
```

Use this before converting a parent to a Client Component.

## What can cross

Props from server to client are serialised into the page.

- Allowed: strings, numbers, plain objects, arrays, dates, promises, JSX.
- Not allowed: functions, component references such as `icon={FiMail}`, class
  instances. Pass rendered JSX instead: `icon={<FiMail />}`.
- Send only the fields that are used. Everything passed is public, so never pass
  a database row: `preview_token` is in it.

## Load data on the server

- Pages call the blog directly with `getBlog()` from `src/server/blog/container`.
  Don't call our own `/api/posts` from a page, and don't fetch in `useEffect`.
- Fetch in `page.tsx` and pass plain data down. Components don't fetch.
- `container.ts` imports `server-only`, so importing it from browser code fails
  the build. Do the same in any new module that touches secrets.
- Need the data twice in one render, such as in `generateMetadata` and the page?
  Wrap the loader in React's `cache`.
- **`generateStaticParams` runs in a separate process under `next dev`.** Get slugs from
  `listPrerenderedSlugs()`, never from `getBlog()`, or the local database is opened twice.
- `params` and `searchParams` are promises. Await them.

## Static by default

| Route | Rendering | Kept fresh by |
|---|---|---|
| `/`, `/blogs`, `/blogs/[slug]` | Static | `revalidate`, and `revalidatePath` on publishing |
| `/blogs/[slug]?preview=…` | Per request, through a rewrite to `/preview/[slug]` | Never cached |
| `/api/mcp` | Per request | n/a |

Reading `searchParams`, `cookies()` or `headers()` makes a whole route dynamic.
Don't add them to a static page: move that case to its own route, as previews do.

## Avoid hydration mismatches

The first browser render must match the server's HTML.

- Values only the browser knows (theme, scroll position, media queries) are read
  with `useSyncExternalStore` and a server snapshot, or after mounting. See
  `src/hooks/use-theme.ts`.
- The theme is set by an inline script before paint. That is why `<html>` has
  `suppressHydrationWarning`. Don't use that attribute to hide other mismatches.
- With reduced motion, keep `initial` the same and change only the transition.
  Changing `initial` leaves content stuck at opacity 0. Use `useMotionTransition` from
  `src/components/motion/use-motion-transition.ts`.
- Dates use a fixed locale and time zone (`src/lib/format-date.ts`).

## States around a page

- `error.tsx` for a failed load, with a retry.
- `notFound()` for a missing post, so visitors and search engines get a real 404.
- `loading.tsx` only for routes that render per request.
- Titles and descriptions come from `metadata` or `generateMetadata`, never from
  `document.title`.

## Before you finish

1. Does every `"use client"` file use state, effects, handlers, a browser API or
   a browser-only library?
2. Could a smaller piece hold the directive?
3. Does `npm run build` still list `/`, `/blogs` and `/blogs/[slug]` as static?
4. Is the browser console free of hydration warnings, in light and dark?
5. Does anything private travel in props?
