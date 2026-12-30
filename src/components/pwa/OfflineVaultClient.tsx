"use client";

import "katex/dist/katex.min.css";
import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  HardDriveDownload,
  RefreshCw,
  Trash2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { ChapterSmartNotesReader } from "@/components/notes/ChapterSmartNotesReader";
import {
  readProgressSyncQueue,
  removeOfflineSavedChapter,
  type OfflineSavedChapterRecord,
} from "@/lib/pwa/offline-vault";

const OFFLINE_NOTES_STORAGE_KEY = "cee_nepal_offline_notes_v1";

function subscribeVault(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("cee-offline-sync-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cee-offline-sync-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function subscribeOnline(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function OfflineVaultClient() {
  const rawVaultJson = useSyncExternalStore(
    subscribeVault,
    () => {
      try {
        return window.localStorage.getItem(OFFLINE_NOTES_STORAGE_KEY) ?? "";
      } catch {
        return "";
      }
    },
    () => ""
  );

  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => (typeof navigator !== "undefined" ? navigator.onLine : true),
    () => true
  );

  const queuedCount = useSyncExternalStore(
    subscribeVault,
    () => readProgressSyncQueue().length,
    () => 0
  );

  const savedChapters = useMemo<OfflineSavedChapterRecord[]>(() => {
    if (!rawVaultJson) return [];
    try {
      const map = JSON.parse(rawVaultJson) as Record<
        string,
        OfflineSavedChapterRecord
      >;
      return Object.values(map).sort((a, b) =>
        b.savedAtIso.localeCompare(a.savedAtIso)
      );
    } catch {
      return [];
    }
  }, [rawVaultJson]);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  const activeSlug =
    selectedSlug && savedChapters.some((c) => c.chapterSlug === selectedSlug)
      ? selectedSlug
      : savedChapters[0]?.chapterSlug ?? null;

  const handleRemove = (slug: string) => {
    removeOfflineSavedChapter(slug);
    if (selectedSlug === slug) {
      setSelectedSlug(null);
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("cee-offline-sync-updated"));
    }
  };

  const activeChapter =
    savedChapters.find((c) => c.chapterSlug === activeSlug) ?? null;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0B121D] px-4 py-6 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-200">
                <HardDriveDownload className="h-3.5 w-3.5" />
                CEE Nepal Offline Study Vault
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                  isOnline
                    ? "bg-emerald-950/60 border border-emerald-500/40 text-emerald-200"
                    : "bg-amber-950/60 border border-amber-500/40 text-amber-200"
                }`}
              >
                {isOnline ? (
                  <>
                    <Wifi className="h-3 w-3" /> Online
                  </>
                ) : (
                  <>
                    <WifiOff className="h-3 w-3" /> Offline Mode
                  </>
                )}
              </span>
              {queuedCount > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-[#163760] border border-[#244D80] px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                  <RefreshCw className="h-3 w-3" />
                  {queuedCount} queued to sync
                </span>
              )}
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight">
              Saved Smart Notes ({savedChapters.length})
            </h1>
            <p className="text-xs sm:text-sm text-slate-200">
              Read downloaded MEC chapters without internet. Section progress
              and notes sync automatically once you reconnect.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard/notes"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#163760] hover:bg-[#1E467A] border border-[#244D80] px-4 py-2 text-xs font-semibold text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Smart Notes Library
            </Link>
          </div>
        </header>

        {savedChapters.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <BookOpen className="h-10 w-10 text-slate-400 mx-auto" />
            <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
              No Smart Notes downloaded for offline use yet
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
              Open any Smart Notes chapter while online and click{" "}
              <strong>Save Offline</strong> to keep its explanations, tables,
              diagrams, and 1-page sheet available anytime.
            </p>
            <div className="pt-2">
              <Link
                href="/dashboard/notes"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-5 py-2.5 text-sm font-bold text-white transition-colors"
              >
                Browse Smart Notes
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {savedChapters.map((item) => {
                const isActive = item.chapterSlug === activeSlug;
                return (
                  <div
                    key={item.chapterSlug}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                      isActive
                        ? "border-[#1D4ED8] bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-blue-300"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedSlug(item.chapterSlug)}
                      className="text-left"
                    >
                      {item.chapterTitle}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemove(item.chapterSlug)}
                      title={`Remove ${item.chapterTitle} from offline vault`}
                      aria-label={`Remove ${item.chapterTitle} from offline vault`}
                      className="rounded p-0.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            {activeChapter && (
              <ChapterSmartNotesReader
                key={activeChapter.chapterSlug}
                data={activeChapter.detail}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
