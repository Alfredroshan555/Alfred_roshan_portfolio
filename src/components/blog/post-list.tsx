import Link from "next/link";
import { FiArrowRight } from "react-icons/fi";
import { Reveal } from "@/components/motion/reveal";
import type { PostSummary } from "@/server/blog/types";
import { PostMeta } from "./post-meta";

function PostRow({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blogs/${post.slug}`}
      className="group grid gap-3 py-8 md:grid-cols-[160px_1fr_24px] md:gap-8"
    >
      <span className="flex gap-4 text-14 md:flex-col md:gap-1 md:pt-[3px]">
        <PostMeta date={post.date} minutes={post.minutes} />
      </span>
      <span>
        <h3 className="max-w-[28em] text-22 leading-[1.3] tracking-[-0.02em] text-balance">
          {post.title}
        </h3>
        <span className="mt-2 block max-w-[62ch]">{post.summary}</span>
      </span>
      <FiArrowRight
        aria-hidden="true"
        className="mt-[5px] hidden text-20 text-subtle transition duration-300 ease-out-expo group-hover:translate-x-1 group-hover:text-ink md:block"
      />
    </Link>
  );
}

export function PostList({ posts }: { posts: PostSummary[] }) {
  return (
    <ul className="border-t border-line">
      {posts.map((post, index) => (
        <Reveal
          as="li"
          key={post.slug}
          delay={index * 0.08}
          y={16}
          className="border-b border-line"
        >
          <PostRow post={post} />
        </Reveal>
      ))}
    </ul>
  );
}
