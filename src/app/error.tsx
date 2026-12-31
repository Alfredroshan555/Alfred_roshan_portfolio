"use client";

import { useEffect } from "react";
import { PageContainer } from "@/components/layout/page-container";
import { Button } from "@/components/ui/button";

interface ErrorPageProps {
  error: unknown;
  retry: () => void;
}

export default function ErrorPage({ error, retry }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContainer role="alert">
      <p>This page couldn&apos;t be loaded. Check your connection and try again.</p>
      <Button variant="ghost" className="mt-4" onClick={() => retry()}>
        Try again
      </Button>
    </PageContainer>
  );
}
