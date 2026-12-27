"use client";

import dynamic from "next/dynamic";
import type { SubjectTrendRow, TestTrendPoint } from "@/lib/analytics/student";
import type { SubjectComparisonDatum } from "./PerformanceCharts";

const PerformanceChartsInner = dynamic(
  () => import("./PerformanceCharts").then((mod) => mod.PerformanceCharts),
  {
    ssr: false,
    loading: () => (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="h-80 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 cee-shimmer" />
        <div className="h-80 rounded-2xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800 cee-shimmer" />
      </div>
    ),
  }
);

export function LazyPerformanceCharts(props: {
  testTrends: TestTrendPoint[];
  subjectTrends: SubjectTrendRow[];
  subjectSeriesKeys: string[];
  subjectComparison?: SubjectComparisonDatum[];
}) {
  return <PerformanceChartsInner {...props} />;
}
