# Blog CMS

Claude writes and publishes blog posts through an MCP server that runs on Netlify
next to the website. Posts are stored in Neon Postgres.

| Address | What it does |
|---|---|
| `/api/mcp` | The MCP server Claude connects to. Needs the secret key |
| `/api/posts` | Gives published posts to the website |

## First-time setup

Do steps 1 to 3 before deploying, or the blog pages will show an error.

1. **Database.** Create a project at [neon.com](https://neon.com) and copy its
   connection string (it starts with `postgresql://`).
2. **Secret key.** Create one on your computer:

   ```bash
   openssl rand -hex 32
   ```

3. **Environment variables.** In Netlify, open the site's environment variables and
   add these two for the Production context. They must be available to Functions.
   Treat both like passwords and never commit them.

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | The Neon connection string |
   | `BLOG_MCP_TOKEN` | The secret key |

4. **Deploy from GitHub.** The site must be linked to the repository. Uploading the
   `build` folder by hand leaves the MCP server out. The first visit to the blog
   creates the table and adds the two starter posts.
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

## Working on it locally

Run `npm run api` and `npm start` in two terminals. This uses a separate database in
`.local-db`, never the real one. `npm run test:api` runs the tests.
