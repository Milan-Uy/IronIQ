"use client";

import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { Page } from "@/components/page";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(
      JSON.stringify({
        event: "app.route_error",
        digest: error.digest,
        message: error.message,
      })
    );
  }, [error]);

  return (
    <Page>
      <EmptyState
        icon={TriangleAlert}
        title="This page didn't load"
        description={
          error.digest
            ? `Your data is safe. If it keeps happening, quote reference ${error.digest}.`
            : "Your data is safe. Try loading it again."
        }
        action={
          <>
            <Button onClick={reset}>Try again</Button>
            <LinkButton href="/dashboard" variant="outline">Back to dashboard</LinkButton>
          </>
        }
      />
    </Page>
  );
}
