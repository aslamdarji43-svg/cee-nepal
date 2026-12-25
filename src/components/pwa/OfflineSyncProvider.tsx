"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  RefreshCw,
  WifiOff,
  X,
} from "lucide-react";
import {
  readProgressSyncQueue,
  replaceProgressSyncQueue,
} from "@/lib/pwa/offline-vault";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const INSTALL_DISMISS_KEY = "cee_pwa_install_dismissed_v1";

function subscribeOnline(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function subscribeQueue(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("cee-offline-sync-updated", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cee-offline-sync-updated", callback);
    window.removeEventListener("storage", callback);
  };
}

function subscribeDismissed(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("cee-pwa-install-dismissed", callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener("cee-pwa-install-dismissed", callback);
    window.removeEventListener("storage", callback);
  };
}

function subscribeStandalone(callback: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia("(display-mode: standalone)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

export function OfflineSyncProvider() {
  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => (typeof navigator !== "undefined" ? navigator.onLine : true),
    () => true
  );
  const pendingCount = useSyncExternalStore(
    subscribeQueue,
    () => readProgressSyncQueue().length,
    () => 0
  );
  const installDismissed = useSyncExternalStore(
    subscribeDismissed,
    () => {
      try {
        return window.localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
      } catch {
        return false;
      }
    },
    () => true
  );
  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    () =>
      window.matchMedia("(display-mode: standalone)").matches ||
      Boolean((navigator as { standalone?: boolean }).standalone),
    () => false
  );

  const [syncState, setSyncState] = useState<
    "idle" | "syncing" | "synced" | "error"
  >("idle");
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);

  const flushSyncQueue = useCallback(async () => {
    if (typeof navigator !== "undefined" && !navigator.onLine) return;
    const queue = readProgressSyncQueue();
    if (queue.length === 0) return;

    setSyncState("syncing");
    const { saveSmartNoteProgressAction } = await import(
      "@/app/dashboard/notes/actions"
    );
    const remaining = [];
    let syncedAny = false;

    for (const item of queue) {
      try {
        const res = await saveSmartNoteProgressAction({
          chapterId: item.chapterId,
          lastSectionId: item.lastSectionId,
          completedSectionIds: item.completedSectionIds,
          completedCheckIds: item.completedCheckIds,
          weakCheckIds: item.weakCheckIds,
          highlightedBlockKeys: item.highlightedBlockKeys,
          chapterPersonalNote: item.chapterPersonalNote,
          totalSectionsCount: item.totalSectionsCount,
          fontSizePref: item.fontSizePref,
        });
        if (res.ok) {
          syncedAny = true;
        } else {
          remaining.push(item);
        }
      } catch {
        remaining.push(item);
      }
    }

    replaceProgressSyncQueue(remaining);

    if (remaining.length === 0 && syncedAny) {
      setSyncState("synced");
    } else if (remaining.length > 0) {
      setSyncState("error");
    } else {
      setSyncState("idle");
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      const registerSw = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {
          // Service worker registration may fail on unsupported origins
        });
      };
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof win.requestIdleCallback === "function") {
        win.requestIdleCallback(registerSw, { timeout: 2500 });
      } else {
        window.setTimeout(registerSw, 1200);
      }
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt as EventListener
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt as EventListener
      );
    };
  }, []);

  useEffect(() => {
    if (!isOnline || pendingCount === 0) return;
    const timer = window.setTimeout(() => {
      void flushSyncQueue();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [isOnline, pendingCount, flushSyncQueue]);

  useEffect(() => {
    if (syncState !== "synced") return;
    const timer = window.setTimeout(() => setSyncState("idle"), 4000);
    return () => window.clearTimeout(timer);
  }, [syncState]);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstallPrompt(null);
    }
  };

  const dismissInstall = () => {
    try {
      window.localStorage.setItem(INSTALL_DISMISS_KEY, "1");
      window.dispatchEvent(new CustomEvent("cee-pwa-install-dismissed"));
    } catch {
      // ignore storage quota errors
    }
  };

  const showInstallBanner =
    Boolean(installPrompt) && !installDismissed && !isStandalone;
  const showStatusPill =
    !isOnline ||
    syncState === "syncing" ||
    syncState === "synced" ||
    pendingCount > 0;

  if (!showInstallBanner && !showStatusPill) {
    return null;
  }

  return (
    <div
      className="fixed bottom-4 left-4 z-40 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm print:hidden"
      role="status"
      aria-live="polite"
    >
      {!isOnline && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/95 px-3.5 py-2.5 text-xs font-semibold text-amber-900 dark:text-amber-100 shadow-lg">
          <div className="flex items-center gap-2 min-w-0">
            <WifiOff className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span className="truncate">
              Offline Mode
              {pendingCount > 0 ? ` · ${pendingCount} queued` : ""}
            </span>
          </div>
          <Link
            href="/offline"
            className="shrink-0 rounded-lg bg-amber-600 hover:bg-amber-700 px-2.5 py-1 text-[11px] font-bold text-white transition-colors"
          >
            Offline Vault
          </Link>
        </div>
      )}

      {isOnline && syncState === "syncing" && (
        <div className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-[#1D4ED8] dark:text-blue-300 shadow-lg">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
          Syncing offline study progress...
        </div>
      )}

      {isOnline && syncState === "synced" && (
        <div className="inline-flex items-center gap-2 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/95 px-3.5 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-200 shadow-lg">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Offline study progress synced
        </div>
      )}

      {isOnline && pendingCount > 0 && syncState !== "syncing" && (
        <button
          type="button"
          onClick={() => void flushSyncQueue()}
          className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-blue-50 dark:hover:bg-slate-800 shadow-lg transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-blue-400" />
          Sync {pendingCount} queued progress update{pendingCount === 1 ? "" : "s"}
        </button>
      )}

      {showInstallBanner && (
        <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#0B1F3A] text-white px-3.5 py-2.5 text-xs shadow-xl">
          <div className="flex items-center gap-2 min-w-0">
            <Download className="h-4 w-4 shrink-0 text-cyan-300" />
            <div className="min-w-0">
              <p className="font-bold truncate">Install CEE Nepal App</p>
              <p className="text-[11px] text-blue-200 truncate">
                Study downloaded Smart Notes offline
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => void handleInstallClick()}
              className="rounded-lg bg-[#1D4ED8] hover:bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white transition-colors"
            >
              Install
            </button>
            <button
              type="button"
              onClick={dismissInstall}
              aria-label="Dismiss install prompt"
              className="rounded-lg p-1 text-slate-300 hover:text-white hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
