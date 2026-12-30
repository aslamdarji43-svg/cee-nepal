"use client";

import { useEffect, useState } from "react";
import {
  Bookmark,
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  Shuffle,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import type {
  NormalizedFlashcardItem,
  StudentVisualInteractionRecord,
} from "@/types/visual-learning";

interface InteractiveFlashcardDeckProps {
  cards: NormalizedFlashcardItem[];
  interactionsByKey: Record<string, StudentVisualInteractionRecord>;
  isAuthenticated: boolean;
  onRateConfidence?: (input: {
    resourceKey: string;
    title: string;
    confidence: "easy" | "medium" | "hard";
  }) => Promise<void> | void;
  onToggleBookmark?: (item: {
    resourceKey: string;
    title: string;
  }) => Promise<void> | void;
  onSaveToRevisionDeck?: (card: {
    front: string;
    back: string;
    hint?: string;
  }) => Promise<void> | void;
}

export function InteractiveFlashcardDeck({
  cards,
  interactionsByKey,
  isAuthenticated,
  onRateConfidence,
  onToggleBookmark,
  onSaveToRevisionDeck,
}: InteractiveFlashcardDeckProps) {
  const [shuffleOrder, setShuffleOrder] = useState<number[] | null>(null);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [syncedIds, setSyncedIds] = useState<Set<string>>(() => new Set());
  const [savingId, setSavingId] = useState<string | null>(null);

  const deck = shuffleOrder
    ? shuffleOrder.map((pos) => cards[pos]).filter(Boolean)
    : cards;
  const safeIndex = deck.length > 0 ? Math.min(index, deck.length - 1) : 0;
  const activeCard = deck[safeIndex] ?? null;

  useEffect(() => {
    if (!activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }
      if (e.key === "ArrowRight") {
        setFlipped(false);
        setIndex((i) => Math.min(deck.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setFlipped(false);
        setIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeCard, deck.length]);

  if (!activeCard) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
        No active-recall flashcards are published for this chapter yet.
      </div>
    );
  }

  const interaction = interactionsByKey[activeCard.resourceKey];
  const confidence = interaction?.confidence_rating ?? null;
  const isBookmarked = Boolean(interaction?.is_bookmarked);
  const isSynced = syncedIds.has(activeCard.id);

  function handleShuffle() {
    const order = cards.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    setShuffleOrder(order);
    setIndex(0);
    setFlipped(false);
  }

  const pct = Math.round(((safeIndex + 1) / deck.length) * 100);

  return (
    <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-5">
      {/* Header & Deck Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
            <RotateCw className="h-3.5 w-3.5" />
            Active Recall Deck ({safeIndex + 1} of {deck.length})
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {activeCard.subtopic} &bull; Use ← / → arrow keys to step through cards
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>

          {isAuthenticated && onToggleBookmark && (
            <button
              type="button"
              onClick={() =>
                onToggleBookmark({
                  resourceKey: activeCard.resourceKey,
                  title: activeCard.card.front.slice(0, 120),
                })
              }
              className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                isBookmarked
                  ? "border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/40 dark:text-amber-200"
                  : "border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-200"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${isBookmarked ? "fill-current" : ""}`} />
              {isBookmarked ? "Bookmarked" : "Bookmark"}
            </button>
          )}

          {isAuthenticated && onSaveToRevisionDeck && (
            <button
              type="button"
              disabled={isSynced || savingId === activeCard.id}
              onClick={async () => {
                setSavingId(activeCard.id);
                await onSaveToRevisionDeck({
                  front: activeCard.card.front,
                  back: activeCard.card.back,
                  hint: activeCard.card.hint,
                });
                setSyncedIds((prev) => new Set(prev).add(activeCard.id));
                setSavingId(null);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-3 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300 disabled:opacity-60"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {isSynced ? "Added to D1–D30" : "Add to D1–D30"}
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#1B6B52] transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* Interactive Card */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="w-full min-h-[210px] rounded-xl border-2 border-[#D7E0EE] dark:border-slate-700 bg-[#FAF9F6] dark:bg-[#0B121D] p-6 sm:p-8 text-left flex flex-col justify-between gap-4 hover:border-[#0F294A] dark:hover:border-emerald-600 transition-colors"
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
              flipped
                ? "bg-[#EDF6F2] text-[#155742] dark:bg-[#0E2B22] dark:text-emerald-300"
                : "bg-[#EEF3FA] text-[#0F294A] dark:bg-blue-950/60 dark:text-blue-200"
            }`}
          >
            {flipped ? "Answer & Explanation" : "Question Prompt"}
          </span>
          {confidence && (
            <span className="text-[11px] font-bold uppercase text-slate-500">
              Rated: {confidence}
            </span>
          )}
        </div>

        <div className="text-base sm:text-lg font-bold text-[#0F294A] dark:text-white leading-relaxed">
          <MathText text={flipped ? activeCard.card.back : activeCard.card.front} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>
            {!flipped && activeCard.card.hint ? (
              <>
                Hint: <MathText text={activeCard.card.hint} />
              </>
            ) : flipped && activeCard.card.examLinkNote ? (
              <MathText text={activeCard.card.examLinkNote} />
            ) : (
              "Click card to flip"
            )}
          </span>
          <span className="font-semibold text-[#0F294A] dark:text-emerald-300">
            {flipped ? "Hide Answer" : "Reveal Answer"}
          </span>
        </div>
      </button>

      {/* Confidence Rating + Next/Previous */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        {isAuthenticated && onRateConfidence ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-semibold text-slate-500 mr-1">
              Confidence:
            </span>
            {(
              [
                { key: "easy", label: "Easy", cls: "border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300" },
                { key: "medium", label: "Medium", cls: "border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300" },
                { key: "hard", label: "Difficult", cls: "border-rose-300 bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300" },
              ] as const
            ).map((btn) => (
              <button
                key={btn.key}
                type="button"
                onClick={async () => {
                  await onRateConfidence({
                    resourceKey: activeCard.resourceKey,
                    title: activeCard.card.front.slice(0, 120),
                    confidence: btn.key,
                  });
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                  confidence === btn.key
                    ? btn.cls
                    : "border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        ) : (
          <div />
        )}

        <div className="flex items-center gap-2 ml-auto">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => {
              setFlipped(false);
              setIndex((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={safeIndex >= deck.length - 1}
            onClick={() => {
              setFlipped(false);
              setIndex((i) => Math.min(deck.length - 1, i + 1));
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
