"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Flame, PlayCircle, Sparkles } from "lucide-react";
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
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-400" />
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
            className="text-xs font-bold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
          >
            Full Heatmap →
          </Link>
        )}
      </div>

      {/* Mastery Tier Pills */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        <button
          type="button"
          onClick={() => setTierFilter("all")}
          className={`rounded-xl px-3 py-1.5 font-bold transition-colors ${
            tierFilter === "all"
              ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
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
            className={`rounded-xl px-3 py-1.5 font-bold transition-colors ${
              tierFilter === tier
                ? TIER_META[tier].badgeClass
                : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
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
            className={`rounded-lg px-2.5 py-1 font-bold ${
              subjectFilter === "all"
                ? "bg-[#1D4ED8] text-white"
                : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            All Sections
          </button>
          {subjects.map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`rounded-lg px-2.5 py-1 font-bold ${
                subjectFilter === subj
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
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
              className={`rounded-xl border p-3.5 flex flex-col justify-between gap-2.5 ${meta.cardClass}`}
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300 truncate">
                    {ch.mecSection ?? ch.subjectTitle}
                    {ch.mecWeight > 0 ? ` • ${ch.mecWeight} Qs` : ""}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold shrink-0 ${meta.badgeClass}`}
                  >
                    {ch.questionsAttempted > 0
                      ? `${ch.accuracyPercent}%`
                      : "New"}
                  </span>
                </div>
                <p className="text-xs sm:text-sm font-extrabold text-[#0B1F3A] dark:text-white line-clamp-2">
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
                  className="inline-flex items-center gap-1 rounded-lg bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold text-[#0B1F3A] dark:text-white hover:bg-white"
                >
                  <Sparkles className="h-3 w-3 text-[#1D4ED8]" />
                  Notes
                </Link>
                <Link
                  href={`/dashboard/practice?chapterId=${ch.chapterId}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] dark:bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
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
