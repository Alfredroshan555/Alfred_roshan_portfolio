# Blog CMS

Claude writes and publishes blog posts through an MCP server. Where posts are kept
depends on whether Netlify has a `DATABASE_URL`:

| | Without a database | With a database |
|---|---|---|
| Posts are stored in | `content/blogs/*.md` in this repository | Neon Postgres |
| Where you write and publish | On your computer | From Claude, on the live site |
| A post goes live when | Its file is committed and deployed | You approve it |

| Address | What it does |
|---|---|
| `/api/posts` | Gives published posts to the website |
| `/api/health` | Says which storage is in use and whether it answers |
| `/api/mcp` | The MCP server Claude connects to. Needs the secret key |

## How the code is split

| File | Its one job |
|---|---|
| `blog.ts` | The rules: drafts, versions, publishing |
| `types.ts` | What the rules need from storage: `PublishedPosts` to read, `PostAuthoring` to write |
| `file-posts.ts`, `sql-posts.ts` | The two kinds of storage |
| `neon.ts`, `database.ts` | Connects to Neon, and creates and fills the table |
| `container.ts` | Picks the storage. The only file that knows the environment |
| `mcp.ts`, `posts-api.ts`, `health-api.ts` | Turn requests into calls to the blog |

Only one process may open `.local-db`. `next dev` runs `generateStaticParams` in a
separate one, so that function must not read the blog in development. Use
`listPrerenderedSlugs`, which takes care of it.

## Without a database: posts as files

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

## Connecting the Neon database

The first connection creates the `posts` table and copies in every post from
`content/blogs`. From then on the database is what counts: later edits to those files
no longer show on the live site.

`npm run dev` always uses `.local-db`, even with a `DATABASE_URL`, so drafts made
while developing never reach the real blog.

1. **Check the connection.** Copy the pooled connection string from
   [the Neon console](https://console.neon.tech) into `.env` (see `.env.example`), then:

   ```bash
   npm run db:check
   ```

   While `.env` has it, `npm run build` on this computer reads the real database too.
2. **Create a secret key** for the MCP server:

   ```bash
   openssl rand -hex 32
   ```

3. **Set the environment variables** in Netlify, for the Production context. Make them
   available to both Builds and Functions: pages are built from the posts, then
   refreshed on publishing. Never commit them.

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string |
   | `BLOG_MCP_TOKEN` | The secret key |
   | `SITE_URL` | Optional. The site's address, without a final slash, for links to posts. Defaults to the address Claude connects to |

4. **Deploy.** Settings only apply to new deploys. Then open `/api/health` on the site.
   It should say `"storage":"neon"`. If it says `"files"`, the server can't see
   `DATABASE_URL`.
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
