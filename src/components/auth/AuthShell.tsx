import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function AuthShell({ title, subtitle, children }: AuthShellProps) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Brand Panel (Desktop) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-10">
        <div>
          <BrandLogo variant="light" />
          <div className="mt-12 space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-300">
              CEE Nepal Student Portal
            </p>
            <h2 className="text-3xl font-extrabold leading-tight">
              Structured medical entrance preparation, built for clarity.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Access your dedicated pathway dashboard across CEE / MECEE-BL, NEB
              Class 11 &amp; 12 PCB, or PRC with secure session persistence.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
              <span>Personalized pathway dashboard</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
              <span>Protected student profile &amp; progress</span>
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
              <span>Clean, distraction-free study flow</span>
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-400">
          © 2026 CEE Nepal • Educational Platform
        </p>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-center px-4 sm:px-8 py-10">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center justify-between mb-8">
            <div className="lg:hidden">
              <BrandLogo />
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1F3A] ml-auto"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
            <h1 className="text-2xl font-extrabold text-[#0B1F3A]">{title}</h1>
            <p className="text-sm text-slate-600 mt-1.5">{subtitle}</p>

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </main>
    </div>
  );
}
