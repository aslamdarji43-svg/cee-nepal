"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Bookmark,
  Check,
  CheckCircle2,
  Copy,
  FlaskConical,
  LayoutGrid,
  Printer,
  Search,
  Sigma,
} from "lucide-react";
import { stripLeadingStepNumber } from "@/components/math/formatProse";
import { MathText } from "@/components/math/MathText";
import type {
  NormalizedFormulaItem,
  StudentVisualInteractionRecord,
} from "@/types/visual-learning";

interface FormulaSheetPanelProps {
  chapterId: string;
  chapterTitle: string;
  formulas: NormalizedFormulaItem[];
  interactionsByKey: Record<string, StudentVisualInteractionRecord>;
  isAuthenticated: boolean;
  onToggleBookmark?: (item: {
    resourceKey: string;
    title: string;
  }) => void;
  onToggleComplete?: (item: {
    resourceKey: string;
    title: string;
  }) => void;
}

export function FormulaSheetPanel({
  chapterId,
  chapterTitle,
  formulas,
  interactionsByKey,
  isAuthenticated,
  onToggleBookmark,
  onToggleComplete,
}: FormulaSheetPanelProps) {
  const [search, setSearch] = useState("");
  const [subtopicFilter, setSubtopicFilter] = useState("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState<"cards" | "cheat_sheet" | "recall">("cards");
  const practiceMode = sheetMode === "recall";
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [quizChoiceByKey, setQuizChoiceByKey] = useState<Record<string, number>>({});

  const CHEAT_SHEET_PALETTES = [
    { border: "border-amber-200 dark:border-amber-900/70", header: "bg-amber-100/90 text-amber-950 dark:bg-amber-950/60 dark:text-amber-200" },
    { border: "border-blue-200 dark:border-blue-900/70", header: "bg-blue-100/90 text-blue-950 dark:bg-blue-950/60 dark:text-blue-200" },
    { border: "border-purple-200 dark:border-purple-900/70", header: "bg-purple-100/90 text-purple-950 dark:bg-purple-950/60 dark:text-purple-200" },
    { border: "border-emerald-200 dark:border-emerald-900/70", header: "bg-emerald-100/90 text-emerald-950 dark:bg-emerald-950/60 dark:text-emerald-200" },
  ];

  const subtopics = useMemo(
    () => Array.from(new Set(formulas.map((f) => f.formula.subtopic).filter(Boolean))),
    [formulas]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return formulas.filter((item) => {
      if (subtopicFilter !== "all" && item.formula.subtopic !== subtopicFilter) {
        return false;
      }
      if (onlyBookmarked && !interactionsByKey[item.resourceKey]?.is_bookmarked) {
        return false;
      }
      if (!q) return true;
      return (
        item.formula.formulaName.toLowerCase().includes(q) ||
        item.formula.subtopic.toLowerCase().includes(q) ||
        item.formula.formulaLatex.toLowerCase().includes(q) ||
        (item.formula.examApplication ?? "").toLowerCase().includes(q)
      );
    });
  }, [formulas, search, subtopicFilter, onlyBookmarked, interactionsByKey]);

  const groupedBySubtopic = useMemo(() => {
    const groups = new Map<string, NormalizedFormulaItem[]>();
    for (const item of filtered) {
      const key = item.formula.subtopic || "Core Formulas";
      const bucket = groups.get(key) ?? [];
      bucket.push(item);
      groups.set(key, bucket);
    }
    return Array.from(groups.entries());
  }, [filtered]);

  async function handleCopyFormula(key: string, latex: string) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(latex);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  }

  if (formulas.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
        No quantitative formulas are required or published for this chapter.
      </div>
    );
  }

  return (
    <section className="space-y-5">
      {/* Formula Sheet Header & Controls */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <Sigma className="h-3.5 w-3.5" />
              Verified Formula Sheet ({formulas.length} Entries)
            </span>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
              {chapterTitle} — Complete Formula Reference
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 print:hidden">
            <button
              type="button"
              onClick={() =>
                setSheetMode((m) => (m === "cheat_sheet" ? "cards" : "cheat_sheet"))
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                sheetMode === "cheat_sheet"
                  ? "border-[#0F294A] bg-[#0F294A] text-white"
                  : "border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 text-[#0F294A] dark:text-slate-200"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              {sheetMode === "cheat_sheet" ? "Standard Cards" : "Cheat Sheet Poster"}
            </button>
            <button
              type="button"
              onClick={() => {
                setSheetMode((m) => (m === "recall" ? "cards" : "recall"));
                setRevealedIds(new Set());
                setQuizChoiceByKey({});
              }}
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                practiceMode
                  ? "border-[#1B6B52] bg-[#1B6B52] text-white"
                  : "border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300"
              }`}
            >
              <Sigma className="h-3.5 w-3.5" />
              {practiceMode ? "Exit Formula Recall" : "Formula Recall Mode"}
            </button>
            {isAuthenticated && (
              <button
                type="button"
                onClick={() => setOnlyBookmarked((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  onlyBookmarked
                    ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
                    : "border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-200"
                }`}
              >
                <Bookmark className="h-3.5 w-3.5" />
                Bookmarked
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") window.print();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#183B66]"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Formula Sheet
            </button>
          </div>
        </div>

        {/* Search & Subtopic Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5 print:hidden">
          <div className="relative flex-1">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search formula, symbol, unit, or application..."
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 pl-9 pr-3 py-2 text-xs sm:text-sm text-[#0F294A] dark:text-white"
            />
          </div>
          {subtopics.length > 1 && (
            <select
              value={subtopicFilter}
              onChange={(e) => setSubtopicFilter(e.target.value)}
              aria-label="Filter by subtopic"
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              <option value="all">All Subtopics ({formulas.length})</option>
              {subtopics.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Cheat Sheet Poster View (Boxed 2-Column Cheat Sheet Layout) OR Detailed Formula Entries */}
      {sheetMode === "cheat_sheet" ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {groupedBySubtopic.map(([subtopicTitle, items], groupIdx) => {
            const pal = CHEAT_SHEET_PALETTES[groupIdx % CHEAT_SHEET_PALETTES.length];
            return (
              <section
                key={subtopicTitle}
                className={`rounded-xl border-2 ${pal.border} bg-white dark:bg-[#121C2B] overflow-hidden break-inside-avoid`}
              >
                <div className={`px-4 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wide ${pal.header}`}>
                  {groupIdx + 1}. <MathText text={subtopicTitle} />
                </div>
                <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((item) => {
                    const fm = item.formula;
                    return (
                      <div
                        key={item.resourceKey}
                        className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="flex items-start justify-between gap-1.5">
                          <p className="text-[11px] font-bold text-[#0F294A] dark:text-white leading-snug">
                            <MathText text={fm.formulaName} />
                          </p>
                          {fm.siUnit && (
                            <span className="rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300 shrink-0">
                              <MathText text={fm.siUnit} />
                            </span>
                          )}
                        </div>
                        <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 px-2.5 py-2 text-center text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white overflow-x-auto">
                          <MathText
                            text={
                              /(\$|\\\(|\\\[)/.test(fm.formulaLatex)
                                ? fm.formulaLatex
                                : `$$${fm.formulaLatex}$$`
                            }
                          />
                        </div>
                        {fm.examApplication && (
                          <p className="text-[10.5px] text-slate-600 dark:text-slate-300 leading-snug">
                            <MathText text={fm.examApplication} />
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
      <div className="space-y-4">
        {filtered.map((item) => {
          const f = item.formula;
          const interaction = interactionsByKey[item.resourceKey];
          const isBookmarked = Boolean(interaction?.is_bookmarked);
          const isCompleted = Boolean(interaction?.is_completed);

          return (
            <article
              key={item.resourceKey}
              className="rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-4 break-inside-avoid"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                    <MathText text={f.subtopic} />
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white mt-0.5">
                    <MathText text={f.formulaName} />
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {f.siUnit && (
                    <span className="rounded-md border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/40 px-2.5 py-0.5 text-[11px] font-bold text-[#0F294A] dark:text-indigo-200">
                      SI Unit: <MathText text={f.siUnit} />
                    </span>
                  )}
                  {f.dimensions && (
                    <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                      Dim: <MathText text={f.dimensions} />
                    </span>
                  )}
                </div>
              </div>

              {/* Main Equation Box + Copy OR Formula Recall Challenge */}
              {practiceMode && !revealedIds.has(item.resourceKey) ? (() => {
                const formulaIndex = filtered.findIndex(
                  (x) => x.resourceKey === item.resourceKey
                );
                const distractors = filtered
                  .filter((x) => x.resourceKey !== item.resourceKey)
                  .slice(0, 3)
                  .map((x) => ({
                    label: x.formula.formulaName,
                    latex: x.formula.formulaLatex,
                    isTarget: false,
                  }));
                const choicePool = [
                  {
                    label: f.formulaName,
                    latex: f.formulaLatex,
                    isTarget: true,
                  },
                  ...distractors,
                ];
                // Deterministic cyclic rotation so correct option isn't always first
                const shift = choicePool.length > 1 ? formulaIndex % choicePool.length : 0;
                const rotated = [
                  ...choicePool.slice(shift),
                  ...choicePool.slice(0, shift),
                ];
                const pickedIdx = quizChoiceByKey[item.resourceKey];

                return (
                  <div className="rounded-xl border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2]/50 dark:bg-[#0E2B22]/40 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#155742] dark:text-emerald-300">
                        {rotated.length >= 2 ? (
                          <>
                            Select the matching equation for &ldquo;
                            <MathText text={f.formulaName} />
                            &rdquo;:
                          </>
                        ) : (
                          <>
                            Recall equation for &ldquo;
                            <MathText text={f.formulaName} />
                            &rdquo; before revealing:
                          </>
                        )}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedIds((prev) => {
                            const next = new Set(prev);
                            next.add(item.resourceKey);
                            return next;
                          })
                        }
                        className="rounded-md border border-[#1B6B52] px-2.5 py-1 text-[11px] font-bold text-[#155742] dark:text-emerald-300 hover:bg-white dark:hover:bg-slate-900"
                      >
                        Reveal Formula
                      </button>
                    </div>
                    {rotated.length >= 2 && (
                      <div className="grid sm:grid-cols-2 gap-2">
                        {rotated.map((opt, idx) => {
                          const chosen = pickedIdx === idx;
                          const showStatus = pickedIdx !== undefined;
                          const cls = showStatus
                            ? opt.isTarget
                              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60"
                              : chosen
                              ? "border-rose-400 bg-rose-50 dark:bg-rose-950/60"
                              : "border-slate-200 dark:border-slate-800 opacity-75"
                            : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-[#0F294A]";
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setQuizChoiceByKey((prev) => ({
                                  ...prev,
                                  [item.resourceKey]: idx,
                                }))
                              }
                              className={`rounded-lg border p-2.5 text-center text-xs overflow-x-auto transition-colors ${cls}`}
                            >
                              <MathText
                                text={
                                  /(\$|\\\(|\\\[)/.test(opt.latex)
                                    ? opt.latex
                                    : `$${opt.latex}$`
                                }
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })() : (
              <div className="relative rounded-xl border border-indigo-100 dark:border-indigo-900/60 bg-[#F8FAFF] dark:bg-slate-950 px-4 py-3.5 pr-20 sm:pr-24 text-center text-base sm:text-lg font-bold text-[#0F294A] dark:text-white overflow-x-auto">
                <MathText
                  text={
                    /(\$|\\\(|\\\[)/.test(f.formulaLatex)
                      ? f.formulaLatex
                      : `$$${f.formulaLatex}$$`
                  }
                />
                <button
                  type="button"
                  onClick={() => handleCopyFormula(item.resourceKey, f.formulaLatex)}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 print:hidden"
                  title="Copy LaTeX formula"
                >
                  {copiedKey === item.resourceKey ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              </div>
              )}

              {/* Variables Breakdown */}
              {f.variables.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
                  {f.variables.map((v, i) => (
                    <div
                      key={`${v.symbol}-${i}`}
                      className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-slate-700 dark:text-slate-200"
                    >
                      <strong className="text-[#0F294A] dark:text-white">
                        <MathText text={v.symbol} />:
                      </strong>{" "}
                      <MathText text={v.meaning} />
                      {v.unit ? (
                        <span className="text-slate-500 dark:text-slate-400">
                          {" "}
                          (<MathText text={v.unit} />)
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}

              {/* Applicable Conditions & Variations */}
              {(f.applicableConditions ||
                (f.relatedVariations && f.relatedVariations.length > 0)) && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  {f.applicableConditions && (
                    <div className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 space-y-1">
                      <p className="font-bold text-[#0F294A] dark:text-white">
                        Applicable Conditions
                      </p>
                      <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                        <MathText text={f.applicableConditions} />
                      </p>
                    </div>
                  )}
                  {f.relatedVariations && f.relatedVariations.length > 0 && (
                    <div className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 space-y-1">
                      <p className="font-bold text-[#0F294A] dark:text-white">
                        Related Variations
                      </p>
                      <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                        {f.relatedVariations.map((vr, idx) => (
                          <li key={idx}>
                            <MathText text={vr} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Solved Example */}
              {f.solvedExample && (
                <div className="rounded-lg border border-[#C7E2D6] dark:border-emerald-900 bg-[#EDF6F2]/60 dark:bg-[#0E2B22]/60 p-3.5 text-xs space-y-2">
                  <p className="font-bold text-[#155742] dark:text-emerald-300">
                    Solved Numerical Example
                  </p>
                  <p className="font-semibold text-[#0F294A] dark:text-white">
                    <MathText text={f.solvedExample.problem} />
                  </p>
                  <ol className="space-y-1 list-decimal list-inside text-slate-700 dark:text-slate-200">
                    {f.solvedExample.steps.map((st, idx) => (
                      <li key={idx}>
                        <MathText text={stripLeadingStepNumber(st)} />
                      </li>
                    ))}
                  </ol>
                  {f.solvedExample.answer && (
                    <p className="font-bold text-[#155742] dark:text-emerald-300">
                      Answer: <MathText text={f.solvedExample.answer} />
                    </p>
                  )}
                </div>
              )}

              {/* Common Mistakes & Exam Application */}
              {(f.commonMistakes || f.examApplication) && (
                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  {f.commonMistakes && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/25 p-3 text-amber-950 dark:text-amber-200 flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>Common Mistake:</strong>{" "}
                        <MathText text={f.commonMistakes} />
                      </div>
                    </div>
                  )}
                  {f.examApplication && (
                    <div className="rounded-lg border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/25 p-3 text-[#0F294A] dark:text-blue-100">
                      <strong>MEC Exam Application:</strong>{" "}
                      <MathText text={f.examApplication} />
                    </div>
                  )}
                </div>
              )}

              {/* Connected Actions: Bookmark, Mastered, Practice MCQs, PYQs */}
              <div className="pt-3 border-t border-[#ECEAE4] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 print:hidden">
                <div className="flex flex-wrap items-center gap-1.5">
                  {isAuthenticated && onToggleBookmark && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          resourceKey: item.resourceKey,
                          title: f.formulaName,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                        isBookmarked
                          ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                          : "border-[#E5E2DA] dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`} />
                      {isBookmarked ? "Bookmarked" : "Bookmark"}
                    </button>
                  )}
                  {isAuthenticated && onToggleComplete && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleComplete({
                          resourceKey: item.resourceKey,
                          title: f.formulaName,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                        isCompleted
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200"
                          : "border-[#E5E2DA] dark:border-slate-700 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {isCompleted ? "Formula Mastered" : "Mark Mastered"}
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/dashboard/practice?chapterId=${chapterId}&sourceFilter=pyq`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300"
                  >
                    <Award className="h-3.5 w-3.5" />
                    Related PYQs
                  </Link>
                  <Link
                    href={`/dashboard/practice?chapterId=${chapterId}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] px-3 py-1 text-xs font-semibold text-white hover:bg-[#183B66]"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    Practice MCQs
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </section>
  );
}
