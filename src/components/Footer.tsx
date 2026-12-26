import Link from "next/link";
import { Globe, Mail, MessageCircle, MessageSquare, PlayCircle } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SUPPORT_CONTACTS } from "@/data/support";

export function Footer() {
  return (
    <footer className="bg-[#071426] text-slate-300 border-t border-slate-800/80 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-px w-3/4 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <BrandLogo variant="light" />
            <p className="text-sm text-slate-300/90 max-w-md leading-relaxed">
              Your Complete CEE Medical Entrance Preparation Platform — built
              for Nepalese MBBS &amp; allied health aspirants targeting MEC&apos;s
              MECEE-BL, with dedicated NEB and PRC secondary portals.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href={SUPPORT_CONTACTS.whatsappHref}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Support"
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 px-3 py-2 text-xs font-bold text-white transition-colors"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                WhatsApp Support
              </a>
              <a
                href={SUPPORT_CONTACTS.mailtoHref}
                aria-label="Email Support"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-xs font-bold text-slate-100 transition-colors"
              >
                <Mail className="h-3.5 w-3.5 text-cyan-300" />
                Email Support
              </a>
              <Link
                href="/feedback"
                aria-label="Bug and Support Centre"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors"
              >
                Report Bug / Question
              </Link>
              <Link
                href="/dashboard/community"
                aria-label="Student Community"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 px-3 py-2 text-xs font-semibold text-slate-200 transition-colors"
              >
                <MessageSquare className="h-3.5 w-3.5 text-cyan-300" />
                Student Forum
              </Link>
              <a
                href="https://www.youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
                className="inline-flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 p-2 text-slate-300 hover:text-white transition-colors"
              >
                <PlayCircle className="h-4 w-4" />
              </a>
              <a
                href="https://cee-nepal.vercel.app"
                aria-label="Website"
                className="inline-flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 p-2 text-slate-300 hover:text-white transition-colors"
              >
                <Globe className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5">
              CEE Preparation
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  href="/pathways/cee-mecee-bl"
                  className="hover:text-cyan-300 transition-colors"
                >
                  CEE / MECEE-BL Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/notes"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Smart Notes &amp; Visuals
                </Link>
              </li>
              <li>
                <Link
                  href="/sample"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Free Sample Notes &amp; MCQs
                </Link>
              </li>
              <li>
                <Link
                  href="/#verification-policy"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Content Verification Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/practice"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Chapter MCQs &amp; PYQs
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/simulator"
                  className="hover:text-cyan-300 transition-colors"
                >
                  200-Q Mock Simulator
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/ai"
                  className="hover:text-cyan-300 transition-colors"
                >
                  CEE Nepal AI Companion
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5">
              Community &amp; Portals
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  href="/dashboard/leaderboard"
                  className="hover:text-cyan-300 transition-colors"
                >
                  National Leaderboard
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/rooms"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Virtual Study Rooms
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/study-tracker"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Study Tracker &amp; Streaks
                </Link>
              </li>
              <li>
                <Link
                  href="/pathways/neb-pcb?level=class-11"
                  className="hover:text-cyan-300 transition-colors"
                >
                  NEB Learning (Class 11 &amp; 12)
                </Link>
              </li>
              <li>
                <Link
                  href="/pathways/prc"
                  className="hover:text-cyan-300 transition-colors"
                >
                  PRC Learning Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider mb-3.5">
              About &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-xs sm:text-sm">
              <li>
                <Link
                  href="/#cee-highlights"
                  className="hover:text-cyan-300 transition-colors"
                >
                  About Platform
                </Link>
              </li>
              <li>
                <Link
                  href="/feedback"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Contact &amp; Support
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="hover:text-cyan-300 transition-colors"
                >
                  Student Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 CEE Nepal. Medical Entrance Preparation Platform.</p>
          <p className="text-[11px] text-slate-400">
            Verify official MEC / MECEE-BL examination notices from official
            publications.
          </p>
        </div>
      </div>
    </footer>
  );
}
