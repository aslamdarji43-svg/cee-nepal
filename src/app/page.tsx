import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  History,
  Microscope,
  Timer,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  loadCeeHomepageStats,
  loadPlatformCurriculumCounts,
  loadPublicHomepageTrustData,
} from "@/lib/curriculum/public-cee";
import {
  CeeSubjectsAnimatedGrid,
  HeroStudyPreviewCard,
  LiveTelemetryStrip,
} from "@/components/home/HomepageShowcase";
import {
  ContentVerificationSection,
  StudentTestimonialsSection,
} from "@/components/home/HomepageTrustSections";
import { LearningJourneyPipeline } from "@/components/ui/VisualPrimitives";

export const metadata: Metadata = {
  title: "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
  description:
    "Systematic MECEE-BL / CEE preparation portal for Nepalese medical entrance students featuring MEC-mapped lessons, 1-page Smart Notes, chapter-wise MCQs, CEE 2021–2026 & IOM PYQs, and 200-question mock tests.",
};

const RESOURCE_INDEX = [
  {
    title: "Interactive Labelled Diagrams",
    detail: "Physics circuits, organic mechanisms, and botanical/anatomical SVG figures with self-test hide-label mode.",
    href: "/dashboard/diagrams",
    tag: "Visual Lab",
    icon: Microscope,
  },
  {
    title: "Verified Past Papers (CEE 2021–2026 & IOM)",
    detail: "Chronologically tagged past papers separated clearly from original practice MCQs and worked numericals.",
    href: "/dashboard/practice?sourceFilter=pyq_only",
    tag: "PYQ Archive",
    icon: FileText,
  },
  {
    title: "Chapter-Wise Practice & Mistake Notebook",
    detail: "Filter by chapter, difficulty, or micro-concept; wrong picks automatically enter your D1–D30 recall queue.",
    href: "/dashboard/mistakes",
    tag: "Error Review",
    icon: ClipboardCheck,
  },
  {
    title: "Performance Analytics & Study Consistency",
    detail: "Subject accuracy comparison, chapter mastery heatmap, and real daily study logs across Nepal Standard Time.",
    href: "/dashboard/analytics",
    tag: "Diagnostics",
    icon: BarChart3,
  },
];

function CeeStatsAndGridFallback() {
  return (
    <div className="space-y-6">
      <div className="h-24 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[1, 2].map((idx) => (
          <div
            key={idx}
            className="h-44 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
    </div>
  );
}

async function CeeLiveStatsAndGridSection() {
  const [data, trustData, platformCounts] = await Promise.all([
    loadCeeHomepageStats(),
    loadPublicHomepageTrustData(),
    loadPlatformCurriculumCounts(),
  ]);

  return (
    <div className="space-y-12">
      {/* C. EXAMINATION OVERVIEW & PLATFORM TELEMETRY */}
      <LiveTelemetryStrip
        totalChapters={platformCounts.ceeChapters}
        totalTopics={platformCounts.ceeTopics}
        totalMicroConcepts={platformCounts.ceeMicroConcepts}
        totalMcqs={platformCounts.ceeVerifiedMcqs || data.totalPublishedMcqs}
        verifiedPyqs={platformCounts.ceeVerifiedPyqs || trustData.verificationStats.verifiedPyqs}
        originalMcqs={platformCounts.ceeOriginalMcqs || trustData.verificationStats.originalMcqs}
        smartNotesCount={platformCounts.publishedSmartNotes || trustData.verificationStats.publishedSmartNotes}
        ceeLessonsCount={platformCounts.ceeLessons}
        platformLessonsCount={platformCounts.platformLessons || trustData.verificationStats.publishedLessons}
      />

      {/* D. COHERENT 5-STAGE STUDY WORKFLOW */}
      <section className="space-y-3" aria-labelledby="study-workflow-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
              How CEE Nepal Works
            </p>
            <h2
              id="study-workflow-heading"
              className="font-display text-xl sm:text-2xl font-bold text-[#0F294A] dark:text-white mt-0.5"
            >
              6-Stage Workflow from Concept to Medical Rank
            </h2>
          </div>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Supports MBBS, BDS, BSc Nursing, BPH, BPT &amp; Allied Health
          </span>
        </div>
        <LearningJourneyPipeline />
      </section>

      {/* E. SUBJECT EXPLORATION */}
      <section className="space-y-5" aria-labelledby="subjects-heading">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] dark:border-slate-800 pb-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
              200-Mark Entrance Syllabus
            </p>
            <h2
              id="subjects-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1"
            >
              Subject-Wise Preparation for MECEE-BL
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Weighted exactly to the 200-question Medical Education Commission exam format.
            </p>
          </div>
          <Link
            href="/pathways/cee-mecee-bl"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline shrink-0"
          >
            Browse full 32-chapter tree
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <CeeSubjectsAnimatedGrid data={data} />
      </section>
    </div>
  );
}

async function PublicTrustAndTestimonialsBlock() {
  const trustData = await loadPublicHomepageTrustData();
  return (
    <>
      <ContentVerificationSection stats={trustData.verificationStats} />
      <StudentTestimonialsSection testimonials={trustData.testimonials} />
    </>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* B. HERO SECTION */}
        <section className="border-b border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-5 pt-1">
                <p className="inline-flex items-center gap-2 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800/70 px-3 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300">
                  Nepal Medical Entrance Preparation · CEE / MECEE-BL
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-[#0F294A] dark:text-white leading-[1.15]">
                  Structured Study Portal for Nepal&apos;s Common Entrance Exam
                </h1>

                <p className="text-base text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
                  Prepare Physics, Chemistry, Botany, Zoology, and MAT strictly
                  according to the Medical Education Commission syllabus — with
                  visual chapter lessons, 1-page Smart Notes, verified past papers,
                  and timed 200-question mock tests.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/sample"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-5 py-3 text-sm font-semibold text-white transition-colors shadow-xs"
                  >
                    <BookOpen className="h-4 w-4" />
                    Try Free Sample Lesson
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/register?pathway=cee-mecee-bl"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#0F294A] dark:border-slate-600 bg-white dark:bg-[#121C2B] hover:bg-[#EEF3F9] dark:hover:bg-slate-800 px-5 py-3 text-sm font-semibold text-[#0F294A] dark:text-white transition-colors"
                  >
                    Get Started Free
                  </Link>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No sign-up required to read the free Cell Biology sample notes, diagrams, and MCQs.
                </p>

                <div className="pt-4 border-t border-[#E5E2DA] dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>All 32 MEC chapters &amp; 442 micro-concepts</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Verified PYQs kept distinct from model MCQs</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>Server-timed exams · +1 / −0.25 marking</span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <HeroStudyPreviewCard />
              </div>
            </div>
          </div>
        </section>

        {/* C, D, E: TELEMETRY + 5-STAGE JOURNEY + WEIGHTED SUBJECT EXPLORATION */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-8">
          <Suspense fallback={<CeeStatsAndGridFallback />}>
            <CeeLiveStatsAndGridSection />
          </Suspense>
        </section>

        {/* F. FEATURED LEARNING RESOURCES (ASYMMETRICAL EDITORIAL SHOWCASE) */}
        <section
          aria-labelledby="featured-resources-heading"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6"
        >
          <div className="border-b border-[#E5E2DA] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
                Core Study Tools
              </p>
              <h2
                id="featured-resources-heading"
                className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1"
              >
                Designed Around Real Entrance Preparation
              </h2>
            </div>
            <Link
              href="/dashboard/syllabus"
              className="text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline shrink-0"
            >
              Inspect 442 Micro-Concepts →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Primary Anchors: Smart Notes + Full Mock Simulator */}
            <div className="lg:col-span-5 grid grid-cols-1 gap-4">
              <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300">
                    <BookOpen className="h-3.5 w-3.5" />
                    Smart Notes Library
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#0F294A] dark:text-white">
                    32-Chapter Visual Notes &amp; 1-Page Revision Sheets
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Structured chapter summaries with comparison tables, KaTeX formula sheets, memory aids, and offline saving — without endless walls of text.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#ECEAE4] dark:border-slate-800">
                  <Link
                    href="/dashboard/notes"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                  >
                    Open Smart Notes
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/sample"
                    className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
                  >
                    Read Free Botany Sample
                  </Link>
                </div>
              </div>

              <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#7CD4B2]">
                    <Timer className="h-3.5 w-3.5" />
                    Realistic Examination Hall
                  </span>
                  <h3 className="font-display text-xl font-bold">
                    200-Question MECEE-BL CBT &amp; OMR Simulator
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    Enforces the exact 40Z + 40B + 50C + 50P + 20 MAT split across 180 minutes with autosave, mark-for-review, and server-side +1 / −0.25 scoring.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-white/15">
                  <Link
                    href="/dashboard/simulator"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white text-[#0F294A] px-4 py-2 text-xs font-bold hover:bg-slate-100"
                  >
                    Launch Simulator
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/dashboard/omr"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <History className="h-3.5 w-3.5" />
                    OMR Bubble Mode
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Ledger List: 4 Specialized Functional Tools */}
            <div className="lg:col-span-7 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] divide-y divide-[#ECEAE4] dark:divide-slate-800 flex flex-col justify-between">
              {RESOURCE_INDEX.map((res) => {
                const Icon = res.icon;
                return (
                  <Link
                    key={res.href}
                    href={res.href}
                    className="group p-5 flex items-start justify-between gap-4 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="h-10 w-10 rounded-lg bg-[#EEF3F9] dark:bg-slate-800 text-[#0F294A] dark:text-emerald-300 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm sm:text-base font-bold text-[#0F294A] dark:text-white group-hover:text-[#1D4E89] dark:group-hover:text-emerald-300 transition-colors">
                            {res.title}
                          </h3>
                          <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            {res.tag}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {res.detail}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#0F294A] dark:group-hover:text-white shrink-0 mt-1 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* G. CONTENT QUALITY & GENUINE STUDENT REVIEWS */}
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
              <div className="h-52 rounded-xl bg-[#EAE7DF] dark:bg-slate-800/70 cee-shimmer" />
            </div>
          }
        >
          <PublicTrustAndTestimonialsBlock />
        </Suspense>

        {/* G2. FINAL ACADEMIC CALL TO ACTION */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
          <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white px-6 py-8 sm:px-10 sm:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#7CD4B2]">
                Start Your Preparation Today
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
                Study the Complete Official MEC Syllabus in One Workspace
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Track every lesson, labelled diagram, past paper question, mistake notebook item, and 180-minute CBT mock inside one distraction-free study account.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/register?pathway=cee-mecee-bl"
                className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-5 py-3 text-sm font-semibold text-white transition-colors"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/sample"
                className="inline-flex items-center gap-2 rounded-lg border border-white/25 hover:bg-white/10 px-4 py-3 text-sm font-semibold text-white transition-colors"
              >
                Try Free Lesson
              </Link>
            </div>
          </div>
        </section>

        {/* H. SECONDARY LEARNING PATHWAYS (NEB CLASS 11/12 & PRC) */}
        <section className="border-t border-[#E5E2DA] dark:border-slate-800 bg-[#F3F1EC] dark:bg-[#0D1623] py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
                Additional Curriculum Pathways
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Dedicated study portals for +2 Board preparation and diploma bridging students.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
                    NEB Class 11 &amp; 12 Science (PCB)
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Physics, Chemistry, and Biology lessons and PDF textbooks for Class 11 and 12 students.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/pathways/neb-pcb?level=class-11"
                    className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                  >
                    Class 11
                  </Link>
                  <Link
                    href="/pathways/neb-pcb?level=class-12"
                    className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                  >
                    Class 12
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
                    PRC (Pre-Requisite Course)
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Separate syllabus subjects, past questions, and solution sheets for eligible diploma students.
                  </p>
                </div>
                <Link
                  href="/pathways/prc"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
                >
                  Open PRC Portal
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
