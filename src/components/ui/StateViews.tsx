import Link from "next/link";
import { AlertTriangle, BookOpen, RefreshCw } from "lucide-react";
import { StethoscopeLoader } from "./StethoscopeLoader";

export function AuthFormSkeleton() {
  return (
    <div className="space-y-4 py-2" aria-hidden="true">
      <div className="h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
      <div className="h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
      <div className="h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
      <div className="h-11 rounded-xl bg-[#1E3A5F]/15 dark:bg-emerald-900/30 cee-shimmer" />
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <StethoscopeLoader
        compact
        label="Preparing your study workspace..."
      />
      <div className="h-32 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
    </div>
  );
}

export function PathwaySkeleton() {
  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <StethoscopeLoader
        compact
        label="Loading syllabus, notes & diagrams..."
      />
      <div className="h-40 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-44 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  actionLabel,
  actionHref,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionHref?: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#D6D1C7] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-8 sm:p-10 text-center space-y-4">
      <div className="mx-auto h-12 w-12 rounded-xl bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 flex items-center justify-center text-[#1B6B52] dark:text-emerald-300">
        <BookOpen className="h-5 w-5" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {description}
        </p>
      </div>
      {actionLabel && actionHref && (
        <div>
          <Link
            href={actionHref}
            className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white transition-opacity"
          >
            {actionLabel}
          </Link>
        </div>
      )}
    </div>
  );
}

export function FriendlyErrorCard({
  title = "Something went wrong",
  message,
  onRetry,
  homeHref = "/",
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  homeHref?: string;
}) {
  return (
    <div className="min-h-[50vh] flex items-center justify-center p-4">
      <div className="max-w-lg w-full rounded-xl bg-white dark:bg-[#121C2B] border border-rose-200 dark:border-rose-900/70 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center gap-3 text-rose-700 dark:text-rose-400">
          <div className="h-10 w-10 rounded-lg bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
            {title}
          </h2>
        </div>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {message}
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
          <Link
            href={homeHref}
            className="inline-flex items-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
