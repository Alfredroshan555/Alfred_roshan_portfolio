# Alfred Roshan | Portfolio

My portfolio and blog. Built with Next.js, TypeScript and Tailwind CSS.

## Run it

Needs Node.js 22 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. This also runs the blog's MCP server, at `/api/mcp`.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build, and serving it |
| `npm run check` | Lint and types |
| `npm run db:check` | Connects to the Neon database in `.env`, and sets it up if it is new |
| `npm test` | Blog tests |

## Tech

- **Next.js 16** (App Router) and **React 19**
- **TypeScript**, strict
- **Tailwind CSS 4**, with the design tokens in `src/styles/globals.css`
- **Framer Motion** for animation
- **React Hook Form**, **EmailJS** and **React Toastify** for the contact form
- **Neon Postgres** or Markdown files for blog posts, managed through an MCP server

## Where things are

| Folder | Contents |
|---|---|
| `src/app` | Routes: pages and API |
| `src/components/home`, `blog`, `layout` | Parts of the pages |
| `src/components/ui`, `motion` | Reusable building blocks |
| `src/data` | The site's text: profile, experience, projects, workflow |
| `src/hooks`, `src/lib` | Shared browser hooks and small functions |
| `src/server/blog` | Blog storage, rules and MCP server. See its [README](src/server/blog/README.md) |
| `content/blogs` | Published posts |

## Development guidelines

Two Claude skills in `.claude/skills` describe how code is written here:

- `solid-principles`: SOLID for components and functions
- `server-client-components`: what runs on the server and what in the browser

## Deploying

Netlify builds the site from GitHub, using `netlify.toml`.
To connect the Neon database, see the [blog README](src/server/blog/README.md).

## Contact

Use the contact form on the site, or [GitHub](https://github.com/Alfredroshan555).
