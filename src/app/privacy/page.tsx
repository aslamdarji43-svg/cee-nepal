import Link from "next/link";
import { AlertTriangle, ArrowLeft, Database, Lock, ShieldCheck, Trash2 } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | CEE Nepal",
  description:
    "How CEE Nepal collects, processes, protects, retains, and allows deletion of student learning data across Supabase, Vercel, Google OAuth, and optional AI features.",
};

const EFFECTIVE_DATE = "December 26, 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E3A5F] dark:text-emerald-400 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
          <p className="mt-4 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
            Student Privacy &amp; Data Protection
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#14233C] dark:text-white mt-1.5 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
            Effective Date: {EFFECTIVE_DATE} &bull; Platform: CEE Nepal (cee-nepal.vercel.app)
          </p>
        </div>

        {/* Legal Counsel Review Flag */}
        <div
          role="note"
          className="rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/90 dark:bg-amber-950/30 p-4 sm:p-5 flex gap-3"
        >
          <AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-950 dark:text-amber-200 leading-relaxed space-y-1">
            <p className="font-bold">Items Flagged for Legal Review Before Commercial Scale</p>
            <p>
              This policy accurately describes CEE Nepal&apos;s live technical architecture. Before
              incorporating paid plans or formal institutional partnerships, legal counsel should
              verify: (1) the registered Nepali legal entity name, physical office address, and
              designated Data Protection Officer contact; (2) parental-consent wording under
              Nepal&apos;s Individual Privacy Act 2075 for learners aged 15&ndash;17; and (3) final
              retention windows for anonymized exam analytics.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 sm:p-10 space-y-8 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed shadow-sm">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              1. Who We Are &amp; Scope
            </h2>
            <p>
              CEE Nepal is an online medical-entrance and science learning portal designed primarily
              for Nepalese aspirants preparing for the Medical Education Commission&apos;s Common
              Entrance Examination (MECEE-BL), alongside NEB Class 11&ndash;12 PCB and PRC pathways.
              This Privacy Policy explains what data we process when you visit{" "}
              <code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                cee-nepal.vercel.app
              </code>{" "}
              or sign in as a student.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              2. Information We Collect
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Account &amp; Profile Details:</strong> Full name, email address, optional
                profile photo URL (such as from Google Sign-In), selected learning pathway
                (CEE/MECEE-BL, NEB Class 11/12, or PRC), optional NEB grade level, and an optional
                phone number with country code (+977 or +91) if you choose to store one for future
                academic alerts.
              </li>
              <li>
                <strong>Academic &amp; Assessment Activity:</strong> Lesson completions, Smart Note
                reading progress, bookmarks, MCQ practice responses, CEE mock examination attempts,
                OMR answer sheets, Mistake Notebook error categories, D1&ndash;D30 spaced-repetition
                review logs, and daily study tracker hours.
              </li>
              <li>
                <strong>Optional AI Tutor Prompts:</strong> Messages you send to CEE Nepal AI,
                only if you explicitly enable AI consent inside your student account settings.
              </li>
              <li>
                <strong>Support &amp; Error Reports:</strong> Question issue flags, feedback
                messages, optional page URLs, and screenshots voluntarily submitted through{" "}
                <Link href="/feedback" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                  /feedback
                </Link>
                .
              </li>
              <li>
                <strong>Technical &amp; Session Metadata:</strong> Standard HTTP request logs, HTTP-only
                authentication cookies, browser user-agent metadata, and dark/light theme preference.
              </li>
            </ul>
          </section>

          <section className="space-y-3">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <Database className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              3. Infrastructure Providers &amp; Data Processing
            </h2>
            <p>
              We do <strong>not</strong> sell, rent, or trade student personal data to advertising
              networks or coaching brokers. To run CEE Nepal securely, data is processed strictly by
              the following infrastructure sub-processors:
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 text-[#14233C] dark:text-white">
                    <th className="py-2.5 pr-4 font-bold">Provider</th>
                    <th className="py-2.5 pr-4 font-bold">Purpose</th>
                    <th className="py-2.5 font-bold">Key Security Control</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Supabase</td>
                    <td className="py-2.5 pr-4">
                      Authentication (6-digit email OTP, password login, OAuth tokens), PostgreSQL
                      storage (`ap-south-1`), and PDF/image Storage.
                    </td>
                    <td className="py-2.5">
                      Row Level Security (RLS) restricts private rows to your authenticated user ID;
                      service-role keys remain strictly server-side.
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Vercel</td>
                    <td className="py-2.5 pr-4">
                      Next.js application hosting, edge CDN delivery, and server functions (`bom1`).
                    </td>
                    <td className="py-2.5">HTTPS/TLS encryption in transit and security headers.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Google OAuth</td>
                    <td className="py-2.5 pr-4">
                      Optional &ldquo;Continue with Google&rdquo; sign-in; shares your name, email,
                      and avatar upon your Google consent screen approval.
                    </td>
                    <td className="py-2.5">PKCE / state-verified OAuth 2.0 flow.</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Google Gemini API</td>
                    <td className="py-2.5 pr-4">
                      Processes academic doubt queries on server routes only when `ai_gemini_consent`
                      is turned on.
                    </td>
                    <td className="py-2.5">Opt-in consent gate; API key never exposed to browsers.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              4. Leaderboard Privacy &amp; Answer-Key Isolation
            </h2>
            <p>
              Public or peer leaderboard rankings display only your chosen display username (or
              optional profile first name), avatar, and academic accuracy/points &mdash; never your
              email address or phone number. Examination answer keys are held server-side until you
              submit an attempt.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              5. Cookies &amp; Local Offline Storage
            </h2>
            <p>
              CEE Nepal sets essential authentication cookies managed by Supabase SSR to keep you
              signed in across page navigations, plus browser storage (`localStorage` / cache) for
              your dark/light theme choice and offline PWA caching of study notes. We do not embed
              third-party advertising trackers.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <Trash2 className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              6. Data Retention, User Rights &amp; Account Deletion
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Retention:</strong> Active student profiles and learning records are retained
                while your account remains open so your Weak-Chapter Analytics, Mistake Notebook, and
                Spaced Revision schedule stay intact across your entrance preparation cycle.
              </li>
              <li>
                <strong>Access &amp; Correction:</strong> You can update your name, pathway, optional
                phone number, and AI consent directly in{" "}
                <Link
                  href="/dashboard/profile"
                  className="text-[#1E3A5F] dark:text-emerald-400 underline"
                >
                  Profile Settings
                </Link>
                .
              </li>
              <li>
                <strong>Account Deletion:</strong> You may request permanent deletion of your
                authentication record, student profile, and personal attempt history at any time by
                signing in and submitting a deletion request via{" "}
                <Link href="/feedback" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                  /feedback
                </Link>{" "}
                with your registered email address (processed within 7 business days after identity
                confirmation).
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              7. Minor Students &amp; Contact
            </h2>
            <p>
              Because NEB Class 11&ndash;12 and pre-medical aspirants frequently begin preparation
              between ages 16 and 19, students under 18 should register and use optional AI or
              community features with a parent or guardian&apos;s knowledge. Questions about privacy or
              data removal can be sent through our{" "}
              <Link href="/feedback" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                Support &amp; Feedback Portal
              </Link>
              .
            </p>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>&copy; 2026 CEE Nepal. Educational Portal.</span>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-[#1E3A5F] dark:hover:text-emerald-400 underline">
              Terms of Use
            </Link>
            <Link href="/feedback" className="hover:text-[#1E3A5F] dark:hover:text-emerald-400 underline">
              Report Issue / Request Deletion
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
