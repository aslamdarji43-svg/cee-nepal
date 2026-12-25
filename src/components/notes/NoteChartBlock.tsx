"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MathText } from "@/components/math/MathText";
import type { ChartBlock } from "@/types/smart-notes";

export function NoteChartBlock({ block }: { block: ChartBlock }) {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 shadow-sm">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
          Visual Graph &amp; Trend
        </p>
        <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white mt-0.5">
          <MathText text={block.title} />
        </h4>
      </div>

      <div className="w-full h-64">
        <ResponsiveContainer width="100%" height="100%">
          {block.chartType === "bar" ? (
            <BarChart data={block.data} margin={{ top: 8, right: 16, left: 10, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey={block.xKey}
                tick={{ fontSize: 11 }}
                label={{ value: block.xLabel, position: "insideBottom", offset: -14, fontSize: 11 }}
              />
              <YAxis
                width={58}
                tick={{ fontSize: 11 }}
                label={{
                  value: block.yLabel,
                  angle: -90,
                  position: "insideLeft",
                  style: { textAnchor: "middle" },
                  fontSize: 11,
                }}
              />
              <Tooltip />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 11 }} />
              {block.series.map((s) => (
                <Bar key={s.key} dataKey={s.key} name={s.label} fill={s.color} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          ) : (
            <LineChart data={block.data} margin={{ top: 8, right: 16, left: 10, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey={block.xKey}
                tick={{ fontSize: 11 }}
                label={{ value: block.xLabel, position: "insideBottom", offset: -14, fontSize: 11 }}
              />
              <YAxis
                width={58}
                tick={{ fontSize: 11 }}
                label={{
                  value: block.yLabel,
                  angle: -90,
                  position: "insideLeft",
                  style: { textAnchor: "middle" },
                  fontSize: 11,
                }}
              />
              <Tooltip />
              <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 11 }} />
              {block.series.map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              ))}
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>

      {block.caption && (
        <p className="text-xs text-slate-500 dark:text-slate-400 italic">
          <MathText text={block.caption} />
        </p>
      )}
    </div>
  );
}
