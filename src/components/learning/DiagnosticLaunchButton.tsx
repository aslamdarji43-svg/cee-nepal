"use client";

import { useActionState } from "react";
import { ClipboardCheck, Loader2 } from "lucide-react";
import {
  startDiagnosticAssessmentAction,
  type AdaptiveActionState,
} from "@/app/dashboard/adaptive/actions";

export function DiagnosticLaunchButton({
  label = "Start 20-Q Diagnostic",
  className = "inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors disabled:opacity-60",
}: {
  label?: string;
  className?: string;
}) {
  const [state, action, isPending] = useActionState<AdaptiveActionState, FormData>(
    startDiagnosticAssessmentAction,
    {}
  );

  return (
    <form action={action} className="inline-flex flex-col items-start gap-1">
      <button type="submit" disabled={isPending} className={className}>
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ClipboardCheck className="h-4 w-4" />
        )}
        <span>{isPending ? "Preparing 20 Qs..." : label}</span>
      </button>
      {state.error && (
        <span className="text-[11px] font-semibold text-rose-400">
          {state.error}
        </span>
      )}
    </form>
  );
}
