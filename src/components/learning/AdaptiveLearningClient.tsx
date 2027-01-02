"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BrainCircuit,
  CalendarDays,
  ChevronRight,
  Compass,
  Gauge,
  Loader2,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import {
  startAdaptivePracticeAction,
  type AdaptiveActionState,
} from "@/app/dashboard/adaptive/actions";
import { DiagnosticLaunchButton } from "@/components/learning/DiagnosticLaunchButton";
import { MarkdownMath } from "@/components/math/MarkdownMath";
import type { AdaptiveWorkspacePayload } from "@/lib/learning/adaptive";
import type { AdaptiveLearningPlanRecord } from "@/types/database";

const DIFFICULTY_STYLES = {
  easy: {
    label: "Foundation (Easy)",
    badge: "bg-emerald-500/20 border-emerald-400/30 text-emerald-200",
  },
  medium: {
    label: "Core Mastery (Medium)",
    badge: "bg-blue-500/20 border-blue-400/30 text-blue-200",
  },
  hard: {
    label: "Rank Booster (Hard)",
    badge: "bg-amber-500/20 border-amber-400/30 text-amber-200",
  },
};

export function AdaptiveLearningClient({
  data,
}: {
  data: AdaptiveWorkspacePayload;
}) {
  const [plans, setPlans] = useState<AdaptiveLearningPlanRecord[]>(
    data.savedPlans
  );
  const [selectedPlanId, setSelectedPlanId] = useState<string>(
    data.savedPlans[0]?.id ?? ""
  );
  const [generating, setGenerating] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);

  const [practiceState, practiceAction, isLaunching] = useActionState<
    AdaptiveActionState,
    FormData
  >(startAdaptivePracticeAction, {});

  const diffStyle = DIFFICULTY_STYLES[data.calibration.recommendedDifficulty];
  const activePlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0] ?? null;

  async function handleGenerateAiPlan() {
    setGenerating(true);
    setPlanError(null);
    try {
      const res = await fetch("/api/learning/adaptive-plan", {
        method: "POST",
      });
      const json = (await res.json()) as {
        plan?: AdaptiveLearningPlanRecord;
        error?: string;
      };
      if (!res.ok || !json.plan) {
        setPlanError(json.error || "Could not generate adaptive plan.");
      } else {
        setPlans((prev) => [json.plan!, ...prev]);
        setSelectedPlanId(json.plan.id);
      }
    } catch {
      setPlanError("Network interruption while generating AI improvement plan.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Calibration Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
                <BrainCircuit className="h-3.5 w-3.5 text-emerald-300" />
                AI-Powered Adaptive Learning
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-bold ${diffStyle.badge}`}
              >
                <Gauge className="h-3.5 w-3.5" />
                Calibrated Level: {diffStyle.label}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Personalized Knowledge-Gap Engine
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              {data.calibration.reason}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 text-center">
              <p className="text-2xl font-extrabold">{data.overallAccuracy}%</p>
              <p className="text-[11px] text-blue-200">MCQ Accuracy</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 text-center">
              <p className="text-2xl font-extrabold">
                {data.recentMockAveragePercent !== null
                  ? `${data.recentMockAveragePercent}%`
                  : "—"}
              </p>
              <p className="text-[11px] text-blue-200">Mock Avg Score</p>
            </div>
            <div className="rounded-xl bg-rose-500/20 border border-rose-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-rose-200">
                {data.unresolvedMistakesCount}
              </p>
              <p className="text-[11px] text-rose-100">Active Mistakes</p>
            </div>
            <div className="rounded-xl bg-amber-500/20 border border-amber-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-amber-200">
                {data.forgottenCardsCount}
              </p>
              <p className="text-[11px] text-amber-100">Forgotten Concepts</p>
            </div>
          </div>
        </div>
      </section>

      {/* 20-Question Placement Diagnostic */}
      <section
        id="diagnostic"
        className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111C2E] p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div className="space-y-1 max-w-2xl">
          <h2 className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white">
            20-Question Placement Diagnostic (4Z · 4B · 5C · 5P · 2 MAT)
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Take a 20-minute baseline test matching MECEE-BL weights to pinpoint weak chapters, unlock direct links to matching Smart Note sections on missed questions, and tune your exam-date study plan.
          </p>
        </div>
        <div className="shrink-0">
          <DiagnosticLaunchButton
            label="Start 20-Q Placement Diagnostic"
            className="inline-flex items-center gap-2 rounded-lg bg-[#0B1F3A] dark:bg-[#1D4ED8] hover:opacity-95 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition-opacity disabled:opacity-60"
          />
        </div>
      </section>

      {/* Personalized Daily Adaptive Practice Launcher */}
      <section className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Target className="h-5 w-5 text-[#1D4ED8]" />
              Recommended Daily Adaptive Practice
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Automatically weighs your weak chapters, unresolved Mistake Notebook items, and calibrated{" "}
              <strong className="capitalize">
                {data.calibration.recommendedDifficulty}
              </strong>{" "}
              difficulty into one focused set.
            </p>
          </div>
          <Link
            href="/dashboard/planner"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            <CalendarDays className="h-4 w-4" />
            Sync with Smart Study Planner <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <form
          action={practiceAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Target Focus
            </label>
            <select
              name="subjectId"
              defaultValue=""
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="">Auto-Target Weakest Areas</option>
              {data.allSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Difficulty Calibration
            </label>
            <select
              name="difficultyOverride"
              defaultValue="auto"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="auto">
                Auto ({data.calibration.recommendedDifficulty.toUpperCase()})
              </option>
              <option value="easy">Easy Foundation</option>
              <option value="medium">Medium Core</option>
              <option value="hard">Hard Rank Booster</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Daily Practice Volume
            </label>
            <select
              name="questionCount"
              defaultValue={String(data.recommendedDailyCount)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="10">10 Adaptive MCQs</option>
              <option value="15">15 Adaptive MCQs</option>
              <option value="25">25 Adaptive MCQs</option>
              <option value="35">35 Adaptive MCQs</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isLaunching}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isLaunching ? "Building Set..." : "Start Adaptive Practice"}
          </button>
        </form>

        {practiceState.error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {practiceState.error}
          </p>
        )}
      </section>

      {/* Real Knowledge Gaps */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Compass className="h-4 w-4 text-[#1D4ED8]" />
            Subject Accuracy Map
          </h3>

          {data.weakSubjects.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              Attempt at least 3 MCQs per subject in Practice or CEE Simulator to populate live subject gap diagnostics.
            </p>
          ) : (
            <div className="space-y-3">
              {data.weakSubjects.map((subj) => {
                const isWeak = subj.accuracyPercent < 60;
                return (
                  <div key={subj.subjectId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#0B1F3A] dark:text-slate-100">
                        {subj.subjectTitle}
                      </span>
                      <span
                        className={`font-extrabold ${
                          isWeak
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-[#1D4ED8] dark:text-blue-400"
                        }`}
                      >
                        {subj.accuracyPercent}% ({subj.questionsAttempted} Qs)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          isWeak ? "bg-rose-500" : "bg-[#1D4ED8]"
                        }`}
                        style={{
                          width: `${Math.min(100, Math.max(4, subj.accuracyPercent))}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-500" />
            Priority Chapters to Remediate
          </h3>

          {data.weakChapters.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No weak chapters identified yet (minimum 3 attempted questions per chapter required to flag gaps accurately).
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.weakChapters.map((ch) => (
                <div
                  key={ch.chapterId}
                  className="py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#0B1F3A] dark:text-slate-100">
                      {ch.title}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {ch.subjectTitle} • {ch.questionsAttempted} attempted
                    </p>
                  </div>
                  <span className="rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 font-extrabold">
                    {ch.accuracyPercent}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* AI Personalized Improvement Plan */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#1D4ED8]" />
              Gemini AI Personalized Improvement Plan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Synthesizes your real MCQ accuracy, mock average, weak chapters, and mistake notebook into a tailored roadmap.
            </p>
          </div>
          <button
            type="button"
            disabled={generating}
            onClick={handleGenerateAiPlan}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing Performance...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Generate Fresh AI Plan
              </>
            )}
          </button>
        </div>

        {planError && (
          <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs font-semibold text-rose-700 dark:text-rose-300">
            {planError}
          </div>
        )}

        {plans.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {plans.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedPlanId(p.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  activePlan?.id === p.id
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                }`}
              >
                Plan {plans.length - idx} ({p.npt_date})
              </button>
            ))}
          </div>
        )}

        {activePlan ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-2">
              <span>
                Generated on <strong>{activePlan.npt_date}</strong> • Calibrated:{" "}
                <strong className="uppercase">
                  {activePlan.recommended_difficulty}
                </strong>
              </span>
              {activePlan.model_used && <span>Model: {activePlan.model_used}</span>}
            </div>
            <div className="prose prose-sm dark:prose-invert max-w-none text-slate-800 dark:text-slate-200">
              <MarkdownMath content={activePlan.plan_markdown} />
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Click <strong>Generate Fresh AI Plan</strong> above to save your first data-backed study improvement roadmap.
          </div>
        )}
      </section>
    </div>
  );
}
