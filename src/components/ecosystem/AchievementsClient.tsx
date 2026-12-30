"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Award,
  BadgeCheck,
  BookOpenCheck,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Crosshair,
  Crown,
  Flame,
  Gem,
  HeartHandshake,
  Hourglass,
  Lock,
  Medal,
  MessageSquarePlus,
  Pin,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { updateBadgeShowcaseAction } from "@/app/dashboard/ecosystem/actions";
import {
  AnimatedCounter,
  AnimatedProgressBar,
  InteractiveCard,
  MilestoneBurst,
} from "@/components/ui/MotionPrimitives";
import type { AchievementProgressMetrics } from "@/lib/ecosystem/repository";
import {
  ACHIEVEMENT_CATEGORY_LABELS,
  RARITY_STYLES,
} from "@/lib/ecosystem/scoring";
import type {
  AchievementCategory,
  AchievementDefinition,
  StudentAchievementRecord,
} from "@/types/database";

const ICON_MAP: Record<string, LucideIcon> = {
  Flame,
  Zap,
  CalendarCheck,
  Crown,
  CheckCircle2,
  Target,
  Medal,
  Award,
  Trophy,
  Clock,
  Hourglass,
  BookOpenCheck,
  Sparkles,
  Crosshair,
  ClipboardCheck,
  TrendingUp,
  Star,
  Gem,
  MessageSquarePlus,
  HeartHandshake,
  ShieldCheck,
  BadgeCheck,
};

interface AchievementsClientProps {
  definitions: AchievementDefinition[];
  unlocked: StudentAchievementRecord[];
  totalPoints: number;
  initialShowcased: string[];
  metrics: AchievementProgressMetrics;
}

function computeProgressForBadge(
  slug: string,
  threshold: number,
  metrics: AchievementProgressMetrics
): { current: number; target: number; unit: string } {
  switch (slug) {
    case "first-study-session":
      return {
        current: Math.min(1, metrics.studySessionsCount + metrics.completedTests + metrics.totalActiveDays),
        target: 1,
        unit: "session",
      };
    case "streak-3-day":
    case "streak-7-day":
    case "streak-30-day":
    case "streak-100-day":
      return { current: metrics.longestStreak, target: threshold, unit: "days" };
    case "mcq-100":
    case "mcq-500":
    case "mcq-1000":
    case "mcq-5000":
    case "mcq-10000":
      return { current: metrics.answeredMcqs, target: threshold, unit: "MCQs" };
    case "hours-10":
    case "hours-50":
    case "hours-100":
    case "hours-500":
      return {
        current: Math.floor(metrics.totalStudyMinutes / 60),
        target: Math.round(threshold / 60),
        unit: "hrs",
      };
    case "accuracy-90-mcq":
      return {
        current: metrics.answeredMcqs >= 50 ? Math.round(metrics.mcqAccuracyPercent) : 0,
        target: 90,
        unit: "%",
      };
    case "first-mock-test":
      return { current: metrics.completedTests, target: 1, unit: "test" };
    case "mock-80-score":
    case "mock-90-score":
    case "perfect-test-score":
      return {
        current: Math.round(metrics.bestMockScorePercent),
        target: threshold,
        unit: "%",
      };
    case "first-discussion":
      return { current: metrics.discussionPosts, target: 1, unit: "post" };
    case "helpful-50":
    case "helpful-100":
      return {
        current: metrics.helpfulVotesReceived,
        target: threshold,
        unit: "votes",
      };
    case "first-accepted-solution":
      return { current: metrics.acceptedSolutions, target: 1, unit: "accepted" };
    default:
      return { current: 0, target: threshold, unit: "" };
  }
}

export function AchievementsClient({
  definitions,
  unlocked,
  totalPoints,
  initialShowcased,
  metrics,
}: AchievementsClientProps) {
  const router = useRouter();
  const [category, setCategory] = useState<"all" | AchievementCategory>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "unlocked" | "locked">("all");
  const [showcased, setShowcased] = useState<string[]>(initialShowcased);
  const [burstSlug, setBurstSlug] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const unlockedMap = useMemo(() => {
    const m = new Map<string, StudentAchievementRecord>();
    for (const u of unlocked) m.set(u.achievement_slug, u);
    return m;
  }, [unlocked]);

  const recentUnlocks = unlocked.slice(0, 4);

  const filtered = useMemo(() => {
    return definitions.filter((d) => {
      if (category !== "all" && d.category !== category) return false;
      const isUnlocked = unlockedMap.has(d.slug);
      if (statusFilter === "unlocked" && !isUnlocked) return false;
      if (statusFilter === "locked" && isUnlocked) return false;
      return true;
    });
  }, [definitions, category, statusFilter, unlockedMap]);

  function toggleShowcase(slug: string) {
    if (!unlockedMap.has(slug)) return;
    setFeedback(null);
    const exists = showcased.includes(slug);
    let next: string[];
    if (exists) {
      next = showcased.filter((s) => s !== slug);
    } else {
      if (showcased.length >= 5) {
        setFeedback("You can showcase up to 5 badges on your profile & leaderboard card.");
        return;
      }
      next = [...showcased, slug];
      setBurstSlug(slug);
    }
    setShowcased(next);
    startTransition(async () => {
      const res = await updateBadgeShowcaseAction(next);
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to update showcase.");
      } else {
        setFeedback("Profile badge showcase saved.");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Award className="h-4 w-4 text-amber-300" />
              Verified Achievements & Rewards
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-1">
              Student Milestones & Digital Badges
            </h1>
            <p className="text-sm text-slate-200 mt-1 max-w-2xl">
              Every badge is unlocked strictly by server-verified streaks, MCQs, mock scores, study hours, and community help. Pin up to 5 unlocked badges to display on the National Leaderboard.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="rounded-lg bg-[#163760] border border-[#244D80] px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Total Points</p>
              <p className="text-2xl font-bold text-amber-300 tabular-nums">
                <AnimatedCounter value={totalPoints} />
              </p>
            </div>
            <div className="rounded-lg bg-[#163760] border border-[#244D80] px-4 py-3 text-center">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Unlocked</p>
              <p className="text-2xl font-bold tabular-nums">
                <AnimatedCounter value={unlocked.length} />
                <span className="text-sm font-normal text-slate-300">/{definitions.length}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Activity & Real Learning Milestones Snapshot */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Current NPT Streak</p>
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-0.5 tabular-nums">
            {metrics.currentStreak}d
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Chapters Done</p>
          <p className="text-xl font-bold text-[#1B6B52] dark:text-emerald-400 mt-0.5 tabular-nums">
            {metrics.chaptersCompletedCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Mistakes Conquered</p>
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-0.5 tabular-nums">
            {metrics.mistakesMasteredCount}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">MCQs Answered</p>
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-0.5 tabular-nums">
            {metrics.answeredMcqs}
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Tracked Study Time</p>
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-0.5 tabular-nums">
            {(metrics.totalStudyMinutes / 60).toFixed(1)}h
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Best Mock (10+ Qs)</p>
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-0.5 tabular-nums">
            {metrics.bestMockScorePercent.toFixed(0)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Score Improvement</p>
          <p className="text-xl font-bold text-[#1B6B52] dark:text-emerald-400 mt-0.5 tabular-nums">
            {metrics.improvementDeltaPercent !== null
              ? `${metrics.improvementDeltaPercent >= 0 ? "+" : ""}${
                  metrics.improvementDeltaPercent
                }%`
              : "Need 2+ Tests"}
          </p>
        </div>
      </div>

      {/* Recent Unlocks */}
      {recentUnlocks.length > 0 && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/20 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-800 dark:text-emerald-300 mb-2">
            Recent Achievements
          </p>
          <div className="flex flex-wrap gap-2">
            {recentUnlocks.map((u) => {
              const def = definitions.find((d) => d.slug === u.achievement_slug);
              if (!def) return null;
              return (
                <div
                  key={u.id}
                  className="inline-flex items-center gap-2 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 text-xs"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {def.title}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-300 font-bold">
                    +{u.points_awarded} pts
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              category === "all"
                ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            All Categories
          </button>
          {(Object.keys(ACHIEVEMENT_CATEGORY_LABELS) as AchievementCategory[]).map(
            (cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  category === cat
                    ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {ACHIEVEMENT_CATEGORY_LABELS[cat]}
              </button>
            )
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {(["all", "unlocked", "locked"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                statusFilter === st
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Badge Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((badge) => {
          const unlockedRec = unlockedMap.get(badge.slug);
          const isUnlocked = Boolean(unlockedRec);
          const rarity = RARITY_STYLES[badge.rarity];
          const IconComponent = ICON_MAP[badge.icon_name] ?? Award;
          const progress = computeProgressForBadge(
            badge.slug,
            badge.threshold_value,
            metrics
          );
          const pct = Math.min(
            100,
            Math.round((progress.current / Math.max(1, progress.target)) * 100)
          );
          const isPinned = showcased.includes(badge.slug);

          return (
            <InteractiveCard key={badge.slug} className="h-full">
              <div
                className={`relative h-full rounded-xl border p-5 transition-colors flex flex-col justify-between gap-4 ${
                  isUnlocked
                    ? `bg-white dark:bg-[#121C2B] ${rarity.borderClass}`
                    : "bg-[#FAF9F6] dark:bg-slate-900/50 border-[#E5E2DA] dark:border-slate-800 opacity-90"
                }`}
              >
                <MilestoneBurst active={burstSlug === badge.slug} />
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                        isUnlocked
                          ? "bg-[#0F294A] text-white"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                      }`}
                    >
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${rarity.badgeClass}`}
                      >
                        {rarity.label}
                      </span>
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                        +{badge.points} pts
                      </span>
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white mt-3 flex items-center gap-1.5">
                    {badge.title}
                    {!isUnlocked && <Lock className="h-3.5 w-3.5 text-slate-400" />}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-2">
                    Condition: {badge.unlock_condition}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      <span>
                        {Math.min(progress.current, progress.target)} / {progress.target} {progress.unit}
                      </span>
                      <span className="tabular-nums">{isUnlocked ? "100%" : `${pct}%`}</span>
                    </div>
                    <AnimatedProgressBar
                      percent={isUnlocked ? 100 : pct}
                      heightClass="h-2"
                      barClassName={isUnlocked ? "bg-emerald-500" : "bg-gradient-to-r from-[#1D4ED8] to-[#06B6D4]"}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    {isUnlocked && unlockedRec ? (
                      <>
                        <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                          Unlocked {new Date(unlockedRec.unlocked_at).toLocaleDateString()}
                        </span>
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() => toggleShowcase(badge.slug)}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors active:scale-[0.97] ${
                            isPinned
                              ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                          }`}
                        >
                          <Pin className="h-3 w-3" />
                          {isPinned ? "Showcased" : "Pin to Profile"}
                        </button>
                      </>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Locked — keep progressing</span>
                    )}
                  </div>
                </div>
              </div>
            </InteractiveCard>
          );
        })}
      </div>
    </div>
  );
}
