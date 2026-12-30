"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SubjectTrendRow, TestTrendPoint } from "@/lib/analytics/student";

export interface SubjectComparisonDatum {
  subject: string;
  accuracyPercent: number;
  questionsAttempted: number;
}

interface PerformanceChartsProps {
  testTrends: TestTrendPoint[];
  subjectTrends: SubjectTrendRow[];
  subjectSeriesKeys: string[];
  subjectComparison?: SubjectComparisonDatum[];
}

const LINE_COLORS = [
  "#0F294A",
  "#1D4E89",
  "#1B6B52",
  "#9F2D3A",
  "#9A6314",
  "#06B6D4",
];

function getSubjectBarColor(name: string): string {
  const s = name.toLowerCase();
  if (s.includes("physic")) return "#0F294A";
  if (s.includes("chem")) return "#1D4E89";
  if (s.includes("botany")) return "#1B6B52";
  if (s.includes("zoology")) return "#9F2D3A";
  if (s.includes("mat") || s.includes("mental")) return "#9A6314";
  return "#2563EB";
}

export function PerformanceCharts({
  testTrends,
  subjectTrends,
  subjectSeriesKeys,
  subjectComparison = [],
}: PerformanceChartsProps) {
  const hasBarData = subjectComparison.some((s) => s.questionsAttempted > 0);

  if (testTrends.length === 0 && !hasBarData) {
    return (
      <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Complete at least one practice test or examination to view chronological
        score and accuracy trends.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Growth & Score Trajectory */}
        <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                Student Growth &amp; Score Trajectory
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chronological progression across your {testTrends.length}{" "}
                completed {testTrends.length === 1 ? "test" : "tests"}.
              </p>
            </div>
            <span className="rounded-md bg-[#EEF3F9] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-[#1D4E89] dark:text-emerald-300">
              Live History
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={testTrends}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#94A3B8"
                  strokeOpacity={0.25}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#334155",
                    backgroundColor: "#0F172A",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="scorePercent"
                  name="Score (%)"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="accuracyPercent"
                  name="Accuracy (%)"
                  stroke="#3B82F6"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Chart 2: Subject Performance Comparison Bar Chart OR Subject Over Time */}
        {hasBarData ? (
          <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                Subject Accuracy Comparison
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Current accuracy (%) across subjects with recorded attempts.
              </p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={subjectComparison}
                  margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#94A3B8"
                    strokeOpacity={0.25}
                  />
                  <XAxis
                    dataKey="subject"
                    tick={{ fontSize: 11, fill: "#94A3B8" }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    unit="%"
                    tick={{ fontSize: 11, fill: "#94A3B8" }}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      borderColor: "#334155",
                      backgroundColor: "#0F172A",
                      color: "#F8FAFC",
                      fontSize: "12px",
                    }}
                  />
                  <Bar
                    dataKey="accuracyPercent"
                    name="Accuracy (%)"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                  >
                    {subjectComparison.map((entry) => (
                      <Cell
                        key={entry.subject}
                        fill={getSubjectBarColor(entry.subject)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        ) : (
          <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
            <div>
              <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
                Subject Accuracy Over Time
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Accuracy per subject across completed examinations.
              </p>
            </div>

            {subjectSeriesKeys.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Subject breakdown will appear once questions are answered.
              </div>
            ) : (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={subjectTrends}
                    margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#94A3B8"
                      strokeOpacity={0.25}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#94A3B8" }}
                    />
                    <YAxis
                      domain={[0, 100]}
                      unit="%"
                      tick={{ fontSize: 11, fill: "#94A3B8" }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: "12px",
                        borderColor: "#334155",
                        backgroundColor: "#0F172A",
                        color: "#F8FAFC",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    {subjectSeriesKeys.map((key, idx) => (
                      <Line
                        key={key}
                        type="monotone"
                        dataKey={key}
                        stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                        strokeWidth={2}
                        connectNulls
                        dot={{ r: 3.5 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        )}
      </div>

      {/* Show Subject Trend Lines underneath if Bar Chart took slot 2 */}
      {hasBarData && subjectSeriesKeys.length > 0 && (
        <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
              Subject Improvement Over Time
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Chronological subject-wise accuracy trajectory across tests.
            </p>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={subjectTrends}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#94A3B8"
                  strokeOpacity={0.25}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: "#94A3B8" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#334155",
                    backgroundColor: "#0F172A",
                    color: "#F8FAFC",
                    fontSize: "12px",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                {subjectSeriesKeys.map((key, idx) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={2}
                    connectNulls
                    dot={{ r: 3.5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </div>
  );
}
