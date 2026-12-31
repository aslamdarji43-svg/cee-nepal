"use client";

import { useState } from "react";
import { ArrowRight, Columns, GitBranch, Image as ImageIcon, RefreshCw } from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { sanitizeSvgMarkup } from "@/lib/security/svg-sanitizer";
import {
  BuiltinSvgDiagram,
  UploadedDiagramViewer,
} from "@/components/notes/SvgDiagramRegistry";
import type {
  NormalizedComparisonItem,
  NormalizedDiagramItem,
  NormalizedFlowchartItem,
} from "@/types/visual-learning";

interface ComparisonAndFlowPanelProps {
  comparisons: NormalizedComparisonItem[];
  flowcharts: NormalizedFlowchartItem[];
  diagrams: NormalizedDiagramItem[];
  filterSection?: "all" | "diagrams" | "flowcharts" | "comparisons";
}

export function ComparisonAndFlowPanel({
  comparisons,
  flowcharts,
  diagrams,
  filterSection = "all",
}: ComparisonAndFlowPanelProps) {
  const [mobileCardView, setMobileCardView] = useState(false);
  const showDiagrams = filterSection === "all" || filterSection === "diagrams";
  const showFlowcharts = filterSection === "all" || filterSection === "flowcharts";
  const showComparisons = filterSection === "all" || filterSection === "comparisons";

  const visibleCount =
    (showDiagrams ? diagrams.length : 0) +
    (showFlowcharts ? flowcharts.length : 0) +
    (showComparisons ? comparisons.length : 0);

  if (visibleCount === 0) {
    return (
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-sm text-slate-500">
        {filterSection === "diagrams"
          ? "No scientific diagrams are published for this chapter yet."
          : filterSection === "flowcharts"
          ? "No process flowcharts are published for this chapter yet."
          : filterSection === "comparisons"
          ? "No comparison tables are published for this chapter yet."
          : "No diagrams, flowcharts, or comparison tables are published for this chapter yet."}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Interactive Scientific Diagrams */}
      {showDiagrams && diagrams.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
            <ImageIcon className="h-4 w-4" />
            Labelled Scientific Diagrams ({diagrams.length})
          </div>
          <div className="space-y-4">
            {diagrams.map((item) => {
              const safeSvg = item.diagram.sanitizedSvg
                ? sanitizeSvgMarkup(item.diagram.sanitizedSvg)
                : null;
              return (
                <article
                  key={item.resourceKey}
                  className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-3"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {item.subtopic}
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white">
                      {item.title}
                    </h3>
                  </div>

                  {item.diagram.imageUrl ? (
                    <UploadedDiagramViewer
                      title={item.title}
                      imageUrl={item.diagram.imageUrl}
                      hotspots={item.diagram.hotspots}
                    />
                  ) : item.diagram.diagramKey ? (
                    <BuiltinSvgDiagram diagramKey={item.diagram.diagramKey} />
                  ) : safeSvg?.ok && safeSvg.sanitized ? (
                    <div
                      className="rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-white p-4 overflow-auto"
                      dangerouslySetInnerHTML={{ __html: safeSvg.sanitized }}
                    />
                  ) : null}

                  {item.diagram.caption && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      <strong>Caption:</strong> <MathText text={item.diagram.caption} />
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* Flowcharts & Process Diagrams */}
      {showFlowcharts && flowcharts.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F294A] dark:text-blue-300">
            <GitBranch className="h-4 w-4" />
            Process Flowcharts &amp; Mechanisms ({flowcharts.length})
          </div>
          <div className="space-y-4">
            {flowcharts.map((item) => (
              <article
                key={item.resourceKey}
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      {item.subtopic}
                    </span>
                    <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                      <MathText text={item.title} />
                    </h3>
                  </div>
                  {item.flowchart.layout === "cycle" && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-[#0F294A] dark:text-blue-300">
                      <RefreshCw className="h-3 w-3" />
                      Cyclic Process
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2">
                  {item.flowchart.nodes.map((node, idx) => (
                    <div
                      key={`${node.label}-${idx}`}
                      className="flex flex-col sm:flex-row items-center gap-2"
                    >
                      <div className="w-full sm:w-auto rounded-lg border border-[#C8D4E6] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3.5 py-2.5 min-w-[140px] max-w-[240px]">
                        <p className="text-xs font-bold text-[#0F294A] dark:text-white">
                          <span className="text-[#1B6B52] dark:text-emerald-400 mr-1">
                            {idx + 1}.
                          </span>
                          <MathText text={node.label} />
                        </p>
                        {node.detail && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                            <MathText text={node.detail} />
                          </p>
                        )}
                      </div>

                      {idx < item.flowchart.nodes.length - 1 && (
                        <div className="flex flex-col items-center justify-center px-1 text-[#0F294A] dark:text-emerald-400">
                          {node.condition && (
                            <span className="text-[10px] font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded mb-0.5 text-center max-w-[130px]">
                              <MathText text={node.condition} />
                            </span>
                          )}
                          <ArrowRight className="h-4 w-4 rotate-90 sm:rotate-0 shrink-0" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {item.flowchart.caption && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    <MathText text={item.flowchart.caption} />
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Structured Comparison Tables */}
      {showComparisons && comparisons.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0F294A] dark:text-blue-300">
              <Columns className="h-4 w-4" />
              Structured Comparison Tables ({comparisons.length})
            </div>
            <button
              type="button"
              onClick={() => setMobileCardView((v) => !v)}
              className="sm:hidden rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
            >
              {mobileCardView ? "Table View" : "Stacked Mobile View"}
            </button>
          </div>

          <div className="space-y-4">
            {comparisons.map((item) => (
              <article
                key={item.resourceKey}
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-3"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {item.subtopic}
                  </span>
                  <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                    <MathText text={item.title} />
                  </h3>
                </div>

                {mobileCardView ? (
                  <div className="space-y-2.5 sm:hidden">
                    {item.table.rows.map((row, rIdx) => (
                      <div
                        key={rIdx}
                        className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 space-y-1.5 text-xs"
                      >
                        {item.table.headers.map((h, hIdx) => (
                          <div key={hIdx}>
                            <span className="font-bold text-[#0F294A] dark:text-emerald-300">
                              <MathText text={h} />:{" "}
                            </span>
                            <span className="text-slate-700 dark:text-slate-200">
                              <MathText text={row[hIdx] ?? ""} />
                            </span>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-[#E5E2DA] dark:border-slate-800">
                    <table className="min-w-full text-xs sm:text-sm text-left">
                      <thead className="bg-[#0F294A] text-white">
                        <tr>
                          {item.table.headers.map((h, i) => (
                            <th
                              key={i}
                              className="px-3.5 py-2.5 font-semibold whitespace-nowrap"
                            >
                              <MathText text={h} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#ECEAE4] dark:divide-slate-800">
                        {item.table.rows.map((row, rIdx) => (
                          <tr
                            key={rIdx}
                            className={
                              rIdx % 2 === 0
                                ? "bg-white dark:bg-[#121C2B]"
                                : "bg-[#FAF9F6] dark:bg-slate-900/60"
                            }
                          >
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`px-3.5 py-2.5 text-slate-700 dark:text-slate-200 ${
                                  cIdx === 0
                                    ? "font-bold text-[#0F294A] dark:text-white bg-inherit"
                                    : ""
                                }`}
                              >
                                <MathText text={cell} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {item.table.caption && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                    <MathText text={item.table.caption} />
                  </p>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
