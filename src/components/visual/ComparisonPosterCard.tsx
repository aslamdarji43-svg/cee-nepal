"use client";

import { useState } from "react";
import { Columns, LayoutGrid, Sparkles, Table2 } from "lucide-react";
import { MathText } from "@/components/math/MathText";

interface ComparisonPosterCardProps {
  title: string;
  subtopic?: string;
  headers: string[];
  rows: string[][];
  caption?: string;
}

export function ComparisonPosterCard({
  title,
  subtopic,
  headers,
  rows,
  caption,
}: ComparisonPosterCardProps) {
  const isTwoWay = headers.length === 3 && rows.length > 0;
  const [viewMode, setViewMode] = useState<"poster" | "table" | "mobile">(
    isTwoWay ? "poster" : "table"
  );

  const featureHeader = headers[0] ?? "Feature";
  const leftHeader = headers[1] ?? "Option A";
  const rightHeader = headers[2] ?? "Option B";

  return (
    <article className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          {subtopic && (
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MathText text={subtopic} />
            </span>
          )}
          <h3 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <Columns className="h-4 w-4 text-[#1B6B52] shrink-0" />
            <span>
              <MathText text={title} />
            </span>
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 print:hidden">
          {isTwoWay && (
            <button
              type="button"
              onClick={() => setViewMode("poster")}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                viewMode === "poster"
                  ? "border-[#0F294A] bg-[#0F294A] text-white"
                  : "border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <LayoutGrid className="h-3 w-3" />
              Poster Cards
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              viewMode === "table"
                ? "border-[#0F294A] bg-[#0F294A] text-white"
                : "border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Table2 className="h-3 w-3" />
            Table
          </button>
          <button
            type="button"
            onClick={() => setViewMode(viewMode === "mobile" ? (isTwoWay ? "poster" : "table") : "mobile")}
            className="sm:hidden rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
          >
            {viewMode === "mobile" ? "Standard" : "Stacked"}
          </button>
        </div>
      </div>

      {/* Poster Split Side-by-Side Comparison Cards (Mitosis vs Meiosis poster style) */}
      {isTwoWay && viewMode === "poster" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Comparison Column */}
            <div className="rounded-xl border-2 border-blue-200 dark:border-blue-900/70 bg-blue-50/40 dark:bg-blue-950/20 overflow-hidden">
              <div className="bg-[#1D4ED8] px-4 py-2.5 text-center text-sm font-extrabold uppercase tracking-wide text-white">
                <MathText text={leftHeader} />
              </div>
              <ul className="divide-y divide-blue-100 dark:divide-blue-900/40 p-3.5 space-y-2">
                {rows.map((row, idx) => (
                  <li key={idx} className="pt-2 first:pt-0 text-xs sm:text-sm leading-relaxed">
                    <span className="font-bold text-[#1E3A8A] dark:text-sky-300">
                      <MathText text={row[0] ?? `${featureHeader} ${idx + 1}`} />:{" "}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">
                      <MathText text={row[1] ?? "—"} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Comparison Column */}
            <div className="rounded-xl border-2 border-purple-200 dark:border-purple-900/70 bg-purple-50/40 dark:bg-purple-950/20 overflow-hidden">
              <div className="bg-[#6D28D9] px-4 py-2.5 text-center text-sm font-extrabold uppercase tracking-wide text-white">
                <MathText text={rightHeader} />
              </div>
              <ul className="divide-y divide-purple-100 dark:divide-purple-900/40 p-3.5 space-y-2">
                {rows.map((row, idx) => (
                  <li key={idx} className="pt-2 first:pt-0 text-xs sm:text-sm leading-relaxed">
                    <span className="font-bold text-[#5B21B6] dark:text-purple-300">
                      <MathText text={row[0] ?? `${featureHeader} ${idx + 1}`} />:{" "}
                    </span>
                    <span className="text-slate-700 dark:text-slate-200">
                      <MathText text={row[2] ?? "—"} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Key Differences Spotlight Band */}
          <div className="rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/80 p-3.5 space-y-2">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0F294A] dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
              Key Differences Spotlight
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {rows.slice(0, 3).map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] px-3 py-2 text-[11px]"
                >
                  <p className="font-bold text-slate-500 dark:text-slate-400">
                    <MathText text={row[0] ?? ""} />
                  </p>
                  <p className="mt-0.5 text-slate-800 dark:text-slate-100">
                    <strong className="text-[#1D4ED8] dark:text-sky-300">A:</strong>{" "}
                    <MathText text={row[1] ?? "—"} /> &bull;{" "}
                    <strong className="text-[#6D28D9] dark:text-purple-300">B:</strong>{" "}
                    <MathText text={row[2] ?? "—"} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Stacked Mobile View */}
      {viewMode === "mobile" && (
        <div className="space-y-2.5 sm:hidden">
          {rows.map((row, rIdx) => (
            <div
              key={rIdx}
              className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 space-y-1.5 text-xs"
            >
              {headers.map((h, hIdx) => (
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
      )}

      {/* Standard Tabular Matrix View */}
      {viewMode === "table" && (
        <div className="overflow-x-auto rounded-lg border border-[#E5E2DA] dark:border-slate-800">
          <table className="min-w-full text-xs sm:text-sm text-left">
            <thead className="bg-[#0F294A] text-white">
              <tr>
                {headers.map((h, i) => (
                  <th key={i} className="px-3.5 py-2.5 font-semibold whitespace-nowrap">
                    <MathText text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEAE4] dark:divide-slate-800">
              {rows.map((row, rIdx) => (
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
                        cIdx === 0 ? "font-semibold text-[#0F294A] dark:text-white" : ""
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

      {caption && (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          <MathText text={caption} />
        </p>
      )}
    </article>
  );
}
