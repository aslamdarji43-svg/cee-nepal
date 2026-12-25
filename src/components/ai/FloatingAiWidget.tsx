"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Loader2, Maximize2, Sparkles, X } from "lucide-react";
import type { AiTriggerDetail } from "@/lib/ai/trigger";
import type { AiChatMode } from "@/types/database";

const CeeAiWorkspace = dynamic(
  () => import("./CeeAiWorkspace").then((mod) => mod.CeeAiWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex flex-col items-center justify-center gap-2 text-xs text-slate-500 dark:text-slate-400 p-6">
        <Loader2 className="h-5 w-5 animate-spin text-blue-600" />
        <span>Loading CEE Nepal AI assistant...</span>
      </div>
    ),
  }
);

interface FloatingAiWidgetProps {
  userId: string;
  initialGeminiConsent: boolean;
  geminiConfigured?: boolean;
}

export function FloatingAiWidget({
  userId,
  initialGeminiConsent,
  geminiConfigured = true,
}: FloatingAiWidgetProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<AiChatMode>("academic");
  const [prompt, setPrompt] = useState("");
  const [contextRef, setContextRef] = useState<string | undefined>(undefined);

  useEffect(() => {
    function handleOpenEvent(event: Event) {
      event.preventDefault();
      const custom = event as CustomEvent<AiTriggerDetail>;
      if (custom.detail?.mode) setMode(custom.detail.mode);
      if (custom.detail?.prompt !== undefined) setPrompt(custom.detail.prompt);
      setContextRef(custom.detail?.contextRef);
      setOpen(true);
    }

    window.addEventListener("cee-ai:open", handleOpenEvent);
    return () => window.removeEventListener("cee-ai:open", handleOpenEvent);
  }, []);

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open CEE Nepal AI Study Companion"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#0B1F3A] to-[#1D4ED8] px-4 py-3 text-xs font-bold text-white shadow-lg hover:scale-[1.02] transition-transform border border-white/20"
        >
          <Sparkles className="h-4 w-4 text-amber-300" />
          <span>CEE Nepal AI</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[min(640px,82vh)] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#0B1F3A] text-white text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              CEE Nepal AI Drawer
            </span>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/ai"
                onClick={() => setOpen(false)}
                className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-1 text-[10px] font-semibold hover:bg-white/20"
              >
                <Maximize2 className="h-3 w-3" />
                Full View
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI drawer"
                className="rounded p-1 hover:bg-white/15"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <CeeAiWorkspace
              key={`${mode}:${contextRef ?? "default"}:${prompt.slice(0, 24)}`}
              userId={userId}
              initialGeminiConsent={initialGeminiConsent}
              geminiConfigured={geminiConfigured}
              compact
              initialMode={mode}
              initialPrompt={prompt}
              initialContextRef={contextRef}
            />
          </div>
        </div>
      )}
    </>
  );
}
