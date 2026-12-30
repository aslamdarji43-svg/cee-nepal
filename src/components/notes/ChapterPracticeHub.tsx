"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  FlaskConical,
  Layers,
  ListChecks,
  PlayCircle,
} from "lucide-react";
import { NoteBlockRenderer } from "./NoteBlockRenderer";
import { startConfiguredExamAction } from "@/app/dashboard/practice/actions";
import type { ChapterSmartNoteDetailData } from "@/lib/learning/smart-notes";
import type {
  KnowledgeCheckBlock,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";
import type { SmartNoteMicroNodeWithCount } from "@/lib/learning/smart-notes";

interface ChapterPracticeHubProps {
  chapterId: string;
  chapterTitle: string;
  totalMcqs: number;
  pyqCount: number;
  practiceNonPyqCount: number;
  chapterExams?: ChapterSmartNoteDetailData["chapterExams"];
  microNodes: SmartNoteMicroNodeWithCount[];
  sections: SmartNoteSectionRecord[];
  completedCheckSet: Set<string>;
  weakCheckSet: Set<string>;
  onCheckSolved: (checkId: string, isCorrect?: boolean) => void;
  onBackToTopics: () => void;
}

export function ChapterPracticeHub({
  chapterId,
  chapterTitle,
  totalMcqs,
  pyqCount,
  practiceNonPyqCount,
  chapterExams = [],
  microNodes,
  sections,
  completedCheckSet,
  weakCheckSet,
  onCheckSolved,
  onBackToTopics,
}: ChapterPracticeHubProps) {
  const inlineChecks: Array<{
    blockKey: string;
    sectionTitle: string;
    block: KnowledgeCheckBlock;
  }> = [];

  for (const sec of sections) {
    sec.content_blocks.forEach((blk, idx) => {
      if (blk.type === "knowledge_check") {
        inlineChecks.push({
          blockKey: `${sec.id}:${idx}`,
          sectionTitle: sec.title,
          block: blk,
        });
      }
    });
  }

  const topicNodes = microNodes.filter((n) => n.node_level === "topic");
  const microConcepts = microNodes.filter((n) => n.node_level === "micro_concept");

  return (
    <section className="space-y-6">
      {/* Verified PYQs vs Practice Breakdown */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E5E2DA] dark:border-slate-800">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
              <FlaskConical className="h-3.5 w-3.5" />
              Verified PYQs &amp; Micro-Concept Practice
            </span>
            <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
              {chapterTitle} — Question Bank Links
            </h2>
          </div>
          <button
            type="button"
            onClick={onBackToTopics}
            className="rounded-lg bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#183B66]"
          >
            Back to Topic View
          </button>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Total Verified Chapter Pool
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
              {totalMcqs} MCQs
            </p>
            <Link
              href={`/dashboard/practice?chapterId=${chapterId}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline"
            >
              Launch Full Chapter Practice <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/25 p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
              <Award className="h-3.5 w-3.5" />
              Verified Past-Year Questions
            </p>
            <p className="text-2xl font-extrabold text-emerald-800 dark:text-emerald-200">
              {pyqCount} PYQs
            </p>
            <Link
              href={`/dashboard/practice?chapterId=${chapterId}&sourceFilter=pyq`}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:underline"
            >
              Practice Only PYQs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-indigo-50/50 dark:bg-indigo-950/25 p-4 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
              <ListChecks className="h-3.5 w-3.5" />
              Conceptual &amp; Practice Set
            </p>
            <p className="text-2xl font-extrabold text-indigo-900 dark:text-indigo-100">
              {practiceNonPyqCount} Questions
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              {inlineChecks.length} inline concept checks below with step-by-step rationales
            </p>
          </div>
        </div>

        {/* Timed Chapter Mini Assessments */}
        {chapterExams.length > 0 && (
          <div className="space-y-3 pt-2">
            <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" />
              Timed Chapter Mini Assessments ({chapterExams.length})
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {chapterExams.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/50 dark:bg-blue-950/30 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                      {exam.title}
                    </p>
                    {exam.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {exam.description}
                      </p>
                    )}
                    <p className="text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {exam.total_questions} Qs &bull; {exam.duration_minutes} min &bull; +{exam.marks_per_correct} / &minus;{exam.negative_marks_per_wrong}
                    </p>
                  </div>
                  <form action={startConfiguredExamAction}>
                    <input type="hidden" name="examId" value={exam.id} />
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-3.5 py-2 text-xs font-bold text-white transition-colors"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Start Timed Mini Assessment
                    </button>
                  </form>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Micro-concept direct practice matrix */}
        {(topicNodes.length > 0 || microConcepts.length > 0) && (
          <div className="space-y-3 pt-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <Layers className="h-4 w-4 text-[#1D4ED8]" />
                Practice Linked to MEC Micro-Concepts
              </h3>
              <Link
                href="/dashboard/syllabus"
                className="text-xs font-bold text-[#1D4ED8] hover:underline"
              >
                Full Micro-Syllabus Explorer →
              </Link>
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {(microConcepts.length > 0 ? microConcepts : topicNodes).map((mc) => (
                <Link
                  key={mc.id}
                  href={`/dashboard/practice?chapterId=${chapterId}&microConceptId=${mc.id}`}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 px-3.5 py-2.5 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0B1F3A] dark:text-white truncate">
                      {mc.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {mc.mcqCount} verified MCQs
                      {mc.pyqCount > 0 ? ` · ${mc.pyqCount} PYQs` : ""}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-1 text-[10px] font-bold ${
                      mc.mcqCount > 0
                        ? "bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {mc.mcqCount > 0 ? "Practice" : "0 Mapped"}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Interactive Chapter Concept Checks with Explanations */}
      {inlineChecks.length > 0 && (
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
                Inline Chapter Concept Checks ({inlineChecks.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attempt each conceptual check below to view immediate solution explanations.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {inlineChecks.map((item) => (
              <div key={item.blockKey} className="space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  From Section: {item.sectionTitle}
                </p>
                <NoteBlockRenderer
                  block={item.block}
                  blockKey={item.blockKey}
                  completedCheckIds={completedCheckSet}
                  weakCheckIds={weakCheckSet}
                  onCheckSolved={onCheckSolved}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
