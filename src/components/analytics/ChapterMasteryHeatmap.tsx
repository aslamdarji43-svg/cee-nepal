"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FileText, Flame, PlayCircle } from "lucide-react";
import type {
  ChapterMasteryHeatmapItem,
  ChapterMasteryTier,
} from "@/lib/analytics/compute";

const TIER_META: Record<
  ChapterMasteryTier,
  { label: string; cardClass: string; badgeClass: string }
> = {
  weak: {
    label: "Needs Improvement (<55%)",
    cardClass:
      "border-rose-300 dark:border-rose-900 bg-rose-50/80 dark:bg-rose-950/35",
    badgeClass: "bg-rose-600 text-white",
  },
  improving: {
    label: "Improving (55–74%)",
    cardClass:
      "border-amber-300 dark:border-amber-800 bg-amber-50/80 dark:bg-amber-950/35",
    badgeClass: "bg-amber-500 text-white",
  },
  strong: {
    label: "Strong (75–89%)",
    cardClass:
      "border-sky-300 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/35",
    badgeClass: "bg-sky-600 text-white",
  },
  mastered: {
    label: "Mastered (≥90%)",
    cardClass:
      "border-emerald-300 dark:border-emerald-800 bg-emerald-50/80 dark:bg-emerald-950/35",
    badgeClass: "bg-emerald-600 text-white",
  },
  insufficient: {
    label: "Learning (<3 Qs)",
    cardClass:
      "border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/25",
    badgeClass: "bg-indigo-600 text-white",
  },
  unattempted: {
    label: "Not Started",
    cardClass:
      "border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70",
    badgeClass: "bg-slate-500 text-white",
  },
};

export function ChapterMasteryHeatmap({
  chapters,
  compact = false,
}: {
  chapters: ChapterMasteryHeatmapItem[];
  compact?: boolean;
}) {
  const [tierFilter, setTierFilter] = useState<ChapterMasteryTier | "all">("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");

  const subjects = useMemo(() => {
    const set = new Set<string>();
    for (const c of chapters) {
      set.add(c.mecSection ?? c.subjectTitle);
    }
    return Array.from(set);
  }, [chapters]);

  const counts = useMemo(() => {
    const acc: Record<ChapterMasteryTier, number> = {
      weak: 0,
      improving: 0,
      strong: 0,
      mastered: 0,
      insufficient: 0,
      unattempted: 0,
    };
    for (const c of chapters) acc[c.tier] += 1;
    return acc;
  }, [chapters]);

  const filtered = useMemo(() => {
    const list = chapters.filter((c) => {
      if (tierFilter !== "all" && c.tier !== tierFilter) return false;
      const subjKey = c.mecSection ?? c.subjectTitle;
      if (subjectFilter !== "all" && subjKey !== subjectFilter) return false;
      return true;
    });
    return compact ? list.slice(0, 12) : list;
  }, [chapters, tierFilter, subjectFilter, compact]);

  if (chapters.length === 0) return null;

  return (
    <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 shadow-xs space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <Flame className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
            Chapter Mastery Heatmap ({chapters.length} Chapters)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Calculated live from your graded MCQ answers (chapters under 3 questions are marked{" "}
            <em>Needs More Qs</em> rather than falsely labelled).
          </p>
        </div>

        {compact && (
          <Link
            href="/dashboard/analytics"
            className="text-xs font-bold text-[#1D4E89] dark:text-emerald-300 hover:underline"
          >
            Full Heatmap →
          </Link>
        )}
      </div>

      {/* Semantic Mastery Scale Gradient Legend (Ref 4-inspired) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] dark:bg-slate-900/70 border border-[#ECEAE4] dark:border-slate-800 px-3.5 py-2 text-[11px]">
        <span className="font-semibold text-slate-600 dark:text-slate-300">
          Mastery Scale:
        </span>
        <div className="flex items-center gap-1.5 flex-1 max-w-xs">
          <span className="text-[10px] font-bold text-[#B91C1C] dark:text-rose-300 shrink-0">
            Needs Support
          </span>
          <div aria-hidden="true" className="grid grid-cols-4 gap-1 flex-1 h-2">
            <span className="rounded-xs bg-[#B91C1C]" />
            <span className="rounded-xs bg-amber-500" />
            <span className="rounded-xs bg-[#1D4ED8]" />
            <span className="rounded-xs bg-[#15803D]" />
          </div>
          <span className="text-[10px] font-bold text-[#15803D] dark:text-emerald-300 shrink-0">
            Mastered
          </span>
        </div>
      </div>

      {/* Mastery Tier Pills */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => setTierFilter("all")}
          className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
            tierFilter === "all"
              ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
              : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          All ({chapters.length})
        </button>
        {(
          ["weak", "improving", "strong", "mastered", "insufficient", "unattempted"] as const
        ).map((tier) => (
          <button
            key={tier}
            type="button"
            onClick={() => setTierFilter(tier)}
            className={`rounded-lg px-3 py-1.5 font-semibold transition-colors ${
              tierFilter === tier
                ? TIER_META[tier].badgeClass
                : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#EAE7DF] dark:hover:bg-slate-700"
            }`}
          >
            {TIER_META[tier].label}: {counts[tier]}
          </button>
        ))}
      </div>

      {/* Subject filter */}
      {!compact && subjects.length > 1 && (
        <div className="flex flex-wrap gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setSubjectFilter("all")}
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              subjectFilter === "all"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            All Sections
          </button>
          {subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`rounded-lg px-2.5 py-1 font-semibold ${
                subjectFilter === subj
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      )}

      {/* Grid Tiles */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
        {filtered.map((ch) => {
          const meta = TIER_META[ch.tier];
          return (
            <div
              key={ch.chapterId}
              className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 ${meta.cardClass}`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 truncate">
                    {ch.mecSection ?? ch.subjectTitle}
                    {ch.mecWeight > 0 ? ` • ${ch.mecWeight} Qs` : ""}
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-[10px] font-bold shrink-0 tabular-nums ${meta.badgeClass}`}
                  >
                    {ch.questionsAttempted > 0
                      ? `${ch.accuracyPercent}%`
                      : "New"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white line-clamp-2">
                  {ch.chapterTitle}
                </p>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  {ch.questionsAttempted > 0
                    ? `${ch.correctCount}/${ch.questionsAttempted} correct`
                    : "0 questions attempted"}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-1.5 border-t border-black/5 dark:border-white/10">
                <Link
                  href={`/dashboard/notes/${ch.chapterSlug}`}
                  className="inline-flex items-center gap-1 rounded-md bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-[#0F294A] dark:text-white hover:bg-white"
                >
                  <FileText className="h-3 w-3 text-[#1B6B52] dark:text-emerald-300" />
                  Notes
                </Link>
                <Link
                  href={`/dashboard/practice?chapterId=${ch.chapterId}`}
                  className="inline-flex items-center gap-1 rounded-md bg-[#0F294A] dark:bg-[#1B6B52] px-2.5 py-1 text-[11px] font-semibold text-white hover:opacity-90"
                >
                  <PlayCircle className="h-3 w-3" />
                  Practice
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
