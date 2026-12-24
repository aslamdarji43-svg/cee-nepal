"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Check } from "lucide-react";
import { tagMistakeByQuestionAction } from "@/app/dashboard/mistakes/actions";
import { MISTAKE_CATEGORIES } from "@/lib/learning/engines";
import type { MistakeErrorCategory } from "@/types/database";

export function MistakeTagQuickAction({
  questionId,
  initialCategory = "uncategorized",
}: {
  questionId: string;
  initialCategory?: MistakeErrorCategory;
}) {
  const [category, setCategory] = useState<MistakeErrorCategory>(initialCategory);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: MistakeErrorCategory) {
    setCategory(next);
    setSaved(false);
    startTransition(async () => {
      const res = await tagMistakeByQuestionAction(questionId, next);
      if (!res.error) setSaved(true);
    });
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1 text-xs">
      <AlertCircle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
      <label
        htmlFor={`mistake-tag-${questionId}`}
        className="font-semibold text-amber-900 dark:text-amber-200 hidden sm:inline"
      >
        Tag error:
      </label>
      <select
        id={`mistake-tag-${questionId}`}
        value={category}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.value as MistakeErrorCategory)}
        className="bg-transparent font-bold text-[#0B1F3A] dark:text-amber-100 focus:outline-none cursor-pointer"
      >
        {MISTAKE_CATEGORIES.map((c) => (
          <option
            key={c.value}
            value={c.value}
            className="text-slate-900 bg-white"
          >
            {c.label}
          </option>
        ))}
      </select>
      {saved && <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
    </div>
  );
}
