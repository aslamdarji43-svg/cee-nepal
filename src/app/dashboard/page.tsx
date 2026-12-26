import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Lightbulb,
  MessageSquare,
  PlayCircle,
  ShieldAlert,
  Stethoscope,
  Timer,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPathwayInfo } from "@/data/pathways";
import {
  getDefaultLeaderboardScope,
  getNptDateString,
} from "@/lib/ecosystem/scoring";
import {
  buildPathwaySummaries,
  buildSubjectStatsForPathway,
  findContinueLearningTarget,
  getContinueLearningHref,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import { loadStudentTestHistory } from "@/lib/exams/repository";
import {
  DashboardHeroProgressVisual,
  DashboardKpiStrip,
  SubjectAnimatedProgressBar,
} from "@/components/dashboard/DashboardAnimatedMetrics";
import { ChapterMasteryHeatmap } from "@/components/analytics/ChapterMasteryHeatmap";
import { SupportContactStrip } from "@/components/ui/SupportContactStrip";
import type { LeaderboardEntry, StudyGoalRecord } from "@/types/database";

export const metadata = {
  title: "Student Dashboard | CEE Preparation Hub",
};

function getGreeting(): string {
  // Use Nepal Standard Time greeting cleanly
  const nptMs = Date.now() + (5 * 60 + 45) * 60 * 1000;
  const hour = new Date(nptMs).getUTCHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ userId, profile }, params] = await Promise.all([
    requireAuthenticatedProfile("/dashboard"),
    searchParams,
  ]);

  const supabase = await createServerSupabaseClient();
  const todayNpt = getNptDateString();
  const leaderboardScope = getDefaultLeaderboardScope(
    profile.learning_pathway,
    profile.neb_level ?? null
  );

  const [
    dataset,
    history,
    analytics,
    streakRes,
    badgeCountRes,
    leaderboardRes,
    goalsRes,
    sessionsTodayRes,
    threadsRes,
    qotdTodayRes,
    roomsCountRes,
    mistakesCountRes,
    revisionAllRes,
    smartNotesProgressRes,
    todayPlanTasksRes,
  ] = await Promise.all([
    loadCurriculumDataset(userId),
    loadStudentTestHistory(userId),
    loadStudentAnalyticsReport(userId, profile.learning_pathway),
    supabase
      ? supabase.rpc("compute_user_npt_streaks", { p_user_id: userId })
      : Promise.resolve({ data: null }),
    supabase
      ? supabase
          .from("student_achievements")
          .select("id", { count: "exact", head: true })
          .eq("user_id", userId)
      : Promise.resolve({ count: 0 }),
    supabase
      ? supabase.rpc("get_pathway_leaderboard", {
          p_scope: leaderboardScope,
          p_period: "weekly",
          p_history_key: null,
        })
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("study_goals")
          .select("*")
          .eq("user_id", userId)
          .order("is_completed", { ascending: true })
          .order("created_at", { ascending: false })
          .limit(8)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("study_sessions")
          .select("duration_minutes")
          .eq("user_id", userId)
          .eq("npt_date", todayNpt)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("community_threads")
          .select("id, title, created_at, accepted_reply_id")
          .order("created_at", { ascending: false })
          .limit(3)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("daily_questions")
          .select("id, difficulty, points_reward, pathway_id")
          .eq("scheduled_date", todayNpt)
          .eq("is_published", true)
          .limit(3)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("study_rooms")
          .select("id", { count: "exact", head: true })
          .eq("is_active", true)
          .eq("is_private", false)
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
          .from("revision_cards")
          .select("id, interval_stage, due_npt_date")
          .eq("user_id", userId)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("smart_note_progress")
          .select("chapter_id, percent_complete, completed_at")
          .eq("user_id", userId)
      : Promise.resolve({ data: [] }),
    supabase
      ? supabase
          .from("study_plan_tasks")
          .select("id, is_completed")
          .eq("user_id", userId)
          .eq("scheduled_npt_date", todayNpt)
      : Promise.resolve({ data: [] }),
  ]);

  const summaries = buildPathwaySummaries(dataset);
  const activeSummary =
    summaries.find((s) => s.pathway.slug === profile.learning_pathway) ??
    summaries[0] ??
    null;
  const activeSubjects = activeSummary
    ? buildSubjectStatsForPathway(dataset, activeSummary.pathway.id)
    : [];
  const continueTarget = findContinueLearningTarget(
    dataset,
    profile.learning_pathway
  );

  const fallbackPathway = getPathwayInfo(profile.learning_pathway);
  const activeTitle = activeSummary?.pathway.title ?? fallbackPathway.title;
  const activeSlug = activeSummary?.pathway.slug ?? fallbackPathway.slug;
  const isCeePrimary = activeSlug === "cee-mecee-bl";

  const progressPercent = activeSummary?.progressPercent ?? 0;
  const completedLessonsCount = activeSummary?.completedCount ?? 0;
  const totalLessonsCount =
    (activeSummary?.lessonCount ?? 0) > 0
      ? activeSummary?.lessonCount ?? 0
      : activeSummary?.topicCount ?? 0;

  const streakRow = Array.isArray(streakRes.data)
    ? streakRes.data[0]
    : streakRes.data;
  const currentStreak = Number(streakRow?.current_streak ?? 0);
  const unlockedBadges = badgeCountRes.count ?? 0;

  const leaderboardRows = (leaderboardRes.data ?? []) as LeaderboardEntry[];
  const myRankRow = leaderboardRows.find((r) => r.is_current_user) ?? null;

  const goals = (goalsRes.data ?? []) as StudyGoalRecord[];
  const upcomingGoals = goals.filter((g) => !g.is_completed);
  const completedGoalsCount = goals.filter((g) => g.is_completed).length;

  const todayStudyMinutes = (
    (sessionsTodayRes.data ?? []) as { duration_minutes: number }[]
  ).reduce((sum, s) => sum + Number(s.duration_minutes ?? 0), 0);

  const recentThreads = (threadsRes.data ?? []) as {
    id: string;
    title: string;
    created_at: string;
    accepted_reply_id: string | null;
  }[];

  const qotdTodayCount = (qotdTodayRes.data ?? []).length;
  const publicRoomsCount = roomsCountRes.count ?? 0;
  const unresolvedMistakesCount = mistakesCountRes.count ?? 0;

  const revisionCards = (revisionAllRes.data ?? []) as Array<{
    id: string;
    interval_stage: string;
    due_npt_date: string;
  }>;
  const totalRevisionCardsCount = revisionCards.length;
  const masteredRevisionCardsCount = revisionCards.filter(
    (c) => c.interval_stage === "MASTERED"
  ).length;
  const dueRevisionsCount = revisionCards.filter(
    (c) => c.due_npt_date <= todayNpt && c.interval_stage !== "MASTERED"
  ).length;

  const smartNoteRows = (smartNotesProgressRes.data ?? []) as Array<{
    chapter_id: string;
    percent_complete: number;
    completed_at: string | null;
  }>;
  const smartNotesCompletedCount = smartNoteRows.filter(
    (n) => Number(n.percent_complete ?? 0) >= 100 || Boolean(n.completed_at)
  ).length;
  const smartNotesStartedCount = smartNoteRows.filter(
    (n) => Number(n.percent_complete ?? 0) > 0
  ).length;
  const totalCeeChaptersCount = Math.max(
    1,
    activeSummary?.chapterCount ?? 32
  );
  const smartNotesProgressPercent = Math.round(
    (smartNotesCompletedCount / totalCeeChaptersCount) * 100
  );

  const todayPlanRows = (todayPlanTasksRes.data ?? []) as Array<{
    id: string;
    is_completed: boolean;
  }>;
  const todayPlanTotal = todayPlanRows.length;
  const todayPlanDone = todayPlanRows.filter((t) => t.is_completed).length;

  const completedTests = history.filter((a) => a.status !== "in_progress");
  const latestCompletedTest = completedTests[0] ?? null;

  const subjectAnalyticsMap = new Map(
    analytics.subjectAnalytics.map((s) => [s.subjectId, s])
  );
  const weakAreas = analytics.topicAnalytics
    .filter((t) => t.strength === "weak")
    .slice(0, 3);
  const lowChapters = analytics.chapterAnalytics
    .filter((c) => c.questionsAttempted >= 3 && c.accuracyPercent < 65)
    .slice(0, 3);

  const greeting = getGreeting();
  const recentlyVisitedTopics = [...dataset.progress]
    .filter((p) => Boolean(p.last_viewed_at))
    .sort((a, b) =>
      String(b.last_viewed_at ?? "").localeCompare(
        String(a.last_viewed_at ?? "")
      )
    )
    .slice(0, 3)
    .map((p) => {
      const topic = dataset.topics.find((t) => t.id === p.topic_id);
      const chapter = topic
        ? dataset.chapters.find((c) => c.id === topic.chapter_id)
        : undefined;
      return {
        topicId: p.topic_id,
        topicTitle: topic?.title ?? "Topic",
        chapterTitle: chapter?.title ?? "",
        status: p.status,
      };
    });

  return (
    <div className="space-y-6">
      {params.error === "unauthorized" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 flex items-center gap-2.5"
        >
          <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0" />
          <span>
            Access denied: Administrator permission is required to view the
            Admin Portal.
          </span>
        </div>
      )}

      {/* 1. CALM STUDY HEADER & CONTINUE LEARNING */}
      <section className="rounded-xl bg-[#0F294A] text-white p-5 sm:p-6 border border-[#183B66] space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                {isCeePrimary ? (
                  <Stethoscope className="h-3.5 w-3.5" />
                ) : (
                  <Compass className="h-3.5 w-3.5" />
                )}
                <span>{isCeePrimary ? "CEE / MECEE-BL" : activeTitle}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-300">
                {dataset.isLiveDatabase
                  ? "Synced with your study record"
                  : "Sample curriculum view"}
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {greeting}, {profile.full_name}
            </h1>
            {continueTarget ? (
              <p className="text-xs sm:text-sm text-slate-200">
                Up next: <strong className="text-white">{continueTarget.chapter.title}</strong> →{" "}
                {continueTarget.lesson?.title ?? continueTarget.topic.title}
              </p>
            ) : (
              <p className="text-xs sm:text-sm text-slate-200">
                {isCeePrimary
                  ? "Select a subject below to continue studying Physics, Chemistry, Botany, Zoology, or MAT."
                  : `Continue your ${activeTitle} curriculum lessons and MCQ practice.`}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href={
                continueTarget
                  ? getContinueLearningHref(continueTarget)
                  : `/pathways/${activeSlug}`
              }
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-4 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              <PlayCircle className="h-4 w-4" />
              {continueTarget ? "Continue Learning" : "Browse Subjects"}
            </Link>
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0F294A] px-4 py-2.5 text-xs font-bold hover:bg-slate-100 transition-colors"
            >
              <ClipboardCheck className="h-4 w-4" />
              Practice MCQs
            </Link>
            <Link
              href="/dashboard/simulator"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/15 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
            >
              <Timer className="h-4 w-4" />
              Mock Test
            </Link>
          </div>
        </div>

        <DashboardHeroProgressVisual
          progressPercent={progressPercent}
          completedLessonsCount={completedLessonsCount}
          totalLessonsCount={totalLessonsCount}
          smartNotesCompletedCount={smartNotesCompletedCount}
          smartNotesStartedCount={smartNotesStartedCount}
          smartNotesTotalChapters={totalCeeChaptersCount}
          smartNotesProgressPercent={smartNotesProgressPercent}
          revisionMasteredCount={masteredRevisionCardsCount}
          revisionTotalCount={totalRevisionCardsCount}
          dueRevisionsCount={dueRevisionsCount}
          isCeePrimary={isCeePrimary}
        />
      </section>

      {/* 2. CORE STUDY KPIS */}
      <DashboardKpiStrip
        currentStreak={currentStreak}
        todayStudyMinutes={todayStudyMinutes}
        overallAccuracyPercent={analytics.overview.overallAccuracyPercent}
        totalCorrectAnswers={analytics.overview.correctAnswers}
        totalQuestionsAttempted={analytics.overview.totalQuestionsAttempted}
        totalTestsCompleted={analytics.overview.totalTestsCompleted}
        averageScorePercent={analytics.overview.averageScorePercent}
        bestScorePercent={analytics.overview.bestScorePercent}
        myRank={myRankRow?.rank ?? null}
        weeklyPoints={myRankRow ? myRankRow.total_points : null}
        unlockedBadges={unlockedBadges}
      />

      {/* 3. SUBJECT-WISE PROGRESS */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base sm:text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
            Subject-Wise Progress ({activeSubjects.length} Subjects)
          </h2>
          <Link
            href={`/pathways/${activeSlug}`}
            className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
          >
            Open All Chapters →
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            activeSubjects.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
          } gap-3.5`}
        >
          {activeSubjects.map((item) => {
            let subCorrect = 0;
            let subAttempted = 0;
            if (item.key === "botany" || item.key === "zoology") {
              const prefix = item.key === "botany" ? "botany-" : "zoology-";
              for (const ch of analytics.chapterHeatmap) {
                if (ch.chapterSlug.startsWith(prefix)) {
                  subCorrect += ch.correctCount;
                  subAttempted += ch.questionsAttempted;
                }
              }
            } else {
              const sa = subjectAnalyticsMap.get(item.subject.id);
              subCorrect = sa?.correctCount ?? 0;
              subAttempted = sa?.questionsAttempted ?? 0;
            }
            const subAccuracy =
              subAttempted > 0
                ? Number(((subCorrect / subAttempted) * 100).toFixed(1))
                : 0;

            return (
              <Link
                key={item.key ?? item.subject.id}
                href={
                  item.href ??
                  `/pathways/${activeSlug}/subjects/${item.subject.id}`
                }
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 hover:border-[#0F294A]/40 dark:hover:border-slate-600 transition-colors flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                      {item.chapterCount} Chapters
                    </span>
                    {item.level ? (
                      <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                        {item.level.title}
                      </span>
                    ) : subAttempted > 0 ? (
                      <span className="rounded-md bg-[#EEF3F9] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-[#0F294A] dark:text-slate-200">
                        {subAccuracy}% Acc.
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-sm font-bold text-[#0F294A] dark:text-white mt-2">
                    {item.subject.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {subAttempted > 0
                      ? `${subCorrect}/${subAttempted} MCQs correct`
                      : "No MCQs solved yet"}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#ECEAE4] dark:border-slate-800">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    <span>
                      Lessons ({item.completedCount}/
                      {item.lessonCount > 0 ? item.lessonCount : item.topicCount})
                    </span>
                    <span className="tabular-nums font-semibold">
                      {item.progressPercent}%
                    </span>
                  </div>
                  <SubjectAnimatedProgressBar percent={item.progressPercent} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. RECENTLY STUDIED CHAPTERS & PRACTICAL ACTION QUEUE */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] divide-y lg:divide-y-0 lg:divide-x divide-[#ECEAE4] dark:divide-slate-800 grid grid-cols-1 lg:grid-cols-3">
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              Recently Studied Topics
            </h3>
            <Link
              href="/dashboard/learning"
              className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
            >
              My Learning →
            </Link>
          </div>
          {recentlyVisitedTopics.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              No chapters opened yet. Start with any subject above to record
              your study history.
            </p>
          ) : (
            <ul className="divide-y divide-[#F0EEE8] dark:divide-slate-800 text-xs">
              {recentlyVisitedTopics.map((item) => (
                <li
                  key={item.topicId}
                  className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                >
                  <Link
                    href={`/pathways/${activeSlug}/topics/${item.topicId}`}
                    className="min-w-0 hover:underline"
                  >
                    <p className="font-semibold text-[#0F294A] dark:text-white truncate">
                      {item.topicTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {item.chapterTitle}
                    </p>
                  </Link>
                  <span className="text-[10px] font-semibold uppercase text-[#1B6B52] dark:text-emerald-300 shrink-0">
                    {item.status === "completed" ? "Done" : "Active"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              Revision &amp; Practice Queue
            </h3>
            <Link
              href="/dashboard/adaptive"
              className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
            >
              Adaptive Drill →
            </Link>
          </div>
          <ul className="divide-y divide-[#F0EEE8] dark:divide-slate-800 text-xs">
            <li className="py-2 first:pt-0 flex items-center justify-between">
              <Link
                href="/dashboard/mistakes"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                Mistake Notebook
              </Link>
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                {unresolvedMistakesCount} active
              </span>
            </li>
            <li className="py-2 flex items-center justify-between">
              <Link
                href="/dashboard/revision"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                D1–D30 Spaced Revision Cards
              </Link>
              <span className="font-semibold text-[#1B6B52] dark:text-emerald-300">
                {dueRevisionsCount} due today
              </span>
            </li>
            <li className="py-2 last:pb-0 flex items-center justify-between">
              <Link
                href="/dashboard/planner"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                7-Day Study Planner
              </Link>
              <span className="font-medium text-slate-500 dark:text-slate-400">
                {todayPlanTotal > 0
                  ? `${todayPlanDone}/${todayPlanTotal} today`
                  : "Set plan"}
              </span>
            </li>
          </ul>
        </div>

        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
              Quick Study Tools
            </h3>
            <Link
              href="/dashboard/qotd"
              className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
            >
              Daily Q ({qotdTodayCount > 0 ? "Live" : "Archive"}) →
            </Link>
          </div>
          <ul className="divide-y divide-[#F0EEE8] dark:divide-slate-800 text-xs">
            <li className="py-2 first:pt-0 flex items-center justify-between">
              <Link
                href="/dashboard/notes"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                32-Chapter Smart Notes
              </Link>
              <span className="text-slate-500">1-page summaries</span>
            </li>
            <li className="py-2 flex items-center justify-between">
              <Link
                href="/dashboard/community"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                Doubt Community &amp; Rooms
              </Link>
              <span className="text-slate-500">{publicRoomsCount} live rooms</span>
            </li>
            <li className="py-2 last:pb-0 flex items-center justify-between">
              <Link
                href="/dashboard/ai"
                className="font-semibold text-[#0F294A] dark:text-white hover:underline"
              >
                Step-by-Step Doubt Helper
              </Link>
              <span className="text-slate-500">EN / नेपाली</span>
            </li>
          </ul>
        </div>
      </section>

      {/* 5. WEAK TOPICS & DAILY TARGETS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Weak Topics &amp; Practice Recommendations
            </h2>
            <Link
              href="/dashboard/analytics"
              className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
            >
              Full Report
            </Link>
          </div>

          {weakAreas.length === 0 && lowChapters.length === 0 ? (
            <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-900 border border-[#ECEAE4] dark:border-slate-800 p-4 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-[#0F294A] dark:text-white flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-[#1B6B52]" />
                {analytics.recommendations[0]?.title ??
                  "Build Your Topic Diagnostic Map"}
              </p>
              <p>
                {analytics.recommendations[0]?.message ??
                  "Complete practice sets across chapters so CEE Nepal can identify your lowest-accuracy topics."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEAE4] dark:divide-slate-800 border-y border-[#ECEAE4] dark:border-slate-800">
              {(weakAreas.length > 0 ? weakAreas : lowChapters).map((area) => (
                <div
                  key={area.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0F294A] dark:text-white truncate">
                      {area.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {area.subjectTitle} · {area.incorrectCount}/
                      {area.questionsAttempted} missed
                    </p>
                  </div>
                  <span className="rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 font-bold text-amber-800 dark:text-amber-300 shrink-0 tabular-nums">
                    {area.accuracyPercent}%
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {latestCompletedTest ? (
              <Link
                href={`/dashboard/results/${latestCompletedTest.id}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Review Latest Test Result
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/dashboard/practice"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                Start Practice Quiz
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Daily Study Targets */}
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#1B6B52]" />
              Daily Targets &amp; Study Goals
            </h2>
            <Link
              href="/dashboard/study-tracker"
              className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
            >
              Manage Targets
            </Link>
          </div>

          {upcomingGoals.length === 0 ? (
            <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-900 border border-[#ECEAE4] dark:border-slate-800 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1">
              <p className="font-semibold text-[#0F294A] dark:text-white">
                {completedGoalsCount > 0
                  ? `All ${completedGoalsCount} active targets completed.`
                  : "No active study targets set yet"}
              </p>
              <p>
                Set concrete daily study goals (for example: &ldquo;Solve 50
                Electrostatics MCQs&rdquo;) in Study Tracker.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#ECEAE4] dark:divide-slate-800 border-y border-[#ECEAE4] dark:border-slate-800">
              {upcomingGoals.slice(0, 4).map((goal) => (
                <div
                  key={goal.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                    {goal.title}
                  </span>
                  <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-[#0F294A] dark:text-slate-300 shrink-0 capitalize">
                    {goal.period} · {goal.target_minutes}m
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/dashboard/study-tracker"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Log Study Session
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/community"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Forum ({recentThreads.length})
            </Link>
          </div>
        </div>
      </section>

      {/* 6. CHAPTER MASTERY HEATMAP */}
      <ChapterMasteryHeatmap chapters={analytics.chapterHeatmap} compact />

      {/* 7. SUPPORT */}
      <SupportContactStrip compact />
    </div>
  );
}
