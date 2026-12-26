import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SampleNotesShowcase } from "@/components/sample/SampleNotesShowcase";
import { SampleMcqPlayground } from "@/components/sample/SampleMcqPlayground";
import { loadFreeSampleLearningBundle } from "@/lib/curriculum/public-cee";

export const metadata: Metadata = {
  title: "Free Sample Notes & MCQs | CEE Nepal",
  description:
    "Explore CEE Nepal free without signing up: study visual Botany Smart Notes with interactive SVG diagrams and solve sample MCQs with step-by-step option explanations.",
};

async function SamplePageContent() {
  const bundle = await loadFreeSampleLearningBundle();

  return (
    <div className="space-y-14">
      <SampleNotesShowcase
        chapterTitle={bundle.chapterTitle}
        chapterNote={bundle.chapterNote}
        previewSections={bundle.previewSections}
        totalChapterSections={bundle.totalChapterSections}
        sampleLessonId={bundle.sampleLessonId}
      />

      <SampleMcqPlayground questions={bundle.sampleMcqs} />

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Transparent Content Verification &amp; Error Reporting
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Verified PYQs are clearly distinguished from original practice MCQs. Spot a typo or unclear diagram? Report it directly to our review queue.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/#verification-policy"
            className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Read Verification Policy
          </Link>
          <Link
            href="/feedback"
            className="inline-flex items-center gap-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3.5 py-2 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300"
          >
            Report Question Error
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function FreeSamplePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#060F1E] text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-56 rounded-3xl bg-slate-200 dark:bg-slate-800/70 cee-shimmer" />
              <div className="h-80 rounded-3xl bg-slate-200 dark:bg-slate-800/70 cee-shimmer" />
            </div>
          }
        >
          <SamplePageContent />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
