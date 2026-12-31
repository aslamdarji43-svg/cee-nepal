"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Printer,
  RotateCw,
  Share2,
  Sparkles,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { sanitizeSvgMarkup } from "@/lib/security/svg-sanitizer";
import {
  BuiltinSvgDiagram,
  UploadedDiagramViewer,
} from "@/components/notes/SvgDiagramRegistry";
import type {
  ConceptPostcardLayout,
  NormalizedConceptPostcardItem,
  StudentVisualInteractionRecord,
} from "@/types/visual-learning";

interface ConceptPostcardGridProps {
  chapterId: string;
  items: NormalizedConceptPostcardItem[];
  interactionsByKey: Record<string, StudentVisualInteractionRecord>;
  isAuthenticated: boolean;
  onToggleBookmark?: (item: {
    resourceKey: string;
    title: string;
    subtopic: string;
  }) => void;
  onToggleComplete?: (item: {
    resourceKey: string;
    title: string;
  }) => void;
}

const LAYOUT_META: Record<
  ConceptPostcardLayout,
  { label: string; headerBg: string; border: string }
> = {
  concept: {
    label: "Core Concept Card",
    headerBg: "bg-[#EEF3FA] dark:bg-blue-950/50 text-[#0F294A] dark:text-blue-200",
    border: "border-[#D7E0EE] dark:border-blue-900/60",
  },
  scientist: {
    label: "Scientist & Discovery",
    headerBg: "bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200",
    border: "border-amber-200 dark:border-amber-900/60",
  },
  terminology: {
    label: "Biological Terminology",
    headerBg: "bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-200",
    border: "border-[#C7E2D6] dark:border-emerald-900/60",
  },
  physics_law: {
    label: "Physics Law & Principle",
    headerBg: "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-900 dark:text-indigo-200",
    border: "border-indigo-200 dark:border-indigo-900/60",
  },
  chemistry_reaction: {
    label: "Reaction Postcard",
    headerBg: "bg-purple-50 dark:bg-purple-950/40 text-purple-900 dark:text-purple-200",
    border: "border-purple-200 dark:border-purple-900/60",
  },
  comparison: {
    label: "Key Distinction Card",
    headerBg: "bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200",
    border: "border-slate-200 dark:border-slate-700",
  },
};

export function ConceptPostcardGrid({
  chapterId,
  items,
  interactionsByKey,
  isAuthenticated,
  onToggleBookmark,
  onToggleComplete,
}: ConceptPostcardGridProps) {
  const [layoutFilter, setLayoutFilter] = useState<ConceptPostcardLayout | "all">("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState<"grid" | "study">("grid");
  const [studyIndex, setStudyIndex] = useState(0);
  const [flippedKey, setFlippedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (layoutFilter !== "all" && item.card.layout !== layoutFilter) return false;
      if (onlyBookmarked && !interactionsByKey[item.resourceKey]?.is_bookmarked) {
        return false;
      }
      return true;
    });
  }, [items, layoutFilter, onlyBookmarked, interactionsByKey]);

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
        No concept postcards are published for this chapter yet.
      </div>
    );
  }

  async function handleShare(item: NormalizedConceptPostcardItem) {
    const shareText = `${item.title} (${item.subtopic}) — CEE Nepal\n${item.card.definition}${
      typeof window !== "undefined" ? `\n${window.location.href}` : ""
    }`;
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopiedKey(item.resourceKey);
        setTimeout(() => setCopiedKey(null), 2000);
      }
    } catch {
      // Ignore clipboard failures gracefully
    }
  }

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "concept", "scientist", "terminology", "physics_law", "chemistry_reaction"] as const).map(
            (key) => {
              const count =
                key === "all"
                  ? items.length
                  : items.filter((i) => i.card.layout === key).length;
              if (key !== "all" && count === 0) return null;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setLayoutFilter(key)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    layoutFilter === key
                      ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                      : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {key === "all" ? "All Cards" : LAYOUT_META[key].label} ({count})
                </button>
              );
            }
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 p-0.5">
            <button
              type="button"
              onClick={() => setStudyMode("grid")}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                studyMode === "grid"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              Grid ({filtered.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setStudyIndex(0);
                setFlippedKey(null);
                setStudyMode("study");
              }}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                studyMode === "study"
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <RotateCw className="h-3 w-3" />
              Study &amp; Flip
            </button>
          </div>
          {isAuthenticated && (
            <button
              type="button"
              onClick={() => setOnlyBookmarked((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${
                onlyBookmarked
                  ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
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
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Cards
          </button>
        </div>
      </div>

      {studyMode === "study" && filtered.length > 0 ? (() => {
        const safeIdx = Math.min(studyIndex, filtered.length - 1);
        const current = filtered[safeIdx];
        const meta = LAYOUT_META[current.card.layout] ?? LAYOUT_META.concept;
        const isFlipped = flippedKey === current.resourceKey;
        const safeSvg = current.card.sanitizedSvg
          ? sanitizeSvgMarkup(current.card.sanitizedSvg)
          : null;

        return (
          <div className="max-w-2xl mx-auto space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0F294A] dark:text-white tabular-nums">
                Postcard {safeIdx + 1} of {filtered.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeIdx === 0}
                  onClick={() => {
                    setFlippedKey(null);
                    setStudyIndex((i) => Math.max(0, i - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 font-semibold disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <button
                  type="button"
                  disabled={safeIdx >= filtered.length - 1}
                  onClick={() => {
                    setFlippedKey(null);
                    setStudyIndex((i) => Math.min(filtered.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 font-semibold disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <article className={`rounded-xl border bg-white dark:bg-[#121C2B] overflow-hidden shadow-sm ${meta.border}`}>
              <div className={`px-4 py-3 flex items-center justify-between gap-2 ${meta.headerBg}`}>
                <span className="text-[11px] font-bold uppercase tracking-wider">
                  {meta.label} &bull; {isFlipped ? "Takeaways & Recall" : "Concept Visual Prompt"}
                </span>
                <button
                  type="button"
                  onClick={() => setFlippedKey(isFlipped ? null : current.resourceKey)}
                  className="inline-flex items-center gap-1 rounded-md bg-white/90 dark:bg-slate-900/90 px-2.5 py-1 text-[11px] font-bold text-[#0F294A] dark:text-white border border-black/10"
                >
                  <RotateCw className="h-3 w-3" />
                  {isFlipped ? "View Front" : "Flip Card"}
                </button>
              </div>

              <div className="p-5 sm:p-6 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {current.subtopic}
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
                    <MathText text={current.title} />
                  </h3>
                </div>

                {!isFlipped ? (
                  <div className="space-y-4">
                    {current.card.definition && (
                      <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-900 border border-[#ECEAE4] dark:border-slate-800 p-3.5 text-sm font-medium text-[#0F294A] dark:text-slate-100 leading-relaxed">
                        <MathText text={current.card.definition} />
                      </div>
                    )}
                    {current.card.formulaLatex && (
                      <div className="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 px-3 py-2.5 text-center text-base font-bold text-[#0F294A] dark:text-white overflow-x-auto">
                        <MathText text={current.card.formulaLatex} />
                      </div>
                    )}
                    {current.card.imageUrl && (
                      <UploadedDiagramViewer title={current.title} imageUrl={current.card.imageUrl} />
                    )}
                    {current.card.diagramKey && (
                      <BuiltinSvgDiagram diagramKey={current.card.diagramKey} />
                    )}
                    {safeSvg?.ok && safeSvg.sanitized && (
                      <div
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white p-3 overflow-auto max-h-60"
                        dangerouslySetInnerHTML={{ __html: safeSvg.sanitized }}
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setFlippedKey(current.resourceKey)}
                      className="w-full rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] py-2.5 text-xs font-semibold text-white hover:opacity-95"
                    >
                      Flip for Essential Facts, Mnemonic &amp; Exam Trap →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {current.card.keyFacts.length > 0 && (
                      <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200">
                        {current.card.keyFacts.map((fact, idx) => (
                          <li key={idx} className="flex items-start gap-2 leading-relaxed">
                            <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#1B6B52] shrink-0" />
                            <span>
                              <MathText text={fact} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {current.card.examTrap && (
                      <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">CEE Trap:</strong>{" "}
                          <MathText text={current.card.examTrap} />
                        </div>
                      </div>
                    )}
                    {current.card.memoryTrick && (
                      <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/25 px-3 py-2 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-sky-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="font-bold">Memory Trick:</strong>{" "}
                          <MathText text={current.card.memoryTrick} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </article>
          </div>
        );
      })() : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((item) => {
          const meta = LAYOUT_META[item.card.layout] ?? LAYOUT_META.concept;
          const interaction = interactionsByKey[item.resourceKey];
          const isBookmarked = Boolean(interaction?.is_bookmarked);
          const isCompleted = Boolean(interaction?.is_completed);
          const safeSvg = item.card.sanitizedSvg
            ? sanitizeSvgMarkup(item.card.sanitizedSvg)
            : null;

          return (
            <article
              key={item.resourceKey}
              className={`rounded-xl border bg-white dark:bg-[#121C2B] overflow-hidden flex flex-col justify-between break-inside-avoid ${meta.border}`}
            >
              <div>
                {/* Postcard Header Strip */}
                <div className={`px-4 py-2.5 flex items-center justify-between gap-2 ${meta.headerBg}`}>
                  <span className="text-[11px] font-bold uppercase tracking-wider">
                    {meta.label}
                  </span>
                  <span className="text-[11px] font-medium opacity-80 truncate max-w-[55%]">
                    {item.subtopic}
                  </span>
                </div>

                <div className="p-4 sm:p-5 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white leading-snug">
                    <MathText text={item.title} />
                  </h3>

                  {/* Definition Box */}
                  {item.card.definition && (
                    <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-900 border border-[#ECEAE4] dark:border-slate-800 p-3 text-xs sm:text-sm font-medium text-[#0F294A] dark:text-slate-100 leading-relaxed">
                      <MathText text={item.card.definition} />
                    </div>
                  )}

                  {/* Formula if present */}
                  {item.card.formulaLatex && (
                    <div className="rounded-lg bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-900 px-3 py-2 text-center text-sm font-bold text-[#0F294A] dark:text-white overflow-x-auto">
                      <MathText text={item.card.formulaLatex} />
                    </div>
                  )}

                  {/* Key Facts */}
                  {item.card.keyFacts.length > 0 && (
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200">
                      {item.card.keyFacts.map((fact, idx) => (
                        <li key={idx} className="flex items-start gap-2 leading-relaxed">
                          <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#1B6B52] shrink-0" />
                          <span>
                            <MathText text={fact} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Mini Visual */}
                  {item.card.imageUrl && (
                    <UploadedDiagramViewer
                      title={item.title}
                      imageUrl={item.card.imageUrl}
                    />
                  )}
                  {item.card.diagramKey && (
                    <BuiltinSvgDiagram diagramKey={item.card.diagramKey} />
                  )}
                  {safeSvg?.ok && safeSvg.sanitized && (
                    <div
                      className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white p-3 overflow-auto max-h-56"
                      dangerouslySetInnerHTML={{ __html: safeSvg.sanitized }}
                    />
                  )}

                  {/* Common CEE Trap */}
                  {item.card.examTrap && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/25 px-3 py-2 text-xs text-amber-950 dark:text-amber-200 flex items-start gap-2">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">CEE Trap:</strong>{" "}
                        <MathText text={item.card.examTrap} />
                      </div>
                    </div>
                  )}

                  {/* Memory Trick */}
                  {item.card.memoryTrick && (
                    <div className="rounded-lg border border-sky-200 dark:border-sky-900 bg-sky-50/60 dark:bg-sky-950/25 px-3 py-2 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-sky-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="font-bold">Memory Trick:</strong>{" "}
                        <MathText text={item.card.memoryTrick} />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Actions */}
              <div className="px-4 py-2.5 border-t border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/70 flex flex-wrap items-center justify-between gap-2 print:hidden">
                <div className="flex items-center gap-1.5">
                  {isAuthenticated && onToggleBookmark && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleBookmark({
                          resourceKey: item.resourceKey,
                          title: item.title,
                          subtopic: item.subtopic,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors ${
                        isBookmarked
                          ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-200"
                          : "border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <Bookmark className={`h-3 w-3 ${isBookmarked ? "fill-current" : ""}`} />
                      {isBookmarked ? "Saved" : "Save"}
                    </button>
                  )}

                  {isAuthenticated && onToggleComplete && (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleComplete({
                          resourceKey: item.resourceKey,
                          title: item.title,
                        })
                      }
                      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold border transition-colors ${
                        isCompleted
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200"
                          : "border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      <CheckCircle2 className="h-3 w-3" />
                      {isCompleted ? "Studied" : "Mark Studied"}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleShare(item)}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                  >
                    {copiedKey === item.resourceKey ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Share2 className="h-3 w-3" />
                        Share
                      </>
                    )}
                  </button>
                </div>

                <Link
                  href={`/dashboard/practice?chapterId=${chapterId}`}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-[#155742] dark:text-emerald-400 hover:underline"
                >
                  <FlaskConical className="h-3 w-3" />
                  Practice MCQs
                </Link>
              </div>
            </article>
          );
        })}
      </div>
      )}
    </section>
  );
}
