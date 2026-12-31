import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { PostList } from "@/components/blog/post-list";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { underlineLink } from "@/components/ui/underline-link";
import type { PostSummary } from "@/server/blog/types";

export function LatestPostsSection({ posts }: { posts: PostSummary[] }) {
  return (
    <Section id="blogs">
      <Container>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            eyebrow="Blogs"
            title="Notes on building"
            titleEnd="with AI."
          />
          <Link href="/blogs" className={underlineLink.words}>
            All blogs <FiArrowUpRight />
          </Link>
        </div>
        <PostList posts={posts} />
      </Container>
    </Section>
  );
}
