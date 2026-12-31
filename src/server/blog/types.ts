import type { Post } from "./schema";

// ---------- What the website shows ----------
export interface PostSummary extends Omit<Post, "content"> {
  slug: string;
  date: string;
  minutes: number;
}

export interface PostDetail extends PostSummary {
  content: string;
}

export interface PostPreview extends PostDetail {
  /** False when the link is open but no changes are waiting. */
  preview: boolean;
}

// ---------- How posts are stored ----------
export interface PublishedRow {
  slug: string;
  live: Post;
  published_at: string | Date | null;
}

// `live` is what visitors see; `draft` holds changes waiting for approval.
// `version` goes up on every change, so publishing can insist on the exact
// version that was reviewed.
export interface PostRow {
  slug: string;
  live: Post | null;
  draft: Post | null;
  version: number;
  preview_token: string;
  published_at: string | Date | null;
}

/** All the website needs. Files and the database both provide it. */
export interface PublishedPosts {
  /** Newest first. */
  list(): Promise<PublishedRow[]>;
  find(slug: string): Promise<PublishedRow | undefined>;
}

/** What writing needs on top. Changes give undefined if no row matched. */
export interface PostAuthoring {
  listAll(): Promise<PostRow[]>;
  findAny(slug: string): Promise<PostRow | undefined>;
  insertDraft(slug: string, post: Post): Promise<PostRow | undefined>;
  replaceDraft(
    slug: string,
    post: Post,
    version: number,
  ): Promise<PostRow | undefined>;
  publish(slug: string, version: number): Promise<PostRow | undefined>;
  unpublish(slug: string): Promise<PostRow | undefined>;
}

export type RunQuery = (
  text: string,
  params?: unknown[],
) => Promise<Record<string, unknown>[]>;
