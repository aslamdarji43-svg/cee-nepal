import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Terms of Use (Beta Draft)",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060F1E]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <article className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 w-fit">
            <FileText className="h-4 w-4" />
            Beta Draft for Review — Not Formal Legal Advice
          </div>

          <h1 className="text-3xl font-extrabold text-[#0B1F3A] dark:text-white">
            CEE Nepal Terms of Use (Draft)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Last updated: December 2026</p>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              1. Educational Purpose &amp; Content Transparency
            </h2>
            <p>
              CEE Nepal is an independent educational platform built to help
              students organize their study across CEE / MECEE-BL, NEB Class 11
              &amp; 12 PCB, and PRC pathways. Sample outlines and clearly
              labelled practice questions are provided for learning and testing
              only and must not be treated as official Medical Education
              Commission (MEC) or National Examinations Board (NEB) publications
              unless explicitly verified.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              2. Acceptable Use &amp; Academic Integrity
            </h2>
            <p>
              Students agree to use a single personal account, respect platform
              examination timers, and refrain from attempting to scrape private
              PDFs, bypass access controls, or disrupt platform availability.
              Accounts violating platform integrity may be suspended.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              3. Learning Materials &amp; Copyright
            </h2>
            <p>
              Study notes, PDFs, and embedded videos published on CEE Nepal must
              be original, properly licensed, or lawfully linked from authorized
              educational sources. If you believe any resource infringes rights,
              please report it via the{" "}
              <Link href="/feedback" className="text-[#1D4ED8] dark:text-cyan-300 font-semibold hover:underline">
                Feedback &amp; Support
              </Link>{" "}
              page.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
