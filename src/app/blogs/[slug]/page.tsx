import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { PostArticle } from "@/components/blog/post-article";
import { ReadNext } from "@/components/blog/read-next";
import { PageContainer } from "@/components/layout/page-container";
import { getBlog, listPrerenderedSlugs } from "@/server/blog/container";

const READ_NEXT = 2;

export const revalidate = 60;

// Posts published later are added on their first visit.
export const generateStaticParams = async () =>
  (await listPrerenderedSlugs()).map((slug) => ({ slug }));

// Shared by the metadata and the page, so a post is read once.
const loadPost = cache(async (slug: string) => {
  const post = await (await getBlog()).getLive(slug);
  return post ?? notFound();
});

const loadReadNext = async (slug: string) => {
  const posts = await (await getBlog()).listLive();
  return posts.filter((post) => post.slug !== slug).slice(0, READ_NEXT);
};

export async function generateMetadata({
  params,
}: PageProps<"/blogs/[slug]">): Promise<Metadata> {
  const { title, summary } = await loadPost((await params).slug);
  return { title, description: summary };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/blogs/[slug]">) {
  const { slug } = await params;
  const [post, more] = await Promise.all([loadPost(slug), loadReadNext(slug)]);
  return (
    <PageContainer>
      <PostArticle post={post} />
      <ReadNext posts={more} />
    </PageContainer>
  );
}
