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
        label="Checking your CEE Nepal study workspace..."
      />
      <div className="h-32 rounded-3xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-36 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer"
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
        label="Loading syllabus, notes & visual diagrams..."
      />
      <div className="h-40 rounded-3xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-44 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer"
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
    <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 p-8 sm:p-10 text-center space-y-4">
      <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/60 dark:to-cyan-950/40 border border-blue-100 dark:border-blue-800 flex items-center justify-center text-[#1D4ED8] dark:text-cyan-300">
        <BookOpen className="h-6 w-6" />
      </div>
      <div className="space-y-1.5 max-w-md mx-auto">
        <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] dark:text-white">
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
            className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-600 px-4 py-2.5 text-xs font-bold text-white transition-colors shadow-sm"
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
      <div className="max-w-lg w-full rounded-3xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/70 p-6 sm:p-8 shadow-sm space-y-4">
        <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
          <div className="h-10 w-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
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
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 transition-opacity"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
          )}
          <Link
            href={homeHref}
            className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
