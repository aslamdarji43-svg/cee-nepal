"use client";

import Link from "next/link";
import { BarChart3, Flame, Target, Trophy } from "lucide-react";
import {
  AnimatedCounter,
  AnimatedProgressBar,
  CircularProgressRing,
} from "@/components/ui/MotionPrimitives";

export function DashboardHeroProgressVisual({
  progressPercent,
  completedLessonsCount,
  totalLessonsCount,
  totalTopicsCount = 0,
  totalQuestionsAttempted = 0,
  totalAvailableMcqs = 0,
  weeklyMinutes = 0,
  smartNotesCompletedCount = 0,
  smartNotesStartedCount = 0,
  smartNotesTotalChapters = 32,
  smartNotesProgressPercent = 0,
  revisionMasteredCount = 0,
  revisionTotalCount = 0,
  dueRevisionsCount = 0,
  isCeePrimary,
}: {
  progressPercent: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  totalTopicsCount?: number;
  totalQuestionsAttempted?: number;
  totalAvailableMcqs?: number;
  weeklyMinutes?: number;
  smartNotesCompletedCount?: number;
  smartNotesStartedCount?: number;
  smartNotesTotalChapters?: number;
  smartNotesProgressPercent?: number;
  revisionMasteredCount?: number;
  revisionTotalCount?: number;
  dueRevisionsCount?: number;
  isCeePrimary: boolean;
}) {
  const revisionPercent =
    revisionTotalCount > 0
      ? Math.round((revisionMasteredCount / revisionTotalCount) * 100)
      : 0;
  const remainingLessons = Math.max(0, totalLessonsCount - completedLessonsCount);
  const mcqCoveragePct =
    totalAvailableMcqs > 0
      ? Math.min(100, Math.round((totalQuestionsAttempted / totalAvailableMcqs) * 100))
      : 0;

  return (
    <div className="pt-4 border-t border-white/15 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 flex items-center gap-4">
          <CircularProgressRing
            percent={progressPercent}
            size={74}
            strokeWidth={6.5}
            accentColor="#5CC49E"
            label={`${progressPercent}%`}
            sublabel="Done"
          />
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
              <span>Lesson Progress</span>
              <span className="font-bold text-emerald-300 tabular-nums">
                {completedLessonsCount}/{totalLessonsCount} lessons
              </span>
            </div>
            <AnimatedProgressBar
              percent={progressPercent}
              heightClass="h-1.5"
              trackClassName="bg-white/15"
              barClassName="bg-[#5CC49E]"
            />
            <p className="text-[11px] text-slate-300">
              {remainingLessons} pending
              {totalTopicsCount > 0 ? ` · ${totalTopicsCount} topics` : ""} &bull;{" "}
              {weeklyMinutes > 0
                ? `${weeklyMinutes}m studied this week`
                : `Active in ${isCeePrimary ? "CEE / MECEE-BL" : "your pathway"}`}
            </p>
          </div>
        </div>

        <div className="md:col-span-4 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
            <span>MCQs Attempted</span>
            <span className="font-bold text-sky-300 tabular-nums">
              {totalAvailableMcqs > 0
                ? `${totalQuestionsAttempted.toLocaleString()}/${totalAvailableMcqs.toLocaleString()}`
                : `${totalQuestionsAttempted.toLocaleString()} solved`}
            </span>
          </div>
          <AnimatedProgressBar
            percent={mcqCoveragePct}
            heightClass="h-1.5"
            trackClassName="bg-white/15"
            barClassName="bg-sky-400"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>
              Smart Notes: {smartNotesCompletedCount}/{smartNotesTotalChapters} ch ({smartNotesProgressPercent}%)
            </span>
            <span>{smartNotesStartedCount} started</span>
          </div>
        </div>

        <div className="md:col-span-3 space-y-1.5 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-200">
            <span>Spaced Revision</span>
            <span className="font-bold text-amber-200 tabular-nums">
              {revisionTotalCount > 0
                ? `${revisionMasteredCount}/${revisionTotalCount} (${revisionPercent}%)`
                : "0 cards"}
            </span>
          </div>
          <AnimatedProgressBar
            percent={revisionPercent}
            heightClass="h-1.5"
            trackClassName="bg-white/15"
            barClassName="bg-amber-300"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-300">
            <span>{dueRevisionsCount} due today</span>
            <Link
              href="/dashboard/profile"
              className="underline text-emerald-200 hover:text-white transition-colors"
            >
              Switch Pathway
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function DashboardKpiStrip({
  currentStreak,
  todayStudyMinutes,
  overallAccuracyPercent,
  totalCorrectAnswers,
  totalQuestionsAttempted,
  totalTestsCompleted,
  averageScorePercent,
  bestScorePercent,
  myRank,
  weeklyPoints,
  unlockedBadges,
}: {
  currentStreak: number;
  todayStudyMinutes: number;
  overallAccuracyPercent: number;
  totalCorrectAnswers: number;
  totalQuestionsAttempted: number;
  totalTestsCompleted: number;
  averageScorePercent: number;
  bestScorePercent: number;
  myRank: number | null;
  weeklyPoints: number | null;
  unlockedBadges: number;
}) {
  return (
    <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#ECEAE4] dark:divide-slate-800">
      <Link
        href="/dashboard/study-tracker"
        className="block p-4 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">Study Streak &amp; Today</span>
          <Flame className="h-4 w-4 text-[#B45309]" />
        </div>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1.5 tabular-nums">
          <AnimatedCounter value={currentStreak} />{" "}
          <span className="text-sm font-semibold">
            {currentStreak === 1 ? "day" : "days"}
          </span>
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {todayStudyMinutes} mins logged today (NPT)
        </p>
      </Link>

      <Link
        href="/dashboard/analytics"
        className="block p-4 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">MCQ Accuracy</span>
          <Target className="h-4 w-4 text-[#1D4E89] dark:text-sky-300" />
        </div>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1.5 tabular-nums">
          {totalQuestionsAttempted > 0 ? (
            <AnimatedCounter value={overallAccuracyPercent} suffix="%" />
          ) : (
            "No data"
          )}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {totalQuestionsAttempted > 0
            ? `${totalCorrectAnswers}/${totalQuestionsAttempted} questions correct`
            : "Solve MCQs to track accuracy"}
        </p>
      </Link>

      <Link
        href="/dashboard/results"
        className="block p-4 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">Mock Test Average</span>
          <BarChart3 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
        </div>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1.5 tabular-nums">
          {totalTestsCompleted > 0 ? (
            <AnimatedCounter value={averageScorePercent} suffix="%" />
          ) : (
            "No tests"
          )}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
          {totalTestsCompleted > 0
            ? `Best ${bestScorePercent}% · ${totalTestsCompleted} tests`
            : "Attempt your first timed test"}
        </p>
      </Link>

      <Link
        href="/dashboard/leaderboard"
        className="block p-4 hover:bg-[#FAF9F6] dark:hover:bg-slate-800/40 transition-colors"
      >
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-semibold">Weekly Rank</span>
          <Trophy className="h-4 w-4 text-[#8A5A19]" />
        </div>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1.5 tabular-nums">
          {myRank ? (
            <>
              #<AnimatedCounter value={myRank} />
            </>
          ) : (
            "Unranked"
          )}
        </p>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          {weeklyPoints !== null
            ? `${weeklyPoints.toFixed(1)} pts · ${unlockedBadges}/23 badges`
            : `Weekly board (${unlockedBadges}/23 badges)`}
        </p>
      </Link>
    </div>
  );
}

export function SubjectAnimatedProgressBar({
  percent,
  barClassName = "bg-[#1B6B52]",
}: {
  percent: number;
  barClassName?: string;
}) {
  return (
    <AnimatedProgressBar
      percent={percent}
      heightClass="h-1.5"
      trackClassName="bg-[#ECEAE4] dark:bg-slate-800"
      barClassName={barClassName}
    />
  );
}
