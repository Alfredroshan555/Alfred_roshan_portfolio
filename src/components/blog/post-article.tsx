import type { ReactNode } from "react";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { tagClass } from "@/components/ui/tag";
import type { PostDetail } from "@/server/blog/types";
import { Diagram } from "./diagram";
import { Markdown } from "./markdown";
import { pageTitleClass } from "@/components/layout/page-header";
import { PostMeta } from "./post-meta";

interface PostArticleProps {
  post: PostDetail;
  /** Sits above the article, such as a preview notice. */
  notice?: ReactNode;
}

function PostHeader({ post }: { post: PostDetail }) {
  return (
    <header>
      <Link
        href="/blogs"
        className="mb-8 inline-flex items-center gap-2 text-15 font-medium hover:text-ink"
      >
        <FiArrowLeft aria-hidden="true" /> All blogs
      </Link>
      <h1 className={pageTitleClass}>{post.title}</h1>
      <p className="mt-5 text-19 leading-[1.55]">{post.summary}</p>
      <p className="mt-6 flex gap-5 text-14">
        <PostMeta date={post.date} minutes={post.minutes} />
      </p>
      <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Topics">
        {post.tags.map((tag) => (
          <li className={tagClass} key={tag}>
            {tag}
          </li>
        ))}
      </ul>
    </header>
  );
}

export function PostArticle({ post, notice }: PostArticleProps) {
  const { alt, caption, boxes, lines } = post.cover;
  return (
    <article className="mx-auto max-w-180">
      {notice}
      <PostHeader post={post} />
      <figure className="mt-10">
        <Diagram alt={alt} boxes={boxes} lines={lines} />
        <figcaption className="mt-3 text-14">{caption}</figcaption>
      </figure>
      <div className="prose">
        <Markdown>{post.content}</Markdown>
      </div>
    </article>
  );
}
