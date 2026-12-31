// The rules of the blog. Where posts are kept is decided by the caller.
import { post as postSchema, type Post } from "./schema";
import type {
  PostAuthoring,
  PostDetail,
  PostPreview,
  PostRow,
  PostSummary,
  PublishedPosts,
} from "./types";

interface BlogDependencies {
  published: PublishedPosts;
  /** Left out while the site has no database. Posts are then read-only. */
  authoring?: PostAuthoring;
  /** Called with the row after a post goes live or comes down. */
  afterPublishing?: (row: PostRow) => Promise<void> | void;
}

const CHANGED =
  "The post changed since that version. Fetch it again, and have the owner review the latest preview";

const WORDS_PER_MINUTE = 200;

const readingMinutes = (content: string) =>
  Math.max(1, Math.round(content.split(/\s+/).length / WORDS_PER_MINUTE));

const isoDate = (value: string | Date | null) =>
  new Date(value ?? Date.now()).toISOString().slice(0, 10);

// Only these fields leave the server; the rest of a row is private.
const toSummary = (
  row: Pick<PostRow, "slug" | "published_at">,
  { content, title, summary, tags, cover }: Post,
): PostSummary => ({
  slug: row.slug,
  title,
  summary,
  tags,
  cover,
  date: isoDate(row.published_at),
  minutes: readingMinutes(content),
});

const toDetail = (
  row: Pick<PostRow, "slug" | "published_at">,
  post: Post,
): PostDetail => ({ ...toSummary(row, post), content: post.content });

/** The version being worked on: the waiting draft, or else the live post. */
export const editablePost = (row: PostRow): Post => {
  const post = row.draft ?? row.live;
  if (!post) throw new Error(`The post "${row.slug}" is empty`);
  return post;
};

export const statusOf = ({ live, draft }: Pick<PostRow, "live" | "draft">) => {
  if (!live) return "draft";
  return draft ? "published, with unpublished changes" : "published";
};

export const createBlog = ({
  published,
  authoring,
  afterPublishing,
}: BlogDependencies) => {
  const store = () => {
    if (!authoring)
      throw new Error(
        "This site has no database yet, so posts can only be managed on the owner's computer",
      );
    return authoring;
  };

  const getForEditing = async (slug: string) => {
    const row = await store().findAny(slug);
    if (!row) throw new Error(`There is no post with the slug "${slug}"`);
    return row;
  };

  return {
    // ---------- Public site ----------
    listLive: async (): Promise<PostSummary[]> =>
      (await published.list()).map((row) => toSummary(row, row.live)),

    getLive: async (slug: string): Promise<PostDetail | null> => {
      const row = await published.find(slug);
      return row ? toDetail(row, row.live) : null;
    },

    getPreview: async (
      slug: string,
      token: string,
    ): Promise<PostPreview | null> => {
      const row = await authoring?.findAny(slug);
      if (!row || row.preview_token !== token) return null;
      return {
        ...toDetail(row, editablePost(row)),
        preview: Boolean(row.draft),
      };
    },

    // ---------- Authoring ----------
    listAll: async () => store().listAll(),

    getForEditing,

    createDraft: async (slug: string, fields: unknown) => {
      const row = await store().insertDraft(slug, postSchema.parse(fields));
      if (!row)
        throw new Error(
          `A post with the slug "${slug}" already exists. Use update_post or pick another slug`,
        );
      return row;
    },

    // Edits always land in the draft, so a live post stays as it is until
    // published.
    updateDraft: async (slug: string, changes: Partial<Post>) => {
      const current = await getForEditing(slug);
      const post = postSchema.parse({ ...editablePost(current), ...changes });
      const row = await store().replaceDraft(slug, post, current.version);
      if (!row) throw new Error(CHANGED);
      return row;
    },

    publish: async (slug: string, version: number) => {
      const row = await store().publish(slug, version);
      if (!row) {
        const current = await getForEditing(slug);
        throw new Error(
          current.draft
            ? CHANGED
            : "There is nothing to publish: no draft is waiting",
        );
      }
      await afterPublishing?.(row);
      return row;
    },

    unpublish: async (slug: string) => {
      const row = await store().unpublish(slug);
      if (!row) {
        await getForEditing(slug);
        throw new Error("That post is not published");
      }
      await afterPublishing?.(row);
      return row;
    },
  };
};

export type Blog = ReturnType<typeof createBlog>;
