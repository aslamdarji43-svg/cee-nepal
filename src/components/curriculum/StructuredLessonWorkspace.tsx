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
  PlayCircle,
  RotateCcw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import { NoteBlockRenderer } from "@/components/notes/NoteBlockRenderer";
import { MathText } from "@/components/math/MathText";
import { startConfiguredExamAction } from "@/app/dashboard/practice/actions";
import { DifficultyBars } from "@/components/ui/VisualPrimitives";
import { classifyQuestionSourceBadge } from "@/lib/exams/scoring";
import type {
  StructuredLessonContent,
  StructuredLessonSection,
} from "@/types/database";
import type {
  BulletCardBlock,
  ComparisonTableBlock,
  ExamFactBlock,
  FlashcardBlock,
  FormulaCardBlock,
} from "@/types/smart-notes";

export interface LessonPracticeQuestionItem {
  id: string;
  question_text: string;
  difficulty: "easy" | "medium" | "hard";
  source: string;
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
    "sections" | "diagrams" | "exam_facts" | "revision" | "practice"
  >("sections");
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

  const { examFacts, flashcards, formulas, tables, keyDefinitions } =
    useMemo(() => {
      const facts: Array<{
        key: string;
        sectionTitle: string;
        block: ExamFactBlock;
      }> = [];
      const cards: Array<{ key: string; block: FlashcardBlock }> = [];
      const forms: FormulaCardBlock[] = [];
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
          } else if (blk.type === "formula_card") {
            forms.push(blk);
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
        formulas: forms,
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
          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-[76ch]">
            {structured.summary_intro}
          </p>
        )}

        {structured.importance_note && (
          <div className="rounded-lg bg-white/10 border border-white/15 px-3.5 py-2 text-xs text-slate-100">
            <strong className="text-amber-200">MECEE-BL Weightage:</strong>{" "}
            {structured.importance_note}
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
                    <span className="leading-snug">{obj}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
      </section>

      {/* Workspace Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E2DA] dark:border-slate-800 pb-3">
        <div className="flex flex-wrap gap-1.5 w-full lg:w-auto">
          <button
            type="button"
            onClick={() => setViewMode("sections")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === "sections"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            All Sections ({sections.length})
          </button>

          <button
            type="button"
            onClick={() => setViewMode("diagrams")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === "diagrams"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            }`}
          >
            <ImageIcon className="h-3.5 w-3.5" />
            Diagrams ({diagramItems.length})
          </button>

          <button
            type="button"
            onClick={() => setViewMode("exam_facts")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === "exam_facts"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Exam Facts ({examFacts.length})
          </button>

          <button
            type="button"
            onClick={() => setViewMode("revision")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === "revision"
                ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                : "border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] text-slate-700 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Revision &amp; Flashcards
          </button>

          <button
            type="button"
            onClick={() => setViewMode("practice")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              viewMode === "practice"
                ? "bg-[#1B6B52] text-white"
                : "border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 hover:opacity-90"
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            {isAuthenticated
              ? `${practiceQuestions.length} MCQs & Mini Test`
              : "MCQs & Mini Test"}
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

      {/* Mode 1: Interactive Lesson Sections */}
      {viewMode === "sections" && (
        <div className="space-y-4">
          {sections.map((sec) => {
            const isCollapsed = collapsedIds.has(sec.id);
            const meta =
              SECTION_TYPE_META[sec.section_type] ?? SECTION_TYPE_META.concept;

            return (
              <article
                key={sec.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4"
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
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#0B1F3A] dark:text-white">
                      {sec.title}
                    </h2>
                    {sec.subtitle && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                        {sec.subtitle}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-expanded={!isCollapsed}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0 self-start sm:self-auto"
                  >
                    {isCollapsed ? (
                      <>
                        <ChevronDown className="h-4 w-4" />
                        Expand Section
                      </>
                    ) : (
                      <>
                        <ChevronUp className="h-4 w-4" />
                        Collapse Section
                      </>
                    )}
                  </button>
                </div>

                {!isCollapsed && (
                  <div className="space-y-5 pt-3 border-t border-slate-100 dark:border-slate-800">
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
        </div>
      )}

      {/* Mode 3: Exam Facts, Traps & Formula Reference */}
      {viewMode === "exam_facts" && (
        <div className="space-y-4">
          {examFacts.map((item) => (
            <div
              key={item.key}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 sm:p-5 space-y-1.5"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {item.sectionTitle}
              </p>
              <NoteBlockRenderer block={item.block} blockKey={item.key} />
            </div>
          ))}

          {formulas.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Quantitative &amp; Structural Equations ({formulas.length})
              </h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {formulas.map((f, i) => (
                  <NoteBlockRenderer
                    key={`formula-${i}`}
                    block={f}
                    blockKey={`formula:${i}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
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
                        {f.title}
                      </p>
                      <div className="text-sm text-[#1D4ED8] dark:text-cyan-300 overflow-x-auto">
                        <MathText text={f.latex} />
                      </div>
                      {f.unit && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {f.unit}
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
                        {m.title}
                      </p>
                      <p className="text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
                        {m.hook}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300">
                        {m.meaning}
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
                      {kd.keyTerm}
                    </p>
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <MathText text={kd.firstBullet} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {flashcards.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Active Recall Flashcards ({flashcards.length})
              </h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {flashcards.map((fc) => (
                  <NoteBlockRenderer
                    key={fc.key}
                    block={fc.block}
                    blockKey={fc.key}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Mode 5: 25 Lesson Practice MCQs + 10-Question Timed Mini Assessment */}
      {viewMode === "practice" && (
        <div className="space-y-6">
          {/* 10-Question Timed Mini Assessment Card */}
          {miniExam && (
            <div className="rounded-2xl border-2 border-emerald-200 dark:border-emerald-900/70 bg-gradient-to-br from-emerald-50/80 via-white to-blue-50/60 dark:from-emerald-950/30 dark:via-[#0D192B] dark:to-slate-900 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                  <Award className="h-3.5 w-3.5" />
                  10-Question Timed Mini Assessment
                </span>
                <h3 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                  {miniExam.title}
                </h3>
                {miniExam.description && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
                    {miniExam.description}
                  </p>
                )}
                <p className="text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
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
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition-colors"
                  >
                    <PlayCircle className="h-4 w-4" />
                    Start 10-Q Mini Test
                  </button>
                </form>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(lessonPath)}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white shrink-0"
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
                      isVerified: true,
                      questionStyle:
                        q.source?.toLowerCase().includes("pyq") ? "pyq" : "conceptual",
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
