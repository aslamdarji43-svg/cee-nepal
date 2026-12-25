"use client";

import { useSyncExternalStore } from "react";
import { Check, HardDriveDownload } from "lucide-react";
import {
  getOfflineSavedChapter,
  removeOfflineSavedChapter,
  saveChapterForOffline,
} from "@/lib/pwa/offline-vault";
import type { ChapterSmartNoteDetailData } from "@/lib/learning/smart-notes";

interface SaveOfflineChapterButtonProps {
  detail: ChapterSmartNoteDetailData;
}

function subscribeOfflineVault(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("cee-offline-sync-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cee-offline-sync-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

export function SaveOfflineChapterButton({
  detail,
}: SaveOfflineChapterButtonProps) {
  const saved = useSyncExternalStore(
    subscribeOfflineVault,
    () => Boolean(getOfflineSavedChapter(detail.chapter.slug)),
    () => false
  );

  const handleToggle = () => {
    if (saved) {
      removeOfflineSavedChapter(detail.chapter.slug);
    } else {
      saveChapterForOffline(detail);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cee-offline-sync-updated"));
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={saved}
      title={
        saved
          ? "Saved for offline study — click to remove from offline vault"
          : "Download this chapter to study offline"
      }
      className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors print:hidden ${
        saved
          ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
      }`}
    >
      {saved ? (
        <>
          <Check className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Saved Offline</span>
        </>
      ) : (
        <>
          <HardDriveDownload className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Save Offline</span>
        </>
      )}
    </button>
  );
}
