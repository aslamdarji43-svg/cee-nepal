"use client";

import Link from "next/link";
import { AlertTriangle, Layers, ShieldAlert, Sparkles } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { NoteBlockRenderer } from "./NoteBlockRenderer";
import type {
  ExamFactBlock,
  FlashcardBlock,
  FormulaCardBlock,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";
import type { SmartNoteMicroNodeWithCount } from "@/lib/learning/smart-notes";

interface ExamFocusSectionProps {
  chapterTitle: string;
  chapterId: string;
  sections: SmartNoteSectionRecord[];
  microNodes: SmartNoteMicroNodeWithCount[];
  highlightedBlockSet: Set<string>;
  onToggleHighlight: (blockKey: string) => void;
  completedCheckSet: Set<string>;
  weakCheckSet: Set<string>;
  onCheckSolved: (checkId: string, isCorrect?: boolean) => void;
  onSaveFlashcard: (card: FlashcardBlock) => Promise<void> | void;
  onBackToTopics: () => void;
}

export function ExamFocusSection({
  chapterTitle,
  chapterId,
  sections,
  microNodes,
  highlightedBlockSet,
  onToggleHighlight,
  completedCheckSet,
  weakCheckSet,
  onCheckSolved,
  onSaveFlashcard,
  onBackToTopics,
}: ExamFocusSectionProps) {
  const examFactItems: Array<{ blockKey: string; sectionTitle: string; block: ExamFactBlock }> = [];
  const formulaItems: Array<{ blockKey: string; block: FormulaCardBlock }> = [];

  for (const sec of sections) {
    sec.content_blocks.forEach((blk, idx) => {
      if (blk.type === "exam_fact") {
        examFactItems.push({
          blockKey: `${sec.id}:${idx}`,
          sectionTitle: sec.title,
          block: blk,
        });
      } else if (blk.type === "formula_card") {
        formulaItems.push({
          blockKey: `${sec.id}:${idx}`,
          block: blk,
        });
      }
    });
  }

  const uncoveredMicroConcepts = microNodes.filter(
    (n) => n.node_level === "micro_concept" && n.mcqCount === 0
  );

  return (
    <section className="rounded-xl border border-rose-200 dark:border-rose-900 bg-white dark:bg-[#121C2B] p-5 sm:p-7 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-rose-100 dark:border-rose-900/60">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
            <ShieldAlert className="h-3.5 w-3.5" />
            MECEE-BL Exam Focus &amp; Common Pitfalls
          </span>
          <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
            {chapterTitle} — High-Yield Exam Focus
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

      {examFactItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Dedicated exam-trap callouts have not yet been added to this chapter.
        </div>
      ) : (
        <div className="space-y-4">
          {examFactItems.map((item) => (
            <NoteBlockRenderer
              key={item.blockKey}
              block={item.block}
              blockKey={item.blockKey}
              isHighlighted={highlightedBlockSet.has(item.blockKey)}
              onToggleHighlight={onToggleHighlight}
              completedCheckIds={completedCheckSet}
              weakCheckIds={weakCheckSet}
              onCheckSolved={onCheckSolved}
              onSaveFlashcard={onSaveFlashcard}
            />
          ))}
        </div>
      )}

      {formulaItems.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-indigo-600" />
            Exam Formula Values &amp; Boundary Conditions ({formulaItems.length})
          </h3>
          <div className="space-y-4">
            {formulaItems.map((f) => (
              <NoteBlockRenderer
                key={f.blockKey}
                block={f.block}
                blockKey={f.blockKey}
              />
            ))}
          </div>
        </div>
      )}

      {/* Honest MEC Micro-Concepts Status */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs sm:text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
            <Layers className="h-4 w-4 text-[#1D4ED8]" />
            Relevant MEC Micro-Concepts Coverage Check
          </h3>
          <Link
            href={`/dashboard/practice?chapterId=${chapterId}`}
            className="text-xs font-bold text-[#1D4ED8] hover:underline"
          >
            Practice Chapter Bank →
          </Link>
        </div>

        {uncoveredMicroConcepts.length === 0 ? (
          <p className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold">
            Every official micro-concept in this chapter currently has mapped practice MCQs.
          </p>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-amber-800 dark:text-amber-300 flex items-start gap-1.5 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
              <span>
                The following {uncoveredMicroConcepts.length} official MEC micro-concept
                {uncoveredMicroConcepts.length === 1 ? " has" : "s have"} 0 verified
                MCQs tagged directly in the bank yet — review them carefully from textbook notes:
              </span>
            </p>
            <div className="flex flex-wrap gap-1.5">
              {uncoveredMicroConcepts.map((mc) => (
                <span
                  key={mc.id}
                  className="rounded-lg border border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200"
                >
                  <MathText text={mc.title} />
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
