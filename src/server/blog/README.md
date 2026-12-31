# Blog CMS

Claude writes and publishes blog posts through an MCP server. Posts live in one place,
the Neon database: drafts, published posts, and their cover diagrams.

`npm run dev` uses the same database as the live site. **A post published while
developing is published for everyone.**

| Address | What it does |
|---|---|
| `/api/posts` | Gives published posts to the website |
| `/api/health` | Says whether the database answers |
| `/api/mcp` | The MCP server Claude connects to. Needs the secret key |

## How the code is split

| File | Its one job |
|---|---|
| `blog.ts` | The rules: drafts, versions, publishing |
| `types.ts` | What the rules need from storage: `PublishedPosts` to read, `PostAuthoring` to write |
| `sql-posts.ts` | The queries |
| `neon.ts`, `database.ts` | Connects to Neon, and creates the table |
| `container.ts` | Puts it all together. The only file that knows the environment |
| `mcp.ts`, `posts-api.ts`, `health-api.ts` | Turn requests into calls to the blog |

## Setting it up

1. **Check the connection.** Copy the pooled connection string from
   [the Neon console](https://console.neon.tech) into `.env` (see `.env.example`), then:

   ```bash
   npm run db:check
   ```

   The first connection creates the `posts` table.
2. **Create a secret key** for the MCP server:

   ```bash
   openssl rand -hex 32
   ```

3. **Set the environment variables** in Netlify, for the Production context. Make them
   available to both Builds and Functions: pages are built from the posts, then
   refreshed on publishing. Never commit them. A build without `DATABASE_URL`
   fails, so deploy previews need it too if you use them.

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string |
   | `BLOG_MCP_TOKEN` | The secret key |
   | `SITE_URL` | Optional. The site's address, without a final slash, for links to posts. Defaults to the address Claude connects to |

4. **Deploy.** Settings only apply to new deploys. Then open `/api/health` on the site.
   It should say `"status":"ok"`. Otherwise the reason is in Netlify's function log.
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

`npm test` checks the rules, the queries and the MCP tools against a Postgres that
runs in memory. It never touches the real database.
