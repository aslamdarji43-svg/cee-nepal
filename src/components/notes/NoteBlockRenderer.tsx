"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  HelpCircle,
  Highlighter,
  Lightbulb,
  RotateCw,
  Sigma,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  stripLeadingBullet,
  stripLeadingStepNumber,
} from "@/components/math/formatProse";
import { MathText } from "@/components/math/MathText";
import { NoteFlowchart } from "./NoteFlowchart";
import { BuiltinSvgDiagram, UploadedDiagramViewer } from "./SvgDiagramRegistry";

const NoteChartBlock = dynamic(
  () => import("./NoteChartBlock").then((mod) => mod.NoteChartBlock),
  {
    loading: () => (
      <div className="h-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/70 cee-shimmer" />
    ),
  }
);
import type {
  FlashcardBlock,
  FormulaCardBlock,
  KnowledgeCheckBlock,
  SmartNoteBlock,
  StepByStepBlock,
} from "@/types/smart-notes";

interface NoteBlockRendererProps {
  block: SmartNoteBlock;
  blockKey?: string;
  isHighlighted?: boolean;
  onToggleHighlight?: (blockKey: string) => void;
  completedCheckIds?: Set<string>;
  weakCheckIds?: Set<string>;
  onCheckSolved?: (checkId: string, isCorrect?: boolean) => void;
  onSaveFlashcard?: (card: FlashcardBlock) => Promise<void> | void;
}

function StepByStepView({ block }: { block: StepByStepBlock }) {
  const [progressiveMode, setProgressiveMode] = useState(false);
  const [revealedCount, setRevealedCount] = useState(1);
  const visibleSteps = progressiveMode
    ? block.steps.slice(0, revealedCount)
    : block.steps;
  const allRevealed = !progressiveMode || revealedCount >= block.steps.length;

  return (
    <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/70 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-display text-sm sm:text-base font-bold text-[#0F294A] dark:text-white">
          <MathText text={block.title} />
        </h4>
        {block.steps.length > 1 && (
          <button
            type="button"
            onClick={() => {
              if (progressiveMode) {
                setProgressiveMode(false);
              } else {
                setProgressiveMode(true);
                setRevealedCount(1);
              }
            }}
            className="rounded-lg border border-[#D4DFEA] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-[#1D4E89] dark:text-emerald-300 hover:border-[#0F294A]"
          >
            {progressiveMode ? "Show All Steps" : "Concept Builder (Step-by-Step)"}
          </button>
        )}
      </div>
      {block.problemStatement && (
        <div className="rounded-lg bg-white dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-3 text-slate-800 dark:text-slate-100 font-semibold text-sm">
          <MathText text={block.problemStatement} />
        </div>
      )}
      <ol className="space-y-2.5">
        {visibleSteps.map((step, idx) => (
          <li key={idx} className="flex items-start gap-2.5 text-slate-700 dark:text-slate-200 text-sm">
            <span className="h-5 w-5 rounded-full bg-[#0F294A] dark:bg-[#1B6B52] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
              {idx + 1}
            </span>
            <span className="leading-relaxed">
              <MathText text={stripLeadingStepNumber(step)} />
            </span>
          </li>
        ))}
      </ol>
      {progressiveMode && !allRevealed && (
        <button
          type="button"
          onClick={() => setRevealedCount((c) => Math.min(block.steps.length, c + 1))}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#155742]"
        >
          Reveal Next Step ({revealedCount}/{block.steps.length}) →
        </button>
      )}
      {block.finalAnswer && allRevealed && (
        <div className="rounded-lg bg-[#EDF6F2] dark:bg-emerald-950/30 border border-[#C7E2D6] dark:border-emerald-800 px-3.5 py-2 text-xs font-bold text-[#155742] dark:text-emerald-200">
          Result: <MathText text={block.finalAnswer} />
        </div>
      )}
    </div>
  );
}

function FormulaCardView({ block }: { block: FormulaCardBlock }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="rounded-2xl border border-indigo-200 dark:border-indigo-900 bg-gradient-to-br from-indigo-50/70 to-white dark:from-indigo-950/30 dark:to-slate-900 p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
          <Sigma className="h-3.5 w-3.5" />
          Formula &amp; Units Card
        </span>
        {(block.siUnit || block.dimensions) && (
          <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
            {block.siUnit && (
              <span className="rounded-md bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 text-[#0B1F3A] dark:text-indigo-200">
                SI: <MathText text={block.siUnit} />
              </span>
            )}
            {block.dimensions && (
              <span className="rounded-md bg-white dark:bg-slate-800 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 text-[#0B1F3A] dark:text-indigo-200">
                Dim: <MathText text={block.dimensions} />
              </span>
            )}
          </div>
        )}
      </div>

      <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
        <MathText text={block.title} />
      </h4>

      <div className="rounded-xl bg-white dark:bg-slate-950 border border-indigo-100 dark:border-indigo-900/60 px-4 py-3 text-center text-base font-bold text-[#0B1F3A] dark:text-white overflow-x-auto">
        <MathText
          text={
            /(\$|\\\(|\\\[)/.test(block.formulaLatex)
              ? block.formulaLatex
              : `$$${block.formulaLatex}$$`
          }
        />
      </div>

      <button
        type="button"
        onClick={() => setRevealed((v) => !v)}
        className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
      >
        {revealed ? (
          <>
            Hide Variable Breakdown &amp; Exam Tip <ChevronUp className="h-3.5 w-3.5" />
          </>
        ) : (
          <>
            Click to Reveal Variables &amp; Exam Tip <ChevronDown className="h-3.5 w-3.5" />
          </>
        )}
      </button>

      {revealed && (
        <div className="space-y-2 pt-1 text-xs text-slate-700 dark:text-slate-200">
          {block.variables.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {block.variables.map((v, i) => (
                <div
                  key={`${v.symbol}-${i}`}
                  className="rounded-lg bg-white/80 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-2.5 py-1.5"
                >
                  <strong className="text-[#0B1F3A] dark:text-white">
                    <MathText text={v.symbol} />:
                  </strong>{" "}
                  <MathText text={v.meaning} />
                  {v.unit ? (
                    <>
                      {" ("}
                      <MathText text={v.unit} />
                      {")"}
                    </>
                  ) : null}
                </div>
              ))}
            </div>
          )}
          {block.examTip && (
            <p className="rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-3 py-2 text-amber-900 dark:text-amber-200">
              <strong>MEC Tip:</strong> <MathText text={block.examTip} />
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function FlashcardView({
  block,
  onSaveFlashcard,
}: {
  block: FlashcardBlock;
  onSaveFlashcard?: (card: FlashcardBlock) => Promise<void> | void;
}) {
  const [flipped, setFlipped] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
          <RotateCw className="h-3.5 w-3.5" />
          Active Recall Flashcard
        </span>
        {onSaveFlashcard && (
          <button
            type="button"
            disabled={saved}
            onClick={async () => {
              await onSaveFlashcard(block);
              setSaved(true);
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100 disabled:opacity-60"
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            {saved ? "Added to Revision Deck" : "Add to D1–D30 Revision"}
          </button>
        )}
      </div>

      <button
        type="button"
        onClick={() => setFlipped((v) => !v)}
        className="w-full text-left rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 hover:border-[#1D4ED8] transition-colors space-y-2"
      >
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
          {flipped ? "Answer / Concept Reveal (Tap to flip back)" : "Prompt (Tap to reveal answer)"}
        </p>
        <p className="text-sm font-bold text-[#0B1F3A] dark:text-white leading-relaxed">
          <MathText text={flipped ? block.back : block.front} />
        </p>
        {!flipped && block.hint && (
          <p className="text-xs text-slate-500">
            Hint: <MathText text={block.hint} />
          </p>
        )}
      </button>
    </div>
  );
}

function KnowledgeCheckView({
  block,
  isCompleted,
  isWeak,
  onCheckSolved,
}: {
  block: KnowledgeCheckBlock;
  isCompleted: boolean;
  isWeak?: boolean;
  onCheckSolved?: (checkId: string, isCorrect?: boolean) => void;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const answered = selected !== null;
  const isRight = selected === block.correctIndex;

  return (
    <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
          <HelpCircle className="h-3.5 w-3.5" />
          Quick Concept Check
        </span>
        <div className="flex items-center gap-1.5">
          {isWeak && !isRight && (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-900/60 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-200">
              Needs Revision
            </span>
          )}
          {(isCompleted || (answered && isRight)) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-900 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Mastered
            </span>
          )}
        </div>
      </div>

      <p className="text-sm font-bold text-[#0B1F3A] dark:text-white leading-relaxed">
        <MathText text={block.prompt} />
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {block.options.map((opt, idx) => {
          const isChosen = selected === idx;
          const isCorrectOption = idx === block.correctIndex;
          let btnStyle =
            "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-[#1D4ED8]";
          if (answered) {
            if (isCorrectOption) {
              btnStyle =
                "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200 font-bold";
            } else if (isChosen) {
              btnStyle =
                "border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200";
            }
          }

          return (
            <button
              key={`${block.id}-${idx}`}
              type="button"
              onClick={() => {
                setSelected(idx);
                if (onCheckSolved) onCheckSolved(block.id, idx === block.correctIndex);
              }}
              className={`rounded-xl border px-3 py-2 text-left text-xs transition-colors flex items-start gap-2 ${btnStyle}`}
            >
              <span className="font-extrabold shrink-0">
                {String.fromCharCode(65 + idx)}.
              </span>
              <span className="flex-1">
                <MathText text={opt} />
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
            isRight
              ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100"
              : "border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100"
          }`}
        >
          {isRight ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
          )}
          <div>
            <p className="font-bold">
              {isRight
                ? "Correct!"
                : `Correct Answer: Option ${String.fromCharCode(65 + block.correctIndex)}`}
            </p>
            <p className="mt-0.5 leading-relaxed">
              <MathText text={block.explanation} />
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export function NoteBlockRenderer({
  block,
  blockKey,
  isHighlighted = false,
  onToggleHighlight,
  completedCheckIds,
  weakCheckIds,
  onCheckSolved,
  onSaveFlashcard,
}: NoteBlockRendererProps) {
  const highlightButton =
    blockKey && onToggleHighlight ? (
      <button
        type="button"
        onClick={() => onToggleHighlight(blockKey)}
        className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-bold transition-colors print:hidden ${
          isHighlighted
            ? "bg-amber-200/80 text-amber-950 dark:bg-amber-500/30 dark:text-amber-200"
            : "text-slate-400 hover:text-amber-700 hover:bg-amber-50 dark:hover:bg-slate-800"
        }`}
        title={isHighlighted ? "Remove highlight" : "Highlight key concept"}
      >
        <Highlighter className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">
          {isHighlighted ? "Highlighted" : "Highlight"}
        </span>
      </button>
    ) : null;

  switch (block.type) {
    case "bullet_card":
      return (
        <section
          className={`py-2.5 pl-4 border-l-2 transition-colors space-y-2 ${
            isHighlighted
              ? "border-amber-500 bg-amber-50/40 dark:bg-amber-950/20 pr-3 rounded-r-lg"
              : "border-[#C8D8EA] dark:border-slate-700"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-[15px] font-bold text-[#0F294A] dark:text-white leading-snug">
              <MathText text={block.title} />
            </h4>
            <div className="flex items-center gap-1.5">
              {block.keyTerm && (
                <span className="rounded-md bg-[#EEF3F9] dark:bg-slate-800 border border-[#D4DFEA] dark:border-slate-700 px-2 py-0.5 text-[11px] font-semibold text-[#1D4E89] dark:text-sky-300">
                  <MathText text={block.keyTerm} />
                </span>
              )}
              {highlightButton}
            </div>
          </div>
          <ul className="space-y-2 text-[14px] sm:text-[15px] text-slate-700 dark:text-slate-200 max-w-[70ch]">
            {block.bullets.map((b, idx) => (
              <li key={idx} className="flex items-start gap-2.5 leading-[1.65]">
                <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#1B6B52] dark:bg-emerald-400 shrink-0" />
                <span className="min-w-0">
                  <MathText text={stripLeadingBullet(b)} />
                </span>
              </li>
            ))}
          </ul>
          {block.highlightNote && (
            <p className="rounded-lg bg-[#EDF6F2] dark:bg-[#0E2B22] border-l-4 border-[#1B6B52] px-3.5 py-2.5 text-xs sm:text-[13px] text-[#0F294A] dark:text-emerald-100 leading-relaxed max-w-[70ch]">
              <strong>Definition / Key Point:</strong> <MathText text={block.highlightNote} />
            </p>
          )}
        </section>
      );

    case "step_by_step":
      return <StepByStepView block={block} />;

    case "timeline":
      return (
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-5 space-y-3">
          <h4 className="font-display text-sm sm:text-base font-bold text-[#0F294A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          <ol className="relative border-l-2 border-[#C8D8EA] dark:border-slate-700 ml-2.5 space-y-4 pl-5 py-1">
            {block.events.map((ev, idx) => (
              <li key={idx} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-[#1B6B52] ring-4 ring-white dark:ring-[#121C2B]"
                />
                <span className="inline-block rounded bg-[#EEF3F9] dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-[#1D4E89] dark:text-emerald-300 tabular-nums">
                  {ev.eraOrYear}
                </span>
                <p className="text-sm font-bold text-[#0F294A] dark:text-white mt-1">
                  <MathText text={ev.title} />
                </p>
                {ev.detail && (
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-0.5 max-w-[68ch]">
                    <MathText text={ev.detail} />
                  </p>
                )}
              </li>
            ))}
          </ol>
          {block.caption && (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              <MathText text={block.caption} />
            </p>
          )}
        </div>
      );

    case "formula_card":
      return <FormulaCardView block={block} />;

    case "comparison_table":
      return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-sm">
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  {block.headers.map((h, i) => (
                    <th key={i} className="px-3.5 py-2.5 font-bold whitespace-nowrap">
                      <MathText text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {block.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className={
                      rIdx % 2 === 0
                        ? "bg-white dark:bg-slate-900"
                        : "bg-slate-50/70 dark:bg-slate-950/50"
                    }
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-200 ${
                          cIdx === 0 ? "font-bold text-[#0B1F3A] dark:text-white" : ""
                        }`}
                      >
                        <MathText text={cell} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {block.caption && (
            <p className="text-xs text-slate-500 dark:text-slate-400 italic">
              <MathText text={block.caption} />
            </p>
          )}
        </div>
      );

    case "flowchart":
      return <NoteFlowchart block={block} />;

    case "diagram":
      return (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-sm">
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          {block.imageUrl ? (
            <UploadedDiagramViewer
              title={block.title}
              imageUrl={block.imageUrl}
              hotspots={block.hotspots}
            />
          ) : block.diagramKey ? (
            <BuiltinSvgDiagram diagramKey={block.diagramKey} />
          ) : null}
          {block.caption && (
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <strong>Caption:</strong> <MathText text={block.caption} />
            </p>
          )}
        </div>
      );

    case "chart":
      return <NoteChartBlock block={block} />;

    case "reaction_pathway":
      return (
        <div className="rounded-2xl border border-purple-200 dark:border-purple-900 bg-purple-50/40 dark:bg-purple-950/20 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300">
            <FlaskConical className="h-3.5 w-3.5" />
            Reaction Pathway &amp; Reagents
          </div>
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          <div className="space-y-2.5">
            {block.steps.map((step, i) => (
              <div
                key={i}
                className="rounded-xl bg-white dark:bg-slate-900 border border-purple-200/70 dark:border-purple-800 p-3 flex flex-col sm:flex-row sm:items-center gap-2 text-xs"
              >
                <span className="font-bold text-[#0B1F3A] dark:text-white">
                  <MathText text={step.substrate} />
                </span>
                <div className="flex items-center gap-1.5 text-purple-700 dark:text-purple-300 font-semibold">
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  <span className="rounded bg-purple-50 dark:bg-purple-950 px-2 py-0.5">
                    <MathText text={step.reagent} />
                    {step.condition ? ` (${step.condition})` : ""}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </div>
                <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                  <MathText text={step.product} />
                </span>
                {step.note && (
                  <span className="text-[11px] text-slate-500 sm:ml-auto">
                    <MathText text={step.note} />
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      );

    case "exam_fact": {
      const isTrap = block.category === "trap" || block.category === "confusion";
      return (
        <div
          className={`rounded-r-xl border border-l-4 p-4 sm:p-5 space-y-2.5 ${
            isTrap
              ? "border-amber-200 border-l-amber-600 dark:border-amber-800/70 dark:border-l-amber-400 bg-amber-50/60 dark:bg-amber-950/20"
              : "border-[#C7E2D6] border-l-[#1B6B52] dark:border-emerald-900/70 dark:border-l-emerald-400 bg-[#EDF6F2]/70 dark:bg-[#0E2B22]/60"
          }`}
        >
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider">
            {isTrap ? (
              <AlertTriangle className="h-4 w-4 text-amber-600" />
            ) : (
              <Lightbulb className="h-4 w-4 text-emerald-600" />
            )}
            <span className={isTrap ? "text-amber-800 dark:text-amber-300" : "text-emerald-800 dark:text-emerald-300"}>
              {block.category === "trap"
                ? "Common Exam Trap"
                : block.category === "confusion"
                ? "Frequently Confused"
                : block.category === "value"
                ? "Must-Know Constants & Values"
                : "High-Yield MEC Fact"}
            </span>
          </div>
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
            {block.points.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed">
                <span className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${isTrap ? "bg-amber-600" : "bg-emerald-600"}`} />
                <span>
                  <MathText text={stripLeadingBullet(p)} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    case "mnemonic":
      return (
        <div className="rounded-2xl border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/25 p-4 sm:p-5 space-y-2">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Memory Hook / Mnemonic
          </div>
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
          <p className="text-sm font-extrabold text-[#1D4ED8] dark:text-blue-300">
            &ldquo;<MathText text={block.mnemonic} />&rdquo;
          </p>
          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
            <MathText text={block.expansion} />
          </p>
        </div>
      );

    case "flashcard":
      return (
        <FlashcardView block={block} onSaveFlashcard={onSaveFlashcard} />
      );

    case "knowledge_check":
      return (
        <KnowledgeCheckView
          block={block}
          isCompleted={Boolean(completedCheckIds?.has(block.id))}
          isWeak={Boolean(weakCheckIds?.has(block.id))}
          onCheckSolved={onCheckSolved}
        />
      );
  }
}
