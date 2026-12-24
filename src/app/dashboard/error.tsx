"use client";

import { FriendlyErrorCard } from "@/components/ui/StateViews";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <FriendlyErrorCard
      title="Unable to load dashboard"
      message={
        error.message ||
        "Something went wrong while verifying your student session or loading your profile."
      }
      onRetry={reset}
      homeHref="/"
    />
  );
}
