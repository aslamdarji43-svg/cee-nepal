import Link from "next/link";
import { Globe, Mail, MessageSquare, PlayCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  return (
    <footer className="bg-[#071426] text-slate-300 border-t border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-slate-300/90 max-w-md leading-relaxed">
              Your Complete CEE Medical Entrance Preparation Platform — built
              for Nepalese MBBS &amp; allied health aspirants targeting MEC&apos;s
              MECEE-BL, alongside secondary NEB and PRC portals.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                href="/feedback"
                aria-label="Contact and Support"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 px-3 py-1.5 text-xs text-slate-200 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-blue-300" />
                Contact &amp; Support
              </Link>
              <Link
                href="/dashboard/community"
                aria-label="Student Community"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 px-3 py-1.5 text-xs text-slate-200 transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5 text-blue-300" />
                Student Forum
              </Link>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="inline-flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 p-2 text-slate-300 hover:text-white transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
              </a>
              <a
                href="https://cee-nepal.vercel.app"
                aria-label="Website"
                className="inline-flex items-center justify-center rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 p-2 text-slate-300 hover:text-white transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              CEE Preparation
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  href="/pathways/cee-mecee-bl"
                  className="hover:text-white transition-colors"
                >
                  CEE / MECEE-BL Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/practice"
                  className="hover:text-white transition-colors"
                >
                  Chapter MCQs &amp; PYQs
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/qotd"
                  className="hover:text-white transition-colors"
                >
                  Daily Question Challenge
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/analytics"
                  className="hover:text-white transition-colors"
                >
                  Performance Analytics
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/ai"
                  className="hover:text-white transition-colors"
                >
                  CEE Nepal AI Companion
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              Community &amp; Secondary Portals
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  href="/dashboard/leaderboard"
                  className="hover:text-white transition-colors"
                >
                  National Leaderboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/rooms"
                  className="hover:text-white transition-colors"
                >
                  Virtual Study Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/study-tracker"
                  className="hover:text-white transition-colors"
                >
                  Study Tracker &amp; Streaks
                </Link>
              </li>
              <li>
                <Link
                  href="/pathways/neb-pcb?level=class-11"
                  className="hover:text-white transition-colors"
                >
                  NEB Learning (Class 11 &amp; 12)
                </Link>
              </li>
              <li>
                <Link
                  href="/pathways/prc"
                  className="hover:text-white transition-colors"
                >
                  PRC Learning Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3">
              About &amp; Legal
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <Link
                  href="/#cee-highlights"
                  className="hover:text-white transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="/feedback"
                  className="hover:text-white transition-colors"
                >
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-white transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-white transition-colors"
                >
                  Student Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 CEE Nepal. Focused Medical Entrance Preparation Platform.</p>
          <p className="text-[11px] text-slate-400">
            Verify official MEC / MECEE-BL examination notices from official publications.
          </p>
        </div>
      </div>
    </footer>
  );
}
