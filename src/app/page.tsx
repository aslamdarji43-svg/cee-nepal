import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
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
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Timer,
  Trophy,
  Users,
  Video,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  CeeSubjectsAnimatedGrid,
  HeroEntrance,
  LiveTelemetryStrip,
} from "@/components/home/HomepageShowcase";
import {
  InteractiveCard,
  MotionReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import {
  BeginnerRoadmapSection,
  ContentVerificationSection,
  StudentTestimonialsSection,
} from "@/components/home/HomepageTrustSections";
import {
  loadCeeHomepageStats,
  loadPublicHomepageTrustData,
} from "@/lib/curriculum/public-cee";

export const metadata: Metadata = {
  title:
    "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
  description:
    "Prepare smarter for Nepal's Medical Education Commission CEE / MECEE-BL examination with structured courses, Smart Notes, chapter-wise MCQs, full-length 200-Q mock tests, 2021–2026 & IOM PYQs, analytics, and Gemini AI study support.",
  keywords: [
    "CEE preparation Nepal",
    "MECEE-BL preparation",
    "MBBS entrance preparation Nepal",
    "CEE MCQ practice",
    "CEE mock tests",
    "CEE previous-year questions",
    "CEE Nepal",
  ],
};

const CEE_HIGHLIGHTS = [
  {
    title: "Interactive Smart Notes",
    description:
      "Master every official MEC chapter visually with labelled SVG diagrams, flowcharts, KaTeX formula sheets, and 1-page revision cards.",
    href: "/dashboard/notes",
    cta: "Open Smart Notes",
    icon: Sparkles,
  },
  {
    title: "Chapter-wise MCQ & PYQ Practice",
    description:
      "Filter by Physics, Chemistry, Botany, Zoology, MAT, micro-concept, difficulty, or CEE 2021–2026 & IOM 2011–2014 PYQs.",
    href: "/dashboard/practice",
    cta: "Practice MCQs",
    icon: ClipboardCheck,
  },
  {
    title: "Full-Length 200-Q Mock Simulator",
    description:
      "Simulate exam pressure with exact MEC chapterwise blueprint distribution (40Z + 40B + 50C + 50P + 20 MAT) and server-authoritative timers.",
    href: "/dashboard/simulator",
    cta: "Launch Simulator",
    icon: Timer,
  },
  {
    title: "Official Micro-Syllabus Explorer",
    description:
      "Navigate all 32 chapters, 92 official topics, and 442 micro-concepts with live question counts and readiness tracking.",
    href: "/dashboard/syllabus",
    cta: "Browse Micro-Syllabus",
    icon: Layers,
  },
  {
    title: "Smart Mistake & Revision Engine",
    description:
      "Turn every wrong answer into structured active recall with mistake tagging and D1–D30 spaced repetition flashcards.",
    href: "/dashboard/revision",
    cta: "Review Flashcards",
    icon: History,
  },
  {
    title: "AI-Powered Doubt Solving",
    description:
      "Upload textbook screenshots or handwritten numericals for step-by-step hints in English, नेपाली, and Hinglish.",
    href: "/dashboard/ai",
    cta: "Ask CEE Nepal AI",
    icon: Bot,
  },
];

const TOP_RANKER_FEATURES = [
  {
    title: "National Student Leaderboard",
    description:
      "Compete transparently within CEE / MECEE-BL using weighted MCQ accuracy, mock scores, consistency, and badges.",
    href: "/dashboard/leaderboard",
    icon: Trophy,
  },
  {
    title: "Daily Question Challenge",
    description:
      "Solve one high-yield question every day (Nepal Standard Time) and compare speed once solutions unlock.",
    href: "/dashboard/qotd",
    icon: Zap,
  },
  {
    title: "Achievement Badges",
    description:
      "Unlock 23 server-verified milestones for study streaks, solved MCQs, mock excellence, and peer community help.",
    href: "/dashboard/achievements",
    icon: Award,
  },
  {
    title: "Study Tracker & Streaks",
    description:
      "Log daily focus blocks, protect your NPT streak, and stay accountable to daily and weekly study targets.",
    href: "/dashboard/study-tracker",
    icon: Flame,
  },
  {
    title: "Performance Analytics",
    description:
      "Pinpoint weak chapters & topics, track score trajectories across attempts, and audit negative marking.",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    title: "Doubt Community & Study Rooms",
    description:
      "Collaborate in silent or subject Pomodoro study rooms and verify accepted academic solutions.",
    href: "/dashboard/community",
    icon: MessageSquare,
  },
];

const BLUEPRINT_BARS = [
  { label: "Physics", qs: 50, pct: 25, color: "bg-blue-600" },
  { label: "Chemistry", qs: 50, pct: 25, color: "bg-violet-600" },
  { label: "Botany", qs: 40, pct: 20, color: "bg-emerald-600" },
  { label: "Zoology", qs: 40, pct: 20, color: "bg-rose-500" },
  { label: "MAT", qs: 20, pct: 10, color: "bg-amber-500" },
];

function CeeStatsAndGridFallback() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-24 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="h-64 rounded-2xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer"
          />
        ))}
      </div>
    </div>
  );
}

async function CeeLiveStatsAndGridSection() {
  const data = await loadCeeHomepageStats();

  return (
    <div className="space-y-10">
      <LiveTelemetryStrip
        totalChapters={data.totalCeeChapters}
        totalMcqs={data.totalPublishedMcqs}
      />

      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
              Complete 200-Mark Entrance Coverage
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
              Master Every Subject for CEE
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Jump directly into structured chapters, visual Smart Notes, and
              verified MCQs across all five MECEE-BL subjects.
            </p>
          </div>
          <Link
            href="/pathways/cee-mecee-bl"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300 hover:underline shrink-0"
          >
            Explore full CEE syllabus tree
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
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#060F1E] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative overflow-hidden bg-[#071426] text-white border-b border-slate-800/80">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 14% 18%, rgba(37, 99, 235, 0.34) 0%, transparent 45%), radial-gradient(circle at 86% 24%, rgba(6, 182, 212, 0.22) 0%, transparent 40%), radial-gradient(circle at 60% 90%, rgba(29, 78, 216, 0.18) 0%, transparent 45%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <HeroEntrance delay={0}>
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-cyan-400/25 px-3.5 py-1.5 text-xs font-semibold text-cyan-100 backdrop-blur">
                    <Stethoscope className="h-3.5 w-3.5 text-cyan-300" />
                    <span>
                      Your Complete CEE / MECEE-BL Medical Entrance Platform
                    </span>
                  </div>
                </HeroEntrance>

                <HeroEntrance delay={0.06}>
                  <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight leading-[1.06]">
                    Your MBBS Dream{" "}
                    <span className="bg-gradient-to-r from-cyan-300 via-sky-200 to-blue-300 bg-clip-text text-transparent">
                      Starts Here.
                    </span>
                  </h1>
                </HeroEntrance>

                <HeroEntrance delay={0.12}>
                  <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                    Prepare systematically for Nepal&apos;s Common Entrance
                    Examination with MEC-mapped Smart Notes, visual diagrams,
                    chapter-wise MCQs, previous-year papers, a realistic 200-Q
                    CBT simulator, and Gemini AI doubt clarity.
                  </p>
                </HeroEntrance>

                <HeroEntrance delay={0.18}>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <Link
                      href="/register?pathway=cee-mecee-bl"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] hover:bg-blue-500 px-6 py-3.5 text-sm font-bold text-white transition-all shadow-lg shadow-blue-600/25 active:scale-[0.98]"
                    >
                      Start CEE Preparation
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/pathways/cee-mecee-bl"
                      className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 px-5 py-3.5 text-sm font-bold text-white transition-colors"
                    >
                      Explore Courses
                    </Link>
                    <Link
                      href="/sample"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/30 bg-cyan-500/10 hover:bg-cyan-500/20 px-4 py-3.5 text-xs font-bold text-cyan-200 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                      Try Free Sample (No Sign-Up)
                    </Link>
                  </div>
                </HeroEntrance>

                <HeroEntrance delay={0.24}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs text-slate-300">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Physics, Chemistry, Botany, Zoology &amp; MAT</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>CEE 2021–2026 &amp; IOM PYQ Bank</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0" />
                      <span>Server-Authoritative Exam Security</span>
                    </div>
                  </div>
                </HeroEntrance>
              </div>

              {/* Hero Right Card */}
              <div className="lg:col-span-5">
                <HeroEntrance delay={0.14}>
                  <div className="rounded-3xl overflow-hidden border border-white/15 bg-[#0B1F3A] shadow-2xl">
                    <Image
                      src="/images/cee-hero-illustration.jpg"
                      alt="Medical entrance preparation visual showing anatomy textbook, stethoscope, microscope, DNA helix, chemistry rings, and physics atom"
                      width={960}
                      height={720}
                      sizes="(max-width: 1024px) 100vw, 42vw"
                      priority
                      className="w-full h-auto object-cover"
                    />
                    <div className="p-4 sm:p-5 bg-[#071426]/95 border-t border-white/10 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-cyan-200 flex items-center gap-1.5">
                          <ShieldCheck className="h-4 w-4 text-emerald-400" />
                          Official 200-Q MECEE-BL Split
                        </span>
                        <Link
                          href="/dashboard/qotd"
                          className="font-bold text-cyan-300 hover:underline"
                        >
                          Daily Challenge →
                        </Link>
                      </div>

                      <div className="flex h-2 w-full rounded-full overflow-hidden bg-slate-800 gap-0.5">
                        {BLUEPRINT_BARS.map((b) => (
                          <div
                            key={b.label}
                            className={b.color}
                            style={{ width: `${b.pct}%` }}
                            title={`${b.label}: ${b.qs} Questions`}
                          />
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-slate-300 font-medium">
                        {BLUEPRINT_BARS.map((b) => (
                          <span key={b.label}>
                            {b.label} {b.qs}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </HeroEntrance>
              </div>
            </div>
          </div>
        </section>

        {/* TELEMETRY + 5 LIVE SUBJECT CARDS */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-10">
          <Suspense fallback={<CeeStatsAndGridFallback />}>
            <CeeLiveStatsAndGridSection />
          </Suspense>
        </section>

        {/* CEE PREPARATION HIGHLIGHTS */}
        <section
          id="cee-highlights"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-18 space-y-8"
        >
          <MotionReveal>
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                Built for Medical Entrance Mastery
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
                Everything You Need to Crack CEE / MECEE-BL
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                Six connected preparation engines working together — from visual
                chapter notes to timed computer-based exams.
              </p>
            </div>
          </MotionReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CEE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={item.title}>
                  <InteractiveCard className="h-full">
                    <Link
                      href={item.href}
                      className="group h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm hover:border-[#1D4ED8] dark:hover:border-cyan-500/60 transition-colors flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-cyan-300 flex items-center justify-center">
                          <Icon className="h-5 w-5" />
                        </div>
                        <h3 className="font-display text-lg font-extrabold text-[#0B1F3A] dark:text-white mt-4 group-hover:text-[#1D4ED8] dark:group-hover:text-cyan-300 transition-colors">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
                        {item.cta}
                        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </Link>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        </section>

        {/* BEGINNER 3-STEP LEARNING ROADMAP */}
        <BeginnerRoadmapSection />

        {/* MOCK EXAMINATION & DAILY CHALLENGE SPOTLIGHT */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14">
          <MotionReveal>
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-gradient-to-br from-[#0B1F3A] via-[#10294D] to-[#1D4ED8] text-white p-6 sm:p-8 lg:p-10 shadow-lg overflow-hidden relative">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-cyan-400/15"
              />
              <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold text-cyan-200">
                    <Timer className="h-3.5 w-3.5" />
                    Authentic Exam Simulation &amp; Daily NPT Challenge
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                    Practice Under Real MECEE-BL Conditions
                  </h2>
                  <p className="text-sm text-blue-100/90 max-w-2xl leading-relaxed">
                    Experience mark-for-review palettes, negative marking checks,
                    autosaved responses across refreshes, and instant
                    chapter-by-chapter diagnostics after submission.
                  </p>
                </div>
                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                  <Link
                    href="/dashboard/simulator"
                    className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] hover:bg-blue-50 px-5 py-3 text-xs font-extrabold transition-colors"
                  >
                    Open 200-Q Simulator
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/dashboard/qotd"
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-300/40 bg-cyan-500/15 hover:bg-cyan-500/25 px-4 py-3 text-xs font-bold text-white transition-colors"
                  >
                    <Zap className="h-3.5 w-3.5 text-amber-300" />
                    Today&apos;s Question
                  </Link>
                </div>
              </div>
            </div>
          </MotionReveal>
        </section>

        {/* PREPARE LIKE A TOP RANKER */}
        <section className="bg-white dark:bg-[#091528] border-y border-slate-200 dark:border-slate-800/80 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            <MotionReveal>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="max-w-2xl">
                  <p className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
                    Consistent Daily Discipline
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
                    Prepare Like a Top Ranker
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                    Turn daily focus into measurable rank gains with Monday 12:00
                    AM NPT leaderboard resets, streaks, and detailed analytics.
                  </p>
                </div>
                <Link
                  href="/dashboard/leaderboard"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:opacity-90 shrink-0 self-start sm:self-auto"
                >
                  View CEE Leaderboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </MotionReveal>

            <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {TOP_RANKER_FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <StaggerItem key={feat.title}>
                    <InteractiveCard className="h-full">
                      <Link
                        href={feat.href}
                        className="h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D192B] p-5 shadow-sm hover:border-[#1D4ED8] dark:hover:border-cyan-500/60 transition-colors flex items-start gap-4"
                      >
                        <div className="h-10 w-10 rounded-xl bg-white dark:bg-blue-950/60 border border-slate-200/80 dark:border-blue-800/60 text-[#1D4ED8] dark:text-cyan-300 flex items-center justify-center shrink-0">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                            {feat.title}
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                            {feat.description}
                          </p>
                        </div>
                      </Link>
                    </InteractiveCard>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </div>
        </section>

        {/* STUDENT COMMUNITY & GEMINI AI COMPANION */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <MotionReveal>
              <div className="h-full rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-7 shadow-sm flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
                    <Users className="h-3.5 w-3.5" />
                    CEE Student Community
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
                    Prepare Together. Achieve Together.
                  </h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    Connect with serious medical entrance aspirants across Nepal
                    for focused Pomodoro sprints and verified peer clarity.
                  </p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400 shrink-0" />
                      <span>Academic doubt discussions</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400 shrink-0" />
                      <span>Accepted community solutions</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400 shrink-0" />
                      <span>Pomodoro virtual study rooms</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400 shrink-0" />
                      <span>Peer study accountability</span>
                    </li>
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/dashboard/community"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95"
                  >
                    Join the Community
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/dashboard/rooms"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Video className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-400" />
                    Open Study Rooms
                  </Link>
                </div>
              </div>
            </MotionReveal>

            <MotionReveal delay={0.08}>
              <div className="h-full rounded-3xl bg-[#0B1F3A] text-white p-7 shadow-sm flex flex-col justify-between gap-6 border border-slate-800">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-cyan-200">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    Powered by Gemini AI
                  </div>
                  <h2 className="font-display text-2xl font-extrabold">
                    Meet Your Personal AI Study Companion.
                  </h2>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    Built inside CEE Nepal with English, नेपाली, and Hinglish
                    explanations plus textbook photo uploads for fast doubt
                    resolution.
                  </p>
                  <ul className="space-y-2 text-xs text-slate-200">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
                      <span>Solve Physics &amp; Chemistry numericals step-by-step</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
                      <span>Analyze mock mistakes &amp; weak chapters</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
                      <span>Get personalized study plans &amp; motivation</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <Link
                    href="/dashboard/ai"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors shadow-sm"
                  >
                    Open AI Assistant
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </MotionReveal>
          </div>
        </section>

        {/* CONTENT VERIFICATION POLICY & GENUINE STUDENT TESTIMONIALS */}
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
              <div className="h-56 rounded-3xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
            </div>
          }
        >
          <PublicTrustAndTestimonialsBlock />
        </Suspense>

        {/* SECONDARY LEARNING PATHWAYS (COMPACT) */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-100/80 dark:bg-[#091528] py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Explore Additional Learning Pathways
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dedicated secondary portals preserved cleanly alongside our primary
                CEE medical entrance ecosystem.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500 dark:text-cyan-400" />
                    NEB Class 11 &amp; 12
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Build strong foundations in Physics, Chemistry and Biology
                    with structured NEB learning resources.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/pathways/neb-pcb?level=class-11"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Class 11
                  </Link>
                  <Link
                    href="/pathways/neb-pcb?level=class-12"
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Class 12
                  </Link>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-slate-500 dark:text-cyan-400" />
                    PRC Preparation
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Access dedicated learning resources and preparation
                    materials for PRC diploma students.
                  </p>
                </div>
                <Link
                  href="/pathways/prc"
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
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
