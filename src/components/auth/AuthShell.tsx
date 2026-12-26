import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#FAF9F6] dark:bg-[#0B121D] transition-colors">
      {/* Left Institutional Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#0F294A] text-white p-10 border-r border-[#183B66]">
        <div>
          <BrandLogo variant="light" />
          <div className="mt-12 space-y-4">
            <span className="inline-flex items-center gap-2 rounded-md bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-200">
              <BookOpen className="h-3.5 w-3.5" />
              CEE Nepal Student Portal
            </span>
            <h2 className="font-display text-3xl font-bold leading-tight">
              Structured medical entrance preparation, built for clarity.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Access your CEE / MECEE-BL lessons, 1-page Smart Notes, 200-Q CBT
              mock simulator, and dedicated NEB or PRC portals with persistent
              progress tracking.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#7CD4B2] shrink-0" />
              <span>Subject-wise progress &amp; weak-topic diagnostics</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#7CD4B2] shrink-0" />
              <span>Mistake Notebook &amp; D1–D30 spaced repetition</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-[#7CD4B2] shrink-0" />
              <span>Calm light &amp; dark study reading modes</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          © 2026 CEE Nepal · Medical Entrance Study Portal
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between gap-2 mb-8">
            <div className="lg:hidden">
              <BrandLogo size="sm" />
            </div>
            <div className="flex items-center gap-2 ml-auto">
              <ThemeToggle variant="compact" />
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#0F294A] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-8 shadow-xs">
            <h1 className="font-display text-2xl font-bold text-[#0F294A] dark:text-white">
              {title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
              {subtitle}
            </p>

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
