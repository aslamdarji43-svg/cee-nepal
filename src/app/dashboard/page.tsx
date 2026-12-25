import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Layers,
  Lightbulb,
  MessageSquare,
  PlayCircle,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Timer,
  Video,
  Zap,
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

      {/* 1. CEE-FIRST STUDENT COMMAND HERO */}
      <section className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-7 shadow-sm border border-slate-800 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-blue-200">
              {isCeePrimary ? (
                <Stethoscope className="h-3.5 w-3.5 text-sky-300" />
              ) : (
                <Compass className="h-3.5 w-3.5 text-sky-300" />
              )}
              <span>
                {isCeePrimary
                  ? "CEE / MECEE-BL Medical Entrance Hub"
                  : `Active Portal: ${activeTitle}`}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-2.5 py-1 text-[11px] font-bold text-emerald-200 ml-0 sm:ml-2">
              {dataset.isLiveDatabase ? "Live Student Data" : "Curriculum Preview (Sample Mode)"}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {greeting}, {profile.full_name}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl">
              {isCeePrimary
                ? "Track your Physics, Chemistry, Botany, Zoology, and MAT preparation, daily targets, mock rank, and weak chapters from one command center."
                : `Track your ${activeTitle} curriculum mastery, practice MCQs, daily study consistency, and mock performance.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href={
                continueTarget
                  ? getContinueLearningHref(continueTarget)
                  : `/pathways/${activeSlug}`
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
            >
              <PlayCircle className="h-4 w-4" />
              {continueTarget ? "Continue Lesson" : "Browse Syllabus"}
            </Link>
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] px-4 py-2.5 text-xs font-bold hover:bg-blue-50 transition-colors"
            >
              <ClipboardCheck className="h-4 w-4 text-[#1D4ED8]" />
              Practice MCQs
            </Link>
            <Link
              href="/dashboard/simulator"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500/20 border border-emerald-400/30 px-4 py-2.5 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30 transition-colors"
            >
              <Timer className="h-4 w-4 text-emerald-300" />
              CEE Simulator
            </Link>
            <Link
              href="/dashboard/ai"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20 transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Ask AI
            </Link>
          </div>
        </div>

        {/* Overall Preparation Progress Bar — clearly separated */}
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

      {/* 2. FOUR CORE PREPARATION KPIs */}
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

      {/* 2B. SMART LEARNING & RANK ACCELERATION TOOLKIT */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <BrainCircuit className="h-5 w-5 text-[#1D4ED8]" />
            Smart Learning &amp; Rank Acceleration
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Powered by live accuracy, D1–D30 recall, and AI gap diagnostics
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <Link
            href="/dashboard/simulator"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-[#1D4ED8] transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
              <span>CEE Simulator</span>
              <Timer className="h-4 w-4" />
            </div>
            <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              200-Q MECEE-BL Mock
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              3-hr server clock, -0.25 rule &amp; percentile rank
            </p>
          </Link>

          <Link
            href="/dashboard/adaptive"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-[#1D4ED8] transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-indigo-600 dark:text-indigo-400">
              <span>Adaptive AI</span>
              <BrainCircuit className="h-4 w-4" />
            </div>
            <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              Calibrated Gap Drill
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dynamic difficulty &amp; Gemini study roadmap
            </p>
          </Link>

          <Link
            href="/dashboard/mistakes"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-rose-400 transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-rose-600 dark:text-rose-400">
              <span>Mistake Notebook</span>
              <AlertTriangle className="h-4 w-4" />
            </div>
            <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              {unresolvedMistakesCount} Active Mistakes
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Tag error causes &amp; re-drill until Mastered
            </p>
          </Link>

          <Link
            href="/dashboard/revision"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-amber-400 transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-amber-600 dark:text-amber-400">
              <span>Smart Revision</span>
              <Layers className="h-4 w-4" />
            </div>
            <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              {dueRevisionsCount} Due Today
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              D1 → D3 → D7 → D14 → D30 flashcards
            </p>
          </Link>

          <Link
            href="/dashboard/planner"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm hover:border-emerald-500 transition-colors space-y-1.5"
          >
            <div className="flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-emerald-400">
              <span>Study Planner</span>
              <CalendarClock className="h-4 w-4" />
            </div>
            <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
              {todayPlanTotal > 0
                ? `${todayPlanDone}/${todayPlanTotal} Done Today`
                : "Build 7-Day Plan"}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Auto-rollover &amp; Study Tracker sync
            </p>
          </Link>
        </div>
      </section>

      {/* 3. SUBJECT-WISE COMPLETION & MCQ ACCURACY */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#1D4ED8]" />
            Subject-Wise Preparation ({activeSubjects.length} Subjects)
          </h2>
          <Link
            href={`/pathways/${activeSlug}`}
            className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            Open All Chapters →
          </Link>
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-2 ${
            activeSubjects.length === 5 ? "lg:grid-cols-5" : "lg:grid-cols-4"
          } gap-4`}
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
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] transition-all flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
                      {item.chapterCount} Chapters
                    </span>
                    {item.level ? (
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                        {item.level.title}
                      </span>
                    ) : subAttempted > 0 ? (
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-blue-300">
                        {subAccuracy}% Acc.
                      </span>
                    ) : null}
                  </div>
                  <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white mt-2">
                    {item.subject.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {subAttempted > 0
                      ? `${subCorrect}/${subAttempted} MCQs correct (${subAccuracy}%)`
                      : "0 MCQs solved yet"}
                  </p>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    <span>
                      Lessons ({item.completedCount}/
                      {item.lessonCount > 0 ? item.lessonCount : item.topicCount})
                    </span>
                    <span className="tabular-nums">{item.progressPercent}%</span>
                  </div>
                  <SubjectAnimatedProgressBar percent={item.progressPercent} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 4. CHAPTER MASTERY HEATMAP & RANK ROADMAP PREVIEW */}
      <ChapterMasteryHeatmap chapters={analytics.chapterHeatmap} compact />

      {/* 5. RECENT MISTAKES, RECOMMENDED REVISION & DAILY STUDY TARGETS */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Mistakes & Recommended Revision */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Recent Mistakes &amp; Recommended Revision
            </h2>
            <Link
              href="/dashboard/analytics"
              className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              Full Report
            </Link>
          </div>

          {weakAreas.length === 0 && lowChapters.length === 0 ? (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p className="font-semibold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                <Lightbulb className="h-4 w-4 text-[#1D4ED8]" />
                {analytics.recommendations[0]?.title ??
                  "Build Your Weakness Map"}
              </p>
              <p>
                {analytics.recommendations[0]?.message ??
                  "Complete practice sets across chapters so CEE Nepal can identify your lowest-accuracy topics for revision."}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {(weakAreas.length > 0 ? weakAreas : lowChapters).map((area) => (
                <div
                  key={area.id}
                  className="rounded-xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/50 dark:bg-amber-950/20 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                      {area.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {area.subjectTitle} • {area.incorrectCount} incorrect of{" "}
                      {area.questionsAttempted} attempts
                    </p>
                  </div>
                  <span className="rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 px-2.5 py-1 font-extrabold text-amber-700 dark:text-amber-300 shrink-0">
                    {area.accuracyPercent}% Acc
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {latestCompletedTest ? (
              <Link
                href={`/dashboard/results/${latestCompletedTest.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:opacity-90"
              >
                Review Latest Test Mistakes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <Link
                href="/dashboard/practice"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                Start Diagnostic Quiz
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Daily Study Targets & Upcoming Goals */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Daily Targets &amp; Upcoming Study Goals
            </h2>
            <Link
              href="/dashboard/study-tracker"
              className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
            >
              Manage Targets
            </Link>
          </div>

          {upcomingGoals.length === 0 ? (
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4 text-xs text-slate-600 dark:text-slate-300 space-y-1.5">
              <p className="font-semibold text-[#0B1F3A] dark:text-white">
                {completedGoalsCount > 0
                  ? `All ${completedGoalsCount} active targets completed!`
                  : "No active daily or weekly study goals yet"}
              </p>
              <p>
                Set concrete daily targets (for example: &ldquo;Solve 50
                Electrostatics MCQs&rdquo;) in Study Tracker to earn Consistency
                leaderboard points.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {upcomingGoals.slice(0, 4).map((goal) => (
                <div
                  key={goal.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {goal.title}
                  </span>
                  <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-blue-300 shrink-0 capitalize">
                    {goal.period} • {goal.target_minutes}m
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dashboard/study-tracker"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Log Study Session
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/rooms"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Video className="h-3.5 w-3.5 text-[#1D4ED8]" />
              Study Rooms ({publicRoomsCount})
            </Link>
          </div>
        </div>
      </section>

      {/* 5. QOTD, RECENT COMMUNITY DISCUSSIONS & GEMINI AI SHORTCUT */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Daily Question of the Day */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
                <Zap className="h-4 w-4" />
              </div>
              <span className="rounded-full bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                {qotdTodayCount > 0 ? "Live Today (NPT)" : "Archive Open"}
              </span>
            </div>
            <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Question of the Day
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Submit today&apos;s high-yield medical entrance challenge before
              11:59 PM NPT to climb weekly speed rankings.
            </p>
          </div>
          <Link
            href="/dashboard/qotd"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            Open Daily Challenge <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Recent Community Discussions */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#1D4ED8] flex items-center justify-center">
                <MessageSquare className="h-4 w-4" />
              </div>
              <Link
                href="/dashboard/achievements"
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#1D4ED8]"
              >
                <Award className="h-3.5 w-3.5" />
                {unlockedBadges}/23 Badges
              </Link>
            </div>
            <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Recent Community Discussions
            </h3>
            {recentThreads.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No doubt threads posted yet — ask your first Physics, Chemistry,
                or Biology question!
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs">
                {recentThreads.map((th) => (
                  <li
                    key={th.id}
                    className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300"
                  >
                    <span className="truncate">• {th.title}</span>
                    {th.accepted_reply_id && (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <Link
            href="/dashboard/community"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            Join Doubt Discussions <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Gemini AI Companion Shortcut */}
        <div className="rounded-2xl bg-[#0B1F3A] text-white p-5 shadow-sm border border-slate-800 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="h-9 w-9 rounded-xl bg-white/10 text-amber-300 flex items-center justify-center">
                <Bot className="h-4 w-4" />
              </div>
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-blue-200">
                Gemini AI
              </span>
            </div>
            <h3 className="text-base font-bold">
              CEE Nepal AI Shortcut
            </h3>
            <p className="text-xs text-blue-100/90 leading-relaxed">
              Upload a tough question photo, solve Physics &amp; Chemistry
              numericals step-by-step, or build your personal revision plan.
            </p>
          </div>
          <Link
            href="/dashboard/ai"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 w-fit"
          >
            Open AI Study Companion <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 6. OFFICIAL SUPPORT & BETA FEEDBACK */}
      <SupportContactStrip compact />
    </div>
  );
}
