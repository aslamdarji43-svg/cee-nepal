"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  FileText,
  Search,
} from "lucide-react";
import { EmptyStateCard } from "@/components/ui/StateViews";
import { getSubjectVisualMeta } from "@/components/ui/VisualPrimitives";

export interface SubjectChapterCardItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  topicCount: number;
  lessonCount?: number;
  mcqCount?: number;
  materialCount?: number;
  status: "completed" | "in_progress" | "not_started";
  mecWeight?: number;
  hasSmartNote?: boolean;
}

interface SubjectChaptersExplorerProps {
  pathwaySlug: string;
  subjectId: string;
  subjectTitle: string;
  supportsBioBranch: boolean;
  activeBranch: string | null;
  allBranchCount: number;
  botanyCount: number;
  zoologyCount: number;
  chapters: SubjectChapterCardItem[];
}

export function SubjectChaptersExplorer({
  pathwaySlug,
  subjectId,
  subjectTitle,
  supportsBioBranch,
  activeBranch,
  allBranchCount,
  botanyCount,
  zoologyCount,
  chapters,
}: SubjectChaptersExplorerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "completed" | "in_progress" | "not_started"
  >("all");

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chapters.filter((item) => {
      if (statusFilter !== "all" && item.status !== statusFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.title} ${item.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chapters, searchQuery, statusFilter]);

  const isCee = pathwaySlug === "cee-mecee-bl";

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-extrabold text-[#0B1F3A] dark:text-white">
          {activeBranch === "botany"
            ? "CEE Botany Chapters"
            : activeBranch === "zoology"
            ? "CEE Zoology Chapters"
            : `${subjectTitle} Chapters`}{" "}
          ({filteredChapters.length})
        </h2>

        {supportsBioBranch && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/pathways/${pathwaySlug}/subjects/${subjectId}`}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                !activeBranch
                  ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              All Biology ({allBranchCount})
            </Link>
            <Link
              href={`/pathways/${pathwaySlug}/subjects/${subjectId}?branch=botany`}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                activeBranch === "botany"
                  ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              Botany ({botanyCount})
            </Link>
            <Link
              href={`/pathways/${pathwaySlug}/subjects/${subjectId}?branch=zoology`}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                activeBranch === "zoology"
                  ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              Zoology ({zoologyCount})
            </Link>
          </div>
        )}
      </div>

      {/* Chapter Search & Completion Filter Bar */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${subjectTitle} chapters...`}
            className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0F294A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F294A]/20"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "completed", label: "Completed" },
              { id: "in_progress", label: "In Progress" },
              { id: "not_started", label: "Not Started" },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === f.id
                  ? "border-[#0F294A] bg-[#0F294A] text-white dark:border-[#1B6B52] dark:bg-[#1B6B52]"
                  : "border-[#E5E2DA] dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredChapters.length === 0 ? (
        <EmptyStateCard
          title="No chapters found"
          description={
            chapters.length === 0
              ? `Chapters added by administrators for ${subjectTitle} will appear here.`
              : "Try adjusting your search keyword or completion status filter."
          }
        />
      ) : (
        <div className="space-y-3">
          {filteredChapters.map((item, idx) => {
            const statusBadge =
              item.status === "completed"
                ? {
                    label: "Completed",
                    className:
                      "bg-[#EDF6F2] text-[#155742] border-[#C7E2D6] dark:bg-[#0E2B22] dark:text-emerald-300 dark:border-emerald-800",
                  }
                : item.status === "in_progress"
                ? {
                    label: "In Progress",
                    className:
                      "bg-[#EEF3F9] text-[#0F294A] border-[#C8D8EA] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
                  }
                : {
                    label: "Not Started",
                    className:
                      "bg-[#F3F1EC] text-slate-600 border-[#E5E2DA] dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
                  };

            const visualMeta = getSubjectVisualMeta(
              item.slug.startsWith("botany-")
                ? "botany"
                : item.slug.startsWith("zoology-")
                ? "zoology"
                : subjectTitle
            );
            const ChapterIcon = visualMeta.icon;

            return (
              <div
                key={item.id}
                className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#0F294A]/40 dark:hover:border-slate-600 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span
                      className={`h-10 w-10 rounded-xl inline-flex items-center justify-center shrink-0 mt-0.5 ${visualMeta.iconBoxClass}`}
                      aria-hidden="true"
                    >
                      <ChapterIcon className="h-4 w-4" />
                    </span>
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#1D4E89] dark:text-emerald-300 tabular-nums">
                          Chapter {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                        >
                        {item.status === "completed" ? (
                          <CheckCircle2 className="h-3 w-3" />
                        ) : (
                          <Clock className="h-3 w-3" />
                        )}
                        {statusBadge.label}
                      </span>
                      {item.mecWeight && item.mecWeight > 0 ? (
                        <span className="rounded-md bg-[#FBF5EA] dark:bg-amber-950/50 border border-[#E8D5B5] dark:border-amber-800 px-2 py-0.5 text-[11px] font-semibold text-[#7A4E12] dark:text-amber-300">
                          {item.mecWeight} MEC Qs
                        </span>
                      ) : null}
                    </div>
                    <Link
                      href={`/pathways/${pathwaySlug}/chapters/${item.id}`}
                      className="block font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white hover:text-[#1D4E89] dark:hover:text-emerald-300 transition-colors"
                    >
                      {item.title}
                    </Link>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF9F6] dark:bg-slate-900 border border-[#E5E2DA] dark:border-slate-800 px-2 py-0.5">
                        <BookOpen className="h-3 w-3 text-[#1B6B52] dark:text-emerald-400" />
                        {item.topicCount} {item.topicCount === 1 ? "Topic" : "Topics"}
                      </span>
                      {typeof item.mcqCount === "number" && item.mcqCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EEF3F9] dark:bg-slate-800 px-2 py-0.5 text-[#0F294A] dark:text-sky-300">
                          {item.mcqCount} MCQs
                        </span>
                      )}
                      {typeof item.lessonCount === "number" && item.lessonCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/50 px-2 py-0.5 text-[#155742] dark:text-emerald-300">
                          {item.lessonCount} {item.lessonCount === 1 ? "Lesson" : "Lessons"}
                        </span>
                      )}
                      {typeof item.materialCount === "number" && item.materialCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-[#FAF9F6] dark:bg-slate-900 border border-[#E5E2DA] dark:border-slate-800 px-2 py-0.5">
                          {item.materialCount} {item.materialCount === 1 ? "PDF" : "PDFs"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {isCee && item.hasSmartNote && (
                        <Link
                          href={`/dashboard/notes/${item.slug}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-3 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300 hover:opacity-90 transition-opacity"
                        >
                          <FileText className="h-3 w-3" />
                          Smart Notes
                        </Link>
                      )}
                      <Link
                        href={`/pathways/${pathwaySlug}/chapters/${item.id}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                      >
                        {item.status === "in_progress"
                          ? "Continue"
                          : item.status === "completed"
                          ? "Review"
                          : "Start"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
