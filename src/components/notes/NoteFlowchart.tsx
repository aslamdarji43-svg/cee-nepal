"use client";

import { ArrowRight, RefreshCw } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import type { FlowchartBlock } from "@/types/smart-notes";

export function NoteFlowchart({ block }: { block: FlowchartBlock }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
            {block.layout === "cycle" ? "Cyclic Process Map" : "Process Flowchart"}
          </span>
          <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
            <MathText text={block.title} />
          </h4>
        </div>
        {block.layout === "cycle" && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-950 px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300">
            <RefreshCw className="h-3 w-3" />
            Cyclic Pathway
          </span>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
        {block.nodes.map((node, idx) => (
          <div key={`${node.label}-${idx}`} className="flex flex-col sm:flex-row items-center gap-2">
            <div className="w-full sm:w-auto rounded-xl border border-blue-200 dark:border-blue-900 bg-white dark:bg-slate-950 px-3.5 py-2.5 shadow-sm min-w-[140px] max-w-[230px]">
              <p className="text-xs font-extrabold text-[#0B1F3A] dark:text-white">
                <span className="text-[#1D4ED8] mr-1">{idx + 1}.</span>
                <MathText text={node.label} />
              </p>
              {node.detail && (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  <MathText text={node.detail} />
                </p>
              )}
            </div>

            {idx < block.nodes.length - 1 && (
              <div className="flex flex-col items-center justify-center px-1 text-[#1D4ED8]">
                {node.condition && (
                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded mb-0.5 text-center max-w-[120px]">
                    <MathText text={node.condition} />
                  </span>
                )}
                <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0 shrink-0" />
              </div>
            )}
          </div>
        ))}
      </div>

      {block.caption && (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          <MathText text={block.caption} />
        </p>
      )}
    </div>
  );
}
