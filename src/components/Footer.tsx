import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { LEARNING_PATHWAYS } from "@/data/pathways";

export function Footer() {
  return (
    <footer className="bg-[#0B1F3A] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-slate-300/90 max-w-md leading-relaxed">
              An original educational platform designed for Nepalese students
              preparing for medical entrance examinations and science board
              foundations.
            </p>
            <p className="text-xs text-blue-200/80 bg-white/5 border border-white/10 rounded-lg px-3 py-2 inline-block">
              Note: Sample pathway outlines are shown for platform setup until
              verified official syllabus material is published.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Learning Pathways
            </h3>
            <ul className="space-y-2.5 text-sm">
              {LEARNING_PATHWAYS.map((pathway) => (
                <li key={pathway.id}>
                  <Link
                    href={`/pathways/${pathway.slug}`}
                    className="hover:text-white transition-colors"
                  >
                    {pathway.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              Student Portal
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/login" className="hover:text-white transition-colors">
                  Student Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="hover:text-white transition-colors"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="hover:text-white transition-colors"
                >
                  Student Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/forgot-password"
                  className="hover:text-white transition-colors"
                >
                  Reset Password
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 CEE Nepal. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Use
            </Link>
            <Link href="/feedback" className="hover:text-white transition-colors">
              Beta Feedback
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
