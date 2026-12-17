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
          ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-[#1D4ED8]"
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
