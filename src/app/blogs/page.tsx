import type { Metadata } from "next";
import { PostGrid } from "@/components/blog/post-grid";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { getBlog } from "@/server/blog/container";

const intro =
  "Plain explanations of the patterns and protocols behind AI products, with diagrams and code.";

export const metadata: Metadata = { title: "Blogs", description: intro };

export const revalidate = 60;

export default async function BlogsPage() {
  const posts = await (await getBlog()).listLive();
  return (
    <PageContainer>
      <PageHeader title="Blogs" intro={intro} />
      {posts.length ? (
        <PostGrid posts={posts} />
      ) : (
        <p>No blogs published yet.</p>
      )}
    </PageContainer>
  );
}
