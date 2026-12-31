// Published posts as files: one Markdown file each, with the title, cover and
// other details as JSON between the --- lines. The site reads these while there
// is no database, and a new database starts with a copy of them.
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Post } from "./schema";
import type { PostRow, PublishedPosts } from "./types";

interface FileRow {
  slug: string;
  live: Post;
  published_at: string;
}

export interface FilePosts extends PublishedPosts {
  list(): Promise<FileRow[]>;
  /** Keeps a file in step with its row: written while live, removed if not. */
  save(row: Pick<PostRow, "slug" | "live" | "published_at">): Promise<void>;
}

const parse = (name: string, text: string): FileRow => {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n\r?\n?([\s\S]*)$/.exec(text);
  if (!match) throw new Error(`${name} has no details between --- lines`);
  const [, details = "", content = ""] = match;
  const { publishedAt, ...rest } = JSON.parse(details);
  return {
    slug: name.replace(/\.md$/, ""),
    published_at: publishedAt,
    live: { ...rest, content },
  };
};

const serialise = (live: Post, publishedAt: PostRow["published_at"]) => {
  const { title, summary, tags, cover, content } = live;
  const details = {
    title,
    summary,
    publishedAt: new Date(publishedAt ?? Date.now()).toISOString(),
    tags,
    cover,
  };
  return `---\n${JSON.stringify(details, null, 2)}\n---\n\n${content}`;
};

export const createFilePosts = (folder: string): FilePosts => {
  const list = async () => {
    const names = (await readdir(folder)).filter((name) => name.endsWith(".md"));
    const rows = await Promise.all(
      names.map(async (name) =>
        parse(name, await readFile(join(folder, name), "utf8")),
      ),
    );
    return rows.sort(
      (a, b) =>
        b.published_at.localeCompare(a.published_at) ||
        b.slug.localeCompare(a.slug),
    );
  };

  return {
    list,
    // Looked up in the list, so a slug never becomes part of a file path.
    find: async (slug) => (await list()).find((row) => row.slug === slug),
    save: async ({ slug, live, published_at }) => {
      const file = join(folder, `${slug}.md`);
      if (!live) return rm(file, { force: true });
      await mkdir(folder, { recursive: true });
      await writeFile(file, serialise(live, published_at));
    },
  };
};
