"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Archive,
  Award,
  Clock,
  Crown,
  Flame,
  Info,
  Medal,
  ShieldCheck,
  Target,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import { captureSnapshotAction } from "@/app/dashboard/ecosystem/actions";
import {
  AnimatedCounter,
  InteractiveCard,
} from "@/components/ui/MotionPrimitives";
import {
  getNextMondayNptReset,
  LEADERBOARD_SCOPES,
} from "@/lib/ecosystem/scoring";
import type {
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardScope,
} from "@/types/database";

interface LeaderboardClientProps {
  scope: LeaderboardScope;
  period: LeaderboardPeriod;
  historyKey: string | null;
  historyKeys: string[];
  entries: LeaderboardEntry[];
  badgeTitleMap: Record<string, string>;
  viewerOptedOut: boolean;
}

const PERIOD_TABS: { id: LeaderboardPeriod; label: string }[] = [
  { id: "weekly", label: "Weekly (NPT)" },
  { id: "monthly", label: "Monthly" },
  { id: "all_time", label: "All-Time" },
];

export function LeaderboardClient({
  scope,
  period,
  historyKey,
  historyKeys,
  entries,
  badgeTitleMap,
  viewerOptedOut,
}: LeaderboardClientProps) {
  const router = useRouter();
  const [showFormula, setShowFormula] = useState(false);
  const [snapshotStatus, setSnapshotStatus] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const resetInfo = useMemo(() => getNextMondayNptReset(), []);
  const topThree = entries.slice(0, 3);
  const currentUserEntry = entries.find((e) => e.is_current_user) ?? null;

  const nextRankEntry = useMemo(() => {
    if (!currentUserEntry || currentUserEntry.rank <= 1) return null;
    return entries.find((e) => e.rank === currentUserEntry.rank - 1) ?? null;
  }, [currentUserEntry, entries]);

  const pointsToNext = nextRankEntry && currentUserEntry
    ? Math.max(0.01, Number((nextRankEntry.total_points - currentUserEntry.total_points).toFixed(2)))
    : null;

  function navigateWith(
    nextScope: LeaderboardScope,
    nextPeriod: LeaderboardPeriod,
    nextHistory: string | null = null
  ) {
    const params = new URLSearchParams();
    params.set("scope", nextScope);
    params.set("period", nextPeriod);
    if (nextHistory && nextPeriod !== "all_time") {
      params.set("history", nextHistory);
    }
    router.push(`/dashboard/leaderboard?${params.toString()}`);
  }

  function handleArchivePrevious() {
    if (period === "all_time") return;
    setSnapshotStatus(null);
    startTransition(async () => {
      const res = await captureSnapshotAction(scope, period);
      if (!res.ok) {
        setSnapshotStatus(res.error ?? "Unable to capture previous period snapshot.");
      } else {
        setSnapshotStatus(`Snapshot synced for ${res.periodKey}.`);
        router.refresh();
      }
    });
  }

  const activeScopeMeta =
    LEADERBOARD_SCOPES.find((s) => s.id === scope) ?? LEADERBOARD_SCOPES[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] via-[#102b4f] to-[#1D4ED8] text-white p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 mb-2">
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              National Student Leaderboard • {activeScopeMeta.label}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Pathway Merit Rankings
            </h1>
            <p className="text-sm text-blue-100/90 mt-1 max-w-2xl">
              {activeScopeMeta.description} Fairly normalized across accuracy, difficulty, mock performance, consistency, and verified achievements.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            {period === "weekly" && !historyKey && (
              <div className="rounded-xl bg-white/10 border border-white/15 px-3.5 py-2 text-xs">
                <div className="flex items-center gap-1.5 font-semibold text-amber-200">
                  <Clock className="h-3.5 w-3.5" />
                  Weekly Reset in {resetInfo.countdownLabel}
                </div>
                <p className="text-[11px] text-blue-100/80 mt-0.5">
                  Every Monday 12:00 AM Nepal Standard Time ({resetInfo.nextResetNptLabel})
                </p>
              </div>
            )}
            <button
              type="button"
              onClick={() => setShowFormula(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
            >
              <Info className="h-3.5 w-3.5" />
              How Score Is Calculated
            </button>
          </div>
        </div>
      </div>

      {/* Scope Tabs (4 isolated pathways) */}
      <div className="flex flex-wrap gap-2">
        {LEADERBOARD_SCOPES.map((tab) => {
          const active = tab.id === scope;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigateWith(tab.id, period, null)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all border ${
                active
                  ? "bg-[#0B1F3A] text-white border-[#0B1F3A] shadow-sm dark:bg-[#1D4ED8] dark:border-[#1D4ED8]"
                  : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Period & Historical Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4">
        <div className="flex flex-wrap items-center gap-2">
          {PERIOD_TABS.map((tab) => {
            const active = tab.id === period && !historyKey;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateWith(scope, tab.id, null)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {period !== "all_time" && (
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="history-select" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Historical Archive:
            </label>
            <select
              id="history-select"
              value={historyKey ?? ""}
              onChange={(e) =>
                navigateWith(scope, period, e.target.value || null)
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200"
            >
              <option value="">Live {period === "weekly" ? "Current Week" : "Current Month"}</option>
              {historyKeys.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleArchivePrevious}
              disabled={pending}
              title="Archive previous completed NPT period if not snapshotted yet"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-60"
            >
              <Archive className="h-3.5 w-3.5" />
              {pending ? "Syncing..." : "Sync Past Snapshot"}
            </button>
          </div>
        )}
      </div>

      {snapshotStatus && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-medium text-blue-900 dark:text-blue-200">
          {snapshotStatus}
        </div>
      )}

      {viewerOptedOut && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
          <span>
            You opted out of public leaderboard visibility. Only you can see your own row here.
          </span>
          <Link href="/dashboard/profile" className="font-bold underline shrink-0">
            Update Privacy Settings
          </Link>
        </div>
      )}

      {/* Logged-in Student Rank & Gap Card */}
      <div className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-gradient-to-r from-blue-50 via-white to-slate-50 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/40 p-5 shadow-sm">
        {currentUserEntry ? (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-[#0B1F3A] text-white flex flex-col items-center justify-center shrink-0">
                <span className="text-[10px] uppercase tracking-wider text-cyan-200">Rank</span>
                <span className="text-xl font-extrabold">
                  #<AnimatedCounter value={currentUserEntry.rank} />
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-[#1D4ED8] dark:text-blue-400">
                  Your Standing in {activeScopeMeta.shortLabel}
                </p>
                <p className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                  {currentUserEntry.display_handle} • {currentUserEntry.total_points.toFixed(1)} pts
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  {currentUserEntry.rank === 1
                    ? "You currently hold Rank #1 in this leaderboard!"
                    : pointsToNext !== null && nextRankEntry
                    ? `${pointsToNext.toFixed(1)} points behind Rank #${nextRankEntry.rank} (${nextRankEntry.display_handle})`
                    : "Keep practicing to climb the board."}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">MCQ (35%)</p>
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {currentUserEntry.mcq_score.toFixed(0)}<span className="text-xs font-normal text-slate-400">/350</span>
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Mocks (35%)</p>
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {currentUserEntry.mock_score.toFixed(0)}<span className="text-xs font-normal text-slate-400">/350</span>
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Consistency (20%)</p>
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {currentUserEntry.consistency_score.toFixed(0)}<span className="text-xs font-normal text-slate-400">/200</span>
                </p>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-3 py-2">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 uppercase font-semibold">Badges (10%)</p>
                <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {currentUserEntry.achievement_score.toFixed(0)}<span className="text-xs font-normal text-slate-400">/100</span>
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                You are viewing the {activeScopeMeta.label} rankings
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Complete practice MCQs, timed mock exams, or study sessions in your registered pathway to earn ranking points.
              </p>
            </div>
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 shrink-0"
            >
              <Target className="h-3.5 w-3.5" />
              Practice MCQs
            </Link>
          </div>
        )}
      </div>

      {/* Top 3 Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((student, idx) => {
            const accents = [
              "border-amber-300 bg-gradient-to-b from-amber-50/90 to-white dark:from-amber-950/30 dark:to-slate-900 dark:border-amber-700",
              "border-slate-300 bg-gradient-to-b from-slate-50 to-white dark:from-slate-800/70 dark:to-slate-900 dark:border-slate-700",
              "border-orange-200 bg-gradient-to-b from-orange-50/70 to-white dark:from-orange-950/20 dark:to-slate-900 dark:border-orange-800",
            ];
            return (
              <InteractiveCard key={student.user_id}>
                <div
                  className={`h-full rounded-2xl border p-5 shadow-sm relative ${accents[idx]}`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0B1F3A] text-white px-3 py-1 text-xs font-bold">
                      {idx === 0 ? (
                        <Crown className="h-3.5 w-3.5 text-amber-300" />
                      ) : (
                        <Medal className="h-3.5 w-3.5 text-blue-200" />
                      )}
                      Rank #{student.rank}
                    </span>
                    <span className="text-lg font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                      <AnimatedCounter
                        value={student.total_points}
                        decimals={1}
                        suffix=" pts"
                      />
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <AvatarBadge
                      fullName={student.display_handle}
                      avatarUrl={student.avatar_url}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                        {student.display_handle}
                        {student.is_current_user && (
                          <span className="ml-1.5 text-[10px] rounded bg-blue-100 text-blue-800 px-1.5 py-0.5">
                            You
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Accuracy {student.mcq_accuracy.toFixed(1)}% • {student.consistency_days} active days
                      </p>
                    </div>
                  </div>

                  {student.showcased_badge_slugs.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-wrap gap-1">
                      {student.showcased_badge_slugs.slice(0, 3).map((slug) => (
                        <span
                          key={slug}
                          className="inline-flex items-center gap-1 rounded-md bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-2 py-0.5 text-[10px] font-semibold text-blue-800 dark:text-blue-300"
                        >
                          <Award className="h-2.5 w-2.5" />
                          {badgeTitleMap[slug] ?? slug}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </InteractiveCard>
            );
          })}
        </div>
      )}

      {/* Full Leaderboard Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        {entries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <TrendingUp className="h-8 w-8 text-slate-400 mx-auto" />
            <p className="font-semibold text-slate-800 dark:text-slate-200">
              No leaderboard activity recorded yet for this selection
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              Students appear automatically once they complete MCQs, mock tests, or tracked study sessions within this pathway and timeframe.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 text-left">Rank</th>
                  <th className="px-4 py-3 text-left">Student</th>
                  <th className="px-4 py-3 text-right">Total Pts</th>
                  <th className="px-4 py-3 text-right">MCQ Acc.</th>
                  <th className="px-4 py-3 text-right">Mock Avg</th>
                  <th className="px-4 py-3 text-right">Active Days</th>
                  <th className="px-4 py-3 text-right">Badges</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {entries.map((row) => (
                  <tr
                    key={row.user_id}
                    className={
                      row.is_current_user
                        ? "bg-blue-50/70 dark:bg-blue-950/40"
                        : "hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                    }
                  >
                    <td className="px-4 py-3 font-bold text-[#0B1F3A] dark:text-white whitespace-nowrap">
                      #{row.rank}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <AvatarBadge
                          fullName={row.display_handle}
                          avatarUrl={row.avatar_url}
                          size="sm"
                        />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <span>{row.display_handle}</span>
                            {row.is_current_user && (
                              <span className="rounded bg-[#1D4ED8] px-1.5 py-0.5 text-[10px] font-bold text-white">
                                YOU
                              </span>
                            )}
                          </div>
                          {row.showcased_badge_slugs.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-0.5">
                              {row.showcased_badge_slugs.slice(0, 2).map((slug) => (
                                <span
                                  key={slug}
                                  className="text-[10px] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 rounded px-1.5 py-0.5"
                                >
                                  {badgeTitleMap[slug] ?? slug}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right font-extrabold text-[#1D4ED8] dark:text-blue-400">
                      {row.total_points.toFixed(1)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      {row.mcq_accuracy.toFixed(1)}%
                      <span className="block text-[10px] text-slate-400">
                        {row.mcq_attempted} MCQs
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      {row.mock_average.toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5 text-orange-500" />
                        {row.consistency_days}d
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700 dark:text-slate-300">
                      {row.achievements_count} ({row.achievement_points} pts)
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scoring Transparency Modal */}
      {showFormula && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
                Fair Normalized Leaderboard Formula (0–1000 pts)
              </h2>
              <button
                type="button"
                onClick={() => setShowFormula(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              <li>
                <strong className="text-[#0B1F3A] dark:text-white">35% MCQ Performance (max 350 pts):</strong>{" "}
                Difficulty-weighted accuracy (Easy 0.75×, Medium 1.0×, Hard 1.25×) multiplied by an asymptotic sample-confidence curve so spamming easy questions cannot inflate rank.
              </li>
              <li>
                <strong className="text-[#0B1F3A] dark:text-white">35% Mock Examination Score (max 350 pts):</strong>{" "}
                Average accuracy on tests with 5+ questions (configured mock exams weighted 1.5×), scaled smoothly with number of completed tests.
              </li>
              <li>
                <strong className="text-[#0B1F3A] dark:text-white">20% Study Consistency & Goals (max 200 pts):</strong>{" "}
                Distinct active Nepal Standard Time (UTC+05:45) study days (80%) plus completed study goals (20%).
              </li>
              <li>
                <strong className="text-[#0B1F3A] dark:text-white">10% Achievement Points (max 100 pts):</strong>{" "}
                Server-verified badge points earned from genuine study milestones.
              </li>
            </ul>
            <p className="text-xs text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-800 pt-3">
              Privacy guarantee: Only your chosen public username/handle and avatar are shown. Private emails and phone numbers are never exposed, and pathways are strictly separated.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
