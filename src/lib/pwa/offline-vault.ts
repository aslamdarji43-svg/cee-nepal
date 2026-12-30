import type { ChapterSmartNoteDetailData } from "@/lib/learning/smart-notes";

const OFFLINE_NOTES_STORAGE_KEY = "cee_nepal_offline_notes_v1";
const SYNC_QUEUE_STORAGE_KEY = "cee_nepal_progress_sync_queue_v1";

export interface OfflineSavedChapterRecord {
  chapterSlug: string;
  chapterId: string;
  chapterTitle: string;
  mecSection: string | null;
  savedAtIso: string;
  detail: ChapterSmartNoteDetailData;
}

export interface OfflineProgressSyncItem {
  chapterId: string;
  chapterSlug: string;
  lastSectionId: string | null;
  completedSectionIds: string[];
  completedCheckIds: string[];
  weakCheckIds: string[];
  highlightedBlockKeys: string[];
  chapterPersonalNote: string;
  totalSectionsCount: number;
  fontSizePref: "sm" | "md" | "lg";
  queuedAtIso: string;
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function listOfflineSavedChapters(): OfflineSavedChapterRecord[] {
  const map = safeReadJson<Record<string, OfflineSavedChapterRecord>>(
    OFFLINE_NOTES_STORAGE_KEY,
    {}
  );
  return Object.values(map).sort((a, b) =>
    b.savedAtIso.localeCompare(a.savedAtIso)
  );
}

export function getOfflineSavedChapter(
  chapterSlug: string
): OfflineSavedChapterRecord | null {
  const map = safeReadJson<Record<string, OfflineSavedChapterRecord>>(
    OFFLINE_NOTES_STORAGE_KEY,
    {}
  );
  return map[chapterSlug] ?? null;
}

export function saveChapterForOffline(
  detail: ChapterSmartNoteDetailData
): OfflineSavedChapterRecord[] {
  const map = safeReadJson<Record<string, OfflineSavedChapterRecord>>(
    OFFLINE_NOTES_STORAGE_KEY,
    {}
  );
  map[detail.chapter.slug] = {
    chapterSlug: detail.chapter.slug,
    chapterId: detail.chapter.id,
    chapterTitle: detail.chapter.title,
    mecSection: detail.chapter.mec_section,
    savedAtIso: new Date().toISOString(),
    detail,
  };
  safeWriteJson(OFFLINE_NOTES_STORAGE_KEY, map);
  const dynamicStaticUrls: string[] = [
    `/dashboard/notes/${detail.chapter.slug}`,
    "/dashboard/notes",
    "/offline",
  ];
  if (typeof performance !== "undefined" && performance.getEntriesByType) {
    try {
      const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      for (const entry of resources) {
        if (
          entry.name.includes("/_next/static/css/") ||
          entry.name.includes("/_next/static/media/")
        ) {
          dynamicStaticUrls.push(new URL(entry.name).pathname);
        }
      }
    } catch {
      // Ignore performance API issues
    }
  }
  notifySwCacheUrls(Array.from(new Set(dynamicStaticUrls)));
  return Object.values(map);
}

export function removeOfflineSavedChapter(
  chapterSlug: string
): OfflineSavedChapterRecord[] {
  const map = safeReadJson<Record<string, OfflineSavedChapterRecord>>(
    OFFLINE_NOTES_STORAGE_KEY,
    {}
  );
  delete map[chapterSlug];
  safeWriteJson(OFFLINE_NOTES_STORAGE_KEY, map);
  return Object.values(map);
}

export function notifySwCacheUrls(urls: string[]): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  try {
    navigator.serviceWorker.controller?.postMessage({
      type: "CACHE_URLS",
      urls,
    });
  } catch {
    // Non-blocking prefetch hint
  }
}

export function readProgressSyncQueue(): OfflineProgressSyncItem[] {
  return safeReadJson<OfflineProgressSyncItem[]>(SYNC_QUEUE_STORAGE_KEY, []);
}

export function enqueueProgressSync(
  item: Omit<OfflineProgressSyncItem, "queuedAtIso">
): OfflineProgressSyncItem[] {
  const current = readProgressSyncQueue().filter(
    (entry) => entry.chapterId !== item.chapterId
  );
  const next = [
    ...current,
    { ...item, queuedAtIso: new Date().toISOString() },
  ];
  safeWriteJson(SYNC_QUEUE_STORAGE_KEY, next);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cee-offline-sync-updated"));
  }
  return next;
}

export function replaceProgressSyncQueue(
  items: OfflineProgressSyncItem[]
): void {
  safeWriteJson(SYNC_QUEUE_STORAGE_KEY, items);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cee-offline-sync-updated"));
  }
}
