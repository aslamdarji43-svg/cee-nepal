"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { SubjectTrendRow, TestTrendPoint } from "@/lib/analytics/student";

interface PerformanceChartsProps {
  testTrends: TestTrendPoint[];
  subjectTrends: SubjectTrendRow[];
  subjectSeriesKeys: string[];
}

const LINE_COLORS = [
  "#1D4ED8",
  "#0B1F3A",
  "#059669",
  "#D97706",
  "#7C3AED",
  "#DC2626",
];

export function PerformanceCharts({
  testTrends,
  subjectTrends,
  subjectSeriesKeys,
}: PerformanceChartsProps) {
  if (testTrends.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-500">
        Complete at least one practice test or examination to view chronological
        score and accuracy trends.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Score & Accuracy Trends */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            Score &amp; Accuracy Trend
          </h3>
          <p className="text-xs text-slate-500">
            Chronological progression across your {testTrends.length} completed{" "}
            {testTrends.length === 1 ? "test" : "tests"}.
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={testTrends}
              margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#475569" }}
              />
              <YAxis
                domain={[0, 100]}
                unit="%"
                tick={{ fontSize: 11, fill: "#475569" }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: "12px",
                  borderColor: "#CBD5E1",
                  fontSize: "12px",
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px" }} />
              <Line
                type="monotone"
                dataKey="scorePercent"
                name="Score (%)"
                stroke="#0B1F3A"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="accuracyPercent"
                name="Accuracy (%)"
                stroke="#1D4ED8"
                strokeWidth={2.5}
                dot={{ r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Chart 2: Subject Performance Over Time */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-bold text-[#0B1F3A]">
            Subject Accuracy Over Time
          </h3>
          <p className="text-xs text-slate-500">
            Accuracy per subject across completed examinations.
          </p>
        </div>

        {subjectSeriesKeys.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-xs text-slate-500">
            Subject breakdown will appear once questions are answered.
          </div>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={subjectTrends}
                margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#475569" }}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fontSize: 11, fill: "#475569" }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    borderColor: "#CBD5E1",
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
    </div>
  );
}
