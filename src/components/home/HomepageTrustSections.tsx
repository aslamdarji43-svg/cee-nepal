import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type {
  PublicContentVerificationStats,
  PublicTestimonialItem,
} from "@/lib/curriculum/public-cee";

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
    : "Updated daily";

  return (
    <section
      id="verification-policy"
      aria-labelledby="verification-heading"
      className="border-t border-slate-200 dark:border-slate-800 bg-[#FFFFFF] dark:bg-[#0B1320] py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="max-w-2xl space-y-1.5">
            <h2
              id="verification-heading"
              className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A] dark:text-white"
            >
              How Questions and Notes Are Checked
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Every question carries a clear source label. Answer keys stay hidden until you submit your choice.
            </p>
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 shrink-0">
            Last updated: <strong className="text-[#0B1F3A] dark:text-white">{formattedLastUpdated}</strong>
          </p>
        </div>

        {/* Single Ledger Strip (States verification split once) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 border border-slate-300 dark:border-slate-700 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800 bg-slate-50 dark:bg-[#111C2E]">
          <div className="p-4">
            <p className="text-xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
              {stats.verifiedPyqs.toLocaleString()}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Tagged past-paper questions (CEE 2021–2026, IOM, PAHS)
            </p>
          </div>
          <div className="p-4">
            <p className="text-xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
              {stats.originalMcqs.toLocaleString()}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Original practice questions with explanations
            </p>
          </div>
          <div className="p-4">
            <p className="text-xl font-bold text-[#0B1F3A] dark:text-white tabular-nums">
              {stats.publishedSmartNotes}
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              One-page chapter revision sheets with diagrams
            </p>
          </div>
        </div>

        {/* Ruled Editorial Policy Columns */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border-l-2 border-[#0B1F3A] dark:border-slate-500 pl-4 space-y-1.5">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Checked Before Publishing
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Reviewers check questions and explanations before they go live. If a question is flagged, it is pulled from live practice for manual checking.
            </p>
          </div>

          <div className="border-l-2 border-[#1D4ED8] pl-4 space-y-1.5">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Clear Past-Paper Labels
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Past questions from CEE, IOM, and PAHS show their exam name and year. Practice questions are always marked separately.
            </p>
          </div>

          <div className="border-l-2 border-[#C2416B] pl-4 space-y-2">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Report Any Mistake
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Spot a wrong answer key, unclear diagram, or typo? Send a report straight to our review queue.
            </p>
            <Link
              href="/feedback"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              Report an error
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
  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="border-t border-slate-200 dark:border-slate-800 bg-[#FFFFFF] dark:bg-[#0B1320] py-12"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="space-y-1">
            <h2
              id="testimonials-heading"
              className="font-display text-2xl font-bold text-[#0B1F3A] dark:text-white"
            >
              Student Reviews
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Published directly from registered student accounts after review.
            </p>
          </div>
          <Link
            href="/dashboard/profile#submit-testimonial"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            Write a review
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <article
              key={t.id}
              className="border border-slate-200 dark:border-slate-800 bg-[#FFFFFF] dark:bg-[#111C2E] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1" aria-label={`Rated ${t.rating} out of 5`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`h-3.5 w-3.5 ${
                        idx < t.rating
                          ? "fill-[#0B1F3A] text-[#0B1F3A] dark:fill-amber-400 dark:text-amber-400"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  &ldquo;{t.quote}&rdquo;
                </p>
              </div>
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-[#0B1F3A] dark:text-white">
                    {t.displayName}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {t.targetBatch || t.pathway.toUpperCase()}
                  </p>
                </div>
                <span className="text-slate-400">
                  {new Date(t.createdAt).toLocaleDateString("en-US", {
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
