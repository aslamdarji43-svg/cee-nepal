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
  MessageSquare,
  ShieldCheck,
  Star,
  TrendingUp,
} from "lucide-react";
import type {
  PublicContentVerificationStats,
  PublicTestimonialItem,
} from "@/lib/curriculum/public-cee";

const ROADMAP_STEPS = [
  {
    step: "01",
    tag: "Learn",
    title: "Chapter-Wise Smart Notes & Visual Concepts",
    description:
      "Study official MEC chapters with concise topic takeaways, labelled SVG biological and physics diagrams, formulas, and common trap notes.",
    highlights: [
      "32 MEC chapters mapped to 442 micro-concepts",
      "Concise 1-page revision sheets for rapid review",
      "Public Botany Cell Biology unit open without sign-up",
    ],
    ctaLabel: "Try Free Sample Notes",
    ctaHref: "/sample",
    secondaryLabel: "Browse Full Curriculum",
    secondaryHref: "/pathways/cee-mecee-bl",
    icon: BookOpen,
  },
  {
    step: "02",
    tag: "Practice",
    title: "Topic-Wise MCQs & Verified Past Papers",
    description:
      "Test understanding chapter by chapter with difficulty filters, authentic CEE 2021–2026 & IOM/PAHS questions, and option-level rationales.",
    highlights: [
      "Answer keys stay protected server-side during drills",
      "PYQs separated clearly from original concept MCQs",
      "Explanations for both correct and incorrect choices",
    ],
    ctaLabel: "Try 8 Sample MCQs Free",
    ctaHref: "/sample#sample-mcqs",
    secondaryLabel: "Open MCQ Engine",
    secondaryHref: "/dashboard/practice",
    icon: ClipboardCheck,
  },
  {
    step: "03",
    tag: "Improve",
    title: "Mock Exams, Analytics & Spaced Revision",
    description:
      "Attempt 200-question timed mocks matching MECEE-BL weightage, organize wrong answers in your Mistake Notebook, and review D1–D30 flashcards.",
    highlights: [
      "Enforces 40Z + 40B + 50C + 50P + 20 MAT split",
      "Tracks accuracy per chapter & weak micro-concepts",
      "Automated D1, D3, D7, D14 & D30 revision schedule",
    ],
    ctaLabel: "Create Student Account",
    ctaHref: "/register?pathway=cee-mecee-bl",
    secondaryLabel: "Analytics Portal",
    secondaryHref: "/dashboard/analytics",
    icon: TrendingUp,
  },
];

export function BeginnerRoadmapSection() {
  return (
    <section
      id="roadmap"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E2DA] dark:border-slate-800 pb-4">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
            Structured Study Loop
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1">
            Three Steps from Concept Clarity to Exam Readiness
          </h2>
        </div>

        <Link
          href="/sample"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-white hover:border-[#0F294A] shrink-0 self-start md:self-auto transition-colors"
        >
          Start with Free Botany Lesson
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-[#ECEAE4] dark:divide-slate-800">
        {ROADMAP_STEPS.map((item) => {
          const Icon = item.icon;
          return (
            <article
              key={item.tag}
              className="p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF3F9] dark:bg-slate-800 text-xs font-bold text-[#0F294A] dark:text-slate-200 tabular-nums">
                      {item.step}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300">
                      {item.tag}
                    </span>
                  </div>
                  <Icon className="h-4 w-4 text-slate-400" />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#0F294A] dark:text-white leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <ul className="space-y-2 pt-1 text-xs text-slate-700 dark:text-slate-300">
                  {item.highlights.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-[#ECEAE4] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={item.ctaHref}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline"
                >
                  {item.ctaLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link
                  href={item.secondaryHref}
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#0F294A] dark:hover:text-white"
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
      className="border-y border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#101826] py-12 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800/70 px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Content Quality &amp; Verification Policy
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-2">
              How MCQs, Past Papers, and Syllabi Are Checked
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5">
              Accuracy matters in medical entrance preparation. Past papers carry year and source labels, answer keys stay hidden on the server during tests, and student error reports go directly to review.
            </p>
          </div>

          <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#121C2B] px-4 py-2.5 flex items-center gap-3 shrink-0">
            <CalendarClock className="h-4 w-4 text-[#1B6B52] dark:text-emerald-300 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Learning Content Last Updated
              </p>
              <p className="text-sm font-bold text-[#0F294A] dark:text-white">
                {formattedLastUpdated}
              </p>
            </div>
          </div>
        </div>

        {/* Live DB transparency ledger */}
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#121C2B] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E2DA] dark:divide-slate-800">
          <div className="p-4">
            <p className="text-2xl font-bold text-[#0F294A] dark:text-white tabular-nums">
              {stats.verifiedMcqs.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
              Published &amp; Verified MCQs
            </p>
          </div>
          <div className="p-4">
            <p className="text-2xl font-bold text-[#1D4E89] dark:text-sky-300 tabular-nums">
              {stats.verifiedPyqs.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
              Labelled Past-Year Questions (PYQs)
            </p>
          </div>
          <div className="p-4">
            <p className="text-2xl font-bold text-[#1B6B52] dark:text-emerald-300 tabular-nums">
              {stats.publishedSmartNotes}
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
              Published MEC Smart Note Chapters
            </p>
          </div>
          <div className="p-4">
            <p className="text-2xl font-bold text-[#0F294A] dark:text-slate-200 tabular-nums">
              {stats.originalMcqs.toLocaleString()}
            </p>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-0.5">
              Original Practice &amp; Concept MCQs
            </p>
          </div>
        </div>

        {/* 4 Policy Pillars using clean vertical dividers */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
          <div className="space-y-2 border-l-2 border-[#1B6B52] pl-4">
            <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              MCQ &amp; Answer Verification
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Questions require database verification (<code className="text-[11px]">is_verified</code>) before publication, with conceptual and option explanations. Answer keys stay hidden server-side until submission.
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-[#0F294A] dark:border-slate-600 pl-4">
            <FileSearch className="h-4 w-4 text-[#0F294A] dark:text-sky-300" />
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              Authentic PYQ Sourcing
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              PYQs from CEE (2021–2026), IOM (2011–2016), and PAHS (2017–2018) carry source and year tags and remain distinct from Original Practice MCQs.
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-[#1D4E89] dark:border-slate-600 pl-4">
            <Layers className="h-4 w-4 text-[#1D4E89] dark:text-slate-300" />
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              Official MEC Syllabus Mapping
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Chapters, topics, and 442 micro-concepts follow the MECEE-BL blueprint (40 Zoology, 40 Botany, 50 Chemistry, 50 Physics, 20 MAT = 200 questions).
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-[#8B3A3A] pl-4 flex flex-col justify-between">
            <div className="space-y-2">
              <Flag className="h-4 w-4 text-[#8B3A3A] dark:text-rose-400" />
              <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
                Student Error Reporting
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                Found a disputed answer key, typo, or unclear diagram? Submit a report from any lesson or question directly to our academic review queue.
              </p>
            </div>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline pt-1"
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
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] dark:border-slate-800 pb-4">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
            <MessageSquare className="h-3.5 w-3.5" />
            Genuine Student Feedback
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1">
            Reviews from Registered CEE Aspirants
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Every review listed here is submitted by a verified student account and reviewed prior to publication — zero fabricated names or stock ratings.
          </p>
        </div>

        <Link
          href="/dashboard/profile#submit-testimonial"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-white hover:border-[#0F294A] shrink-0 self-start sm:self-auto transition-colors"
        >
          Share Your Honest Review
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#D6D1C7] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-8 text-center space-y-3">
          <Award className="h-7 w-7 text-[#1B6B52] dark:text-emerald-300 mx-auto" />
          <h3 className="text-base font-bold text-[#0F294A] dark:text-white">
            No Published Student Reviews Yet — We Only Publish Genuine Feedback
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            Because CEE Nepal never generates fake student names, photos, or invented ratings, this section displays reviews strictly after verified students submit them and an administrator approves them.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              href="/sample"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white"
            >
              Try Free Sample First
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/profile#submit-testimonial"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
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
              className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < t.rating
                            ? "fill-amber-500 text-amber-500"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] px-2 py-0.5 text-[10px] font-semibold text-[#155742] dark:text-emerald-300">
                    Verified Student
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>

              <div className="pt-3 border-t border-[#ECEAE4] dark:border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#0F294A] dark:text-white">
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
