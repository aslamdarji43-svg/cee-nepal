import Link from "next/link";
import { ArrowLeft, CheckCircle2, Stethoscope } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PageTransition } from "@/components/ui/MotionPrimitives";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#F8FAFC] dark:bg-[#060F1E] transition-colors">
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-10 relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/15"
        />

        <div className="relative z-10">
          <BrandLogo variant="light" />
          <div className="mt-12 space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-cyan-400/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
              <Stethoscope className="h-3.5 w-3.5" />
              CEE Nepal Student Portal
            </div>
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Structured medical entrance preparation, built for clarity.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Access your dedicated CEE / MECEE-BL pathway dashboard, visual
              Smart Notes, 200-Q CBT mock simulator, and secondary NEB or PRC
              portals with secure session persistence.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>Personalized CEE readiness &amp; progress dashboard</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>Mistake Notebook &amp; D1–D30 spaced repetition</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
              <span>Clean, distraction-free light &amp; dark reading modes</span>
            </li>
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © 2026 CEE Nepal • Educational Platform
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Home
              </Link>
            </div>
          </div>

          <PageTransition>
            <div className="rounded-3xl bg-white dark:bg-[#0D192B] border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
              <h1 className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
                {title}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
                {subtitle}
              </p>

              <div className="mt-6">{children}</div>
            </div>
          </PageTransition>
        </div>
      </main>
    </div>
  );
}
