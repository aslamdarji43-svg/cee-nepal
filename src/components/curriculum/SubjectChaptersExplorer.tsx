"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Search,
  Sparkles,
} from "lucide-react";
import {
  InteractiveCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import { EmptyStateCard } from "@/components/ui/StateViews";

export interface SubjectChapterCardItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  topicCount: number;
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
      <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search ${subjectTitle} chapters...`}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2 text-xs sm:text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/25"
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
              className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === f.id
                  ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-cyan-300"
                  : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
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
        <StaggerContainer className="space-y-3">
          {filteredChapters.map((item, idx) => {
            const statusBadge =
              item.status === "completed"
                ? {
                    label: "Completed",
                    className:
                      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
                  }
                : item.status === "in_progress"
                ? {
                    label: "In Progress",
                    className:
                      "bg-blue-50 text-[#1D4ED8] border-blue-200 dark:bg-blue-950/50 dark:text-cyan-300 dark:border-blue-800",
                  }
                : {
                    label: "Not Started",
                    className:
                      "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
                  };

            return (
              <StaggerItem key={item.id}>
                <InteractiveCard>
                  <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 shadow-sm hover:border-[#1D4ED8] dark:hover:border-cyan-500/60 transition-colors">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                            Chapter {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                          >
                            {item.status === "completed" ? (
                              <CheckCircle2 className="h-3 w-3" />
                            ) : (
                              <Clock className="h-3 w-3" />
                            )}
                            {statusBadge.label}
                          </span>
                          {item.mecWeight && item.mecWeight > 0 ? (
                            <span className="rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                              {item.mecWeight} MEC Qs
                            </span>
                          ) : null}
                        </div>
                        <Link
                          href={`/pathways/${pathwaySlug}/chapters/${item.id}`}
                          className="block font-display text-lg font-extrabold text-[#0B1F3A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-cyan-300 transition-colors"
                        >
                          {item.title}
                        </Link>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2.5 shrink-0">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-400">
                          <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-400" />
                          {item.topicCount}{" "}
                          {item.topicCount === 1 ? "Topic" : "Topics"}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          {isCee && item.hasSmartNote && (
                            <Link
                              href={`/dashboard/notes/${item.slug}`}
                              className="inline-flex items-center gap-1 rounded-xl border border-cyan-300/60 dark:border-cyan-800 bg-cyan-50/70 dark:bg-cyan-950/40 px-3 py-1.5 text-xs font-bold text-cyan-800 dark:text-cyan-300 hover:bg-cyan-100 dark:hover:bg-cyan-900/60 transition-colors"
                            >
                              <Sparkles className="h-3 w-3" />
                              Smart Notes
                            </Link>
                          )}
                          <Link
                            href={`/pathways/${pathwaySlug}/chapters/${item.id}`}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95 transition-opacity"
                          >
                            View Topics
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </InteractiveCard>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      )}
    </section>
  );
}
