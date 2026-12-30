"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Clock,
  Compass,
  FileText,
  FlaskConical,
  HardDriveDownload,
  Layers,
  Search,
} from "lucide-react";
import { listOfflineSavedChapters } from "@/lib/pwa/offline-vault";
import { CircularProgressRing } from "@/components/ui/MotionPrimitives";
import { getSubjectVisualMeta } from "@/components/ui/VisualPrimitives";
import type { MecSection } from "@/types/smart-notes";
import type {
  SmartNoteHubChapterItem,
  SmartNotesHubData,
} from "@/lib/learning/smart-notes";

interface SmartNotesHubClientProps {
  data: SmartNotesHubData;
}

const SECTION_TABS: {
  id: "all" | MecSection;
  label: string;
  badge: string;
}[] = [
  { id: "all", label: "All Subjects", badge: "200 Qs" },
  { id: "zoology", label: "Zoology", badge: "40 Qs" },
  { id: "botany", label: "Botany", badge: "40 Qs" },
  { id: "chemistry", label: "Chemistry", badge: "50 Qs" },
  { id: "physics", label: "Physics", badge: "50 Qs" },
  { id: "mat", label: "Mental Ability (MAT)", badge: "20 Qs" },
];

const SECTION_COLORS: Record<MecSection, string> = {
  zoology:
    "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  botany:
    "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/50 dark:text-teal-300 dark:border-teal-800",
  chemistry:
    "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800",
  physics:
    "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800",
  mat: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
};

export function SmartNotesHubClient({ data }: SmartNotesHubClientProps) {
  const [activeSection, setActiveSection] = useState<"all" | MecSection>("all");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "in_progress" | "completed" | "bookmarked"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [offlineSlugs, setOfflineSlugs] = useState<Set<string>>(new Set());

  useEffect(() => {
    const refreshOffline = () => {
      const saved = listOfflineSavedChapters();
      setOfflineSlugs(new Set(saved.map((item) => item.chapterSlug)));
    };
    refreshOffline();
    window.addEventListener("cee-offline-sync-updated", refreshOffline);
    window.addEventListener("storage", refreshOffline);
    return () => {
      window.removeEventListener("cee-offline-sync-updated", refreshOffline);
      window.removeEventListener("storage", refreshOffline);
    };
  }, []);

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.chapters.filter((ch) => {
      if (activeSection !== "all" && ch.mecSection !== activeSection) {
        return false;
      }
      if (
        statusFilter === "in_progress" &&
        (ch.percentComplete <= 0 || ch.percentComplete >= 100)
      ) {
        return false;
      }
      if (statusFilter === "completed" && ch.percentComplete < 100) {
        return false;
      }
      if (statusFilter === "bookmarked" && ch.bookmarkCount === 0) {
        return false;
      }
      if (q) {
        const hay =
          `${ch.chapterTitle} ${ch.noteTitle} ${ch.summaryIntro} ${ch.subjectTitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.chapters, activeSection, statusFilter, searchQuery]);

  const countsBySection = useMemo(() => {
    const counts: Record<string, number> = { all: data.chapters.length };
    for (const ch of data.chapters) {
      if (ch.mecSection) {
        counts[ch.mecSection] = (counts[ch.mecSection] ?? 0) + 1;
      }
    }
    return counts;
  }, [data.chapters]);

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200">
              <BookOpen className="h-3.5 w-3.5" />
              MEC Chapter Summaries
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Smart Notes &amp; One-Page Revision Sheets
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Review all <strong>{data.totalChaptersWithNotes} official MEC chapters</strong>{" "}
              with structured key takeaways, comparison tables, formulas, and one-page revision sheets.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-xl sm:text-2xl font-bold tabular-nums">
                {data.totalChaptersWithNotes}
              </p>
              <p className="text-[11px] font-medium text-slate-200">MEC Chapters</p>
            </div>
            <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-xl sm:text-2xl font-bold tabular-nums">
                {data.completedChaptersCount}
              </p>
              <p className="text-[11px] font-medium text-slate-200">Completed</p>
            </div>
            <div className="rounded-lg bg-white/10 border border-white/15 px-4 py-3 text-center">
              <p className="text-xl sm:text-2xl font-bold tabular-nums">
                {data.totalBookmarksCount}
              </p>
              <p className="text-[11px] font-medium text-slate-200">Bookmarks</p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/syllabus"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <Compass className="h-3.5 w-3.5" />
            Official Micro-Syllabus
          </Link>
          <Link
            href="/dashboard/revision"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <BookOpenCheck className="h-3.5 w-3.5" />
            D1–D30 Flashcard Deck
          </Link>
          <Link
            href="/offline"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold transition-colors"
          >
            <HardDriveDownload className="h-3.5 w-3.5" />
            Offline Vault ({offlineSlugs.size})
          </Link>
        </div>
      </section>

      {/* Continue Reading Banner */}
      {data.continueReading && (
        <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-xs">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] px-2 py-0.5 text-[11px] font-semibold text-[#155742] dark:text-emerald-300">
                {data.continueReading.lastReadAt ? "Continue Reading" : "Recommended Start"}
              </span>
              {data.continueReading.mecSection && (
                <span
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-bold uppercase ${SECTION_COLORS[data.continueReading.mecSection]}`}
                >
                  {data.continueReading.mecSection} •{" "}
                  {data.continueReading.mecWeightageQuestions} MEC Qs
                </span>
              )}
            </div>
            <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white truncate">
              {data.continueReading.chapterTitle}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
              {data.continueReading.summaryIntro}
            </p>
            <div className="flex items-center gap-3 pt-1">
              <div className="w-40 h-1.5 rounded-full bg-[#ECEAE4] dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1B6B52] dark:bg-emerald-400"
                  style={{ width: `${data.continueReading.percentComplete}%` }}
                />
              </div>
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                {data.continueReading.percentComplete}% read
              </span>
            </div>
          </div>

          <Link
            href={`/dashboard/notes/${data.continueReading.chapterSlug}`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shrink-0 transition-opacity"
          >
            {data.continueReading.lastReadAt ? "Resume Notes" : "Start Reading"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      {/* Filter & Search Bar */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 space-y-4">
        <div className="flex flex-wrap gap-2">
          {SECTION_TABS.map((tab) => {
            const active = activeSection === tab.id;
            const count = countsBySection[tab.id] ?? 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
                    : "bg-[#F3F1EC] text-slate-700 hover:bg-[#EAE7DF] dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {count} · {tab.badge}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chapter, formula, reaction, or topic..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "All" },
                { id: "in_progress", label: "In Progress" },
                { id: "completed", label: "Completed" },
                { id: "bookmarked", label: "Bookmarked" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  statusFilter === f.id
                    ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Chapters Grid */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <FileText className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
            No matching Smart Notes found
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Try clearing your search or switching subject/status filters.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredChapters.map((ch) => (
            <ChapterSmartNoteCard
              key={ch.chapterId}
              chapter={ch}
              isOfflineSaved={offlineSlugs.has(ch.chapterSlug)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ChapterSmartNoteCard({
  chapter,
  isOfflineSaved,
}: {
  chapter: SmartNoteHubChapterItem;
  isOfflineSaved: boolean;
}) {
  const secColor = chapter.mecSection
    ? SECTION_COLORS[chapter.mecSection]
    : "bg-slate-100 text-slate-700 border-slate-200";
  const visualMeta = getSubjectVisualMeta(
    chapter.mecSection ?? chapter.subjectTitle
  );
  const SubIcon = visualMeta.icon;

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border border-[#E5E2DA] dark:border-slate-800 border-t-[3px] ${visualMeta.topBorderClass} bg-white dark:bg-[#121C2B] p-5 shadow-xs hover:border-[#0F294A]/40 dark:hover:border-slate-600 transition-colors`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`h-7 w-7 rounded-lg inline-flex items-center justify-center shrink-0 ${visualMeta.iconBoxClass}`}
              aria-hidden="true"
            >
              <SubIcon className="h-3.5 w-3.5" />
            </span>
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${secColor}`}
            >
              {chapter.mecSection ?? chapter.subjectTitle}
            </span>
            <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-slate-700 dark:text-slate-300">
              {chapter.mecWeightageQuestions} MEC Qs
            </span>
            {isOfflineSaved && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                <HardDriveDownload className="h-3 w-3" />
                Offline
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
            {chapter.bookmarkCount > 0 && (
              <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-bold">
                <Bookmark className="h-3.5 w-3.5 fill-current" />
                {chapter.bookmarkCount}
              </span>
            )}
            <CircularProgressRing
              percent={chapter.percentComplete}
              size={34}
              strokeWidth={3.5}
              accentColor={chapter.percentComplete >= 100 ? "#10B981" : visualMeta.accentHex}
              label={`${chapter.percentComplete}%`}
            />
          </div>
        </div>

        <div>
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white leading-snug">
            {chapter.chapterTitle}
          </h3>
          <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {chapter.summaryIntro}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {chapter.estimatedReadingMinutes} min
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" />
            {chapter.totalSections} sections
          </span>
          <span className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-blue-400">
            <FlaskConical className="h-3.5 w-3.5" />
            {chapter.mcqCount} MCQs{chapter.pyqCount > 0 ? ` (${chapter.pyqCount} PYQs)` : ""}
          </span>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                chapter.percentComplete >= 100 ? "bg-emerald-500" : "bg-[#1D4ED8]"
              }`}
              style={{ width: `${chapter.percentComplete}%` }}
            />
          </div>
          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
            {chapter.percentComplete}%
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/dashboard/notes/${chapter.chapterSlug}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] hover:opacity-95 dark:bg-[#1B6B52] px-3 py-2 text-xs font-semibold text-white transition-opacity"
          >
            <span>{chapter.percentComplete > 0 ? "Continue Notes" : "Open Smart Notes"}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href={`/dashboard/practice?chapterId=${chapter.chapterId}`}
            className="inline-flex items-center justify-center rounded-lg border border-[#E5E2DA] dark:border-slate-700 hover:bg-[#FAF9F6] dark:hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 transition-colors"
            title="Practice Chapter MCQs"
          >
            MCQs
          </Link>
        </div>
      </div>
    </article>
  );
}
