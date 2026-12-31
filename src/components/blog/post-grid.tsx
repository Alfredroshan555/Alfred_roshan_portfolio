import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import type { PostSummary } from "@/server/blog/types";
import { Diagram } from "./diagram";
import { PostMeta } from "./post-meta";

const MOST_COLUMNS = 3;

function PostCard({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group flex h-full flex-col rounded-lg"
    >
      <Diagram
        {...post.cover}
        decorative
        className="transition-colors duration-200 group-hover:border-subtle"
      />
      <h2 className="mt-5 text-20 leading-[1.3] tracking-[-0.02em] text-balance">
        {post.title}
      </h2>
      <p className="mt-2 text-15 leading-[1.55]">{post.summary}</p>
      {/* Pinned to the bottom so dates line up across a row. */}
      <p className="mt-auto flex gap-4 pt-4 text-14 leading-[1.55]">
        <PostMeta date={post.date} minutes={post.minutes} />
      </p>
    </Link>
  );
}

export function PostGrid({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="grid gap-12 md:grid-cols-2 md:gap-x-6 lg:grid-cols-3 lg:gap-x-7 lg:gap-y-14">
      {posts.map((post, index) => (
        <Reveal
          as="li"
          key={post.slug}
          delay={(index % MOST_COLUMNS) * 0.08}
          y={16}
        >
          <PostCard post={post} />
        </Reveal>
      ))}
    </ul>
  );
}
