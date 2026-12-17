import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  GraduationCap,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LEARNING_PATHWAYS } from "@/data/pathways";

const STUDY_STEPS = [
  {
    step: "01",
    title: "Choose Your Pathway",
    description:
      "Select CEE / MECEE-BL, NEB Class 11 & 12 PCB, or PRC when you register so your dashboard stays focused on your track.",
    icon: Layers,
  },
  {
    step: "02",
    title: "Study Structured Notes",
    description:
      "Follow clean chapter-by-chapter study notes designed for clarity and exam retention without unnecessary clutter.",
    icon: BookOpen,
  },
  {
    step: "03",
    title: "Practice & Review",
    description:
      "Test understanding with MCQ practice sessions and review post-submission explanations to strengthen weak topics.",
    icon: ClipboardCheck,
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
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-blue-200 tracking-wide">
                  <Sparkles className="h-3.5 w-3.5 text-blue-300" />
                  Built for Medical Entrance Aspirants Across Nepal
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
                  Focused preparation for{" "}
                  <span className="text-blue-300">CEE, NEB PCB &amp; PRC</span>{" "}
                  students.
                </h1>

                <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl leading-relaxed">
                  CEE Nepal organizes your medical entrance and +2 science
                  preparation into three dedicated pathways—so you always know
                  what to study next, practice with purpose, and track progress.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <Link
                    href="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 hover:bg-blue-500 transition-colors"
                  >
                    Create Free Student Account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/pathways"
                    className="inline-flex items-center gap-2 rounded-xl bg-white/10 border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition-colors"
                  >
                    Explore 3 Pathways
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-white/10 text-sm">
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>3 Dedicated Pathways</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <ShieldCheck className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>Protected Student Portal</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-slate-200">
                    <GraduationCap className="h-4 w-4 text-blue-300 shrink-0" />
                    <span>Nepal-Focused Structure</span>
                  </div>
                </div>
              </div>

              {/* Right Overview Card */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl bg-white text-slate-900 p-6 sm:p-7 shadow-2xl border border-blue-100">
                  <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#1D4ED8]">
                        Platform Pathways
                      </p>
                      <h2 className="text-lg font-bold text-[#0B1F3A] mt-0.5">
                        Pick Your Study Track
                      </h2>
                    </div>
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1D4ED8]">
                      3 Tracks
                    </span>
                  </div>

                  <div className="mt-4 space-y-3">
                    {LEARNING_PATHWAYS.map((pathway) => (
                      <Link
                        key={pathway.id}
                        href={`/pathways/${pathway.slug}`}
                        className="group block rounded-xl border border-slate-200 p-4 hover:border-blue-400 hover:bg-blue-50/50 transition-all"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold tracking-wider text-[#1D4ED8]">
                            {pathway.code}
                          </span>
                          <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#1D4ED8] group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <p className="text-sm font-bold text-[#0B1F3A] mt-1">
                          {pathway.title}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {pathway.audience}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Three Pathways Section */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Learning Pathways
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
              Three Separate Pathways Tailored to Your Goal
            </h2>
            <p className="text-slate-600 mt-3 text-sm sm:text-base leading-relaxed">
              Whether you are preparing directly for the CEE / MECEE-BL exam,
              mastering Class 11 &amp; 12 PCB boards, or completing a
              Pre-Requisite bridge track, each pathway stays clean and focused.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {LEARNING_PATHWAYS.map((pathway) => (
              <article
                key={pathway.id}
                className="flex flex-col rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                    {pathway.code}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    Sample Preview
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

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <Link
                    href={`/pathways/${pathway.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
                  >
                    View Pathway Details
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={`/register?pathway=${pathway.id}`}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0B1F3A] hover:bg-blue-100 hover:text-[#1D4ED8] transition-colors"
                  >
                    Enroll Track
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section
          id="how-it-works"
          className="bg-white border-y border-slate-200 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                Simple Workflow
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
                Designed for Calm, Consistent Daily Study
              </h2>
              <p className="text-slate-600 mt-3 text-sm sm:text-base">
                No distractions—just a clear study path from account setup to
                daily practice.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {STUDY_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-2xl bg-slate-50 border border-slate-200 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="h-11 w-11 rounded-xl bg-[#0B1F3A] text-white flex items-center justify-center">
                        <Icon className="h-5 w-5 text-blue-300" />
                      </div>
                      <span className="text-2xl font-extrabold text-slate-200">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-[#0B1F3A] mt-4">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <div className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] to-[#1D4ED8] px-6 py-10 sm:px-12 sm:py-12 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-lg">
            <div className="space-y-2 max-w-xl">
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Ready to start your CEE Nepal student account?
              </h2>
              <p className="text-sm sm:text-base text-blue-100">
                Register in under a minute, pick your learning pathway, and
                access your personal student dashboard.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors"
              >
                Register Now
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
