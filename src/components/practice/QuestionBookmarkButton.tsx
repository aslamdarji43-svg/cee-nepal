"use client";

import { useState } from "react";
import { Bookmark, Loader2 } from "lucide-react";

interface QuestionBookmarkButtonProps {
  questionId: string;
  initialBookmarked: boolean;
  onToggleChange?: (questionId: string, bookmarked: boolean) => void;
}

export function QuestionBookmarkButton({
  questionId,
  initialBookmarked,
  onToggleChange,
}: QuestionBookmarkButtonProps) {
  const [bookmarked, setBookmarked] = useState(initialBookmarked);
  const [pending, setPending] = useState(false);

  async function handleToggle() {
    if (pending) return;
    const next = !bookmarked;
    setBookmarked(next);
    setPending(true);

    try {
      const res = await fetch("/api/practice/bookmarks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, bookmarked: next }),
      });

      if (!res.ok) {
        setBookmarked(!next);
      } else {
        onToggleChange?.(questionId, next);
      }
    } catch {
      setBookmarked(!next);
    } finally {
      setPending(false);
    }
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => void handleToggle()}
      aria-pressed={bookmarked}
      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
        bookmarked
          ? "border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/60"
          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:border-blue-300 dark:hover:border-blue-500 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
      }`}
    >
      {pending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <Bookmark
          className={`h-3.5 w-3.5 ${bookmarked ? "fill-current" : ""}`}
        />
      )}
      <span>{bookmarked ? "Bookmarked" : "Bookmark"}</span>
    </button>
  );
}
