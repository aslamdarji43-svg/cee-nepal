import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
  Timer,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import {
  BeginnerFaqAccordion,
  QuickPathwayFinder,
} from "@/components/home/BeginnerGuide";
import { LEARNING_PATHWAYS } from "@/data/pathways";

const HERO_SHORTCUTS = [
  {
    title: "1. Browse Pathways & Lessons",
    subtitle: "CEE / MECEE-BL, NEB 11–12 PCB, and PRC chapters",
    badge: "No login needed",
    href: "/pathways",
    icon: Layers,
  },
  {
    title: "2. Practice MCQs & 2021–2026 PYQs",
    subtitle: "Topic drills and timed mock tests with explanations",
    badge: "Student Portal",
    href: "/dashboard/practice",
    icon: ClipboardCheck,
  },
  {
    title: "3. Open Syllabus & Study PDFs",
    subtitle: "Download textbooks, chapter notes, and formula sheets",
    badge: "Student Portal",
    href: "/dashboard/materials",
    icon: FileText,
  },
  {
    title: "4. Check Accuracy & Weak Topics",
    subtitle: "Subject breakdown, test history, and revision tips",
    badge: "Student Portal",
    href: "/dashboard/analytics",
    icon: BarChart3,
  },
];

const PLATFORM_TOOLS = [
  {
    title: "Structured Syllabus & Lessons",
    bestUsedFor: "Learning step-by-step from zero",
    description:
      "Follow a clean hierarchy: Pathway → Class → Subject → Chapter → Topic → Lesson, with progress tracking.",
    href: "/pathways",
    cta: "Browse Pathways",
    icon: BookOpen,
  },
  {
    title: "PDF Notes & Textbooks Library",
    bestUsedFor: "Reading & downloading study PDFs",
    description:
      "Find syllabus documents, chapter summaries, and reference books filtered by pathway, class, and subject.",
    href: "/dashboard/materials",
    cta: "Open PDF Library",
    icon: FileText,
  },
  {
    title: "Topic-Wise MCQ Practice",
    bestUsedFor: "Daily concept practice",
    description:
      "Pick your subject, chapter, difficulty level, and question count, then read explanations after submitting.",
    href: "/dashboard/practice",
    cta: "Start Practicing",
    icon: ClipboardCheck,
  },
  {
    title: "Timed Mock Exams & PYQs",
    bestUsedFor: "Real exam simulation",
    description:
      "Includes countdown timer, mark-for-review palette, answer autosave, and server-verified marking rules.",
    href: "/dashboard/practice",
    cta: "Open Exam Center",
    icon: Timer,
  },
  {
    title: "Performance & Weak-Topic Analytics",
    bestUsedFor: "Knowing what to revise next",
    description:
      "View Physics, Chemistry, Biology, and MAT accuracy separately along with rule-based study suggestions.",
    href: "/dashboard/analytics",
    cta: "View Analytics",
    icon: BarChart3,
  },
  {
    title: "Saved Bookmarks & Test History",
    bestUsedFor: "Quick revision before exams",
    description:
      "Save tricky lessons or questions for later and reopen any completed test to review every answer.",
    href: "/dashboard/bookmarks",
    cta: "Open Bookmarks",
    icon: Bookmark,
  },
];

const STUDY_STEPS = [
  {
    step: "01",
    title: "Create Account & Pick Track",
    description:
      "Sign up in under a minute and choose CEE / MECEE-BL, NEB Class 11–12 PCB, or PRC so your dashboard stays focused.",
    icon: Compass,
  },
  {
    step: "02",
    title: "Study Chapters & PDFs",
    description:
      "Open your subject chapters, read lessons or watch embedded videos, and download uploaded PDF notes.",
    icon: BookOpen,
  },
  {
    step: "03",
    title: "Practice MCQs & Mock Tests",
    description:
      "Test yourself by topic or attempt timed PYQ/mock exams with protected answer keys and post-submit solutions.",
    icon: ClipboardCheck,
  },
  {
    step: "04",
    title: "Review Analytics & Revise",
    description:
      "Spot low-accuracy chapters early in Analytics, revisit bookmarked notes, and repeat targeted practice.",
    icon: BarChart3,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #3b82f6 0%, transparent 45%), radial-gradient(circle at 80% 70%, #60a5fa 0%, transparent 40%)",
            }}
          />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-blue-200 tracking-wide">
                  <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                  Beginner-Friendly Study System • CEE, NEB PCB &amp; PRC
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                  Everything you need for{" "}
                  <span className="text-blue-300">CEE, NEB PCB &amp; PRC</span>{" "}
                  organized step by step.
                </h1>

                <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl leading-relaxed">
                  New to CEE Nepal? Start without confusion. Pick your study
                  pathway, open chapter notes and PDFs, solve MCQs and past
                  questions, and see exactly what to revise next—all from one
                  clean student portal.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 hover:bg-blue-500 transition-colors"
                  >
                    Create Free Student Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="#quick-finder"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                  >
                    Find My Study Track
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center rounded-xl px-4 py-3.5 text-sm font-semibold text-blue-200 hover:text-white transition-colors"
                  >
                    Already registered? Login →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-white/10 text-sm">
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>3 Separate Tracks</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <ShieldCheck className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>Server-Verified Exams</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <GraduationCap className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>Built for Nepal Students</span>
                  </div>
                </div>
              </div>

              {/* Right Quick-Start Navigator Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white text-slate-900 p-5 sm:p-6 shadow-2xl border border-blue-100">
                  <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                        Quick Start Menu
                      </p>
                      <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
                        What Do You Need Right Now?
                      </h2>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      4 Shortcuts
                    </span>
                  </div>

                  <div className="mt-4 space-y-2.5">
                    {HERO_SHORTCUTS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.title}
                          href={item.href}
                          className="group flex items-start gap-3.5 rounded-xl border border-slate-200 p-3.5 hover:border-blue-400 hover:bg-blue-50/50 transition-all"
                        >
                          <div className="h-9 w-9 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0 mt-0.5 group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold text-[#0B1F3A] truncate">
                                {item.title}
                              </p>
                              <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all shrink-0" />
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {item.subtitle}
                            </p>
                            <span className="inline-block mt-1.5 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                              {item.badge}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Step 1: Interactive Beginner Track Finder */}
        <section
          id="quick-finder"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Step 1 — Start In 10 Seconds
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
              Not Sure Where to Begin? Pick Your Student Track
            </h2>
            <p className="text-slate-600 mt-2.5 text-sm sm:text-base leading-relaxed">
              Choose your program below to immediately see your subjects and
              direct links to syllabus chapters, PDFs, and MCQ practice.
            </p>
          </div>

          <QuickPathwayFinder />
        </section>

        {/* Step 2: All Platform Features At a Glance */}
        <section
          id="platform-features"
          className="bg-white border-y border-slate-200 py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  Step 2 — Explore Every Feature
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
                  All Study &amp; Exam Tools in One Place
                </h2>
                <p className="text-slate-600 mt-2 text-sm sm:text-base">
                  Every tool on CEE Nepal has one clear purpose—click any card
                  below to go straight to that section.
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1D4ED8] hover:text-[#0B1F3A] shrink-0"
              >
                Open Student Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PLATFORM_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <Link
                    key={tool.title}
                    href={tool.href}
                    className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-6 hover:bg-white hover:border-blue-400 hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="h-11 w-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
                          <Icon className="h-5 w-5 text-blue-300" />
                        </div>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                          {tool.bestUsedFor}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0B1F3A] mt-4">
                        {tool.title}
                      </h3>
                      <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-slate-200/80 flex items-center justify-between text-xs font-bold text-[#1D4ED8]">
                      <span>{tool.cta}</span>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works in 4 Clear Steps */}
        <section
          id="how-it-works"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Step 3 — Simple Daily Routine
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
              How CEE Nepal Works in 4 Easy Steps
            </h2>
            <p className="text-slate-600 mt-2.5 text-sm sm:text-base">
              Follow this straightforward loop every day without guessing what
              to study next.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STUDY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="h-10 w-10 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
                      <Icon className="h-5 w-5 text-blue-300" />
                    </div>
                    <span className="text-2xl font-extrabold text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A] mt-4">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Three Pathways Detailed Overview */}
        <section className="bg-white border-y border-slate-200 py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Three Dedicated Tracks
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
                Compare All Three Learning Pathways
              </h2>
              <p className="text-slate-600 mt-2.5 text-sm sm:text-base leading-relaxed">
                Each pathway keeps its syllabus, subjects, and practice tests
                separate so you only see material meant for your goal.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              {LEARNING_PATHWAYS.map((pathway) => (
                <article
                  key={pathway.id}
                  className="flex flex-col rounded-2xl bg-slate-50/70 border border-slate-200 p-6 hover:bg-white hover:shadow-md hover:border-blue-300 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                      {pathway.code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Dedicated Track
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#0B1F3A] mt-4">
                    {pathway.title}
                  </h3>
                  <p className="text-xs font-semibold text-blue-700 mt-1">
                    {pathway.audience}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    {pathway.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 text-sm text-slate-700 flex-1">
                    {pathway.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-between">
                    <Link
                      href={`/pathways/${pathway.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
                    >
                      Open Syllabus
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href={`/register?pathway=${pathway.id}`}
                      className="rounded-lg bg-[#0B1F3A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
                    >
                      Start Track
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Beginner FAQ Section */}
        <section
          id="beginner-faq"
          className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-14 sm:py-16"
        >
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Quick Answers
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
              Common Questions for First-Time Users
            </h2>
            <p className="text-slate-600 mt-2 text-sm sm:text-base">
              Everything explained in plain language so you never get stuck.
            </p>
          </div>

          <BeginnerFaqAccordion />
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
          <div className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] to-[#1D4ED8] px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Ready to start studying systematically?
              </h2>
              <p className="text-sm sm:text-base text-blue-100">
                Create your free account, pick your track, and access your
                lessons, PDFs, MCQs, and analytics in seconds.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
