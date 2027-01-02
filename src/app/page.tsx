import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  loadCeeHomepageStats,
  loadHeroSampleMcq,
  loadPlatformCurriculumCounts,
  loadPublicHomepageTrustData,
} from "@/lib/curriculum/public-cee";
import {
  CeeSubjectsWeightageTable,
  HeroOmrQuestionCard,
} from "@/components/home/HomepageShowcase";
import {
  ContentVerificationSection,
  StudentTestimonialsSection,
} from "@/components/home/HomepageTrustSections";

export const metadata: Metadata = {
  title: {
    absolute: "CEE Nepal | MECEE-BL Entrance Preparation Portal",
  },
  description:
    "Prepare for Nepal's Medical Education Commission Common Entrance Examination (MECEE-BL) with official syllabus notes, labelled diagrams, past papers, and timed 200-question mock tests.",
};

async function HeroQuestionSlot() {
  const heroMcq = await loadHeroSampleMcq();
  return <HeroOmrQuestionCard question={heroMcq} />;
}

async function SubjectsWeightageSlot() {
  const [data, counts] = await Promise.all([
    loadCeeHomepageStats(),
    loadPlatformCurriculumCounts(),
  ]);

  return (
    <CeeSubjectsWeightageTable
      data={data}
      totalTopics={counts.ceeTopics || 107}
    />
  );
}

async function TrustAndReviewsSlot() {
  const trustData = await loadPublicHomepageTrustData();
  return (
    <>
      <ContentVerificationSection stats={trustData.verificationStats} />
      <StudentTestimonialsSection testimonials={trustData.testimonials} />
    </>
  );
}

const OMR_PREVIEW_ROWS = [
  { q: 1, picked: "B" },
  { q: 2, picked: "A" },
  { q: 3, picked: "D" },
  { q: 4, picked: null },
  { q: 5, picked: "C" },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] dark:bg-[#0B1320] text-[#0B1F3A] dark:text-slate-100">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* 1. HERO: PLAIN HEADLINE + REAL ANSWERABLE OMR MCQ */}
        <section className="border-b border-slate-200 dark:border-slate-800 bg-[#FFFFFF] dark:bg-[#0B1320]">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              <div className="lg:col-span-6 space-y-5 pt-1">
                <p className="text-sm font-semibold text-[#1D4ED8] dark:text-blue-400">
                  Nepal Medical Entrance · MECEE-BL
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] font-bold tracking-tight text-[#0B1F3A] dark:text-white leading-[1.15]">
                  Prepare for CEE the Way the Exam Is Written
                </h1>

                <p className="text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl">
                  Study the official Medical Education Commission syllabus across
                  Zoology, Botany, Chemistry, Physics, and MAT. Read concise notes,
                  solve labelled past papers, and take full 200-question timed tests.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/register?pathway=cee-mecee-bl"
                    className="inline-flex items-center gap-2 bg-[#0B1F3A] hover:bg-[#163257] dark:bg-[#1D4ED8] dark:hover:bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors"
                  >
                    Start Practicing Free
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/sample"
                    className="inline-flex items-center gap-2 border border-slate-300 dark:border-slate-600 bg-[#FFFFFF] dark:bg-[#111C2E] hover:border-[#0B1F3A] dark:hover:border-slate-400 px-5 py-3 text-sm font-semibold text-[#0B1F3A] dark:text-white transition-colors"
                  >
                    Try Free Sample Lesson
                  </Link>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No sign-up needed to read the free Cell Biology notes or answer sample MCQs.
                </p>
              </div>

              <div className="lg:col-span-6">
                <Suspense fallback={<HeroOmrQuestionCard question={null} />}>
                  <HeroQuestionSlot />
                </Suspense>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SUBJECTS WITH OFFICIAL QUESTION WEIGHTAGE */}
        <section
          aria-labelledby="subjects-heading"
          className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-6"
        >
          <div className="border-b border-slate-200 dark:border-slate-800 pb-4 space-y-1.5">
            <h2
              id="subjects-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white"
            >
              Subjects and Exam Weightage
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              Follow the official mark split for MBBS, BDS, BSc Nursing, and allied health entrance papers.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="h-72 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#111C2E]" />
            }
          >
            <SubjectsWeightageSlot />
          </Suspense>
        </section>

        {/* 3. FREE SAMPLE */}
        <section
          aria-labelledby="free-sample-heading"
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0E1726] py-12"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-3">
              <h2
                id="free-sample-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white"
              >
                Free Sample Lesson and Practice Questions
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                Open the Cell Biology unit right now without creating an account. Review the formatted equations, labelled cell diagrams, and sample questions with option-by-option explanations.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-4">
                <Link
                  href="/sample"
                  className="inline-flex items-center gap-1.5 bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition-colors"
                >
                  Open Free Sample Page
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/pathways/cee-mecee-bl/lessons/4ded6a5b-bbda-4f34-8778-d7bf1e871cf5"
                  className="text-sm font-semibold text-[#0B1F3A] dark:text-blue-400 hover:underline"
                >
                  Read Cell Biology Lesson Directly →
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 border border-slate-300 dark:border-slate-700 bg-[#FFFFFF] dark:bg-[#111C2E] divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <div className="px-4 py-3 font-semibold text-[#0B1F3A] dark:text-white bg-slate-50 dark:bg-slate-900">
                Included in the Free Preview
              </div>
              <div className="px-4 py-3 text-slate-700 dark:text-slate-300">
                Prokaryote vs eukaryote cell comparison table
              </div>
              <div className="px-4 py-3 text-slate-700 dark:text-slate-300">
                Labelled organelle diagrams with self-check labels
              </div>
              <div className="px-4 py-3 text-slate-700 dark:text-slate-300">
                Sample MCQs with answers hidden until you pick an option
              </div>
            </div>
          </div>
        </section>

        {/* 4. MOCK SIMULATOR PREVIEW */}
        <section
          aria-labelledby="simulator-heading"
          className="border-t border-slate-200 dark:border-slate-800 bg-[#FFFFFF] dark:bg-[#0B1320] py-12"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-6 space-y-3">
              <h2
                id="simulator-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white"
              >
                Full 200-Question Exam Simulator and OMR Mode
              </h2>
              <p className="text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
                Practice under realistic exam timing before test day. Questions follow the exact section order, save your answers automatically, let you mark doubts for review, and calculate +1 / −0.25 scores when you submit.
              </p>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard/simulator"
                  className="inline-flex items-center gap-1.5 bg-[#0B1F3A] dark:bg-[#1D4ED8] hover:opacity-95 px-4 py-2.5 text-sm font-semibold text-white transition-opacity"
                >
                  Open Mock Simulator
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard/omr"
                  className="inline-flex items-center gap-1.5 border border-slate-300 dark:border-slate-600 px-4 py-2.5 text-sm font-semibold text-[#0B1F3A] dark:text-white hover:border-[#0B1F3A]"
                >
                  Try OMR Bubble Sheet
                </Link>
              </div>
            </div>

            {/* Clean OMR Answer Sheet Specimen */}
            <div className="lg:col-span-6 border border-slate-300 dark:border-slate-700 bg-[#FFFFFF] dark:bg-[#111C2E]">
              <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 flex items-center justify-between text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                <span>OMR Answer Sheet Preview</span>
                <span className="tabular-nums text-[#C2416B] dark:text-rose-300">
                  Time Remaining · 02:59:45
                </span>
              </div>
              <div className="p-4 space-y-2">
                {OMR_PREVIEW_ROWS.map((row) => (
                  <div
                    key={row.q}
                    className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 text-xs"
                  >
                    <span className="font-semibold text-[#0B1F3A] dark:text-slate-200 tabular-nums w-14">
                      Q{row.q}.
                    </span>
                    <div className="flex items-center gap-3">
                      {(["A", "B", "C", "D"] as const).map((opt) => {
                        const filled = row.picked === opt;
                        return (
                          <span
                            key={opt}
                            className={`h-6 w-6 rounded-full border text-[11px] font-bold inline-flex items-center justify-center ${
                              filled
                                ? "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#1D4ED8] dark:bg-[#1D4ED8]"
                                : "border-[#C2416B] text-[#C2416B]"
                            }`}
                          >
                            {opt}
                          </span>
                        );
                      })}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 w-24 text-right">
                      {row.picked ? "Answered" : "Marked review"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 5. CONTENT VERIFICATION (& REVIEWS ONLY WHEN APPROVED REVIEWS EXIST) */}
        <Suspense
          fallback={
            <div className="border-t border-slate-200 dark:border-slate-800 py-12 mx-auto max-w-6xl px-4">
              <div className="h-40 bg-slate-100 dark:bg-slate-800" />
            </div>
          }
        >
          <TrustAndReviewsSlot />
        </Suspense>

        {/* 6. SIGN-UP + COMPACT SECONDARY PATHWAYS (NEB & PRC) */}
        <section
          aria-labelledby="signup-heading"
          className="border-t border-slate-200 dark:border-slate-800 bg-[#0B1F3A] text-white py-12"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <h2
                id="signup-heading"
                className="font-display text-2xl sm:text-3xl font-bold"
              >
                Create Your Free Student Account
              </h2>
              <p className="text-sm text-slate-200 leading-relaxed">
                Save your chapter progress, collect wrong answers automatically in your Mistake Notebook, and track daily study hours toward your CEE exam date.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register?pathway=cee-mecee-bl"
                className="inline-flex items-center gap-2 bg-[#1D4ED8] hover:bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                Sign Up Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 border border-white/30 hover:bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-label="Other study tracks"
          className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1626] py-4"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span>Other study tracks available:</span>
            <div className="flex flex-wrap items-center gap-4 font-semibold">
              <Link
                href="/pathways/neb-pcb?level=class-11"
                className="text-[#0B1F3A] dark:text-slate-200 hover:text-[#1D4ED8] hover:underline"
              >
                NEB Class 11 Science
              </Link>
              <Link
                href="/pathways/neb-pcb?level=class-12"
                className="text-[#0B1F3A] dark:text-slate-200 hover:text-[#1D4ED8] hover:underline"
              >
                NEB Class 12 Science
              </Link>
              <Link
                href="/pathways/prc"
                className="text-[#0B1F3A] dark:text-slate-200 hover:text-[#1D4ED8] hover:underline"
              >
                PRC Course Portal
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
