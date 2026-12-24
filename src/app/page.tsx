import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Atom,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flame,
  FlaskConical,
  HeartPulse,
  History,
  Leaf,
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
  loadCeeHomepageStats,
  type CeePublicSubjectOverview,
} from "@/lib/curriculum/public-cee";

export const metadata: Metadata = {
  title:
    "CEE Nepal | Your Complete CEE Medical Entrance Preparation Platform",
  description:
    "Prepare smarter for Nepal's Medical Education Commission CEE / MECEE-BL examination with structured courses, chapter-wise MCQs, full-length mock tests, 2021–2026 & IOM PYQs, analytics, and Gemini AI study support.",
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
    title: "Structured CEE Courses",
    description:
      "Follow a clean chapter-by-chapter curriculum built for Physics, Chemistry, Botany, Zoology, and MAT.",
    href: "/pathways/cee-mecee-bl",
    cta: "Open CEE Courses",
    icon: BookOpen,
  },
  {
    title: "Chapter-wise MCQ Practice",
    description:
      "Filter by subject, chapter, and Easy/Medium/Hard difficulty with post-submit solutions and KaTeX equations.",
    href: "/dashboard/practice",
    cta: "Practice MCQs",
    icon: ClipboardCheck,
  },
  {
    title: "Full-Length Mock Tests",
    description:
      "Simulate exam pressure with server-authoritative countdown timers, review palettes, and custom marking rules.",
    href: "/dashboard/practice",
    cta: "Attempt Mock Test",
    icon: Timer,
  },
  {
    title: "Previous-Year Questions",
    description:
      "Solve verified CEE 2021–2026 & IOM 2011–2014 entrance MCQs online in real practice mode with explanations.",
    href: "/dashboard/practice",
    cta: "Solve PYQs",
    icon: History,
  },
  {
    title: "Performance Analytics",
    description:
      "Pinpoint weak topics, track subject accuracy across attempts, and follow data-backed revision plans.",
    href: "/dashboard/analytics",
    cta: "Inspect Analytics",
    icon: BarChart3,
  },
  {
    title: "AI-Powered Doubt Solving",
    description:
      "Get step-by-step physics derivations, NCERT/MECEE biology clarifications, and mistake analysis via Gemini AI.",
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
      "Unlock 23 server-verified milestones for study streaks, solved MCQs, mock excellence, and community help.",
    href: "/dashboard/achievements",
    icon: Award,
  },
  {
    title: "Study Tracker",
    description:
      "Log daily focus blocks, protect your NPT streak, and stay accountable to daily and weekly study targets.",
    href: "/dashboard/study-tracker",
    icon: Flame,
  },
  {
    title: "Mock Test Performance Analytics",
    description:
      "Review chronological score trends, negative-marking impact, and chapter readiness over time.",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
  {
    title: "Study Community",
    description:
      "Discuss tricky entrance concepts, learn peer shortcuts, and verify accepted academic solutions.",
    href: "/dashboard/community",
    icon: MessageSquare,
  },
];

const SUBJECT_ICONS: Record<CeePublicSubjectOverview["key"], typeof Atom> = {
  physics: Atom,
  chemistry: FlaskConical,
  botany: Leaf,
  zoology: HeartPulse,
  mat: Brain,
};

function CeeSubjectGridFallback() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {[1, 2, 3, 4, 5].map((idx) => (
        <div
          key={idx}
          className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse p-5"
        />
      ))}
    </div>
  );
}

async function CeeSubjectsLiveGrid() {
  const data = await loadCeeHomepageStats();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
        <span>
          Live CEE Bank: <strong className="text-[#0B1F3A] dark:text-white">{data.totalCeeChapters}</strong> structured chapters •{" "}
          <strong className="text-[#1D4ED8] dark:text-blue-400">{data.totalPublishedMcqs.toLocaleString()}</strong> published MCQs &amp; PYQs
        </span>
        <Link
          href="/pathways/cee-mecee-bl"
          className="font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
        >
          Explore full CEE syllabus tree
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {data.subjects.map((subj) => {
          const Icon = SUBJECT_ICONS[subj.key];
          return (
            <div
              key={subj.key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div>
                <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white mt-3.5">
                  {subj.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {subj.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 py-1.5 px-2">
                    <span className="block font-extrabold text-[#0B1F3A] dark:text-white">
                      {subj.chaptersCount}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Chapters
                    </span>
                  </div>
                  <div className="rounded-lg bg-blue-50/70 dark:bg-blue-950/40 py-1.5 px-2">
                    <span className="block font-extrabold text-[#1D4ED8] dark:text-blue-300">
                      {subj.mcqCount}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">
                      Practice MCQs
                    </span>
                  </div>
                </div>

                <Link
                  href={subj.href}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-white hover:opacity-90 transition-opacity"
                >
                  Start Learning
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060f1e] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />

      <main className="flex-1">
        {/* B. HERO SECTION: CEE-CENTERED */}
        <section className="relative overflow-hidden bg-[#0B1F3A] text-white border-b border-slate-800">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                "radial-gradient(circle at 15% 20%, #2563eb 0%, transparent 42%), radial-gradient(circle at 88% 75%, #0284c7 0%, transparent 38%)",
            }}
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-blue-100">
                  <Stethoscope className="h-4 w-4 text-sky-300" />
                  <span>
                    Your Complete CEE Medical Entrance Preparation Platform
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]">
                  Your MBBS Dream Starts Here.
                </h1>

                <p className="text-base sm:text-lg text-blue-100/90 max-w-2xl leading-relaxed">
                  Prepare smarter for Nepal&apos;s Medical Entrance Examination
                  with structured courses, chapter-wise MCQs, mock tests,
                  previous-year questions and AI-powered learning support.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <Link
                    href="/register?pathway=cee-mecee-bl"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-bold text-white hover:bg-blue-500 transition-colors shadow-md"
                  >
                    Start CEE Preparation
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/pathways/cee-mecee-bl"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-bold text-white hover:bg-white/15 transition-colors"
                  >
                    Explore Courses
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs text-blue-100">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Physics, Chemistry, Botany, Zoology &amp; MAT</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>CEE 2021–2026 &amp; IOM PYQ Practice</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                    <span>Server-Authoritative Mock Tests</span>
                  </div>
                </div>
              </div>

              {/* Bespoke Medical Education Hero Illustration */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl overflow-hidden border border-white/15 bg-[#071426] shadow-2xl">
                  <Image
                    src="/images/cee-hero-illustration.jpg"
                    alt="Medical entrance preparation visual showing anatomy textbook, stethoscope, microscope, DNA helix, chemistry rings, and physics atom"
                    width={960}
                    height={720}
                    priority
                    className="w-full h-auto object-cover"
                  />
                  <div className="px-4 py-3 bg-[#071426]/95 border-t border-white/10 flex items-center justify-between text-xs text-blue-100">
                    <span className="font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Built for MECEE-BL Aspirants in Nepal
                    </span>
                    <Link
                      href="/dashboard/qotd"
                      className="font-bold text-sky-300 hover:underline"
                    >
                      Today&apos;s Challenge →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* C. CEE PREPARATION HIGHLIGHTS */}
        <section
          id="cee-highlights"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
              Built for Medical Entrance Mastery
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
              Everything You Need to Crack CEE / MECEE-BL
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
              Six connected study tools working together — every card connects directly to the live platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {CEE_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="group rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm hover:border-[#1D4ED8] hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="h-11 w-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-lg font-bold text-[#0B1F3A] dark:text-white mt-4 group-hover:text-[#1D4ED8] dark:group-hover:text-blue-300 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
                    {item.cta}
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* D. MASTER EVERY SUBJECT FOR CEE (5 LIVE SUBJECT CARDS) */}
        <section className="bg-white dark:bg-slate-900/60 border-y border-slate-200 dark:border-slate-800 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
                Complete 200-Mark Entrance Coverage
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
                Master Every Subject for CEE
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                Jump straight into live chapters, PDF syllabus resources, and verified MCQs across Physics, Chemistry, Botany, Zoology, and MAT.
              </p>
            </div>

            <Suspense fallback={<CeeSubjectGridFallback />}>
              <CeeSubjectsLiveGrid />
            </Suspense>
          </div>
        </section>

        {/* E. PREPARE LIKE A TOP RANKER */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
                Consistent Daily Discipline
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
                Prepare Like a Top Ranker
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                Turn daily effort into measurable rank gains with weekly Nepal Standard Time resets, streaks, and mock performance insights.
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TOP_RANKER_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <Link
                  key={feat.title}
                  href={feat.href}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] transition-colors flex items-start gap-4"
                >
                  <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* F. STUDENT COMMUNITY & G. GEMINI AI COMPANION */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* F. Student Community */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-7 shadow-sm flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-300">
                  <Users className="h-3.5 w-3.5" />
                  CEE Student Community
                </div>
                <h2 className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
                  Prepare Together. Achieve Together.
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  Never prepare in isolation. Connect with serious entrance
                  aspirants across Nepal for focused sprints and peer clarity.
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>Student discussions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>Academic doubt solving</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>Study partner discovery</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>Virtual study rooms</span>
                  </li>
                  <li className="flex items-center gap-2 sm:col-span-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span>Community achievements &amp; accepted solutions</span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/dashboard/community"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90"
                >
                  Join the Community
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href="/dashboard/rooms"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Video className="h-3.5 w-3.5 text-[#1D4ED8]" />
                  Open Study Rooms
                </Link>
              </div>
            </div>

            {/* G. Gemini AI Companion */}
            <div className="rounded-2xl bg-[#0B1F3A] text-white p-7 shadow-sm flex flex-col justify-between gap-6 border border-slate-800">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  Powered by Gemini AI
                </div>
                <h2 className="text-2xl font-extrabold">
                  Meet Your Personal AI Study Companion.
                </h2>
                <p className="text-sm text-blue-100/90 leading-relaxed">
                  Built inside CEE Nepal with English, नेपाली, and Hinglish
                  support plus textbook photo uploads for fast doubt resolution.
                </p>
                <ul className="space-y-2 text-xs text-blue-100">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>Solve academic doubts (including uploaded photos)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>Understand difficult Physics and Chemistry concepts</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>Analyze MCQ mistakes from your mock tests</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>Get personalized study plans grounded in your stats</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-sky-300 shrink-0" />
                    <span>Receive study motivation and technical support</span>
                  </li>
                </ul>
              </div>

              <div>
                <Link
                  href="/dashboard/ai"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
                >
                  Open AI Assistant
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* H. SECONDARY LEARNING PATHWAYS (NEB & PRC COMPACT LOWER STRIP) */}
        <section className="border-t border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/40 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Explore Additional Learning Pathways
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dedicated secondary portals preserved cleanly alongside our primary CEE medical entrance ecosystem.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <FileText className="h-4 w-4 text-slate-500" />
                    NEB Class 11 &amp; 12
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Build strong foundations in Physics, Chemistry and Biology with structured NEB learning resources.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href="/pathways/neb-pcb?level=class-11"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Class 11
                  </Link>
                  <Link
                    href="/pathways/neb-pcb?level=class-12"
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Class 12
                  </Link>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-slate-500" />
                    PRC Preparation
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Access dedicated learning resources and preparation materials for PRC students.
                  </p>
                </div>
                <Link
                  href="/pathways/prc"
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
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
