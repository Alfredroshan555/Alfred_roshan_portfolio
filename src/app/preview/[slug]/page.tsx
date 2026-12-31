import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostArticle } from "@/components/blog/post-article";
import { PageContainer } from "@/components/layout/page-container";
import { getBlog } from "@/server/blog/container";

export const metadata: Metadata = {
  title: "Draft preview",
  robots: { index: false, follow: false },
  // The address holds the preview key, so don't send it to linked sites.
  referrer: "no-referrer",
};

function PreviewNotice() {
  return (
    <p className="mb-10 rounded-md border border-line-strong bg-surface-2 px-4 py-3 text-15 text-ink">
      Draft preview. Visitors can&apos;t see this version until it is published.
    </p>
  );
}

// Shown at /blogs/[slug]?preview=key through a rewrite in next.config.ts.
// Reading the key makes this page run on every visit, so it has its own route
// and the published posts stay static.
export default async function PreviewPage({
  params,
  searchParams,
}: PageProps<"/preview/[slug]">) {
  const { slug } = await params;
  const { preview: key } = await searchParams;
  const post =
    typeof key === "string"
      ? await (await getBlog()).getPreview(slug, key)
      : null;
  if (!post) notFound();
  return (
    <PageContainer>
      <PostArticle post={post} notice={post.preview && <PreviewNotice />} />
    </PageContainer>
  );
}
