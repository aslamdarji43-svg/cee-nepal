import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flame,
  History,
  Layers,
  MessageSquare,
  Microscope,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { loadCeeHomepageStats, loadPublicHomepageTrustData } from "@/lib/curriculum/public-cee";
import {
  CeeSubjectsAnimatedGrid,
  HeroStudyPreviewCard,
  LiveTelemetryStrip,
} from "@/components/home/HomepageShowcase";
import {
  BeginnerRoadmapSection,
  ContentVerificationSection,
  StudentTestimonialsSection,
} from "@/components/home/HomepageTrustSections";
import { LearningJourneyPipeline } from "@/components/ui/VisualPrimitives";

export const metadata: Metadata = {
  title: "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
  description:
    "Systematic MECEE-BL / CEE preparation portal for Nepalese medical entrance students featuring MEC-mapped lessons, 1-page Smart Notes, chapter-wise MCQs, CEE 2021–2026 & IOM PYQs, and 200-question mock tests.",
};

const STUDY_DIRECTORY = [
  {
    category: "1. Learn & Revise",
    summary: "Syllabus-mapped reading, diagrams, and active recall",
    links: [
      {
        title: "Structured Courses (My Learning)",
        note: "Chapter lessons with progress tracking & bookmarks",
        href: "/pathways/cee-mecee-bl",
        icon: BookOpen,
      },
      {
        title: "Interactive Smart Notes",
        note: "32 chapters with 1-page revision sheets & exam facts",
        href: "/dashboard/notes",
        icon: FileText,
      },
      {
        title: "Labelled Diagram Studio",
        note: "Interactive Physics, Chemistry, Botany & Zoology diagrams",
        href: "/dashboard/diagrams",
        icon: Microscope,
      },
      {
        title: "Official MEC Micro-Syllabus",
        note: "Track mastery across all 442 MEC micro-concepts",
        href: "/dashboard/syllabus",
        icon: Layers,
      },
    ],
  },
  {
    category: "2. Practice & Mock Tests",
    summary: "Topic drills, past papers, and realistic CBT timing",
    links: [
      {
        title: "Chapter-wise MCQs & PYQs",
        note: "CEE 2021–2026, IOM 2011–2016, PAHS 2017–2018 & concept MCQs",
        href: "/dashboard/practice",
        icon: ClipboardCheck,
      },
      {
        title: "200-Question CEE Simulator",
        note: "Strict MEC distribution (40Z + 40B + 50C + 50P + 20 MAT)",
        href: "/dashboard/simulator",
        icon: Timer,
      },
      {
        title: "Mistake Notebook & D1–D30 Recall",
        note: "Review wrong answers automatically and schedule flashcard recall",
        href: "/dashboard/revision",
        icon: History,
      },
      {
        title: "Daily Question Challenge (NPT)",
        note: "One daily entrance problem reset at midnight Nepal Time",
        href: "/dashboard/qotd",
        icon: Zap,
      },
    ],
  },
  {
    category: "3. Track Progress & Discuss",
    summary: "Diagnostics, study consistency, and doubt support",
    links: [
      {
        title: "Chapter & Subject Analytics",
        note: "Pinpoint low-accuracy chapters, topics, and negative marks",
        href: "/dashboard/analytics",
        icon: BarChart3,
      },
      {
        title: "Study Tracker & Weekly Targets",
        note: "Log focus sessions and maintain daily NPT consistency",
        href: "/dashboard/study-tracker",
        icon: Flame,
      },
      {
        title: "Doubt Forum & Study Rooms",
        note: "Ask entrance questions and join Pomodoro study rooms",
        href: "/dashboard/community",
        icon: MessageSquare,
      },
      {
        title: "National Student Leaderboard & AI Helper",
        note: "Transparent pathway rankings & step-by-step doubt help",
        href: "/dashboard/leaderboard",
        icon: Trophy,
      },
    ],
  },
];

function CeeStatsAndGridFallback() {
  return (
    <div className="space-y-6">
      <div className="h-24 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 cee-shimmer" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="h-56 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
    </div>
  );
}

async function CeeLiveStatsAndGridSection() {
  const [data, trustData] = await Promise.all([
    loadCeeHomepageStats(),
    loadPublicHomepageTrustData(),
  ]);

  return (
    <div className="space-y-12">
      <LiveTelemetryStrip
        totalChapters={data.totalCeeChapters}
        totalMcqs={data.totalPublishedMcqs}
        publishedLessons={trustData.verificationStats.publishedLessons}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
            5-Stage Visual Learning Flow
          </p>
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Covers MBBS, BDS, BSc Nursing, BPH, BPT &amp; Allied Health Sciences
          </span>
        </div>
        <LearningJourneyPipeline />
      </div>

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] dark:border-slate-800 pb-4">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
              200-Mark Entrance Syllabus
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1">
              Subject-Wise Learning Paths for MECEE-BL
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Select any subject to study its chapters, review 1-page Smart Notes,
              and practice chapter-wise MCQs.
            </p>
          </div>
          <Link
            href="/pathways/cee-mecee-bl"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline shrink-0"
          >
            Browse full CEE syllabus tree
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <CeeSubjectsAnimatedGrid data={data} />
      </div>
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
        {/* ACADEMIC HERO WITH AUTHENTIC PORTAL PREVIEW */}
        <section className="border-b border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-7 space-y-5 pt-1">
                <p className="inline-flex items-center gap-2 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800/70 px-3 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300">
                  Nepal Medical Entrance Preparation · CEE / MECEE-BL
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#0F294A] dark:text-white leading-[1.14]">
                  Structured Study Portal for Nepal&apos;s Common Entrance Exam
                </h1>

                <p className="text-base text-slate-700 dark:text-slate-300 max-w-2xl leading-relaxed">
                  Study Physics, Chemistry, Botany, Zoology, and MAT strictly
                  according to the Medical Education Commission syllabus — with
                  visual chapter lessons, 1-page revision sheets, CEE
                  2021–2026 &amp; IOM past papers, and timed 200-question mocks.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/register?pathway=cee-mecee-bl"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-5 py-3 text-sm font-semibold text-white transition-opacity"
                  >
                    Start Learning
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/sample"
                    className="inline-flex items-center gap-2 rounded-lg border border-[#D4CFC4] dark:border-slate-700 bg-white dark:bg-[#121C2B] hover:border-[#0F294A] px-5 py-3 text-sm font-semibold text-[#0F294A] dark:text-white transition-colors"
                  >
                    Explore Free Lessons
                  </Link>
                </div>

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

        {/* LIVE STATS LEDGER + 5 SUBJECT PATHS */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12 pb-6">
          <Suspense fallback={<CeeStatsAndGridFallback />}>
            <CeeLiveStatsAndGridSection />
          </Suspense>
        </section>

        {/* PURPOSEFUL STUDY DIRECTORY (REPLACES REPETITIVE MARKETING CARDS) */}
        <section
          id="cee-highlights"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 space-y-6"
        >
          <div className="border-b border-[#E5E2DA] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
                Platform Architecture
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1">
                Everything Organized by Study Stage
              </h2>
            </div>
            <Link
              href="/dashboard/ai"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline shrink-0"
            >
              <Bot className="h-3.5 w-3.5" />
              Ask Doubt Helper (EN / नेपाली / Hinglish) →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {STUDY_DIRECTORY.map((col) => (
              <div
                key={col.category}
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4"
              >
                <div className="pb-3 border-b border-[#ECEAE4] dark:border-slate-800">
                  <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                    {col.category}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {col.summary}
                  </p>
                </div>

                <ul className="divide-y divide-[#F0EEE8] dark:divide-slate-800/80">
                  {col.links.map((item) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.href} className="py-2.5 first:pt-0 last:pb-0">
                        <Link
                          href={item.href}
                          className="group flex items-start justify-between gap-3"
                        >
                          <div className="flex items-start gap-2.5 min-w-0">
                            <Icon className="h-4 w-4 text-[#0F294A] dark:text-emerald-300 shrink-0 mt-0.5" />
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-white group-hover:text-[#1D4E89] dark:group-hover:text-emerald-300 transition-colors">
                                {item.title}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {item.note}
                              </p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#0F294A] dark:group-hover:text-white shrink-0 mt-1" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* REALISTIC MOCK EXAM BAND */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
          <div className="rounded-xl bg-[#0F294A] text-white p-6 sm:p-8 border border-[#1E3B62] flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7CD4B2]">
                Realistic Mock Examination Mode
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold">
                Full 200-Question MECEE-BL CBT &amp; OMR Simulation
              </h2>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Practice under actual 180-minute timing with question palettes,
                mark-for-review, autosaved selections across page reloads,
                −0.25 negative marking, and subject-wise post-test review.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/dashboard/simulator"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white text-[#0F294A] hover:bg-slate-100 px-4 py-2.5 text-xs font-bold transition-colors"
              >
                Open 200-Q Simulator
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/qotd"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-xs font-semibold text-white transition-colors"
              >
                Today&apos;s Challenge
              </Link>
            </div>
          </div>
        </section>

        {/* BEGINNER 3-STEP STUDY ROADMAP */}
        <BeginnerRoadmapSection />

        {/* CONTENT VERIFICATION POLICY & GENUINE STUDENT FEEDBACK */}
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
              <div className="h-52 rounded-xl bg-slate-200/70 dark:bg-slate-800/70 cee-shimmer" />
            </div>
          }
        >
          <PublicTrustAndTestimonialsBlock />
        </Suspense>

        {/* SECONDARY LEARNING PATHWAYS (NEB CLASS 11/12 & PRC) */}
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
