"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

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
    <div className="flex h-[calc(100vh-5rem)] flex-col items-center justify-center gap-4 p-6 pb-20 text-center">
      <h1 className="text-lg font-medium">This page hit an issue.</h1>
      <p className="text-sm text-muted-foreground">
        {error.digest ? `Reference: ${error.digest}` : "Please try again."}
      </p>
      <Button onClick={reset}>Retry</Button>
    </div>
  );
}
