// Published posts as files: one Markdown file each, with the title, cover and
// other details as JSON between the --- lines. The site reads these while there
// is no database, and a new database starts with a copy of them.
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";

// Netlify bundles this file into netlify/functions, so its distance from the
// posts folder changes. Look in each folder above it.
let folder = ["../content/blogs/", "../../content/blogs/"]
  .map((path) => new URL(path, import.meta.url))
  .find((url) => existsSync(url));

// Lets tests use a folder of their own.
export const setPostsFolder = (url) => {
  folder = url;
};

const fileFor = (slug) => new URL(`${slug}.md`, folder);

const parse = (name, text) => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n\r?\n?([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${name} has no details between --- lines`);
  const { publishedAt, ...details } = JSON.parse(match[1]);
  return {
    slug: name.replace(/\.md$/, ""),
    published_at: publishedAt,
    live: { ...details, content: match[2] },
  };
};

// Same shape as database rows, newest first.
export const readPostFiles = async () => {
  const names = (await readdir(folder)).filter((name) => name.endsWith(".md"));
  const rows = await Promise.all(
    names.map(async (name) =>
      parse(name, await readFile(new URL(name, folder), "utf8")),
    ),
  );
  return rows.sort(
    (a, b) =>
      b.published_at.localeCompare(a.published_at) ||
      b.slug.localeCompare(a.slug),
  );
};

// Keeps a post's file in step with its row: written while live, removed if not.
export const savePostFile = async ({ slug, live, published_at }) => {
  if (!live) return rm(fileFor(slug), { force: true });
  const { title, summary, tags, cover, content } = live;
  const details = {
    title,
    summary,
    publishedAt: new Date(published_at).toISOString(),
    tags,
    cover,
  };
  await mkdir(folder, { recursive: true });
  await writeFile(
    fileFor(slug),
    `---\n${JSON.stringify(details, null, 2)}\n---\n\n${content}`,
  );
};
