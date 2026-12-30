import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF9F6] dark:bg-[#0B121D] px-4 text-center">
      <div className="max-w-md w-full rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-8 shadow-xs space-y-5">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300">
            404 — Page Not Found
          </p>
          <h1 className="font-display text-2xl font-bold text-[#0F294A] dark:text-white">
            We could not find that page
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            The pathway, lesson, or examination link may have moved or is not
            yet published.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            href="/pathways"
            className="inline-flex items-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-[#0F294A] dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            Browse Pathways
          </Link>
        </div>
      </div>
    </div>
  );
}
