import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4 text-center">
      <div className="max-w-md w-full rounded-2xl bg-white border border-slate-200 p-8 shadow-sm space-y-5">
        <div className="flex justify-center">
          <BrandLogo />
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            404 — Page Not Found
          </p>
          <h1 className="text-2xl font-extrabold text-[#0B1F3A]">
            We could not find that page
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            The pathway, lesson, or examination link may have moved or is not
            yet published.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123058]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
          <Link
            href="/pathways"
            className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
          >
            Browse Pathways
          </Link>
        </div>
      </div>
    </div>
  );
}
