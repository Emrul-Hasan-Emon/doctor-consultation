"use client";

import { useEffect } from "react";
import { ErrorState } from "@/shared/ui/empty-state";

/** A crash in one admin page keeps the sidebar and offers a retry. */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <ErrorState
      message="This page could not be shown. Try again, or open another page."
      onRetry={reset}
    />
  );
}
