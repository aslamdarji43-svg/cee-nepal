"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Play,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  startCeeSimulatorAction,
  type SimulatorActionState,
} from "@/app/dashboard/simulator/actions";
import { CEE_SIMULATOR_BLUEPRINTS } from "@/lib/learning/engines";
import type { CeeSimulatorData } from "@/lib/learning/simulator";
import type { SimulatorTier } from "@/types/database";

const TIER_ORDER: SimulatorTier[] = ["full_200", "half_100", "sectional_50"];

export function CeeSimulatorClient({ data }: { data: CeeSimulatorData }) {
  const [selectedTier, setSelectedTier] = useState<SimulatorTier>("full_200");
  const [negativeMarks, setNegativeMarks] = useState("0.25");
  const [marksPerCorrect, setMarksPerCorrect] = useState("1");

  const [state, action, isPending] = useActionState<
    SimulatorActionState,
    FormData
  >(startCeeSimulatorAction, {});

  const activeBlueprint = CEE_SIMULATOR_BLUEPRINTS[selectedTier];

  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Official MECEE-BL Computer-Based Examination Simulator
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Realistic CEE Examination Hall Experience
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Experience exact MECEE-BL subject weighting (Physics 25%, Chemistry 25%, Zoology 20%, Botany 20%, MAT 10%), server-locked countdown timer, mark-for-review question palette, negative marking, and real peer percentile analysis.
            </p>
          </div>

          {data.latestPercentile?.available && (
            <div className="rounded-2xl bg-white/10 border border-white/15 p-5 min-w-[220px] space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                Latest Simulator Percentile
              </p>
              <p className="text-3xl font-extrabold text-emerald-300">
                {data.latestPercentile.percentile}%ile
              </p>
              <p className="text-xs text-blue-100">
                Rank #{data.latestPercentile.rankPosition} of{" "}
                {data.latestPercentile.totalParticipants} participant(s)
              </p>
            </div>
          )}
        </div>

        {/* Live Question Pool Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          {[
            { label: "Physics", count: data.poolCounts.physics, target: "25%" },
            { label: "Chemistry", count: data.poolCounts.chemistry, target: "25%" },
            { label: "Zoology", count: data.poolCounts.zoology, target: "20%" },
            { label: "Botany", count: data.poolCounts.botany, target: "20%" },
            { label: "MAT", count: data.poolCounts.mat, target: "10%" },
            { label: "Total CEE Pool", count: data.poolCounts.total, target: "100%" },
          ].map((sec) => (
            <div
              key={sec.label}
              className="rounded-xl bg-white/10 border border-white/15 p-3"
            >
              <p className="text-[11px] font-semibold text-blue-200">
                {sec.label} ({sec.target})
              </p>
              <p className="text-xl font-extrabold">{sec.count} Qs</p>
            </div>
          ))}
        </div>
      </section>

      {/* Simulator Configuration & Launch */}
      <form
        action={action}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-6"
      >
        <div className="space-y-2">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
            1. Select Simulation Format
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIER_ORDER.map((tierKey) => {
              const bp = CEE_SIMULATOR_BLUEPRINTS[tierKey];
              const active = selectedTier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setSelectedTier(tierKey)}
                  className={`rounded-2xl border-2 p-4 text-left transition-all space-y-2 ${
                    active
                      ? "border-[#1D4ED8] bg-blue-50/70 dark:bg-blue-950/30 shadow-sm"
                      : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
                      {bp.totalQuestions} MCQs • {bp.durationMinutes} min
                    </span>
                    {active && (
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8]" />
                    )}
                  </div>
                  <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    {bp.label}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {bp.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
          <input type="hidden" name="tier" value={selectedTier} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 items-end">
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Negative Marking Rule
            </label>
            <select
              name="negativeMarks"
              value={negativeMarks}
              onChange={(e) => setNegativeMarks(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="0.25">Standard MECEE-BL (-0.25 per wrong)</option>
              <option value="0">Zero Negative Marking (0 per wrong)</option>
              <option value="0.5">Strict Accuracy Drill (-0.50 per wrong)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Marks Per Correct Answer
            </label>
            <select
              name="marksPerCorrect"
              value={marksPerCorrect}
              onChange={(e) => setMarksPerCorrect(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="1">+1 Mark (Official 200-Mark Scale)</option>
              <option value="4">+4 Marks (Weighted Scale)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isPending || data.poolCounts.total === 0}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-5 py-3 text-sm font-extrabold text-white shadow-sm disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isPending
              ? "Preparing Examination Hall..."
              : `Start ${activeBlueprint.totalQuestions}-MCQ Simulator`}
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
            Server-authoritative {activeBlueprint.durationMinutes}-minute clock
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#1D4ED8]" />
            Target Split: Phys {activeBlueprint.sectionTargets.physics} • Chem{" "}
            {activeBlueprint.sectionTargets.chemistry} • Zool{" "}
            {activeBlueprint.sectionTargets.zoology} • Bot{" "}
            {activeBlueprint.sectionTargets.botany} • MAT{" "}
            {activeBlueprint.sectionTargets.mat}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            Instant percentile &amp; subject breakdown upon submission
          </span>
        </div>

        {state.error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {state.error}
          </p>
        )}
      </form>

      {/* Past Simulator Attempts */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-[#1D4ED8]" />
            Your CEE Simulator History
          </h2>
          <Link
            href="/dashboard/results"
            className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            All Test Results →
          </Link>
        </div>

        {data.recentAttempts.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            You haven&apos;t taken a CEE Simulator mock yet. Launch a 50, 100, or 200-question simulation above to benchmark your rank.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentAttempts.map((att) => (
              <div
                key={att.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#0B1F3A] dark:text-white">
                    {att.title}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {att.status === "in_progress"
                      ? "In progress — resume before timer expires"
                      : `${att.correct_count} right • ${att.incorrect_count} wrong • ${att.accuracy_percent}% accuracy`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {att.status !== "in_progress" && (
                    <span className="font-extrabold text-[#0B1F3A] dark:text-white">
                      {att.marks_obtained} / {att.max_marks}
                    </span>
                  )}
                  <Link
                    href={
                      att.status === "in_progress"
                        ? `/dashboard/practice/attempt/${att.id}`
                        : `/dashboard/results/${att.id}`
                    }
                    className="rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-3 py-1.5 font-bold text-white"
                  >
                    {att.status === "in_progress" ? "Resume Exam" : "View Report"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
