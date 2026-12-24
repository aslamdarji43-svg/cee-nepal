"use client";

import { Sparkles } from "lucide-react";
import { triggerCeeAiAssistant } from "@/lib/ai/trigger";
import type { AiChatMode } from "@/types/database";

interface ContextualAiButtonProps {
  label: string;
  mode: AiChatMode;
  prompt: string;
  contextRef?: string;
  className?: string;
}

export function ContextualAiButton({
  label,
  mode,
  prompt,
  contextRef,
  className = "",
}: ContextualAiButtonProps) {
  return (
    <button
      type="button"
      onClick={() =>
        triggerCeeAiAssistant({
          mode,
          prompt,
          contextRef,
        })
      }
      className={`inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors ${className}`}
    >
      <Sparkles className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
