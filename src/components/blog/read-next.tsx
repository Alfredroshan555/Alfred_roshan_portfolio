import type { PostSummary } from "@/server/blog/types";
import { PostList } from "./post-list";

export function ReadNext({ posts }: { posts: PostSummary[] }) {
  if (!posts.length) return null;
  return (
    <aside className="mx-auto mt-20 max-w-180" aria-labelledby="more-blogs">
      <h2 id="more-blogs" className="mb-5 text-22 tracking-[-0.02em]">
        Read next
      </h2>
      <PostList posts={posts} />
    </aside>
  );
}
