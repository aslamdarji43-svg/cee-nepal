"use client";

import { useState } from "react";
import { Layers, Sparkles } from "lucide-react";
import { SmartNotesCmsClient } from "./SmartNotesCmsClient";
import { VisualToolkitCmsPanel } from "./VisualToolkitCmsPanel";
import type { AdminSmartNoteChapterBundle } from "@/lib/learning/smart-notes";
import type { AdminVisualStudioData } from "@/lib/learning/visual-admin";

interface AdminNotesStudioTabsProps {
  bundles: AdminSmartNoteChapterBundle[];
  visualData: AdminVisualStudioData;
}

export function AdminNotesStudioTabs({
  bundles,
  visualData,
}: AdminNotesStudioTabsProps) {
  const [studioMode, setStudioMode] = useState<"visual_toolkit" | "smart_notes">(
    "visual_toolkit"
  );

  return (
    <div className="space-y-6">
      <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-1">
        <button
          type="button"
          onClick={() => setStudioMode("visual_toolkit")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
            studioMode === "visual_toolkit"
              ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Visual Toolkit Builder (Mind Maps, Postcards, Formulas, Flashcards, Tables)
        </button>

        <button
          type="button"
          onClick={() => setStudioMode("smart_notes")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors ${
            studioMode === "smart_notes"
              ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
              : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Chapter Smart Note Sections &amp; JSON ({bundles.length} Chapters)
        </button>
      </div>

      {studioMode === "visual_toolkit" ? (
        <VisualToolkitCmsPanel initialData={visualData} />
      ) : (
        <SmartNotesCmsClient initialBundles={bundles} />
      )}
    </div>
  );
}
