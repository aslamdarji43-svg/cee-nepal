"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Eye,
  FlaskConical,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Lock,
  Network,
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  Sigma,
  Sparkles,
  XCircle,
} from "lucide-react";
import { NoteBlockRenderer } from "@/components/notes/NoteBlockRenderer";
import { MathText } from "@/components/math/MathText";
import { MindMapViewer } from "@/components/visual/MindMapViewer";
import { ConceptPostcardGrid } from "@/components/visual/ConceptPostcardGrid";
import { FormulaSheetPanel } from "@/components/visual/FormulaSheetPanel";
import { InteractiveFlashcardDeck } from "@/components/visual/InteractiveFlashcardDeck";
import { ComparisonAndFlowPanel } from "@/components/visual/ComparisonAndFlowPanel";
import { AnimatedMotionGraphsLab } from "@/components/visual/AnimatedMotionGraphsLab";
import { useVisualInteractions } from "@/components/visual/useVisualInteractions";
import { buildChapterVisualToolkit } from "@/lib/learning/visual-synthesizer";
import { startConfiguredExamAction } from "@/app/dashboard/practice/actions";
import { DifficultyBars } from "@/components/ui/VisualPrimitives";
import { classifyQuestionSourceBadge } from "@/lib/exams/scoring";
import type {
  StructuredLessonContent,
  StructuredLessonSection,
} from "@/types/database";
import type {
  BulletCardBlock,
  ChapterSmartNoteRecord,
  ComparisonTableBlock,
  ExamFactBlock,
  FlashcardBlock,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";
import type { UnifiedChapterVisualToolkit } from "@/types/visual-learning";

export interface LessonPracticeQuestionItem {
  id: string;
  question_text: string;
  difficulty: "easy" | "medium" | "hard";
  source: string;
  source_year?: number | null;
  is_verified?: boolean;
  question_style?: string | null;
  options: Array<{
    option_label: "A" | "B" | "C" | "D";
    option_text: string;
  }>;
}

export interface LessonMiniExamSummary {
  id: string;
  title: string;
  description: string | null;
  exam_type: string;
  total_questions: number;
  duration_minutes: number;
  marks_per_correct: number;
  negative_marks_per_wrong: number;
  max_marks: number;
}

interface CheckedResult {
  isCorrect: boolean;
  correctLabel: string;
  selectedLabel: string;
  explanation: string;
  optionExplanations: Record<string, string>;
}

interface StructuredLessonWorkspaceProps {
  lessonTitle: string;
  lessonPath: string;
  chapterId?: string;
  chapterSlug?: string;
  subjectId?: string;
  pathwayId?: string;
  visualToolkit?: UnifiedChapterVisualToolkit;
  structured: StructuredLessonContent;
  practiceQuestions: LessonPracticeQuestionItem[];
  miniExam: LessonMiniExamSummary | null;
  isAuthenticated: boolean;
}

const SECTION_TYPE_META: Record<
  StructuredLessonSection["section_type"],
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

export function StructuredLessonWorkspace({
  lessonTitle,
  lessonPath,
  chapterId = "",
  chapterSlug = "",
  subjectId = "",
  pathwayId = "",
  visualToolkit: providedToolkit,
  structured,
  practiceQuestions,
  miniExam,
  isAuthenticated,
}: StructuredLessonWorkspaceProps) {
  const sections = useMemo(
    () => structured.sections ?? [],
    [structured.sections]
  );
  const [viewMode, setViewMode] = useState<
    | "overview"
    | "sections"
    | "diagrams"
    | "mind_map"
    | "comparisons"
    | "formula_sheet"
    | "concept_cards"
    | "revision"
    | "flowcharts"
    | "practice"
    | "graphs_lab"
  >("sections");

  const lessonToolkit = useMemo(() => {
    const pseudoSections: SmartNoteSectionRecord[] = sections.map((sec, idx) => ({
      id: sec.id,
      chapter_note_id: chapterId || "lesson",
      chapter_id: chapterId || "lesson",
      micro_node_id: null,
      section_type: sec.section_type,
      title: sec.title,
      subtitle: sec.subtitle ?? "",
      short_summary: sec.short_summary ?? "",
      content_blocks: sec.content_blocks,
      is_official_mec: true,
      needs_admin_review: false,
      estimated_minutes: sec.estimated_minutes ?? 8,
      display_order: idx + 1,
      is_published: true,
      created_at: "",
      updated_at: "",
    }));

    const pseudoNote: ChapterSmartNoteRecord | null = structured.one_page_revision
      ? {
          id: "lesson-note",
          chapter_id: chapterId || "lesson",
          pathway_id: pathwayId,
          subject_id: subjectId,
          mec_section: null,
          title: lessonTitle,
          summary_intro: structured.summary_intro ?? "",
          learning_objectives: structured.learning_objectives ?? [],
          importance_note: structured.importance_note ?? "",
          estimated_reading_minutes: structured.estimated_reading_minutes ?? 15,
          one_page_revision: structured.one_page_revision,
          is_official_mec_aligned: true,
          review_status: "published",
          is_published: true,
          created_by: null,
          updated_by: null,
          created_at: "",
          updated_at: "",
        }
      : null;

    const synthesizedFromLesson = buildChapterVisualToolkit({
      chapterId: chapterId || "lesson",
      chapterSlug: chapterSlug || "lesson",
      chapterTitle: lessonTitle,
      subjectId,
      mecSection: providedToolkit?.mecSection ?? null,
      chapterNote: pseudoNote,
      sections: pseudoSections,
      explicitResources: [],
      interactions: Object.values(providedToolkit?.interactionsByKey ?? {}),
    });

    if (!providedToolkit) return synthesizedFromLesson;

    // Merge lesson-specific synthesized cards/mindmap with chapter DB toolkit cleanly
    return {
      ...providedToolkit,
      mindMaps:
        providedToolkit.mindMaps.some((m) => m.sourceOrigin === "admin_cms")
          ? providedToolkit.mindMaps
          : synthesizedFromLesson.mindMaps,
      conceptPostcards:
        synthesizedFromLesson.conceptPostcards.length > 0
          ? [
              ...providedToolkit.conceptPostcards.filter(
                (c) => c.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.conceptPostcards,
            ]
          : providedToolkit.conceptPostcards,
      formulas:
        synthesizedFromLesson.formulas.length > 0
          ? [
              ...providedToolkit.formulas.filter(
                (f) => f.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.formulas,
            ]
          : providedToolkit.formulas,
      flashcards:
        synthesizedFromLesson.flashcards.length > 0
          ? [
              ...providedToolkit.flashcards.filter(
                (fc) => fc.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.flashcards,
            ]
          : providedToolkit.flashcards,
      comparisons:
        synthesizedFromLesson.comparisons.length > 0
          ? [
              ...providedToolkit.comparisons.filter(
                (c) => c.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.comparisons,
            ]
          : providedToolkit.comparisons,
      flowcharts:
        synthesizedFromLesson.flowcharts.length > 0
          ? [
              ...providedToolkit.flowcharts.filter(
                (fl) => fl.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.flowcharts,
            ]
          : providedToolkit.flowcharts,
      diagrams:
        synthesizedFromLesson.diagrams.length > 0
          ? [
              ...providedToolkit.diagrams.filter(
                (d) => d.sourceOrigin === "admin_cms"
              ),
              ...synthesizedFromLesson.diagrams,
            ]
          : providedToolkit.diagrams,
      hasFormulaSheet:
        providedToolkit.hasFormulaSheet || synthesizedFromLesson.hasFormulaSheet,
      hasDiagramsOrFlows:
        providedToolkit.hasDiagramsOrFlows ||
        synthesizedFromLesson.hasDiagramsOrFlows,
    };
  }, [
    sections,
    structured,
    chapterId,
    chapterSlug,
    subjectId,
    pathwayId,
    lessonTitle,
    providedToolkit,
  ]);

  const { interactionsByKey, updateInteraction, saveFlashcardToDeck, toast } =
    useVisualInteractions({
      chapterId: chapterId || "lesson",
      chapterSlug: chapterSlug || "lesson",
      subjectId,
      pathwayId,
      initialByKey: lessonToolkit.interactionsByKey,
    });
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    sections.slice(1).forEach((sec) => initial.add(sec.id));
    return initial;
  });

  // MCQ practice explorer state
  const [diffFilter, setDiffFilter] = useState<
    "all" | "easy" | "medium" | "hard"
  >("all");
  const [resultsByQ, setResultsByQ] = useState<Record<string, CheckedResult>>(
    {}
  );
  const [loadingQId, setLoadingQId] = useState<string | null>(null);
  const [mcqError, setMcqError] = useState<string | null>(null);

  const diagramItems = useMemo(
    () =>
      sections.flatMap((sec) =>
        sec.content_blocks
          .filter((b) => b.type === "diagram")
          .map((block, idx) => ({
            key: `${sec.id}-diag-${idx}`,
            sectionTitle: sec.title,
            block,
          }))
      ),
    [sections]
  );

  const { examFacts, flashcards, tables, keyDefinitions } =
    useMemo(() => {
      const facts: Array<{
        key: string;
        sectionTitle: string;
        block: ExamFactBlock;
      }> = [];
      const cards: Array<{ key: string; block: FlashcardBlock }> = [];
      const tbls: ComparisonTableBlock[] = [];
      const defs: Array<{ title: string; keyTerm: string; firstBullet: string }> =
        [];

      for (const sec of sections) {
        sec.content_blocks.forEach((blk, idx) => {
          if (blk.type === "exam_fact") {
            facts.push({
              key: `${sec.id}:fact:${idx}`,
              sectionTitle: sec.title,
              block: blk,
            });
          } else if (blk.type === "flashcard") {
            cards.push({ key: `${sec.id}:fc:${idx}`, block: blk });
          } else if (blk.type === "comparison_table") {
            tbls.push(blk);
          } else if (blk.type === "bullet_card" && blk.keyTerm) {
            const bCard = blk as BulletCardBlock;
            defs.push({
              title: bCard.title,
              keyTerm: bCard.keyTerm ?? "",
              firstBullet: bCard.bullets[0] ?? "",
            });
          }
        });
      }

      return {
        examFacts: facts,
        flashcards: cards,
        tables: tbls,
        keyDefinitions: defs,
      };
    }, [sections]);

  const filteredQuestions = useMemo(() => {
    if (diffFilter === "all") return practiceQuestions;
    return practiceQuestions.filter((q) => q.difficulty === diffFilter);
  }, [practiceQuestions, diffFilter]);

  const attemptedCount = Object.keys(resultsByQ).length;
  const correctCount = Object.values(resultsByQ).filter((r) => r.isCorrect).length;

  function toggleSection(id: string) {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function expandAllSections() {
    setCollapsedIds(new Set());
  }

  function collapseAllSections() {
    setCollapsedIds(new Set(sections.map((s) => s.id)));
  }

  async function handleSelectOption(questionId: string, optionLabel: string) {
    if (!isAuthenticated || resultsByQ[questionId] || loadingQId) return;
    setLoadingQId(questionId);
    setMcqError(null);

    try {
      const res = await fetch("/api/practice/check-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, selectedLabel: optionLabel }),
      });
      const json = (await res.json()) as {
        error?: string;
        isCorrect?: boolean;
        correctLabel?: string;
        explanation?: string;
        optionExplanations?: Record<string, string>;
      };
      if (!res.ok) {
        setMcqError(json.error ?? "Unable to check your answer right now.");
        return;
      }

      setResultsByQ((prev) => ({
        ...prev,
        [questionId]: {
          isCorrect: Boolean(json.isCorrect),
          correctLabel: String(json.correctLabel ?? ""),
          selectedLabel: optionLabel,
          explanation: String(json.explanation ?? ""),
          optionExplanations: json.optionExplanations ?? {},
        },
      }));
    } catch {
      setMcqError("Network error while checking answer. Please try again.");
    } finally {
      setLoadingQId(null);
    }
  }

  const onePage = structured.one_page_revision;

  return (
    <div id="interactive-lesson-workspace" className="space-y-6">
      {/* Learning Objectives & Exam Context */}
      <section className="rounded-xl border border-[#183B66] bg-[#0F294A] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-emerald-200">
            <BookOpen className="h-3.5 w-3.5" />
            Complete Chapter Lesson &amp; Self-Assessment
          </span>
          {structured.estimated_reading_minutes && (
            <span className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2.5 py-1 text-xs font-medium text-slate-200">
              <Clock className="h-3.5 w-3.5" />
              ~{structured.estimated_reading_minutes} min study
            </span>
          )}
        </div>

        {structured.summary_intro && (
          <div className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-[76ch]">
            <MathText text={structured.summary_intro} />
          </div>
        )}

        {structured.importance_note && (
          <div className="rounded-lg bg-white/10 border border-white/15 px-3.5 py-2 text-xs text-slate-100">
            <strong className="text-amber-200">MECEE-BL Weightage:</strong>{" "}
            <MathText text={structured.importance_note} />
          </div>
        )}

        {structured.learning_objectives &&
          structured.learning_objectives.length > 0 && (
            <div className="rounded-lg bg-white/5 border border-white/10 p-4 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Visual Learning Objectives
                </p>
                <span className="text-[11px] text-slate-300">
                  {sections.length} sections &bull; {diagramItems.length} diagrams &bull;{" "}
                  {tables.length} tables &bull; {flashcards.length} flashcards
                </span>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs text-slate-100">
                {structured.learning_objectives.map((obj, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg bg-white/10 border border-white/10 px-3 py-2 flex items-start gap-2"
                  >
                    <span className="h-5 w-5 rounded-md bg-[#5CC49E] text-[#0B1F3A] text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      0{idx + 1}
                    </span>
                    <span className="leading-snug">
                      <MathText text={obj} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
      </section>

      {/* Workspace Mode Tabs (Aligned to Learning Priority 1–10) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] dark:border-slate-800 pb-3">
        <div className="flex flex-wrap gap-1.5 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setViewMode("overview")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              viewMode === "overview"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            Overview
          </button>

          <button
            type="button"
            onClick={() => setViewMode("sections")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              viewMode === "sections"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Learn ({sections.length})
          </button>

          {(diagramItems.length > 0 || lessonToolkit.diagrams.length > 0) && (
            <button
              type="button"
              onClick={() => setViewMode("diagrams")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "diagrams"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Diagrams ({Math.max(diagramItems.length, lessonToolkit.diagrams.length)})
            </button>
          )}

          {lessonToolkit.mindMaps.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode("mind_map")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "mind_map"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              <Network className="h-3.5 w-3.5" />
              Mind Map
            </button>
          )}

          {lessonToolkit.comparisons.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode("comparisons")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "comparisons"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              Comparisons ({lessonToolkit.comparisons.length})
            </button>
          )}

          {lessonToolkit.hasFormulaSheet && (
            <button
              type="button"
              onClick={() => setViewMode("formula_sheet")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "formula_sheet"
                  ? "bg-indigo-700 text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              <Sigma className="h-3.5 w-3.5" />
              Formula Sheet ({lessonToolkit.formulas.length})
            </button>
          )}

          {lessonToolkit.conceptPostcards.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode("concept_cards")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "concept_cards"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Concept Cards ({lessonToolkit.conceptPostcards.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setViewMode("revision")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              viewMode === "revision"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Quick Revision
          </button>

          {lessonToolkit.flowcharts.length > 0 && (
            <button
              type="button"
              onClick={() => setViewMode("flowcharts")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                viewMode === "flowcharts"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
              }`}
            >
              Flowcharts ({lessonToolkit.flowcharts.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setViewMode("practice")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              viewMode === "practice"
                ? "bg-[#1B6B52] text-white"
                : "border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 hover:opacity-90"
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            {isAuthenticated
              ? `Practice (${practiceQuestions.length})`
              : "Practice"}
          </button>

          <button
            type="button"
            onClick={() => setViewMode("graphs_lab")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
              viewMode === "graphs_lab"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300"
            }`}
          >
            Graphs &amp; Animations
          </button>
        </div>

        {viewMode === "sections" && sections.length > 1 && (
          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={expandAllSections}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Expand All
            </button>
            <button
              type="button"
              onClick={collapseAllSections}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Collapse All
            </button>
          </div>
        )}
      </div>

      {toast && (
        <p className="rounded-lg border border-[#C7E2D6] bg-[#EDF6F2] px-3 py-2 text-xs font-semibold text-[#155742]">
          {toast}
        </p>
      )}

      {/* Mode 0: Overview + Priority 1–10 Learning Resource Directory */}
      {viewMode === "overview" && (
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
              {lessonTitle} — Priority 1–10 Visual Learning Roadmap
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Follow resources in recommended pedagogical order from Foundation concepts to Interactive Relationship Graphs.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
            {[
              { p: 1, title: "Detailed Chapter Lesson", goal: "Foundation", mode: "sections" as const, count: `${sections.length} sections` },
              { p: 2, title: "Scientific Diagrams", goal: "Visual understanding", mode: "diagrams" as const, count: `${Math.max(diagramItems.length, lessonToolkit.diagrams.length)} visuals` },
              { p: 3, title: "Mind Maps", goal: "Concept connections", mode: "mind_map" as const, count: `${lessonToolkit.mindMaps.length} map` },
              { p: 4, title: "Comparison Cards", goal: "Avoid confusion", mode: "comparisons" as const, count: `${lessonToolkit.comparisons.length} posters` },
              { p: 5, title: "Formula Sheets", goal: "Numerical preparation", mode: "formula_sheet" as const, count: `${lessonToolkit.formulas.length} formulas` },
              { p: 6, title: "Visual Postcards", goal: "Quick revision", mode: "concept_cards" as const, count: `${lessonToolkit.conceptPostcards.length} cards` },
              { p: 7, title: "Flashcards", goal: "Long-term retention", mode: "revision" as const, count: `${lessonToolkit.flashcards.length} cards` },
              { p: 8, title: "Flowcharts", goal: "Understand processes", mode: "flowcharts" as const, count: `${lessonToolkit.flowcharts.length} flows` },
              { p: 9, title: "Interactive Quizzes", goal: "Check understanding", mode: "practice" as const, count: `${practiceQuestions.length} MCQs` },
              { p: 10, title: "Graphs & Animations", goal: "Understand relationships", mode: "graphs_lab" as const, count: "Live simulator" },
            ].map((item) => (
              <button
                key={item.p}
                type="button"
                onClick={() => setViewMode(item.mode)}
                className="text-left rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 hover:border-[#0F294A] dark:hover:border-emerald-500 transition-colors space-y-1"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="rounded bg-[#0F294A] dark:bg-[#1B6B52] px-1.5 py-0.5 text-[10px] font-bold text-white tabular-nums">
                    P{item.p}
                  </span>
                  <span className="text-[10px] font-semibold text-[#155742] dark:text-emerald-300">
                    {item.count}
                  </span>
                </div>
                <p className="font-bold text-[#0F294A] dark:text-white leading-snug">
                  {item.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {item.goal}
                </p>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode("sections")}
              className="rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white"
            >
              Start Reading Lesson →
            </button>
            <button
              type="button"
              onClick={() => setViewMode("graphs_lab")}
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-4 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              Open Graphs &amp; Animation Lab
            </button>
          </div>
        </div>
      )}

      {/* Mode 1: 3-Column Academic Lesson Reading Environment */}
      {viewMode === "sections" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Lesson Outline Rail */}
          <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-6 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 space-y-3">
            <div className="border-b border-[#ECEAE4] dark:border-slate-800 pb-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Lesson Outline
              </p>
              <p className="text-xs font-bold text-[#0F294A] dark:text-white mt-0.5">
                {sections.length} Structured Sections
              </p>
            </div>
            <nav aria-label="Lesson section outline" className="space-y-1 max-h-[56vh] overflow-y-auto cee-scroll-thin pr-1">
              {sections.map((sec, idx) => {
                const open = !collapsedIds.has(sec.id);
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      setCollapsedIds((prev) => {
                        const next = new Set(prev);
                        next.delete(sec.id);
                        return next;
                      });
                      const el = document.getElementById(`lesson-sec-${sec.id}`);
                      el?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`w-full text-left rounded-lg px-2.5 py-2 text-xs transition-colors flex items-start gap-2 ${
                      open
                        ? "bg-[#EDF6F2] dark:bg-emerald-950/40 text-[#0F294A] dark:text-emerald-200 font-semibold"
                        : "text-slate-600 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/60"
                    }`}
                  >
                    <span className="text-[10px] font-bold text-[#1B6B52] dark:text-emerald-400 tabular-nums mt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-snug line-clamp-2">
                      <MathText text={sec.title} />
                    </span>
                  </button>
                );
              })}
            </nav>
            <div className="pt-2.5 border-t border-[#ECEAE4] dark:border-slate-800 flex flex-col gap-1.5">
              {diagramItems.length > 0 && (
                <button
                  type="button"
                  onClick={() => setViewMode("diagrams")}
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-left text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                >
                  Open Diagram Tour ({diagramItems.length})
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewMode("practice")}
                className="w-full rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-3 py-2 text-center text-xs font-semibold text-white transition-colors"
              >
                Practice Lesson MCQs ({practiceQuestions.length})
              </button>
            </div>
          </aside>

          {/* Center Distraction-Free Digital Textbook Reading Stream (~68ch comfortable measure) */}
          <div className="lg:col-span-9 space-y-5 min-w-0">
            {sections.map((sec) => {
              const isCollapsed = collapsedIds.has(sec.id);
              const meta =
                SECTION_TYPE_META[sec.section_type] ?? SECTION_TYPE_META.concept;

              return (
                <article
                  id={`lesson-sec-${sec.id}`}
                  key={sec.id}
                  className="scroll-mt-20 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-7 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        {sec.estimated_minutes && (
                          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                            ~{sec.estimated_minutes} min
                          </span>
                        )}
                      </div>
                      <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white tracking-tight">
                        <MathText text={sec.title} />
                      </h2>
                      {sec.subtitle && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-[68ch] leading-relaxed">
                          <MathText text={sec.subtitle} />
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSection(sec.id)}
                      aria-expanded={!isCollapsed}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-white hover:bg-[#FAF9F6] dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
                    >
                      {isCollapsed ? (
                        <>
                          <ChevronDown className="h-4 w-4" />
                          Expand
                        </>
                      ) : (
                        <>
                          <ChevronUp className="h-4 w-4" />
                          Collapse
                        </>
                      )}
                    </button>
                  </div>

                  {!isCollapsed && (
                    <div className="space-y-5 pt-4 border-t border-[#ECEAE4] dark:border-slate-800">
                      {sec.content_blocks.map((block, bIdx) => (
                        <NoteBlockRenderer
                          key={`${sec.id}-${bIdx}`}
                          block={block}
                          blockKey={`${sec.id}:${bIdx}`}
                        />
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* Mind Map */}
      {viewMode === "mind_map" && (
        <MindMapViewer
          items={lessonToolkit.mindMaps}
          onNavigateNode={(node) => {
            if (node.targetSectionId) {
              setCollapsedIds((prev) => {
                const next = new Set(prev);
                next.delete(node.targetSectionId!);
                return next;
              });
              setViewMode("sections");
            } else if (node.targetTab === "formulas" && lessonToolkit.hasFormulaSheet) {
              setViewMode("formula_sheet");
            } else {
              setViewMode("sections");
            }
          }}
        />
      )}

      {/* Concept Postcards */}
      {viewMode === "concept_cards" && (
        <ConceptPostcardGrid
          chapterId={chapterId || "lesson"}
          items={lessonToolkit.conceptPostcards}
          interactionsByKey={interactionsByKey}
          isAuthenticated={isAuthenticated}
          onToggleBookmark={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
              tabSuffix: "concept_cards",
            })
          }
          onToggleComplete={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "concept_postcard",
              resourceTitle: item.title,
              isCompleted: !interactionsByKey[item.resourceKey]?.is_completed,
              tabSuffix: "concept_cards",
            })
          }
        />
      )}

      {/* Formula Sheet */}
      {viewMode === "formula_sheet" && (
        <FormulaSheetPanel
          chapterId={chapterId || "lesson"}
          chapterTitle={lessonTitle}
          formulas={lessonToolkit.formulas}
          interactionsByKey={interactionsByKey}
          isAuthenticated={isAuthenticated}
          onToggleBookmark={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
              tabSuffix: "formula_sheet",
            })
          }
          onToggleComplete={(item) =>
            updateInteraction({
              resourceKey: item.resourceKey,
              resourceType: "formula_sheet",
              resourceTitle: item.title,
              isCompleted: !interactionsByKey[item.resourceKey]?.is_completed,
              tabSuffix: "formula_sheet",
            })
          }
        />
      )}

      {/* Mode 2: Interactive SVG Diagrams Gallery */}
      {viewMode === "diagrams" && (
        <div className="space-y-4">
          {diagramItems.map((item) => (
            <div
              key={item.key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-3.5 sm:p-6 shadow-sm space-y-2"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                From: {item.sectionTitle}
              </p>
              <NoteBlockRenderer block={item.block} blockKey={item.key} />
            </div>
          ))}
          <ComparisonAndFlowPanel
            diagrams={[]}
            flowcharts={lessonToolkit.flowcharts}
            comparisons={lessonToolkit.comparisons}
          />
        </div>
      )}

      {/* Comparison Cards Tab */}
      {viewMode === "comparisons" && (
        <ComparisonAndFlowPanel
          diagrams={[]}
          flowcharts={[]}
          comparisons={lessonToolkit.comparisons}
          filterSection="comparisons"
        />
      )}

      {/* Flowcharts Tab */}
      {viewMode === "flowcharts" && (
        <ComparisonAndFlowPanel
          diagrams={[]}
          flowcharts={lessonToolkit.flowcharts}
          comparisons={[]}
          filterSection="flowcharts"
        />
      )}

      {/* Graphs & Animations Lab (Priority 10) */}
      {viewMode === "graphs_lab" && (
        <AnimatedMotionGraphsLab
          defaultScenario={
            lessonTitle.toLowerCase().includes("kinetics")
              ? "first_order"
              : "accelerate"
          }
        />
      )}

      {/* Mode 4: One-Page Revision Sheet, Comparison Tables & Flashcards */}
      {viewMode === "revision" && (
        <div className="space-y-6">
          {onePage && (
            <div className="rounded-2xl border-2 border-amber-300 dark:border-amber-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 space-y-5">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                  One-Page High-Yield Revision Sheet
                </span>
                <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] dark:text-white mt-0.5">
                  {lessonTitle} — Rapid Recall
                </h2>
              </div>

              {onePage.summaryBullets?.length > 0 && (
                <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                  {onePage.summaryBullets.map((b, i) => (
                    <li
                      key={i}
                      className="rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/70 dark:border-amber-900/50 px-3.5 py-2.5"
                    >
                      <MathText text={b} />
                    </li>
                  ))}
                </ul>
              )}

              {onePage.mustKnowFormulas && onePage.mustKnowFormulas.length > 0 && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {onePage.mustKnowFormulas.map((f, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/30 p-3.5 space-y-1"
                    >
                      <p className="text-xs font-extrabold text-[#0B1F3A] dark:text-white">
                        <MathText text={f.title} />
                      </p>
                      <div className="text-sm text-[#1D4ED8] dark:text-cyan-300 overflow-x-auto">
                        <MathText text={f.latex} />
                      </div>
                      {f.unit && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          <MathText text={f.unit} />
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {onePage.mnemonics && onePage.mnemonics.length > 0 && (
                <div className="grid sm:grid-cols-3 gap-3">
                  {onePage.mnemonics.map((m, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-purple-200 dark:border-purple-900 bg-purple-50/50 dark:bg-purple-950/25 p-3.5 space-y-1"
                    >
                      <p className="text-xs font-extrabold text-purple-900 dark:text-purple-200">
                        <MathText text={m.title} />
                      </p>
                      <p className="text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
                        <MathText text={m.hook} />
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        <MathText text={m.meaning} />
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {onePage.quickTable && (
                <NoteBlockRenderer
                  block={{
                    type: "comparison_table",
                    title: onePage.quickTable.title,
                    headers: onePage.quickTable.headers,
                    rows: onePage.quickTable.rows,
                  }}
                  blockKey="lesson-quick-table"
                />
              )}
            </div>
          )}

          {tables.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Master Comparison Tables ({tables.length})
              </h3>
              {tables.map((t, idx) => (
                <NoteBlockRenderer
                  key={`tbl-${idx}`}
                  block={t}
                  blockKey={`tbl:${idx}`}
                />
              ))}
            </div>
          )}

          {keyDefinitions.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 space-y-3">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Key Concept Glossary ({keyDefinitions.length})
              </h3>
              <div className="grid sm:grid-cols-2 gap-2.5">
                {keyDefinitions.map((kd, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-3 space-y-1"
                  >
                    <p className="text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                      <MathText text={kd.keyTerm} />
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <MathText text={kd.firstBullet} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {examFacts.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                High-Yield Exam Facts &amp; Traps ({examFacts.length})
              </h3>
              {examFacts.map((item) => (
                <NoteBlockRenderer
                  key={item.key}
                  block={item.block}
                  blockKey={item.key}
                />
              ))}
            </div>
          )}

          {lessonToolkit.flashcards.length > 0 && (
            <InteractiveFlashcardDeck
              cards={lessonToolkit.flashcards}
              interactionsByKey={interactionsByKey}
              isAuthenticated={isAuthenticated}
              onRateConfidence={(item) =>
                updateInteraction({
                  resourceKey: item.resourceKey,
                  resourceType: "flashcard",
                  resourceTitle: item.title,
                  confidenceRating: item.confidence,
                  isCompleted: true,
                  tabSuffix: "flashcards",
                })
              }
              onToggleBookmark={(item) =>
                updateInteraction({
                  resourceKey: item.resourceKey,
                  resourceType: "flashcard",
                  resourceTitle: item.title,
                  isBookmarked: !interactionsByKey[item.resourceKey]?.is_bookmarked,
                  tabSuffix: "flashcards",
                })
              }
              onSaveToRevisionDeck={saveFlashcardToDeck}
            />
          )}
        </div>
      )}

      {/* Mode 5: 25 Lesson Practice MCQs + 10-Question Timed Mini Assessment */}
      {viewMode === "practice" && (
        <div className="space-y-6">
          {/* 10-Question Timed Mini Assessment Card */}
          {miniExam && (
            <div className="rounded-xl border border-[#C7E2D6] dark:border-emerald-900/70 bg-[#FAF9F6] dark:bg-[#121C2B] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#155742] dark:text-emerald-300">
                  <Award className="h-3.5 w-3.5" />
                  10-Question Timed Mini Assessment
                </span>
                <h3 className="text-base sm:text-lg font-bold text-[#0F294A] dark:text-white">
                  {miniExam.title}
                </h3>
                {miniExam.description && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {miniExam.description}
                  </p>
                )}
                <p className="text-xs font-semibold text-[#155742] dark:text-emerald-400">
                  {miniExam.total_questions} Questions &bull;{" "}
                  {miniExam.duration_minutes} mins &bull; +
                  {miniExam.marks_per_correct} / &minus;
                  {miniExam.negative_marks_per_wrong} marking
                </p>
              </div>

              {isAuthenticated ? (
                <form action={startConfiguredExamAction} className="shrink-0">
                  <input type="hidden" name="examId" value={miniExam.id} />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] dark:hover:bg-[#155742] px-5 py-3 text-xs sm:text-sm font-semibold text-white transition-colors"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Start 10-Q Mini Test
                  </button>
                </form>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(lessonPath)}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white shrink-0"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Sign in to Take Mini Test
                </Link>
              )}
            </div>
          )}

          {/* 25 Practice MCQs Interactive Solver */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
                  <FlaskConical className="h-3.5 w-3.5" />
                  Lesson MCQ Practice Bank{" "}
                  {isAuthenticated
                    ? `(${practiceQuestions.length} Questions)`
                    : "(25 Questions)"}
                </span>
                <h3 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white mt-0.5">
                  Solve MCQs with Step-by-Step Explanations
                </h3>
              </div>

              {isAuthenticated && (
                <div className="flex items-center gap-2">
                  <span className="rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white">
                    Score: {correctCount} / {attemptedCount} attempted
                  </span>
                  {attemptedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setResultsByQ({})}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              )}
            </div>

            {!isAuthenticated ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-3">
                <Lock className="h-6 w-6 text-[#1D4ED8] dark:text-cyan-300 mx-auto" />
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Sign in free to attempt all {practiceQuestions.length || 25} Cell Biology MCQs with per-option explanations
                </p>
                <div className="flex flex-wrap justify-center gap-2">
                  <Link
                    href={`/login?next=${encodeURIComponent(lessonPath)}`}
                    className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/sample#sample-mcqs"
                    className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white"
                  >
                    Try 8 Free Sample MCQs
                  </Link>
                </div>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(["all", "easy", "medium", "hard"] as const).map((diff) => {
                    const cnt =
                      diff === "all"
                        ? practiceQuestions.length
                        : practiceQuestions.filter((q) => q.difficulty === diff)
                            .length;
                    return (
                      <button
                        key={diff}
                        type="button"
                        onClick={() => setDiffFilter(diff)}
                        className={`rounded-xl border px-3 py-1.5 text-xs font-bold capitalize transition-colors ${
                          diffFilter === diff
                            ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-cyan-300"
                            : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {diff} ({cnt})
                      </button>
                    );
                  })}
                </div>

                {mcqError && (
                  <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                    {mcqError}
                  </p>
                )}

                <div className="space-y-4">
                  {filteredQuestions.map((q, qIdx) => {
                    const checked = resultsByQ[q.id];
                    const isBusy = loadingQId === q.id;
                    const srcBadge = classifyQuestionSourceBadge({
                      source: q.source,
                      sourceYear: q.source_year,
                      isVerified: q.is_verified ?? true,
                      questionStyle:
                        q.question_style ??
                        (q.source?.toLowerCase().includes("pyq") ? "pyq" : "conceptual"),
                    });

                    return (
                      <div
                        key={q.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                            Question {qIdx + 1} of {filteredQuestions.length}
                          </span>
                          <div className="flex items-center gap-2">
                            <DifficultyBars difficulty={q.difficulty} />
                            {q.source && (
                              <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300">
                                {srcBadge.label}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white leading-relaxed">
                          <MathText text={q.question_text} />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2">
                          {q.options.map((opt) => {
                            const isPicked =
                              checked?.selectedLabel === opt.option_label;
                            const isCorrectOpt =
                              checked?.correctLabel === opt.option_label;

                            let optClass =
                              "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400";
                            if (checked) {
                              if (isCorrectOpt) {
                                optClass =
                                  "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200";
                              } else if (isPicked && !checked.isCorrect) {
                                optClass =
                                  "border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200";
                              } else {
                                optClass =
                                  "border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 opacity-75";
                              }
                            }

                            return (
                              <button
                                key={opt.option_label}
                                type="button"
                                disabled={Boolean(checked) || isBusy}
                                onClick={() =>
                                  handleSelectOption(q.id, opt.option_label)
                                }
                                className={`text-left rounded-xl border px-3.5 py-2.5 text-xs sm:text-sm font-medium transition-colors flex items-start gap-2 ${optClass}`}
                              >
                                <span className="font-extrabold shrink-0">
                                  {opt.option_label}.
                                </span>
                                <span className="flex-1">
                                  <MathText text={opt.option_text} />
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {checked && (
                          <div className="rounded-xl border border-blue-200/80 dark:border-blue-900 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                            <div className="flex items-center gap-2 text-xs font-extrabold">
                              {checked.isCorrect ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                                  <CheckCircle2 className="h-4 w-4" />
                                  Correct! Answer: {checked.correctLabel}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
                                  <XCircle className="h-4 w-4" />
                                  Incorrect (You chose {checked.selectedLabel})
                                  — Correct Answer: {checked.correctLabel}
                                </span>
                              )}
                            </div>

                            {checked.explanation && (
                              <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                <strong className="text-[#0B1F3A] dark:text-white">
                                  Key Concept:{" "}
                                </strong>
                                <MathText text={checked.explanation} />
                              </p>
                            )}

                            {Object.keys(checked.optionExplanations).length >
                              0 && (
                              <div className="pt-1 border-t border-slate-100 dark:border-slate-800 space-y-1">
                                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                                  Option-Wise Reasoning
                                </p>
                                {(["A", "B", "C", "D"] as const).map((lbl) => {
                                  const exp = checked.optionExplanations[lbl];
                                  if (!exp) return null;
                                  return (
                                    <p
                                      key={lbl}
                                      className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300"
                                    >
                                      <strong className="text-[#0B1F3A] dark:text-white">
                                        {lbl}:
                                      </strong>{" "}
                                      <MathText text={exp} />
                                    </p>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
