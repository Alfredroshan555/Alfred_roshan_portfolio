// Runs the API on this computer with its own local database, so nothing here
// can touch the real blog. Start with `npm run api`, next to `npm start`.
//
// Drafts stay in the local database. Publishing also saves the post as a file
// in content/blogs, which goes live when it is committed and deployed.
import { createServer } from "node:http";
import { PGlite } from "@electric-sql/pglite";
import { query, setDatabase } from "./db.mjs";
import { readPostFiles, savePostFile } from "./files.mjs";
import { handleMcp } from "./mcp.mjs";
import { handlePosts } from "./posts-api.mjs";
import { onPublishing } from "./posts.mjs";

const port = Number(process.env.API_PORT || 3002);
process.env.BLOG_MCP_TOKEN ||= "local-development-key-not-for-production";
process.env.BLOG_LOCAL = "true";
process.env.SITE_URL ||= "http://localhost:3000";

const database = new PGlite(".local-db");
setDatabase(async (text, params) => (await database.query(text, params)).rows);

onPublishing(savePostFile);

// The files may have changed since last time, by hand or through git, so they
// win over the local copy. A live post whose file is gone goes back to a draft.
const files = await readPostFiles();
await Promise.all(
  files.map(({ slug, live, published_at }) =>
    query(
      `UPDATE posts SET live = $2::text::jsonb, published_at = $3::text::timestamptz,
         version = version + 1, updated_at = now()
       WHERE slug = $1 AND live IS DISTINCT FROM $2::text::jsonb`,
      [slug, JSON.stringify(live), published_at],
    ),
  ),
);
await query(
  `UPDATE posts SET draft = COALESCE(draft, live), live = NULL, version = version + 1
   WHERE live IS NOT NULL AND NOT (slug = ANY(string_to_array($1, ',')))`,
  [files.map((file) => file.slug).join(",")],
);

const routes = { "/api/mcp": handleMcp, "/api/posts": handlePosts };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${port}`);
    const handle = routes[url.pathname];
    if (!handle) return res.writeHead(404).end();

    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const response = await handle(
      new Request(url, {
        method: req.method,
        headers: Object.entries(req.headers).map(([k, v]) => [k, String(v)]),
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log(`Blog API ready at http://127.0.0.1:${port}/api/posts`),
);
