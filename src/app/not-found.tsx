import type { Metadata } from "next";
import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageContainer>
      <PageHeader
        title="Page not found"
        intro="This link may be out of date, or the page may have moved."
      >
        <ButtonLink href="/blogs">Browse blogs</ButtonLink>
        <ButtonLink href="/" variant="ghost">
          Go to homepage
        </ButtonLink>
      </PageHeader>
    </PageContainer>
  );
}
