"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Eye,
  Lightbulb,
  PlayCircle,
  Search,
  Sparkles,
} from "lucide-react";
import { stripLeadingStepNumber } from "@/components/math/formatProse";
import { MathText } from "@/components/math/MathText";
import { ReportContentErrorButton } from "@/components/ui/ReportContentErrorButton";
import { startCustomPracticeAction } from "@/app/dashboard/practice/actions";
import { classifyQuestionSourceBadge } from "@/lib/exams/scoring";
import type { FormulaCardBlock, StepByStepBlock } from "@/types/smart-notes";

export interface WorkedNumericalItem {
  id: string;
  subject: "physics" | "chemistry";
  chapterId: string | null;
  chapterSlug: string;
  chapterTitle: string;
  topicTitle: string;
  numerical: StepByStepBlock;
  formulaHint: FormulaCardBlock | null;
}

export interface LiveNumericalBankChapter {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectTitle: string;
  subjectKey: "physics" | "chemistry";
  totalNumericals: number;
  pyqNumericals: number;
  samplePrompts: Array<{
    id: string;
    questionText: string;
    source: string | null;
    sourceYear: number | null;
    isVerified: boolean;
    difficulty: string;
  }>;
}

export function NumericalLabClient({
  pathwayId,
  workedItems,
  bankChapters,
  totalDbNumericals,
}: {
  pathwayId: string | null;
  workedItems: WorkedNumericalItem[];
  bankChapters: LiveNumericalBankChapter[];
  totalDbNumericals: number;
}) {
  const [tab, setTab] = useState<"worked" | "drills">("worked");
  const [subjectFilter, setSubjectFilter] = useState<"all" | "physics" | "chemistry">(
    "all"
  );
  const [query, setQuery] = useState("");
  const [revealState, setRevealState] = useState<
    Record<string, { hint?: boolean; steps?: boolean; answer?: boolean }>
  >({});

  const filteredWorked = useMemo(() => {
    const q = query.trim().toLowerCase();
    return workedItems.filter((item) => {
      if (subjectFilter !== "all" && item.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        item.chapterTitle.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        item.numerical.title.toLowerCase().includes(q) ||
        (item.numerical.problemStatement ?? "").toLowerCase().includes(q)
      );
    });
  }, [workedItems, subjectFilter, query]);

  const filteredChapters = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bankChapters.filter((ch) => {
      if (subjectFilter !== "all" && ch.subjectKey !== subjectFilter) return false;
      if (!q) return true;
      return (
        ch.chapterTitle.toLowerCase().includes(q) ||
        ch.subjectTitle.toLowerCase().includes(q)
      );
    });
  }, [bankChapters, subjectFilter, query]);

  function toggleReveal(id: string, key: "hint" | "steps" | "answer") {
    setRevealState((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [key]: !prev[id]?.[key],
      },
    }));
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <Calculator className="h-3.5 w-3.5" />
              Physics &amp; Chemistry Numerical Laboratory
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Step-by-Step Numerical Studio &amp; Timed Practice Drills
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Master Physics &amp; Physical Chemistry calculations with progressive formula hints,
              step-by-step SI unit working, and{" "}
              <strong>{totalDbNumericals} verified live numerical MCQs</strong>.
            </p>
          </div>
          {pathwayId && totalDbNumericals > 0 && (
            <form
              action={async (fd) => {
                await startCustomPracticeAction({}, fd);
              }}
            >
              <input type="hidden" name="pathwayId" value={pathwayId} />
              <input type="hidden" name="sourceFilter" value="numerical_only" />
              <input type="hidden" name="questionCount" value="15" />
              <input type="hidden" name="negativeMarking" value="on" />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-500 px-4 py-2.5 text-xs font-bold text-white shadow-sm"
              >
                <PlayCircle className="h-4 w-4" />
                Start Mixed 15-Q Numerical Drill
              </button>
            </form>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setTab("worked")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === "worked"
                ? "bg-white text-[#0B1F3A]"
                : "bg-white/10 text-blue-100 hover:bg-white/20"
            }`}
          >
            Worked Step-by-Step Studio ({workedItems.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("drills")}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              tab === "drills"
                ? "bg-white text-[#0B1F3A]"
                : "bg-white/10 text-blue-100 hover:bg-white/20"
            }`}
          >
            Live Numerical MCQ Bank ({totalDbNumericals} Qs)
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "physics", "chemistry"] as const).map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => setSubjectFilter(sub)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold capitalize transition-colors ${
                subjectFilter === sub
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {sub === "all" ? "Physics & Chemistry" : sub}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search formula, chapter, or numerical topic..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-4 py-2 text-sm text-[#0B1F3A] dark:text-white"
          />
        </div>
      </section>

      {tab === "worked" ? (
        <div className="space-y-4">
          {filteredWorked.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-8 text-center text-sm text-slate-500">
              No worked numerical examples match your filter.
            </div>
          ) : (
            filteredWorked.map((item, idx) => {
              const st = revealState[item.id] ?? {};
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#1D4ED8] dark:text-cyan-300">
                          {item.subject} #{idx + 1}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {item.chapterTitle} • {item.topicTitle}
                        </span>
                      </div>
                      <h2 className="text-base sm:text-lg font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                        {item.numerical.title}
                      </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <ReportContentErrorButton
                        resourceLabel={item.numerical.title}
                        contextRef={`numerical:${item.chapterSlug}:${item.numerical.title}`}
                      />
                      <Link
                        href={`/dashboard/notes/${item.chapterSlug}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Smart Notes
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>

                  {item.numerical.problemStatement && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80 p-4 text-sm font-medium text-[#0B1F3A] dark:text-white leading-relaxed">
                      <MathText text={item.numerical.problemStatement} />
                    </div>
                  )}

                  <div className="flex flex-wrap gap-2">
                    {item.formulaHint && (
                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id, "hint")}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300"
                      >
                        <Lightbulb className="h-3.5 w-3.5" />
                        {st.hint ? "Hide Formula Hint" : "1. Show Formula Hint"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleReveal(item.id, "steps")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/30 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {st.steps
                        ? "Hide Step-by-Step Working"
                        : "2. Reveal Step-by-Step Calculation"}
                    </button>
                    {item.numerical.finalAnswer && (
                      <button
                        type="button"
                        onClick={() => toggleReveal(item.id, "answer")}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {st.answer ? "Hide Final Answer" : "3. Reveal Final Answer"}
                      </button>
                    )}
                  </div>

                  {st.hint && item.formulaHint && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2.5">
                      <p className="text-xs font-extrabold text-amber-900 dark:text-amber-200">
                        Formula &amp; Units Hint: <MathText text={item.formulaHint.title} />
                      </p>
                      <div className="text-sm font-semibold text-[#0B1F3A] dark:text-white overflow-x-auto">
                        <MathText text={item.formulaHint.formulaLatex} />
                      </div>
                      {item.formulaHint.variables.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                          {item.formulaHint.variables.map((v, vIdx) => (
                            <div
                              key={`${item.id}-var-${vIdx}`}
                              className="rounded-lg bg-white/80 dark:bg-slate-900/70 border border-amber-200/70 dark:border-amber-900/60 px-2.5 py-1.5 text-slate-700 dark:text-slate-200"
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
                      {item.formulaHint.siUnit && (
                        <p className="text-xs text-slate-700 dark:text-slate-300">
                          <strong>SI Unit:</strong>{" "}
                          <MathText text={item.formulaHint.siUnit} />
                          {item.formulaHint.dimensions ? (
                            <>
                              {" "}
                              • <strong>Dimensions:</strong>{" "}
                              <MathText text={item.formulaHint.dimensions} />
                            </>
                          ) : null}
                        </p>
                      )}
                    </div>
                  )}

                  {st.steps && (
                    <ol className="space-y-2 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/40 dark:bg-blue-950/20 p-4">
                      {item.numerical.steps.map((step, sIdx) => (
                        <li
                          key={`${item.id}-step-${sIdx}`}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                        >
                          <span className="h-5 w-5 rounded-full bg-[#1D4ED8] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {sIdx + 1}
                          </span>
                          <MathText text={stripLeadingStepNumber(step)} />
                        </li>
                      ))}
                    </ol>
                  )}

                  {st.answer && item.numerical.finalAnswer && (
                    <div className="space-y-2.5">
                      <div className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm font-bold text-emerald-900 dark:text-emerald-200">
                        Final Answer: <MathText text={item.numerical.finalAnswer} />
                      </div>
                      {item.formulaHint?.examTip && (
                        <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/60 dark:bg-rose-950/25 px-4 py-2.5 text-xs text-rose-900 dark:text-rose-200">
                          <strong>Common Mistake / MEC Exam Tip:</strong>{" "}
                          <MathText text={item.formulaHint.examTip} />
                        </div>
                      )}
                      {pathwayId && item.chapterId && (
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/dashboard/practice?chapterId=${item.chapterId}&sourceFilter=numerical_only`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                          >
                            <PlayCircle className="h-3.5 w-3.5" />
                            Practice Related Numericals in {item.chapterTitle}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredChapters.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-8 text-center text-sm text-slate-500">
              No live chapter numerical banks found for this filter.
            </div>
          ) : (
            filteredChapters.map((ch) => (
              <div
                key={ch.chapterId}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 shadow-sm flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {ch.subjectTitle}
                    </span>
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      {ch.totalNumericals} Numericals ({ch.pyqNumericals} PYQs)
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                    {ch.chapterTitle}
                  </h3>

                  <div className="space-y-2">
                    {ch.samplePrompts.map((sp) => {
                      const badge = classifyQuestionSourceBadge({
                        source: sp.source,
                        sourceYear: sp.sourceYear,
                        isVerified: sp.isVerified,
                        questionStyle: "numerical",
                      });
                      return (
                        <div
                          key={sp.id}
                          className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 text-xs space-y-1"
                        >
                          <span className="inline-block rounded bg-white dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                            {badge.label}
                          </span>
                          <div className="text-slate-700 dark:text-slate-200 line-clamp-2">
                            <MathText text={sp.questionText} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {pathwayId && (
                    <form
                      action={async (fd) => {
                        await startCustomPracticeAction({}, fd);
                      }}
                    >
                      <input type="hidden" name="pathwayId" value={pathwayId} />
                      <input type="hidden" name="chapterId" value={ch.chapterId} />
                      <input type="hidden" name="sourceFilter" value="numerical_only" />
                      <input
                        type="hidden"
                        name="questionCount"
                        value={String(Math.min(20, Math.max(5, ch.totalNumericals)))}
                      />
                      <input type="hidden" name="negativeMarking" value="on" />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-3.5 py-2 text-xs font-bold text-white"
                      >
                        <PlayCircle className="h-3.5 w-3.5" />
                        Practice Numericals
                      </button>
                    </form>
                  )}
                  <Link
                    href={`/dashboard/notes/${ch.chapterSlug}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    Formula Sheet
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
