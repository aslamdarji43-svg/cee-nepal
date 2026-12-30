"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Maximize2, Sparkles, X } from "lucide-react";
import type { AiTriggerDetail } from "@/lib/ai/trigger";
import type { AiChatMode } from "@/types/database";

const CeeAiWorkspace = dynamic(
  () => import("./CeeAiWorkspace").then((mod) => mod.CeeAiWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="h-full flex flex-col gap-3 p-5" aria-hidden="true">
        <div className="h-9 w-2/3 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
        <div className="flex-1 rounded-2xl bg-slate-100/80 dark:bg-slate-900/60 cee-shimmer" />
        <div className="h-11 rounded-xl bg-slate-200/80 dark:bg-slate-800/70 cee-shimmer" />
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
          className="fixed bottom-20 lg:bottom-5 right-4 lg:right-5 z-40 inline-flex items-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] px-3.5 py-2 lg:px-4 lg:py-2.5 text-xs font-semibold text-white shadow-md transition-colors border border-[#244D80]"
        >
          <Sparkles className="h-4 w-4 text-amber-300" />
          <span>CEE Nepal AI</span>
        </button>
      )}

      {open && (
        <div className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] sm:w-[440px] h-[min(640px,82vh)] rounded-xl border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] shadow-2xl flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 bg-[#0F294A] text-white text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              CEE Nepal AI Tutor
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
