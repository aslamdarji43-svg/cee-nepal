"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Eye,
  FileCheck2,
  FlaskConical,
  Highlighter,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Menu,
  Network,
  NotebookPen,
  Printer,
  RotateCw,
  Search,
  ShieldAlert,
  Sigma,
  Sparkles,
  Type,
  X,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import { ReportContentErrorButton } from "@/components/ui/ReportContentErrorButton";
import { NoteBlockRenderer } from "./NoteBlockRenderer";
import { SaveOfflineChapterButton } from "./SaveOfflineChapterButton";
import { ChapterIntroductionBanner } from "./ChapterIntroductionBanner";
import { SubjectFocusCallout } from "./SubjectFocusCallout";
import { ExamFocusSection } from "./ExamFocusSection";
import { QuickRevisionSheet } from "./QuickRevisionSheet";
import { ChapterPracticeHub } from "./ChapterPracticeHub";
import { MindMapViewer } from "@/components/visual/MindMapViewer";
import { ConceptPostcardGrid } from "@/components/visual/ConceptPostcardGrid";
import { FormulaSheetPanel } from "@/components/visual/FormulaSheetPanel";
import { InteractiveFlashcardDeck } from "@/components/visual/InteractiveFlashcardDeck";
import { ComparisonAndFlowPanel } from "@/components/visual/ComparisonAndFlowPanel";
import { AnimatedMotionGraphsLab } from "@/components/visual/AnimatedMotionGraphsLab";
import { buildChapterVisualToolkit } from "@/lib/learning/visual-synthesizer";
import { enqueueProgressSync } from "@/lib/pwa/offline-vault";
import {
  saveFlashcardToRevisionDeckAction,
  saveSmartNoteProgressAction,
  toggleSmartNoteBookmarkAction,
} from "@/app/dashboard/notes/actions";
import { upsertStudentVisualInteractionAction } from "@/app/dashboard/notes/visual-actions";
import type { ChapterSmartNoteDetailData } from "@/lib/learning/smart-notes";
import type { FlashcardBlock, SmartNoteSectionRecord } from "@/types/smart-notes";
import type {
  MindMapNode,
  StudentVisualInteractionRecord,
  UnifiedChapterVisualToolkit,
  VisualResourceType,
} from "@/types/visual-learning";

type SmartNoteViewMode =
  | "focus"
  | "all"
  | "mind_map"
  | "concept_cards"
  | "formula_sheet"
  | "diagrams"
  | "comparisons"
  | "flowcharts"
  | "visual_lab"
  | "flashcards"
  | "mnemonics"
  | "facts"
  | "traps"
  | "exam_focus"
  | "revision"
  | "practice"
  | "graphs_lab";

const VALID_INITIAL_TABS = new Set<SmartNoteViewMode>([
  "focus",
  "all",
  "mind_map",
  "concept_cards",
  "formula_sheet",
  "diagrams",
  "comparisons",
  "flowcharts",
  "visual_lab",
  "flashcards",
  "mnemonics",
  "facts",
  "traps",
  "exam_focus",
  "revision",
  "practice",
  "graphs_lab",
]);

interface ChapterSmartNotesReaderProps {
  data: ChapterSmartNoteDetailData;
  visualToolkit?: UnifiedChapterVisualToolkit;
  initialTab?: string;
  initialSectionId?: string;
}

const SECTION_TYPE_META: Record<
  SmartNoteSectionRecord["section_type"],
  { label: string; badgeClass: string }
> = {
  overview: {
    label: "Overview",
    badgeClass:
      "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  concept: {
    label: "Concept",
    badgeClass:
      "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300",
  },
  visual: {
    label: "Visual & Diagram",
    badgeClass:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  numerical: {
    label: "Worked Numericals",
    badgeClass:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  exam_facts: {
    label: "MEC Exam Facts",
    badgeClass:
      "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  revision: {
    label: "Quick Revision",
    badgeClass:
      "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300",
  },
  reasoning: {
    label: "Reasoning Strategy",
    badgeClass:
      "bg-orange-50 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300",
  },
};

export function ChapterSmartNotesReader({
  data,
  visualToolkit: providedToolkit,
  initialTab,
  initialSectionId,
}: ChapterSmartNotesReaderProps) {
  const {
    chapter,
    chapterNote,
    sections,
    microNodes,
    progress,
    bookmarks: initialBookmarks,
    mcqSummary,
    chapterExams,
    prevChapter,
    nextChapter,
  } = data;

  const fallbackToolkit = useMemo(
    () =>
      buildChapterVisualToolkit({
        chapterId: chapter.id,
        chapterSlug: chapter.slug,
        chapterTitle: chapter.title,
        subjectId: chapter.subject_id,
        mecSection: chapter.mec_section,
        chapterNote,
        sections,
        microTopics: microNodes
          .filter((n) => n.node_level === "topic")
          .map((n) => ({ id: n.id, title: n.title, mcqCount: n.mcqCount })),
        explicitResources: [],
        interactions: [],
      }),
    [chapter, chapterNote, sections, microNodes]
  );

  const toolkit = providedToolkit ?? fallbackToolkit;

  const [visualInteractions, setVisualInteractions] = useState<
    Record<string, StudentVisualInteractionRecord>
  >(() => toolkit.interactionsByKey);

  const matchedInitialIdx = initialSectionId
    ? sections.findIndex((s) => s.id === initialSectionId)
    : -1;
  const foundLastIdx = progress?.last_section_id
    ? sections.findIndex((s) => s.id === progress.last_section_id)
    : -1;
  const [activeIndex, setActiveIndex] = useState(
    matchedInitialIdx >= 0 ? matchedInitialIdx : foundLastIdx >= 0 ? foundLastIdx : 0
  );
  const [viewMode, setViewMode] = useState<SmartNoteViewMode>(() => {
    const candidate = (initialTab ?? "").toLowerCase() as SmartNoteViewMode;
    return VALID_INITIAL_TABS.has(candidate) ? candidate : "focus";
  });

  useEffect(() => {
    if (!initialSectionId) return;
    const el = document.getElementById(`section-${initialSectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [initialSectionId]);
  const [collapsedSectionIds, setCollapsedSectionIds] = useState<Set<string>>(
    () => new Set()
  );
  const [fontSize, setFontSize] = useState<"sm" | "md" | "lg">(
    progress?.font_size_pref ?? "md"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileNavOpen]);

  const [completedSectionIds, setCompletedSectionIds] = useState<string[]>(
    progress?.completed_section_ids ?? []
  );
  const [completedCheckIds, setCompletedCheckIds] = useState<string[]>(
    progress?.completed_check_ids ?? []
  );
  const [weakCheckIds, setWeakCheckIds] = useState<string[]>(
    progress?.weak_check_ids ?? []
  );
  const [highlightedBlockKeys, setHighlightedBlockKeys] = useState<string[]>(
    progress?.highlighted_block_keys ?? []
  );
  const [chapterPersonalNote, setChapterPersonalNote] = useState<string>(
    progress?.chapter_personal_note ?? ""
  );
  const [bookmarksMap, setBookmarksMap] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const b of initialBookmarks) {
      map[b.section_id] = b.personal_note ?? "";
    }
    return map;
  });
  const [editingNoteSectionId, setEditingNoteSectionId] = useState<string | null>(
    null
  );
  const [noteDraft, setNoteDraft] = useState("");
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const completedSectionSet = useMemo(
    () => new Set(completedSectionIds),
    [completedSectionIds]
  );
  const completedCheckSet = useMemo(
    () => new Set(completedCheckIds),
    [completedCheckIds]
  );
  const weakCheckSet = useMemo(() => new Set(weakCheckIds), [weakCheckIds]);
  const highlightedBlockSet = useMemo(
    () => new Set(highlightedBlockKeys),
    [highlightedBlockKeys]
  );

  const totalKnowledgeChecks = useMemo(
    () =>
      sections.reduce(
        (acc, sec) =>
          acc + sec.content_blocks.filter((b) => b.type === "knowledge_check").length,
        0
      ),
    [sections]
  );

  const percentComplete =
    sections.length === 0
      ? 0
      : Math.min(
          100,
          Math.round((completedSectionIds.length / sections.length) * 100)
        );

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((sec) => {
      const serialized = JSON.stringify(sec.content_blocks).toLowerCase();
      return (
        sec.title.toLowerCase().includes(q) ||
        sec.subtitle.toLowerCase().includes(q) ||
        sec.short_summary.toLowerCase().includes(q) ||
        serialized.includes(q)
      );
    });
  }, [sections, searchQuery]);

  const currentSection =
    filteredSections[Math.min(activeIndex, Math.max(0, filteredSections.length - 1))] ??
    null;

  const fontClass =
    fontSize === "sm"
      ? "text-[13px] leading-relaxed"
      : fontSize === "lg"
      ? "text-base sm:text-[17px] leading-relaxed"
      : "text-sm sm:text-[15px] leading-relaxed";

  const persistProgress = (
    nextSections: string[],
    nextChecks: string[],
    targetSectionId: string | null,
    nextFont: "sm" | "md" | "lg" = fontSize,
    nextWeakChecks: string[] = weakCheckIds,
    nextHighlights: string[] = highlightedBlockKeys,
    nextChapterNote: string = chapterPersonalNote
  ) => {
    const payload = {
      chapterId: chapter.id,
      lastSectionId: targetSectionId,
      completedSectionIds: nextSections,
      completedCheckIds: nextChecks,
      weakCheckIds: nextWeakChecks,
      highlightedBlockKeys: nextHighlights,
      chapterPersonalNote: nextChapterNote,
      totalSectionsCount: sections.length,
      fontSizePref: nextFont,
    };

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      enqueueProgressSync({
        ...payload,
        chapterSlug: chapter.slug,
      });
      setStatusBanner(
        "Offline mode: progress saved locally and queued to sync when online."
      );
      return;
    }

    startTransition(async () => {
      try {
        const res = await saveSmartNoteProgressAction(payload);
        if (!res.ok && res.error) {
          setStatusBanner(res.error);
        }
      } catch {
        enqueueProgressSync({
          ...payload,
          chapterSlug: chapter.slug,
        });
        setStatusBanner(
          "Connection interrupted: progress queued locally and will sync when back online."
        );
      }
    });
  };

  const handleToggleSectionComplete = (sectionId: string) => {
    const exists = completedSectionSet.has(sectionId);
    const updated = exists
      ? completedSectionIds.filter((id) => id !== sectionId)
      : [...completedSectionIds, sectionId];
    setCompletedSectionIds(updated);
    persistProgress(updated, completedCheckIds, sectionId);
  };

  const handleCheckSolved = (checkId: string, isCorrect = true) => {
    let updatedChecks = completedCheckIds;
    let updatedWeak = weakCheckIds;

    if (isCorrect) {
      if (!completedCheckSet.has(checkId)) {
        updatedChecks = [...completedCheckIds, checkId];
      }
      updatedWeak = weakCheckIds.filter((id) => id !== checkId);
    } else {
      if (!weakCheckSet.has(checkId)) {
        updatedWeak = [...weakCheckIds, checkId];
        setStatusBanner("Concept flagged in your Weak Concepts checklist below for revision.");
      }
    }

    setCompletedCheckIds(updatedChecks);
    setWeakCheckIds(updatedWeak);
    persistProgress(
      completedSectionIds,
      updatedChecks,
      currentSection?.id ?? null,
      fontSize,
      updatedWeak
    );
  };

  const handleToggleHighlight = (blockKey: string) => {
    const exists = highlightedBlockSet.has(blockKey);
    const updated = exists
      ? highlightedBlockKeys.filter((k) => k !== blockKey)
      : [...highlightedBlockKeys, blockKey];
    setHighlightedBlockKeys(updated);
    persistProgress(
      completedSectionIds,
      completedCheckIds,
      currentSection?.id ?? null,
      fontSize,
      weakCheckIds,
      updated
    );
  };

  const handleSaveChapterPersonalNote = () => {
    persistProgress(
      completedSectionIds,
      completedCheckIds,
      currentSection?.id ?? null,
      fontSize,
      weakCheckIds,
      highlightedBlockKeys,
      chapterPersonalNote
    );
    setStatusBanner("Personal chapter notes saved.");
  };

  const handleSelectSection = (idx: number, sectionId: string) => {
    setActiveIndex(idx);
    setViewMode("focus");
    setMobileNavOpen(false);
    persistProgress(completedSectionIds, completedCheckIds, sectionId);
  };

  const handleFontChange = (size: "sm" | "md" | "lg") => {
    setFontSize(size);
    persistProgress(
      completedSectionIds,
      completedCheckIds,
      currentSection?.id ?? null,
      size
    );
  };

  const handleBookmarkClick = (sectionId: string) => {
    const isBookmarked = sectionId in bookmarksMap;
    if (isBookmarked) {
      setEditingNoteSectionId(
        editingNoteSectionId === sectionId ? null : sectionId
      );
      setNoteDraft(bookmarksMap[sectionId] ?? "");
      return;
    }

    startTransition(async () => {
      const res = await toggleSmartNoteBookmarkAction({
        chapterId: chapter.id,
        sectionId,
        personalNote: "",
      });
      if (res.ok) {
        setBookmarksMap((prev) => ({ ...prev, [sectionId]: "" }));
        setEditingNoteSectionId(sectionId);
        setNoteDraft("");
        setStatusBanner("Section bookmarked! Add an optional quick note below.");
      }
    });
  };

  const handleSaveBookmarkNote = (sectionId: string) => {
    startTransition(async () => {
      const res = await toggleSmartNoteBookmarkAction({
        chapterId: chapter.id,
        sectionId,
        personalNote: noteDraft,
      });
      if (res.ok) {
        setBookmarksMap((prev) => ({ ...prev, [sectionId]: noteDraft }));
        setEditingNoteSectionId(null);
        setStatusBanner("Bookmark note saved.");
      }
    });
  };

  const handleRemoveBookmark = (sectionId: string) => {
    startTransition(async () => {
      const res = await toggleSmartNoteBookmarkAction({
        chapterId: chapter.id,
        sectionId,
        remove: true,
      });
      if (res.ok) {
        setBookmarksMap((prev) => {
          const next = { ...prev };
          delete next[sectionId];
          return next;
        });
        setEditingNoteSectionId(null);
        setStatusBanner("Bookmark removed.");
      }
    });
  };

  const handleSaveFlashcard = async (card: FlashcardBlock) => {
    const res = await saveFlashcardToRevisionDeckAction({
      pathwayId: chapter.pathway_id,
      subjectId: chapter.subject_id,
      chapterId: chapter.id,
      frontPrompt: card.front,
      backAnswer: card.back,
      formulaHint: card.hint ?? null,
    });
    if (res.ok) {
      setStatusBanner(
        res.alreadyExists
          ? "Flashcard is already in your D1–D30 Smart Revision deck."
          : "Added flashcard to your D1–D30 Smart Revision deck!"
      );
    }
  };

  const handleVisualInteraction = (input: {
    resourceKey: string;
    resourceType: VisualResourceType;
    resourceTitle: string;
    isBookmarked?: boolean;
    isCompleted?: boolean;
    confidenceRating?: "easy" | "medium" | "hard";
    tabSuffix?: string;
  }) => {
    const prev = visualInteractions[input.resourceKey];
    const nextBookmarked =
      typeof input.isBookmarked === "boolean"
        ? input.isBookmarked
        : Boolean(prev?.is_bookmarked);
    const nextCompleted =
      typeof input.isCompleted === "boolean"
        ? input.isCompleted
        : Boolean(prev?.is_completed);
    const nextConfidence =
      input.confidenceRating !== undefined
        ? input.confidenceRating
        : (prev?.confidence_rating ?? null);
    const href = `/dashboard/notes/${chapter.slug}${input.tabSuffix ? `?tab=${input.tabSuffix}` : ""}`;

    setVisualInteractions((curr) => ({
      ...curr,
      [input.resourceKey]: {
        id: prev?.id ?? input.resourceKey,
        user_id: prev?.user_id ?? "",
        chapter_id: chapter.id,
        subject_id: chapter.subject_id,
        resource_key: input.resourceKey,
        resource_type: input.resourceType,
        resource_title: input.resourceTitle,
        resource_href: href,
        is_bookmarked: nextBookmarked,
        is_completed: nextCompleted,
        confidence_rating: nextConfidence,
        last_viewed_at: new Date().toISOString(),
        created_at: prev?.created_at ?? new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    }));

    startTransition(async () => {
      await upsertStudentVisualInteractionAction({
        chapterId: chapter.id,
        subjectId: chapter.subject_id,
        resourceKey: input.resourceKey,
        resourceType: input.resourceType,
        resourceTitle: input.resourceTitle,
        resourceHref: href,
        isBookmarked: nextBookmarked,
        isCompleted: nextCompleted,
        confidenceRating: nextConfidence,
      });
    });
  };

  const handleMindMapNavigate = (node: MindMapNode) => {
    if (node.targetSectionId) {
      const idx = sections.findIndex((s) => s.id === node.targetSectionId);
      if (idx >= 0) {
        setSearchQuery("");
        setActiveIndex(idx);
        setViewMode("focus");
        return;
      }
    }
    if (node.targetTab === "formulas" && toolkit.hasFormulaSheet) {
      setViewMode("formula_sheet");
    } else if (node.targetTab === "visuals") {
      setViewMode("visual_lab");
    } else if (node.targetTab === "quick") {
      setViewMode("revision");
    } else {
      setViewMode("focus");
    }
  };

  if (!chapterNote) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center space-y-4">
        <BookOpen className="h-10 w-10 text-slate-400 mx-auto" />
        <h1 className="font-display text-xl font-bold text-[#0F294A] dark:text-white">
          {chapter.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
          Smart Notes for this chapter are currently in draft review or not yet
          published. You can still practice published MCQs right away.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/notes"
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-4 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
          >
            Back to Smart Notes
          </Link>
          <Link
            href={`/dashboard/practice?chapterId=${chapter.id}`}
            className="rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white"
          >
            Practice Chapter MCQs
          </Link>
        </div>
      </div>
    );
  }

  const onePage = chapterNote.one_page_revision;
  const topicMicroNodes = microNodes.filter((n) => n.node_level === "topic");

  return (
    <div className="space-y-5">
      {/* Sticky Top Control Bar */}
      <div className="sticky top-0 z-20 -mx-2 px-2 py-2.5 bg-[#FAF9F6] dark:bg-[#0B121D] border-b border-[#E5E2DA] dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <Link
              href="/dashboard/notes"
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">All Notes</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              <Menu className="h-3.5 w-3.5" />
              Topics ({sections.length})
            </button>

            <span className="rounded-md bg-[#0F294A] px-2.5 py-1 text-[11px] font-semibold text-white uppercase tracking-wider shrink-0">
              {chapter.mec_section} • {chapter.mec_weightage_questions} Qs
            </span>
          </div>

          {/* Reading Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Progress pill */}
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5">
              <div className="w-16 sm:w-24 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    percentComplete >= 100 ? "bg-emerald-500" : "bg-[#1D4ED8]"
                  }`}
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <span className="text-[11px] font-extrabold text-[#0B1F3A] dark:text-white">
                {percentComplete}%
              </span>
            </div>

            {/* Smart Notes 2.0: 13 Dedicated Revision Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 p-1 print:hidden">
              <button
                type="button"
                onClick={() => setViewMode("focus")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "focus" || viewMode === "all"
                    ? "bg-[#0F294A] text-white"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                Chapter Summary
              </button>
              {viewMode === "focus" && (
                <button
                  type="button"
                  onClick={() => setViewMode("all")}
                  className="rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  All ({sections.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode("revision")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "revision"
                    ? "bg-amber-600 text-white"
                    : "text-amber-800 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800"
                }`}
                title="One-page overview, formulas, definitions, traps"
              >
                <FileCheck2 className="h-3 w-3" />
                1-Page Revision
              </button>
              <button
                type="button"
                onClick={() => setViewMode("mind_map")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "mind_map"
                    ? "bg-[#1B6B52] text-white"
                    : "text-[#155742] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800"
                }`}
              >
                <Network className="h-3 w-3" />
                Mind Map
              </button>
              {toolkit.conceptPostcards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("concept_cards")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "concept_cards"
                      ? "bg-[#0F294A] text-white dark:bg-blue-700"
                      : "text-[#0F294A] dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  Visual Postcards ({toolkit.conceptPostcards.length})
                </button>
              )}
              {toolkit.hasFormulaSheet && (
                <button
                  type="button"
                  onClick={() => setViewMode("formula_sheet")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "formula_sheet"
                      ? "bg-indigo-700 text-white"
                      : "text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <Sigma className="h-3 w-3" />
                  Formula Sheets ({toolkit.formulas.length})
                </button>
              )}
              {toolkit.diagrams.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("diagrams")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "diagrams"
                      ? "bg-[#1B6B52] text-white"
                      : "text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800"
                  }`}
                >
                  <ImageIcon className="h-3 w-3" />
                  Diagrams ({toolkit.diagrams.length})
                </button>
              )}
              {toolkit.comparisons.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("comparisons")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "comparisons"
                      ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
                      : "text-[#0F294A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Comparisons ({toolkit.comparisons.length})
                </button>
              )}
              {toolkit.flowcharts.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("flowcharts")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "flowcharts"
                      ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
                      : "text-[#0F294A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Flowcharts ({toolkit.flowcharts.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode("graphs_lab")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "graphs_lab"
                    ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
                    : "text-[#0F294A] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800"
                }`}
              >
                Graphs &amp; Animations
              </button>
              {toolkit.flashcards.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("flashcards")}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    viewMode === "flashcards"
                      ? "bg-[#0F294A] text-white dark:bg-emerald-700"
                      : "text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <RotateCw className="h-3 w-3" />
                  Flashcards ({toolkit.flashcards.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode("mnemonics")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "mnemonics"
                    ? "bg-sky-700 text-white"
                    : "text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-slate-800"
                }`}
              >
                Mnemonics
              </button>
              <button
                type="button"
                onClick={() => setViewMode("facts")}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "facts"
                    ? "bg-[#1B6B52] text-white"
                    : "text-[#155742] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800"
                }`}
              >
                Important Facts
              </button>
              <button
                type="button"
                onClick={() => setViewMode("traps")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "traps"
                    ? "bg-rose-700 text-white"
                    : "text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-slate-800"
                }`}
              >
                <ShieldAlert className="h-3 w-3" />
                Exam Traps
              </button>
              <button
                type="button"
                onClick={() => setViewMode("practice")}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  viewMode === "practice"
                    ? "bg-[#1B6B52] text-white"
                    : "text-[#155742] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800"
                }`}
              >
                <FlaskConical className="h-3 w-3" />
                Practice ({mcqSummary.totalMcqs})
              </button>
            </div>

            <SaveOfflineChapterButton detail={data} />

            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
              className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 print:hidden"
              title="Print chapter notes or save as PDF"
            >
              <Printer className="h-3.5 w-3.5" />
              Print / PDF
            </button>

            <ReportContentErrorButton
              resourceLabel={`${chapter.title} Smart Notes`}
              contextRef={`smart_note:${chapter.slug}`}
            />

            {/* Font size switcher */}
            <div className="inline-flex items-center gap-0.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5">
              <Type className="h-3 w-3 text-slate-400 mr-1" />
              {(["sm", "md", "lg"] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleFontChange(sz)}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-bold uppercase ${
                    fontSize === sz
                      ? "bg-[#0B1F3A] text-white dark:bg-blue-600"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {sz === "sm" ? "A-" : sz === "md" ? "A" : "A+"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {statusBanner && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-blue-200 flex items-center justify-between gap-2">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-slate-500 hover:text-slate-800"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 1. Chapter Introduction & MEC Micro-Syllabus Mapping */}
      <ChapterIntroductionBanner data={data} />

      {/* 4. Subject-Specific Content Strip */}
      <SubjectFocusCallout
        mecSection={chapter.mec_section}
        sections={sections}
        onOpenVisualLab={() => setViewMode("visual_lab")}
        onOpenRevision={() => setViewMode("revision")}
      />

      {/* VIEW LENSES: MIND MAP / CONCEPT CARDS / FORMULA SHEET / DIAGRAMS & FLOW / ACTIVE RECALL / EXAM FOCUS / REVISION / PRACTICE */}
      {viewMode === "mind_map" ? (
        <MindMapViewer
          items={toolkit.mindMaps}
          onNavigateNode={handleMindMapNavigate}
        />
      ) : viewMode === "concept_cards" ? (
        <ConceptPostcardGrid
          chapterId={chapter.id}
          items={toolkit.conceptPostcards}
          interactionsByKey={visualInteractions}
          isAuthenticated={true}
          onToggleBookmark={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isBookmarked: !visualInteractions[item.resourceKey]?.is_bookmarked,
              tabSuffix: "concept_cards",
            })
          }
          onToggleComplete={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isCompleted: !visualInteractions[item.resourceKey]?.is_completed,
              tabSuffix: "concept_cards",
            })
          }
        />
      ) : viewMode === "formula_sheet" ? (
        <FormulaSheetPanel
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          formulas={toolkit.formulas}
          interactionsByKey={visualInteractions}
          isAuthenticated={true}
          onToggleBookmark={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isBookmarked: !visualInteractions[item.resourceKey]?.is_bookmarked,
              tabSuffix: "formula_sheet",
            })
          }
          onToggleComplete={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isCompleted: !visualInteractions[item.resourceKey]?.is_completed,
              tabSuffix: "formula_sheet",
            })
          }
        />
      ) : viewMode === "flashcards" ? (
        <InteractiveFlashcardDeck
          cards={toolkit.flashcards}
          interactionsByKey={visualInteractions}
          isAuthenticated={true}
          onRateConfidence={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "flashcard",
              resourceTitle: item.title,
              confidenceRating: item.confidence,
              isCompleted: true,
              tabSuffix: "flashcards",
            })
          }
          onToggleBookmark={(item) =>
            handleVisualInteraction({
              resourceKey: item.resourceKey,
              resourceType: "flashcard",
              resourceTitle: item.title,
              isBookmarked: !visualInteractions[item.resourceKey]?.is_bookmarked,
              tabSuffix: "flashcards",
            })
          }
          onSaveToRevisionDeck={async (card) => {
            await handleSaveFlashcard({
              type: "flashcard",
              id: card.front.slice(0, 24),
              front: card.front,
              back: card.back,
              hint: card.hint,
            });
          }}
        />
      ) : viewMode === "visual_lab" ||
        viewMode === "diagrams" ||
        viewMode === "comparisons" ||
        viewMode === "flowcharts" ? (
        <ComparisonAndFlowPanel
          diagrams={toolkit.diagrams}
          flowcharts={toolkit.flowcharts}
          comparisons={toolkit.comparisons}
          filterSection={
            viewMode === "diagrams" ||
            viewMode === "comparisons" ||
            viewMode === "flowcharts"
              ? viewMode
              : "all"
          }
        />
      ) : viewMode === "graphs_lab" ? (
        <AnimatedMotionGraphsLab
          defaultScenario={
            chapter.mec_section === "chemistry" ? "first_order" : "accelerate"
          }
        />
      ) : viewMode === "mnemonics" ? (() => {
        const blockMnemonics = sections.flatMap((sec) =>
          sec.content_blocks
            .map((blk, bIdx) => ({ blk, sec, key: `${sec.id}:${bIdx}` }))
            .filter(({ blk }) => blk.type === "mnemonic")
        );
        const revMnemonics = onePage.mnemonics ?? [];
        return (
          <section className="space-y-4">
            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
                  Mnemonics &amp; Memory Library — {chapter.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Scientifically accurate recall hooks mapped to chapter topics.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("focus")}
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Back to Summary
              </button>
            </div>

            {blockMnemonics.length === 0 && revMnemonics.length === 0 ? (
              <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
                No dedicated mnemonics are published for this chapter yet.
              </div>
            ) : (
              <div className="space-y-4">
                {revMnemonics.length > 0 && (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {revMnemonics.map((m, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/25 p-4 space-y-1.5"
                      >
                        <p className="text-xs font-bold text-sky-900 dark:text-sky-200">{m.title}</p>
                        <p className="text-sm font-extrabold text-[#1D4ED8] dark:text-blue-300">
                          &ldquo;<MathText text={m.hook} />&rdquo;
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          <MathText text={m.meaning} />
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                {blockMnemonics.map(({ blk, key }) => (
                  <NoteBlockRenderer
                    key={key}
                    block={blk}
                    blockKey={key}
                    isHighlighted={highlightedBlockSet.has(key)}
                    onToggleHighlight={handleToggleHighlight}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })() : viewMode === "facts" ? (() => {
        const factItems = sections.flatMap((sec) =>
          sec.content_blocks
            .map((blk, bIdx) => ({ blk, key: `${sec.id}:${bIdx}` }))
            .filter(
              ({ blk }) =>
                blk.type === "exam_fact" &&
                (blk.category === "fact" || blk.category === "value")
            )
        );
        return (
          <section className="space-y-4">
            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
                  High-Yield MEC Facts &amp; Constants ({factItems.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Direct factual takeaways and SI constants verified for {chapter.title}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("focus")}
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Back to Summary
              </button>
            </div>
            {factItems.length === 0 ? (
              <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
                High-yield facts are summarized inside the Chapter Summary and 1-Page Revision tabs.
              </div>
            ) : (
              <div className="space-y-4">
                {factItems.map(({ blk, key }) => (
                  <NoteBlockRenderer
                    key={key}
                    block={blk}
                    blockKey={key}
                    isHighlighted={highlightedBlockSet.has(key)}
                    onToggleHighlight={handleToggleHighlight}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })() : viewMode === "traps" ? (() => {
        const trapItems = sections.flatMap((sec) =>
          sec.content_blocks
            .map((blk, bIdx) => ({ blk, key: `${sec.id}:${bIdx}` }))
            .filter(
              ({ blk }) =>
                blk.type === "exam_fact" &&
                (blk.category === "trap" || blk.category === "confusion")
            )
        );
        return (
          <section className="space-y-4">
            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
                  Common Exam Traps &amp; Confusions ({trapItems.length})
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Distinctions where CEE candidates frequently lose negative marks.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("exam_focus")}
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Full Exam Focus View →
              </button>
            </div>
            {trapItems.length === 0 ? (
              <ExamFocusSection
                chapterTitle={chapter.title}
                chapterId={chapter.id}
                sections={sections}
                microNodes={microNodes}
                highlightedBlockSet={highlightedBlockSet}
                onToggleHighlight={handleToggleHighlight}
                completedCheckSet={completedCheckSet}
                weakCheckSet={weakCheckSet}
                onCheckSolved={handleCheckSolved}
                onSaveFlashcard={handleSaveFlashcard}
                onBackToTopics={() => setViewMode("focus")}
              />
            ) : (
              <div className="space-y-4">
                {trapItems.map(({ blk, key }) => (
                  <NoteBlockRenderer
                    key={key}
                    block={blk}
                    blockKey={key}
                    isHighlighted={highlightedBlockSet.has(key)}
                    onToggleHighlight={handleToggleHighlight}
                  />
                ))}
              </div>
            )}
          </section>
        );
      })() : viewMode === "exam_focus" ? (
        <ExamFocusSection
          chapterTitle={chapter.title}
          chapterId={chapter.id}
          sections={sections}
          microNodes={microNodes}
          highlightedBlockSet={highlightedBlockSet}
          onToggleHighlight={handleToggleHighlight}
          completedCheckSet={completedCheckSet}
          weakCheckSet={weakCheckSet}
          onCheckSolved={handleCheckSolved}
          onSaveFlashcard={handleSaveFlashcard}
          onBackToTopics={() => setViewMode("focus")}
        />
      ) : viewMode === "revision" ? (
        <QuickRevisionSheet
          chapterTitle={chapter.title}
          onePage={onePage}
          sections={sections}
          fontClass={fontClass}
          onSaveFlashcard={handleSaveFlashcard}
          onBackToTopics={() => setViewMode("focus")}
        />
      ) : viewMode === "practice" ? (
        <ChapterPracticeHub
          chapterId={chapter.id}
          chapterTitle={chapter.title}
          totalMcqs={mcqSummary.totalMcqs}
          pyqCount={mcqSummary.pyqCount}
          practiceNonPyqCount={
            mcqSummary.practiceNonPyqCount ??
            Math.max(0, mcqSummary.totalMcqs - mcqSummary.pyqCount)
          }
          chapterExams={chapterExams}
          microNodes={microNodes}
          sections={sections}
          completedCheckSet={completedCheckSet}
          weakCheckSet={weakCheckSet}
          onCheckSolved={handleCheckSolved}
          onBackToTopics={() => setViewMode("focus")}
        />
      ) : (
        /* INTERACTIVE TOPIC READER */
        <div className="grid lg:grid-cols-[275px_minmax(0,1fr)] gap-5 items-start">
          {/* Desktop Sticky Sidebar */}
          <aside className="hidden lg:block sticky top-16 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search in chapter..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-1.5 text-xs text-[#0B1F3A] dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-1">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-1">
                Chapter Sections ({filteredSections.length})
              </p>
              {filteredSections.map((sec, idx) => {
                const isActive = viewMode === "focus" && idx === activeIndex;
                const isDone = completedSectionSet.has(sec.id);
                const isSaved = sec.id in bookmarksMap;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(idx, sec.id)}
                    className={`w-full text-left rounded-xl px-3 py-2 text-xs transition-colors flex items-start gap-2 ${
                      isActive
                        ? "bg-[#0B1F3A] text-white font-bold"
                        : "hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2
                          className={`h-3.5 w-3.5 ${
                            isActive ? "text-emerald-300" : "text-emerald-600"
                          }`}
                        />
                      ) : (
                        <span
                          className={`inline-flex h-3.5 w-3.5 items-center justify-center rounded-full text-[9px] font-bold border ${
                            isActive
                              ? "border-blue-300 text-white"
                              : "border-slate-300 text-slate-500"
                          }`}
                        >
                          {idx + 1}
                        </span>
                      )}
                    </span>
                    <span className="flex-1 line-clamp-2">{sec.title}</span>
                    {isSaved && (
                      <Bookmark
                        className={`h-3 w-3 shrink-0 mt-0.5 fill-current ${
                          isActive ? "text-amber-300" : "text-amber-500"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {(prevChapter || nextChapter) && (
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Switch Chapter
                </p>
                {prevChapter && (
                  <Link
                    href={`/dashboard/notes/${prevChapter.slug}`}
                    className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] truncate"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{prevChapter.title}</span>
                  </Link>
                )}
                {nextChapter && (
                  <Link
                    href={`/dashboard/notes/${nextChapter.slug}`}
                    className="flex items-center justify-between gap-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline truncate"
                  >
                    <span className="truncate">{nextChapter.title}</span>
                    <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                  </Link>
                )}
              </div>
            )}
          </aside>

          {/* Main Content Area */}
          <div className="space-y-6 min-w-0">
            {/* Mobile in-chapter search */}
            <div className="lg:hidden relative">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search topics, terms, formulas in this chapter..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
              />
            </div>

            {viewMode === "all" && filteredSections.length > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs">
                <span className="font-semibold text-slate-600 dark:text-slate-300">
                  Showing all {filteredSections.length} sections ({filteredSections.length - collapsedSectionIds.size} expanded)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setCollapsedSectionIds(new Set())}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-bold text-[#1D4ED8] dark:text-cyan-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Expand All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedSectionIds(
                        new Set(filteredSections.map((s) => s.id))
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Collapse All
                  </button>
                </div>
              </div>
            )}

            {filteredSections.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
                No sections match &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              (viewMode === "all"
                ? filteredSections
                : currentSection
                ? [currentSection]
                : []
              ).map((sec) => {
                const secMeta = SECTION_TYPE_META[sec.section_type];
                const isDone = completedSectionSet.has(sec.id);
                const isBookmarked = sec.id in bookmarksMap;
                const bookmarkNote = bookmarksMap[sec.id] ?? "";
                const linkedMicro = microNodes.find((n) => n.id === sec.micro_node_id);
                const isCollapsed =
                  viewMode === "all" && collapsedSectionIds.has(sec.id);

                return (
                  <article
                    key={sec.id}
                    id={`section-${sec.id}`}
                    className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-7 shadow-sm space-y-5 scroll-mt-20"
                  >
                    {/* Section Header */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-[#EAE7DF] dark:border-slate-800">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-md px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${secMeta.badgeClass}`}
                          >
                            {secMeta.label}
                          </span>
                          {!sec.is_official_mec && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                              <AlertCircle className="h-3 w-3" />
                              Organizational Breakdown
                            </span>
                          )}
                          <span className="text-[11px] font-semibold text-slate-400">
                            ~{sec.estimated_minutes} min
                          </span>
                          {linkedMicro && linkedMicro.mcqCount > 0 && (
                            <span className="rounded-md bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-blue-300">
                              {linkedMicro.mcqCount} Topic MCQs
                            </span>
                          )}
                        </div>

                        <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] dark:text-white">
                          {sec.title}
                        </h2>
                        {sec.subtitle && (
                          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-400">
                            <MathText text={sec.subtitle} />
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {viewMode === "all" && (
                          <button
                            type="button"
                            onClick={() =>
                              setCollapsedSectionIds((prev) => {
                                const next = new Set(prev);
                                if (next.has(sec.id)) next.delete(sec.id);
                                else next.add(sec.id);
                                return next;
                              })
                            }
                            aria-expanded={!isCollapsed}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                          >
                            {isCollapsed ? (
                              <>
                                <ChevronDown className="h-3.5 w-3.5" />
                                Expand
                              </>
                            ) : (
                              <>
                                <ChevronUp className="h-3.5 w-3.5" />
                                Collapse
                              </>
                            )}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleBookmarkClick(sec.id)}
                          disabled={isPending}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                            isBookmarked
                              ? "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                              : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <Bookmark
                            className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`}
                          />
                          {isBookmarked ? "Bookmarked" : "Bookmark"}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleSectionComplete(sec.id)}
                          disabled={isPending}
                          className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                            isDone
                              ? "bg-emerald-600 text-white hover:bg-emerald-700"
                              : "bg-[#0B1F3A] text-white hover:bg-[#1D4ED8] dark:bg-blue-600"
                          }`}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          {isDone ? "Completed" : "Mark Complete"}
                        </button>
                      </div>
                    </div>

                    {!isCollapsed && (
                      <>
                        {/* Bookmark Personal Note Editor */}
                        {isBookmarked &&
                          (editingNoteSectionId === sec.id || bookmarkNote) && (
                            <div className="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-3.5 space-y-2">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                                  My Personal Revision Note
                                </span>
                                <div className="flex gap-2">
                                  {editingNoteSectionId !== sec.id && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingNoteSectionId(sec.id);
                                        setNoteDraft(bookmarkNote);
                                      }}
                                      className="text-[11px] font-bold text-[#1D4ED8] hover:underline"
                                    >
                                      Edit Note
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveBookmark(sec.id)}
                                    className="text-[11px] font-bold text-rose-600 hover:underline"
                                  >
                                    Remove Bookmark
                                  </button>
                                </div>
                              </div>

                              {editingNoteSectionId === sec.id ? (
                                <div className="space-y-2">
                                  <textarea
                                    rows={2}
                                    value={noteDraft}
                                    onChange={(e) => setNoteDraft(e.target.value)}
                                    placeholder="Write a mnemonic, common mistake, or quick reminder for this section..."
                                    className="w-full rounded-xl border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveBookmarkNote(sec.id)}
                                      className="rounded-lg bg-amber-600 px-3 py-1 text-xs font-bold text-white"
                                    >
                                      Save Note
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingNoteSectionId(null)}
                                      className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-600"
                                    >
                                      Close
                                    </button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                                  {bookmarkNote}
                                </p>
                              )}
                            </div>
                          )}

                        {/* Blocks */}
                        <div className={`space-y-5 ${fontClass}`}>
                          {sec.content_blocks.map((block, bIdx) => {
                            const bKey = `${sec.id}:${bIdx}`;
                            return (
                              <NoteBlockRenderer
                                key={`${sec.id}-b-${bIdx}`}
                                block={block}
                                blockKey={bKey}
                                isHighlighted={highlightedBlockSet.has(bKey)}
                                onToggleHighlight={handleToggleHighlight}
                                completedCheckIds={completedCheckSet}
                                weakCheckIds={weakCheckSet}
                                onCheckSolved={handleCheckSolved}
                                onSaveFlashcard={handleSaveFlashcard}
                              />
                            );
                          })}
                        </div>

                        {/* Section Footer Quick Actions */}
                        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-2">
                            <Link
                              href={`/dashboard/practice?chapterId=${chapter.id}`}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100"
                            >
                              <ListChecks className="h-3.5 w-3.5" />
                              Practice {sec.title.split(" ")[0]} &amp; Chapter MCQs
                            </Link>
                            <ContextualAiButton
                              label="Explain This Topic with AI"
                              mode="academic"
                              prompt={`Explain "${sec.title}" from CEE ${chapter.title} clearly in bullet points with one solved CEE-style MCQ trap.`}
                              contextRef={`section:${sec.id}`}
                            />
                          </div>

                          {viewMode === "focus" && (
                            <div className="flex items-center gap-2 ml-auto">
                              <button
                                type="button"
                                disabled={activeIndex === 0}
                                onClick={() =>
                                  handleSelectSection(
                                    activeIndex - 1,
                                    filteredSections[activeIndex - 1]?.id ?? sec.id
                                  )
                                }
                                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold disabled:opacity-40"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                                Prev Topic
                              </button>
                              {activeIndex < filteredSections.length - 1 ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleSelectSection(
                                      activeIndex + 1,
                                      filteredSections[activeIndex + 1]?.id ?? sec.id
                                    )
                                  }
                                  className="inline-flex items-center gap-1 rounded-xl bg-[#1D4ED8] px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                  Next Topic
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              ) : nextChapter ? (
                                <Link
                                  href={`/dashboard/notes/${nextChapter.slug}`}
                                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                  Next Chapter: {nextChapter.title}
                                  <ChevronRight className="h-3.5 w-3.5" />
                                </Link>
                              ) : null}
                            </div>
                          )}
                        </div>
                      </>
                    )}
                  </article>
                );
              })
            )}

            {/* Official Micro-Syllabus Topic MCQ Matrix */}
            {topicMicroNodes.length > 0 && (
              <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-base font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2">
                      <Layers className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
                      Topic-Wise MEC Micro-Syllabus &amp; Practice Links
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Every official topic below links directly to chapter MCQs &amp; PYQs.
                    </p>
                  </div>
                  <Link
                    href="/dashboard/syllabus"
                    className="text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:underline"
                  >
                    Open Full Micro-Syllabus →
                  </Link>
                </div>

                <div className="grid sm:grid-cols-2 gap-2.5">
                  {topicMicroNodes.map((node) => (
                    <Link
                      key={node.id}
                      href={`/dashboard/practice?chapterId=${chapter.id}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 px-4 py-3 hover:border-[#1B6B52] dark:hover:border-emerald-600 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white truncate">
                          {node.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {node.mcqCount} mapped MCQs
                          {node.pyqCount > 0 ? ` · ${node.pyqCount} PYQs` : ""}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-md bg-white dark:bg-slate-900 border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300 shrink-0">
                        <Eye className="h-3 w-3" />
                        Practice
                      </span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Section 9: Chapter Completion, Personal Study Note & Next Activity */}
            <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
                    Chapter Mastery &amp; Personal Study Space
                  </span>
                  <h3 className="text-lg font-extrabold text-[#0F294A] dark:text-white flex items-center gap-2 mt-0.5">
                    <Award className="h-5 w-5 text-amber-600" />
                    Chapter Completion Tracker
                  </h3>
                </div>
                <span
                  className={`rounded-md px-3 py-1 text-xs font-semibold ${
                    percentComplete >= 100
                      ? "bg-[#EDF6F2] text-[#1B6B52] dark:bg-emerald-950/60 dark:text-emerald-300"
                      : percentComplete > 0
                      ? "bg-[#F3F6FA] text-[#1D4E89] dark:bg-blue-950/60 dark:text-blue-300"
                      : "bg-[#F3F1EC] text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {percentComplete >= 100
                    ? "Chapter Completed"
                    : percentComplete > 0
                    ? `${percentComplete}% Complete`
                    : "In Progress"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-3">
                  <p className="text-[11px] font-semibold text-slate-500">Topics Done</p>
                  <p className="text-lg font-extrabold text-[#0F294A] dark:text-white">
                    {completedSectionIds.length} / {sections.length}
                  </p>
                </div>
                <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-3">
                  <p className="text-[11px] font-semibold text-slate-500">Checks Solved</p>
                  <p className="text-lg font-extrabold text-[#1B6B52] dark:text-emerald-400">
                    {completedCheckIds.length} / {totalKnowledgeChecks}
                  </p>
                </div>
                <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-3">
                  <p className="text-[11px] font-semibold text-slate-500">Highlights &amp; Saved</p>
                  <p className="text-lg font-extrabold text-amber-600 flex items-center gap-1">
                    <Highlighter className="h-4 w-4" />
                    {highlightedBlockKeys.length + Object.keys(bookmarksMap).length}
                  </p>
                </div>
                <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-3">
                  <p className="text-[11px] font-semibold text-slate-500">Needs Revision</p>
                  <p className="text-lg font-extrabold text-rose-600">
                    {weakCheckIds.length} checks
                  </p>
                </div>
              </div>

              <div className="space-y-2 print:hidden">
                <label className="text-xs font-bold text-[#0F294A] dark:text-white flex items-center gap-1.5">
                  <NotebookPen className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
                  Personal Chapter Summary &amp; Formula Scratchpad
                </label>
                <textarea
                  rows={3}
                  value={chapterPersonalNote}
                  onChange={(e) => setChapterPersonalNote(e.target.value)}
                  placeholder="Jot down your own shortcuts, traps to remember before MECEE-BL, or tough reactions from this chapter..."
                  className="w-full rounded-lg border border-[#D8D4CA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3.5 py-2.5 text-xs sm:text-sm text-[#0F294A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#1B6B52]"
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={handleSaveChapterPersonalNote}
                    className="rounded-lg bg-[#0F294A] hover:bg-[#173B66] px-4 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    Save Chapter Note
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/dashboard/practice?chapterId=${chapter.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#BFE0D4] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-emerald-950/40 px-3.5 py-2 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300"
                    >
                      Attempt Chapter MCQs ({mcqSummary.totalMcqs})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    {nextChapter && (
                      <Link
                        href={`/dashboard/notes/${nextChapter.slug}`}
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white"
                      >
                        Next: {nextChapter.title}
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Mobile Topics Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileNavOpen(false)}
          />
          <div className="relative z-10 w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                Chapter Topics ({filteredSections.length})
              </p>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              {filteredSections.map((sec, idx) => {
                const isActive = idx === activeIndex && viewMode === "focus";
                const isDone = completedSectionSet.has(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => handleSelectSection(idx, sec.id)}
                    className={`w-full text-left rounded-xl px-3 py-2.5 text-xs flex items-start gap-2 ${
                      isActive
                        ? "bg-[#0B1F3A] text-white font-bold"
                        : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <span className="font-bold shrink-0">{idx + 1}.</span>
                    )}
                    <span>{sec.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
