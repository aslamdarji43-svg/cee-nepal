import Link from "next/link";
import {
  ArrowRight,
  Compass,
  PlayCircle,
  Sparkles,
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
  });

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-cyan-200">
              <Compass className="h-3.5 w-3.5" />
              Rule-Based Rank Improvement Roadmap
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Your Personalized Path to 150+ / 200 in MECEE-BL
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Every recommendation below is calculated strictly from your real graded answers (
              {report.overview.correctAnswers}/{report.overview.totalQuestionsAttempted} correct),
              D1–D30 revision backlog, and official MEC chapter weightages.
            </p>
          </div>
          <Link
            href="/dashboard/analytics"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2.5 text-xs font-bold text-white shrink-0 w-fit"
          >
            Open Chapter Heatmap
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-blue-200">
              Weighted CEE Projection
            </p>
            <p className="text-2xl font-extrabold mt-1">
              {roadmap.projectedScoreOutOf200 !== null
                ? `${roadmap.projectedScoreOutOf200} / 200`
                : "Needs ≥10 MCQs"}
            </p>
            <p className="text-[11px] text-blue-100/80 mt-0.5">
              {roadmap.hasSufficientData
                ? "Scaled by official 40/40/50/50/20 subject weights"
                : `${report.overview.totalQuestionsAttempted}/10 diagnostic questions done`}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-blue-200">Target Score Benchmark</p>
            <p className="text-2xl font-extrabold mt-1">
              {roadmap.targetScoreOutOf200} / 200
            </p>
            <p className="text-[11px] text-blue-100/80 mt-0.5">
              {roadmap.gapToTarget !== null
                ? roadmap.gapToTarget === 0
                  ? "Target pace achieved — maintain consistency!"
                  : `+${roadmap.gapToTarget} marks needed to reach benchmark`
                : "Complete diagnostic questions to measure gap"}
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-4">
            <p className="text-xs font-semibold text-blue-200">Revision + Mistakes Queue</p>
            <p className="text-2xl font-extrabold mt-1">
              {(dueRevRes.count ?? 0) + (mistakesRes.count ?? 0)} Items
            </p>
            <p className="text-[11px] text-blue-100/80 mt-0.5">
              {dueRevRes.count ?? 0} D1–D30 cards • {mistakesRes.count ?? 0} active mistakes
            </p>
          </div>
        </div>
      </section>

      {/* Daily Prioritized Action Steps */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#1D4ED8]" />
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
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0B1F3A] dark:bg-[#1D4ED8] text-white px-2.5 py-0.5 text-[11px] font-extrabold">
                    Step {step.stepNumber}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      step.priority === "critical"
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : step.priority === "high"
                          ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                    }`}
                  >
                    {step.priority} • ~{step.estimatedMinutes} min
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-[#0B1F3A] dark:text-white">
                  {step.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {step.reason}
                </p>
              </div>

              <Link
                href={step.href}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white shrink-0 w-fit"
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
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Target className="h-4 w-4 text-[#1D4ED8]" />
            MEC 200-Mark Subject Breakdown
          </h2>
          <div className="space-y-3">
            {roadmap.subjectProjections.map((sub) => (
              <div
                key={sub.key}
                className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-[#0B1F3A] dark:text-white">{sub.label}</span>
                  <span className="text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                    {sub.questionsAttempted > 0
                      ? `${sub.estimatedMarks} / ${sub.weight} (${sub.accuracyPercent}%)`
                      : `0 solved • ${sub.weight} Qs`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1D4ED8]"
                    style={{
                      width: `${Math.min(100, Math.round((sub.estimatedMarks / sub.weight) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
            Highest-Impact Chapters to Improve Next
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roadmap.topGainChapters.map((ch) => (
              <div
                key={ch.chapterId}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
                    <span className="text-[#1D4ED8] dark:text-cyan-300">
                      MEC Weight: {ch.mecWeight} Qs
                    </span>
                    <span className="text-amber-600 dark:text-amber-300">
                      +{ch.estimatedGainMarks} potential marks
                    </span>
                  </div>
                  <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white mt-1 line-clamp-1">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-[#0B1F3A] dark:text-white"
                  >
                    <Sparkles className="h-3 w-3 text-[#1D4ED8]" />
                    Smart Notes
                  </Link>
                  <Link
                    href={`/dashboard/practice?chapterId=${ch.chapterId}`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] dark:bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-bold text-white"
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
