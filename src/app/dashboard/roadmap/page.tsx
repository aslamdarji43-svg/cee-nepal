import Link from "next/link";
import {
  ArrowRight,
  Compass,
  FileText,
  PlayCircle,
  Target,
  TrendingUp,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import { buildRankImprovementRoadmap } from "@/lib/learning/roadmap";

export const metadata = {
  title: "Rank Improvement Roadmap | CEE Nepal",
  description:
    "Data-driven daily rank improvement roadmap based on MEC chapter weightage, live MCQ accuracy, weak topics, and D1-D30 revision.",
};

export default async function RankRoadmapPage() {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/roadmap");
  const supabase = await createServerSupabaseClient();
  const todayNpt = getNptDateString();

  const [report, dueRevRes, mistakesRes, planRes] = await Promise.all([
    loadStudentAnalyticsReport(userId, profile.learning_pathway),
    supabase
      ? supabase
          .from("revision_cards")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .lte("due_npt_date", todayNpt)
      : Promise.resolve({ count: 0 }),
    supabase
      ? supabase
          .from("mistake_notebook_entries")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .in("mastery_status", ["unresolved", "improving"])
      : Promise.resolve({ count: 0 }),
    supabase
      ? supabase
          .from("study_plan_tasks")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
          .eq("is_completed", false)
      : Promise.resolve({ count: 0 }),
  ]);

  const roadmap = buildRankImprovementRoadmap({
    report,
    dueRevisionCount: dueRevRes.count ?? 0,
    unresolvedMistakeCount: mistakesRes.count ?? 0,
    pendingPlanTasksCount: planRes.count ?? 0,
    programGroup: profile.cee_program_group,
  });

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <Compass className="h-3.5 w-3.5" />
              {roadmap.programGroupCode} Rank Improvement Roadmap ({roadmap.programGroupLabel})
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Your Personalized Path to {roadmap.targetScoreOutOf200}+ / {roadmap.liveScaleMaxMarks} ({roadmap.programGroupCode})
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Every recommendation below is calculated strictly from your real graded answers (
              {report.overview.correctAnswers}/{report.overview.totalQuestionsAttempted} correct),
              D1–D30 revision backlog, and official MEC chapter weightages.
            </p>
          </div>
          <Link
            href="/dashboard/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-semibold text-white shrink-0 w-fit"
          >
            Open Chapter Heatmap
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-lg bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-emerald-200">
              Weighted {roadmap.programGroupCode} Projection
            </p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">
              {roadmap.projectedScoreOutOf200 !== null
                ? `${roadmap.projectedScoreOutOf200} / ${roadmap.liveScaleMaxMarks}`
                : "Needs ≥10 MCQs"}
            </p>
            <p className="text-[11px] text-slate-200 mt-0.5">
              {roadmap.hasSufficientData
                ? roadmap.specialtyPendingMarks > 0
                  ? `Scaled on ${roadmap.liveScaleMaxMarks} live marks (${roadmap.specialtyPendingMarks} PCL/Health Qs pending)`
                  : "Scaled by official Group I 40/40/50/50/20 weights"
                : `${report.overview.totalQuestionsAttempted}/10 diagnostic questions done`}
            </p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-emerald-200">Target Score Benchmark</p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">
              {roadmap.targetScoreOutOf200} / {roadmap.liveScaleMaxMarks}
            </p>
            <p className="text-[11px] text-slate-200 mt-0.5">
              {roadmap.gapToTarget !== null
                ? roadmap.gapToTarget === 0
                  ? "Target pace achieved — maintain consistency!"
                  : `+${roadmap.gapToTarget} marks needed to reach benchmark`
                : "Complete diagnostic questions to measure gap"}
            </p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-emerald-200">Revision + Mistakes Queue</p>
            <p className="font-display text-2xl font-bold mt-1 tabular-nums">
              {(dueRevRes.count ?? 0) + (mistakesRes.count ?? 0)} Items
            </p>
            <p className="text-[11px] text-slate-200 mt-0.5">
              {dueRevRes.count ?? 0} D1–D30 cards • {mistakesRes.count ?? 0} active mistakes
            </p>
          </div>
        </div>
      </section>

      {/* Daily Prioritized Action Steps */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#1B6B52] dark:text-emerald-400" />
            Today&apos;s Prioritized Action Plan
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Updated live after every test
          </span>
        </div>

        <div className="space-y-3">
          {roadmap.dailySteps.map((step) => (
            <div
              key={step.id}
              className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#0F294A] dark:bg-[#1B6B52] text-white px-2.5 py-0.5 text-[11px] font-bold">
                    Step {step.stepNumber}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      step.priority === "critical"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : step.priority === "high"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-[#EEF3F9] text-[#0F294A] dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {step.priority} • ~{step.estimatedMinutes} min
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0F294A] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {step.reason}
                </p>
              </div>

              <Link
                href={step.href}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-4 py-2 text-xs font-semibold text-white shrink-0 w-fit"
              >
                {step.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Subject Projections & Highest-ROI Chapters */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-5 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <Target className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
            {roadmap.programGroupCode} Subject Breakdown ({roadmap.liveScaleMaxMarks} Live Qs)
          </h2>
          <div className="space-y-3">
            {roadmap.subjectProjections.map((sub) => (
              <div
                key={sub.key}
                className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/70 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#0F294A] dark:text-white">{sub.label}</span>
                  <span className="text-[#1D4E89] dark:text-emerald-300 tabular-nums">
                    {sub.questionsAttempted > 0
                      ? `${sub.estimatedMarks} / ${sub.weight} (${sub.accuracyPercent}%)`
                      : `0 solved • ${sub.weight} Qs`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B6B52] dark:bg-emerald-400"
                    style={{
                      width: `${Math.min(100, Math.round((sub.estimatedMarks / sub.weight) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs space-y-4">
          <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
            Highest-Impact Chapters to Improve Next
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roadmap.topGainChapters.map((ch) => (
              <div
                key={ch.chapterId}
                className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/60 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[#1D4E89] dark:text-emerald-300">
                      MEC Weight: {ch.mecWeight} Qs
                    </span>
                    <span className="text-amber-700 dark:text-amber-300">
                      +{ch.estimatedGainMarks} potential marks
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#0F294A] dark:text-white mt-1 line-clamp-1">
                    {ch.chapterTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {ch.questionsAttempted > 0
                      ? `${ch.accuracyPercent}% accuracy across ${ch.questionsAttempted} Qs`
                      : "Not attempted yet"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href={`/dashboard/notes/${ch.chapterSlug}`}
                    className="inline-flex items-center gap-1 rounded-md border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-[#0F294A] dark:text-white"
                  >
                    <FileText className="h-3 w-3 text-[#1B6B52] dark:text-emerald-300" />
                    Smart Notes
                  </Link>
                  <Link
                    href={`/dashboard/practice?chapterId=${ch.chapterId}`}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0F294A] dark:bg-[#1B6B52] px-2.5 py-1 text-[11px] font-semibold text-white"
                  >
                    <PlayCircle className="h-3 w-3" />
                    Practice
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
