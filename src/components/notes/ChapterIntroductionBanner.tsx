"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FlaskConical,
  Layers,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import type { ChapterSmartNoteDetailData } from "@/lib/learning/smart-notes";

interface ChapterIntroductionBannerProps {
  data: ChapterSmartNoteDetailData;
}

export function ChapterIntroductionBanner({
  data,
}: ChapterIntroductionBannerProps) {
  const [syllabusOpen, setSyllabusOpen] = useState(false);
  const { chapter, chapterNote, sections, microNodes, mcqSummary } = data;
  if (!chapterNote) return null;

  const topicNodes = microNodes.filter((n) => n.node_level === "topic");
  const subtopicNodes = microNodes.filter((n) => n.node_level === "subtopic");
  const microConceptNodes = microNodes.filter(
    (n) => n.node_level === "micro_concept"
  );

  const coveredMcCount = microConceptNodes.filter((m) => m.mcqCount > 0).length;
  const totalMcCount = microConceptNodes.length;
  const hasDiagrams = sections.some((s) =>
    s.content_blocks.some((b) => b.type === "diagram" || b.type === "chart")
  );
  const hasQuickTable = Boolean(
    chapterNote.one_page_revision.quickTable?.rows?.length
  );
  const weightPercent = Math.round((chapter.mec_weightage_questions / 200) * 1000) / 10;

  const isFullyCovered =
    hasDiagrams &&
    hasQuickTable &&
    (totalMcCount === 0 || coveredMcCount === totalMcCount);

  return (
    <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-4 print:shadow-none print:border-slate-300">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#155742] dark:text-emerald-300">
              Official MEC Syllabus Mapped
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${
                isFullyCovered
                  ? "bg-[#EEF3F9] dark:bg-slate-800 border-[#C8D8EA] dark:border-slate-700 text-[#0F294A] dark:text-slate-200"
                  : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300"
              }`}
            >
              {isFullyCovered
                ? `In Progress · ${coveredMcCount}/${totalMcCount} MEC MCs Mapped (${mcqSummary.totalMcqs} MCQs)`
                : `In Progress · ${coveredMcCount}/${totalMcCount} MEC MCs with MCQs`}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
              {chapter.mec_weightage_questions}/200 MEC Qs ({weightPercent}%)
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Clock className="h-3.5 w-3.5" />~
              {chapterNote.estimated_reading_minutes} min study
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300">
              <FlaskConical className="h-3.5 w-3.5" />
              {mcqSummary.totalMcqs} MCQs
              {mcqSummary.pyqCount > 0 ? ` · ${mcqSummary.pyqCount} PYQs` : ""}
            </span>
          </div>

          <h1 className="font-display text-xl sm:text-2xl font-bold text-[#0F294A] dark:text-white tracking-tight">
            {chapterNote.title}
          </h1>

          <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed max-w-[75ch]">
            <MathText text={chapterNote.summary_intro} />
          </p>

          {chapterNote.importance_note && (
            <p className="inline-flex items-center gap-1.5 rounded-lg bg-[#FBF5EA] dark:bg-amber-950/30 border border-[#E8D5B5] dark:border-amber-900 px-3 py-1.5 text-xs font-semibold text-[#7A4E12] dark:text-amber-200">
              <BookOpen className="h-3.5 w-3.5 shrink-0" />
              <MathText text={chapterNote.importance_note} />
            </p>
          )}
        </div>

        <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 print:hidden">
          <Link
            href={`/dashboard/practice?chapterId=${chapter.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white transition-opacity"
          >
            Practice {mcqSummary.totalMcqs} Chapter MCQs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {mcqSummary.pyqCount > 0 && (
            <Link
              href={`/dashboard/practice?chapterId=${chapter.id}&sourceFilter=pyq`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200"
            >
              Solve {mcqSummary.pyqCount} Verified PYQs
            </Link>
          )}
          <ContextualAiButton
            label="Ask CEE Nepal AI"
            mode="academic"
            prompt={`Help me understand the most important MEC concepts and common MCQ traps in "${chapter.title}" (${chapter.mec_section?.toUpperCase() ?? "CEE"}).`}
            contextRef={`smart-note:${chapter.slug}`}
            className="justify-center"
          />
        </div>
      </div>

      {chapterNote.learning_objectives.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
            Chapter Learning Objectives
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {chapterNote.learning_objectives.map((obj, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2 rounded-xl bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-slate-700 dark:text-slate-300"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                <MathText text={obj} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expandable MEC Micro-Syllabus Mapping */}
      {microNodes.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 print:hidden">
          <button
            type="button"
            onClick={() => setSyllabusOpen((v) => !v)}
            aria-expanded={syllabusOpen}
            className="w-full flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-4 py-2.5 text-left hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#0B1F3A] dark:text-white">
              <Layers className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400" />
              MEC Micro-Syllabus Mapping ({topicNodes.length} Topics ·{" "}
              {subtopicNodes.length} Subtopics · {totalMcCount} Micro-Concepts)
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-400">
              {syllabusOpen ? "Hide Map" : "View Micro-Concept Map"}
              {syllabusOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </span>
          </button>

          {syllabusOpen && (
            <div className="mt-3 space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950 p-4">
              {topicNodes.map((tp) => {
                const childSubs = subtopicNodes.filter(
                  (s) => s.parent_id === tp.id
                );
                return (
                  <div key={tp.id} className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#0B1F3A] dark:text-white">
                        {tp.title}
                      </p>
                      <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                        {tp.mcqCount} mapped MCQs
                      </span>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {childSubs.map((st) => {
                        const childMcs = microConceptNodes.filter(
                          (m) => m.parent_id === st.id
                        );
                        return (
                          <div
                            key={st.id}
                            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-1.5"
                          >
                            <p className="text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
                              {st.title}
                            </p>
                            <ul className="space-y-1">
                              {childMcs.map((mc) => (
                                <li
                                  key={mc.id}
                                  className="flex items-start justify-between gap-2 text-[11px] text-slate-700 dark:text-slate-300"
                                >
                                  <span className="leading-snug">
                                    • <MathText text={mc.title} />
                                  </span>
                                  <Link
                                    href={`/dashboard/practice?chapterId=${chapter.id}&microConceptId=${mc.id}`}
                                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                      mc.mcqCount > 0
                                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                    }`}
                                  >
                                    {mc.mcqCount} Q
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
