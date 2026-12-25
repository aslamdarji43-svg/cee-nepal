"use client";

import Link from "next/link";
import { BarChart3, Flame, Target, Trophy } from "lucide-react";
import {
  AnimatedCounter,
  AnimatedProgressBar,
  CircularProgressRing,
  InteractiveCard,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";

export function DashboardHeroProgressVisual({
  progressPercent,
  completedLessonsCount,
  totalLessonsCount,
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

  return (
    <div className="pt-4 border-t border-white/10 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        <div className="md:col-span-5 flex items-center gap-3.5">
          <CircularProgressRing
            percent={progressPercent}
            size={56}
            strokeWidth={6}
            accentColor="#22D3EE"
            label={`${progressPercent}%`}
          />
          <div className="flex-1 space-y-1 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-100">
              <span>Structured Lessons</span>
              <span className="font-extrabold text-cyan-300 tabular-nums">
                {completedLessonsCount}/{totalLessonsCount} ({progressPercent}%)
              </span>
            </div>
            <AnimatedProgressBar
              percent={progressPercent}
              heightClass="h-2"
              trackClassName="bg-white/15"
              barClassName="bg-gradient-to-r from-[#38BDF8] to-[#22D3EE]"
            />
            <p className="text-[10px] text-blue-200/75">
              Measures marked-completed lessons inside{" "}
              {isCeePrimary ? "CEE courses" : "your pathway"}.
            </p>
          </div>
        </div>

        <div className="md:col-span-4 space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-100">
            <span>Smart Notes ({smartNotesStartedCount} started)</span>
            <span className="font-extrabold text-emerald-300 tabular-nums">
              {smartNotesCompletedCount}/{smartNotesTotalChapters} ch (
              {smartNotesProgressPercent}%)
            </span>
          </div>
          <AnimatedProgressBar
            percent={smartNotesProgressPercent}
            heightClass="h-2"
            trackClassName="bg-white/15"
            barClassName="bg-gradient-to-r from-emerald-400 to-teal-300"
          />
          <p className="text-[10px] text-blue-200/75">
            Measures interactive chapters completed inside Smart Notes.
          </p>
        </div>

        <div className="md:col-span-3 space-y-1 min-w-0">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-100">
            <span>Spaced Revision</span>
            <span className="font-extrabold text-amber-300 tabular-nums">
              {revisionTotalCount > 0
                ? `${revisionMasteredCount}/${revisionTotalCount} (${revisionPercent}%)`
                : "0 cards"}
            </span>
          </div>
          <AnimatedProgressBar
            percent={revisionPercent}
            heightClass="h-2"
            trackClassName="bg-white/15"
            barClassName="bg-gradient-to-r from-amber-400 to-orange-300"
          />
          <div className="flex items-center justify-between text-[10px] text-blue-200/75">
            <span>{dueRevisionsCount} due today</span>
            <Link
              href="/dashboard/profile"
              className="underline text-cyan-200 hover:text-white transition-colors"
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
    <StaggerContainer className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StaggerItem>
        <InteractiveCard className="h-full">
          <Link
            href="/dashboard/study-tracker"
            className="block h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm hover:border-orange-400 dark:hover:border-orange-500/60 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold">NPT Study Streak</span>
              <span className="h-7 w-7 rounded-lg bg-orange-50 dark:bg-orange-950/50 text-orange-500 flex items-center justify-center">
                <Flame className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
              <AnimatedCounter value={currentStreak} />{" "}
              <span className="text-sm font-bold">
                {currentStreak === 1 ? "day" : "days"}
              </span>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {todayStudyMinutes} mins logged today (NPT)
            </p>
          </Link>
        </InteractiveCard>
      </StaggerItem>

      <StaggerItem>
        <InteractiveCard className="h-full">
          <Link
            href="/dashboard/analytics"
            className="block h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm hover:border-[#1D4ED8] dark:hover:border-cyan-500/60 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold">MCQ Accuracy</span>
              <span className="h-7 w-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-cyan-300 flex items-center justify-center">
                <Target className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
              {totalQuestionsAttempted > 0 ? (
                <AnimatedCounter value={overallAccuracyPercent} suffix="%" />
              ) : (
                "No data"
              )}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {totalQuestionsAttempted > 0
                ? `${totalCorrectAnswers} correct / ${totalQuestionsAttempted} attempted`
                : "Solve MCQs to measure real accuracy"}
            </p>
          </Link>
        </InteractiveCard>
      </StaggerItem>

      <StaggerItem>
        <InteractiveCard className="h-full">
          <Link
            href="/dashboard/results"
            className="block h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm hover:border-emerald-500 dark:hover:border-emerald-500/60 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold">Mock Performance</span>
              <span className="h-7 w-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <BarChart3 className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
              {totalTestsCompleted > 0 ? (
                <>
                  <AnimatedCounter value={averageScorePercent} suffix="%" />{" "}
                  <span className="text-xs font-bold text-slate-500">avg</span>
                </>
              ) : (
                "No tests"
              )}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {totalTestsCompleted > 0
                ? `Best ${bestScorePercent}% • ${totalTestsCompleted} tests`
                : "Attempt your first timed test"}
            </p>
          </Link>
        </InteractiveCard>
      </StaggerItem>

      <StaggerItem>
        <InteractiveCard className="h-full">
          <Link
            href="/dashboard/leaderboard"
            className="block h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm hover:border-amber-400 dark:hover:border-amber-500/60 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold">Leaderboard Position</span>
              <span className="h-7 w-7 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-500 flex items-center justify-center">
                <Trophy className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-2xl font-extrabold text-[#1D4ED8] dark:text-cyan-300 mt-2">
              {myRank ? (
                <>
                  Rank #<AnimatedCounter value={myRank} />
                </>
              ) : (
                "Unranked"
              )}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {weeklyPoints !== null
                ? `${weeklyPoints.toFixed(1)} weekly pts • ${unlockedBadges}/23 badges`
                : `Weekly board (${unlockedBadges}/23 badges)`}
            </p>
          </Link>
        </InteractiveCard>
      </StaggerItem>
    </StaggerContainer>
  );
}

export function SubjectAnimatedProgressBar({ percent }: { percent: number }) {
  return (
    <AnimatedProgressBar
      percent={percent}
      heightClass="h-1.5"
      trackClassName="bg-slate-100 dark:bg-slate-800"
      barClassName="bg-gradient-to-r from-[#1D4ED8] to-[#06B6D4]"
    />
  );
}
