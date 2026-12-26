import Link from "next/link";
import { AlertTriangle, ArrowLeft, BookOpenCheck, Scale, ShieldAlert } from "lucide-react";

export const metadata = {
  title: "Terms of Use | CEE Nepal",
  description:
    "Terms governing use of CEE Nepal, educational content disclaimers (non-affiliation with MEC/NEB/CTEVT), academic integrity, intellectual property, and account rules.",
};

const EFFECTIVE_DATE = "December 26, 2026";

export default function TermsPage() {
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
            Platform Rules &amp; Educational Disclaimers
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#14233C] dark:text-white mt-1.5 tracking-tight">
            Terms of Use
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
              Before introducing paid subscriptions or institutional licenses, legal counsel should
              review: (1) local Nepali governing-law and Kathmandu court-venue language; (2) explicit
              copyright licensing for user-contributed PDFs/past recall papers; and (3) refund /
              cancellation clauses if paid tiers are added later.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111C2E] p-6 sm:p-10 space-y-8 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed shadow-sm">
          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              1. Acceptance of Terms
            </h2>
            <p>
              By browsing public sample notes or registering for a student account on CEE Nepal (
              <code className="text-xs px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                cee-nepal.vercel.app
              </code>
              ), you agree to follow these Terms of Use and our{" "}
              <Link href="/privacy" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                Privacy Policy
              </Link>
              . If you do not agree, please discontinue use of the platform.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <BookOpenCheck className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              2. Independent Educational Status (No Official Affiliation)
            </h2>
            <p>
              CEE Nepal is an independent study and mock-testing platform built for Nepalese entrance
              aspirants. CEE Nepal is <strong>not</strong> endorsed by, operated by, or officially
              affiliated with the{" "}
              <strong>Medical Education Commission (MEC)</strong>,{" "}
              <strong>National Examinations Board (NEB)</strong>,{" "}
              <strong>Council for Technical Education and Vocational Training (CTEVT)</strong>, IOM,
              PAHS, or BPKIHS. Official exam schedules, eligibility criteria, seat distributions, and
              notices must always be confirmed directly from official government gazettes and MEC
              bulletins.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              3. Question Bank, PYQs &amp; Answer Key Verification
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Where authentic past examination items are included, they are labelled with their
                examination name and year (such as CEE 2021&ndash;2026, IOM, or PAHS) and clearly
                separated from Original Model Practice questions.
              </li>
              <li>
                Many Nepalese medical entrance tests do not release an official public key; therefore,
                recall-based solutions carry explicit study-key notices. Students should treat mock
                scores as self-assessment benchmarks and report any scientific or typographical error
                through{" "}
                <Link href="/feedback" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                  /feedback
                </Link>
                .
              </li>
              <li>
                <strong>Optional AI Tutor:</strong> When enabled, CEE Nepal AI uses Google Gemini to
                explain science concepts. AI output can contain mistakes; verify formulas, clinical
                definitions, and reactions with standard NEB/NCERT references.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              4. Student Accounts &amp; Prohibited Conduct
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Keep your sign-in credentials confidential and never share or sell accounts, bypass
                role restrictions, or probe administrative endpoints.
              </li>
              <li>
                Do not scrape, bulk-download, or redistribute our structured Smart Notes, diagrams, or
                MCQ database without prior written permission.
              </li>
              <li>
                Do not attempt to manipulate leaderboards, submit automated dummy exam attempts, or
                post abusive, deceptive, or off-topic spam in Community Discussions.
              </li>
              <li>
                Accounts violating academic integrity, security boundaries, or community standards may
                be suspended or terminated.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white">
              5. Intellectual Property &amp; Takedown Requests
            </h2>
            <p>
              CEE Nepal&apos;s software code, original visual diagrams, Smart Notes summaries, and
              platform branding belong to CEE Nepal. Open public educational texts referenced for
              student benefit remain the property of their respective authors/publishers. If you
              believe any uploaded PDF or diagram infringes your copyright, submit a takedown notice
              via{" "}
              <Link href="/feedback" className="text-[#1E3A5F] dark:text-emerald-400 underline">
                /feedback
              </Link>{" "}
              with URL details for prompt review.
            </p>
          </section>

          <section className="space-y-2.5">
            <h2 className="text-lg font-bold text-[#14233C] dark:text-white flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#1E3A5F] dark:text-emerald-400" />
              6. Availability, Disclaimers &amp; Changes
            </h2>
            <p>
              CEE Nepal is provided on an &ldquo;as is&rdquo; and &ldquo;as available&rdquo; basis
              while hosted on Vercel and Supabase. We strive for continuous accuracy and uptime, but
              we do not warrant uninterrupted availability or guarantee admission ranks or examination
              outcomes. We may update these Terms as new features launch, updating the effective date
              at the top of this page.
            </p>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>&copy; 2026 CEE Nepal. Educational Portal.</span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-[#1E3A5F] dark:hover:text-emerald-400 underline">
              Privacy Policy
            </Link>
            <Link href="/feedback" className="hover:text-[#1E3A5F] dark:hover:text-emerald-400 underline">
              Contact &amp; Feedback
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
