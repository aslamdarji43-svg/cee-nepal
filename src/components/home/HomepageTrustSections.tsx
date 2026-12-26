import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  FileSearch,
  Flag,
  Layers,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
} from "lucide-react";
import type {
  PublicContentVerificationStats,
  PublicTestimonialItem,
} from "@/lib/curriculum/public-cee";

const ROADMAP_STEPS = [
  {
    step: "STEP 01",
    tag: "LEARN",
    title: "Chapter-Wise Smart Notes & Visual Concepts",
    description:
      "Understand each official MEC chapter fast using structured bullet takeaways, interactive labelled SVG biology & physics diagrams, formula sheets, and exam-trap alerts.",
    highlights: [
      "32 MEC chapters mapped to 442 micro-concepts",
      "Interactive labelled diagrams & collapse/expand cards",
      "Free public Botany sample available right now",
    ],
    ctaLabel: "Try Free Sample Notes",
    ctaHref: "/sample",
    secondaryLabel: "Browse Full Curriculum",
    secondaryHref: "/pathways/cee-mecee-bl",
    accent: "from-blue-600 to-cyan-500",
    icon: BookOpen,
  },
  {
    step: "STEP 02",
    tag: "PRACTICE",
    title: "Topic-Wise MCQs & Verified PYQs",
    description:
      "Test every topic immediately with difficulty filters (Easy/Medium/Hard), CEE 2021–2026 & IOM/PAHS past papers, and option-by-option solution rationales.",
    highlights: [
      "Answer keys protected on server during drills",
      "PYQs separated clearly from model practice sets",
      "Detailed explanations showing why distractors fail",
    ],
    ctaLabel: "Try 8 Sample MCQs Free",
    ctaHref: "/sample#sample-mcqs",
    secondaryLabel: "Open MCQ Engine",
    secondaryHref: "/dashboard/practice",
    accent: "from-indigo-600 to-blue-500",
    icon: ClipboardCheck,
  },
  {
    step: "STEP 03",
    tag: "IMPROVE",
    title: "Mock Exams, Analytics & Spaced Revision",
    description:
      "Simulate the 200-question MECEE-BL CBT paper with -0.25 negative marking, capture every error in your Mistake Notebook, and revise via D1–D30 flashcards.",
    highlights: [
      "Strict 40Z + 40B + 50C + 50P + 20 MAT blueprint",
      "Automatic Mistake Notebook categorization",
      "D1, D3, D7, D14 & D30 active recall scheduling",
    ],
    ctaLabel: "Start Free & Track Rank",
    ctaHref: "/register?pathway=cee-mecee-bl",
    secondaryLabel: "View Analytics Portal",
    secondaryHref: "/dashboard/analytics",
    accent: "from-emerald-600 to-teal-500",
    icon: TrendingUp,
  },
];

export function BeginnerRoadmapSection() {
  return (
    <section
      id="roadmap"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-400">
            Beginner-Friendly Study Path
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1.5">
            Your 3-Step Roadmap to Crack MECEE-BL
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
            Never wonder where to start. Follow one clear loop from concept mastery to exam-day speed.
          </p>
        </div>

        <Link
          href="/sample"
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 shrink-0 self-start md:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
          Start Step 1 Free (No Sign-Up)
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative">
        {ROADMAP_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.tag}
              className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 sm:p-7 shadow-sm flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`h-10 w-10 rounded-xl bg-gradient-to-br ${item.accent} text-white flex items-center justify-center shadow-sm`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                        {item.step}
                      </p>
                      <p className="text-sm font-black tracking-wide text-[#0B1F3A] dark:text-cyan-300">
                        {item.tag}
                      </p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <ul className="space-y-2 pt-1 text-xs text-slate-700 dark:text-slate-200">
                  {item.highlights.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={item.ctaHref}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
                >
                  {item.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={item.secondaryHref}
                  className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-[#0B1F3A] dark:hover:text-white"
                >
                  {item.secondaryLabel}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function ContentVerificationSection({
  stats,
}: {
  stats: PublicContentVerificationStats;
}) {
  const formattedLastUpdated = stats.lastUpdatedAt
    ? new Date(stats.lastUpdatedAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "Live database sync active";

  return (
    <section
      id="verification-policy"
      className="border-y border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-[#081326] py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Content Quality &amp; Verification Policy
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
              How We Verify Every Question, PYQ &amp; Syllabus Point
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Accuracy is essential in medical entrance prep. We separate past papers from model questions, protect answer keys during tests, and audit reports publicly.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D192B] px-4 py-3 flex items-center gap-3 shrink-0">
            <CalendarClock className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300 shrink-0" />
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Learning Content Last Updated
              </p>
              <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                {formattedLastUpdated}
              </p>
            </div>
          </div>
        </div>

        {/* Live DB transparency counters */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D192B] p-4">
            <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
              {stats.verifiedMcqs.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              Published &amp; Verified MCQs
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D192B] p-4">
            <p className="text-2xl font-extrabold text-[#1D4ED8] dark:text-cyan-300">
              {stats.verifiedPyqs.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              Labelled Past-Year Questions (PYQs)
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D192B] p-4">
            <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400">
              {stats.publishedSmartNotes}
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              Published MEC Smart Note Chapters
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0D192B] p-4">
            <p className="text-2xl font-extrabold text-indigo-700 dark:text-indigo-300">
              {stats.originalMcqs.toLocaleString()}
            </p>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
              Original Practice &amp; Concept MCQs
            </p>
          </div>
        </div>

        {/* 4 Policy Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D192B] p-5 space-y-2.5">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              MCQ &amp; Answer Verification
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Questions require database verification (<code className="text-[11px]">is_verified</code>) before publication, with conceptual + distractor explanations. Answer keys stay hidden server-side until submission.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D192B] p-5 space-y-2.5">
            <FileSearch className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
            <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              Authentic PYQ Sourcing
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              PYQs from CEE (2021–2026), IOM (2011–2016), and PAHS (2017–2018) carry source/year tags and are kept distinct from Original Practice MCQs — we never fabricate official exam keys.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D192B] p-5 space-y-2.5">
            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
            <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              Official MEC Syllabus Alignment
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Chapters, topics, and 442 micro-concepts follow the single canonical MECEE-BL blueprint (40 Zoology, 40 Botany, 50 Chemistry, 50 Physics, 20 MAT = 200 questions).
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-[#0D192B] p-5 space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2.5">
              <Flag className="h-5 w-5 text-rose-600 dark:text-rose-400" />
              <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                Student Error Reporting
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Found a disputed answer key, typo, or diagram error? Submit a ticket from any lesson/question — reports go straight to Admin review.
              </p>
            </div>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300 hover:underline pt-2"
            >
              Report an Error or Discrepancy
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StudentTestimonialsSection({
  testimonials,
}: {
  testimonials: PublicTestimonialItem[];
}) {
  return (
    <section
      id="testimonials"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-400">
            <MessageSquareHeart className="h-4 w-4" />
            Genuine Student Feedback
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            Verified Reviews from CEE Nepal Students
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Every review below is submitted by a real registered student and moderated by our team before publication — zero fabricated names or stock testimonials.
          </p>
        </div>

        <Link
          href="/dashboard/profile#submit-testimonial"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D192B] px-4 py-2.5 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
        >
          Share Your Honest Review
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D192B] p-8 sm:p-10 text-center space-y-3">
          <Award className="h-8 w-8 text-[#1D4ED8] dark:text-cyan-300 mx-auto" />
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
            No Published Student Reviews Yet — We Only Publish Genuine Feedback
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            Because CEE Nepal never generates fake student names, photos, or invented ratings, this section displays reviews strictly after verified students submit them and an administrator approves them.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/sample"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white"
            >
              Try Free Sample First
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/profile#submit-testimonial"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Submit Your Review (Students)
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {testimonials.map((t) => (
            <article
              key={t.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < t.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    Verified Student
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    {t.displayName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {t.targetBatch || t.pathway.toUpperCase()}
                  </p>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(t.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
