import { formatDate } from "@/lib/format-date";
import type { PostSummary } from "@/server/blog/types";

/** The date and reading time. The parent decides how they are laid out. */
export function PostMeta({ date, minutes }: Pick<PostSummary, "date" | "minutes">) {
  return (
    <>
      <time dateTime={date}>{formatDate(date)}</time>
      <span>{minutes} min read</span>
    </>
  );
}
