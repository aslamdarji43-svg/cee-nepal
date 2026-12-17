"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-2xl bg-white border border-red-200 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-3 text-red-700">
          <AlertTriangle className="h-6 w-6 shrink-0" />
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            Unable to load dashboard
          </h2>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          {error.message ||
            "Something went wrong while verifying your student session or loading your profile."}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123058]"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <Link
            href="/"
            className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
