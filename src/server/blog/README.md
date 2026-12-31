# Blog CMS

Claude writes and publishes blog posts through an MCP server. Where posts are kept
depends on whether Netlify has a `DATABASE_URL`:

| | Without a database (now) | With a database (later) |
|---|---|---|
| Posts are stored in | `content/blogs/*.md` in this repository | Neon Postgres |
| Where you write and publish | On your computer | From Claude, on the live site |
| A post goes live when | Its file is committed and deployed | You approve it |

| Address | What it does |
|---|---|
| `/api/posts` | Gives published posts to the website |
| `/api/mcp` | The MCP server Claude connects to. Needs the secret key |

## How the code is split

| File | Its one job |
|---|---|
| `blog.ts` | The rules: drafts, versions, publishing |
| `types.ts` | What the rules need from storage: `PublishedPosts` to read, `PostAuthoring` to write |
| `file-posts.ts`, `sql-posts.ts` | The two kinds of storage |
| `container.ts` | Picks the storage. The only file that knows the environment |
| `mcp.ts`, `posts-api.ts` | Turn requests into calls to the blog |

Only one process may open `.local-db`. `next dev` runs `generateStaticParams` in a
separate one, so that function must not read the blog in development. Use
`listPrerenderedSlugs`, which takes care of it.

## Now: posts as files

Deploying needs no database and no settings.

1. Run `npm run dev`. It serves the site and the MCP server together.
2. Ask Claude, in this project, to write a post. Drafts stay in `.local-db` on your
   computer.
3. Approve it. Publishing saves the post to `content/blogs`.
4. Commit that file and push it to `main`. Netlify deploys it.

To connect Claude Code to the local MCP server, once, with `npm run dev` running:

```bash
claude mcp add --transport http portfolio-blog-local http://localhost:3000/api/mcp --header "Authorization: Bearer local-development-key-not-for-production"
```

You can also edit the files by hand. Restart `npm run dev` to pick up the changes.

## Later: switching to the database

No code changes are needed. Follow the steps below. The first visit copies every post
in `content/blogs` into the database, and from then on the database is what counts:
later edits to those files no longer show on the live site.

1. **Database.** Create a project at [neon.com](https://neon.com) and copy its
   connection string (it starts with `postgresql://`).
2. **Secret key.** Create one on your computer:

   ```bash
   openssl rand -hex 32
   ```

3. **Environment variables.** In Netlify, open the site's environment variables and
   add these two for the Production context. Make them available to
   both Builds and Functions: pages are built from the posts, then refreshed on publishing.
   Treat both like passwords and never commit them.

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string |
   | `BLOG_MCP_TOKEN` | The secret key |

4. **Deploy from GitHub.** The site must be linked to the repository. Uploading a
   built folder by hand leaves the MCP server out. Settings only apply to new
   deploys, so trigger one after step 3.
5. **Connect Claude Code**, with your own domain and key. Use the exact address the
   site ends up on, with or without `www`:

   ```bash
   claude mcp add --scope user --transport http portfolio-blog https://YOUR-DOMAIN/api/mcp --header "Authorization: Bearer YOUR-KEY"
   ```

To change the key, replace it in Netlify, redeploy, and connect Claude again.

## Writing a post

Ask Claude: "Write a blog on RAG architecture for my portfolio." It saves a private
draft and gives you a preview link. Ask for changes, then tell it to publish.

- Edits to a live post stay private until you approve them too.
- Publishing only works for the exact version you reviewed.
- Unpublishing keeps the post as a draft. Nothing is ever deleted.

## Tests

`npm test` checks the MCP tools, both ways of storing posts, and that every file
in `content/blogs` is valid. It never touches the real database.
