import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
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
import { getMecProgramGroupSpec } from "@/data/mec-syllabus";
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
import { loadCeeHomepageStats } from "@/lib/curriculum/public-cee";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import { loadStudentTestHistory } from "@/lib/exams/repository";
import {
  DashboardHeroProgressVisual,
  DashboardKpiStrip,
  SubjectAnimatedProgressBar,
} from "@/components/dashboard/DashboardAnimatedMetrics";
import {
  CircularProgressRing,
  MilestoneBurst,
} from "@/components/ui/MotionPrimitives";
import {
  OutcomeDoughnutChart,
  StudyConsistencyHeatmap,
  WeeklyActivityBars,
  getSubjectVisualMeta,
  type DailyActivityCell,
} from "@/components/ui/VisualPrimitives";
import { LazyPerformanceCharts } from "@/components/analytics/LazyPerformanceCharts";
import { ChapterMasteryHeatmap } from "@/components/analytics/ChapterMasteryHeatmap";
import { SupportContactStrip } from "@/components/ui/SupportContactStrip";
import { DailyMissionBoard } from "@/components/dashboard/DailyMissionBoard";
import { DiagnosticLaunchButton } from "@/components/learning/DiagnosticLaunchButton";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import { ensureTodayMissionTasksForUser } from "@/lib/learning/planner";
import type { LeaderboardEntry, StudyGoalRecord } from "@/types/database";

export const metadata = {
  title: "Student Dashboard | CEE Preparation Hub",
};

function shiftNptDate(dateStr: string, offsetDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + offsetDays)).toISOString().slice(0, 10);
}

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
  const start84Date = shiftNptDate(todayNpt, -83);
  const leaderboardScope = getDefaultLeaderboardScope(
    profile.learning_pathway,
    profile.neb_level ?? null
  );

  const [
    dataset,
    history,
    analytics,
    ceeHomepageStats,
    streakRes,
    badgeCountRes,
    leaderboardRes,
    goalsRes,
    sessions84Res,
    threadsRes,
    mistakesCountRes,
    revisionAllRes,
    smartNotesProgressRes,
    plannerData,
  ] = await Promise.all([
    loadCurriculumDataset(userId),
    loadStudentTestHistory(userId),
    loadStudentAnalyticsReport(userId, profile.learning_pathway),
    loadCeeHomepageStats(),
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
          .select("npt_date, duration_minutes")
          .eq("user_id", userId)
          .gte("npt_date", start84Date)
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
    ensureTodayMissionTasksForUser(userId, profile.learning_pathway),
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
  const totalLessonsCount = activeSummary?.lessonCount ?? 0;
  const totalTopicsCount = activeSummary?.topicCount ?? 0;
  const pendingProgressUnits = Math.max(
    0,
    (activeSummary?.totalProgressUnits ?? 0) - completedLessonsCount
  );

  const streakRow = Array.isArray(streakRes.data)
    ? streakRes.data[0]
    : streakRes.data;
  const currentStreak = Number(streakRow?.current_streak ?? 0);
  const unlockedBadges = badgeCountRes.count ?? 0;

  const leaderboardRows = (leaderboardRes.data ?? []) as LeaderboardEntry[];
  const myRankRow = leaderboardRows.find((r) => r.is_current_user) ?? null;

  const goals = (goalsRes.data ?? []) as StudyGoalRecord[];
  const upcomingGoals = goals.filter((g) => !g.is_completed);

  const sessionRows84 = (sessions84Res.data ?? []) as {
    npt_date: string;
    duration_minutes: number;
  }[];
  const minutesByDate = new Map<string, number>();
  for (const row of sessionRows84) {
    const prev = minutesByDate.get(row.npt_date) ?? 0;
    minutesByDate.set(row.npt_date, prev + Number(row.duration_minutes ?? 0));
  }
  const todayStudyMinutes = minutesByDate.get(todayNpt) ?? 0;

  const mcqsByDate = new Map<string, number>();
  for (const attempt of history) {
    if (attempt.status === "in_progress") continue;
    const stamp = attempt.submitted_at ?? attempt.created_at;
    const dStr = getNptDateString(new Date(stamp));
    mcqsByDate.set(
      dStr,
      (mcqsByDate.get(dStr) ?? 0) + Number(attempt.total_questions ?? 0)
    );
  }

  const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const activityCells: DailyActivityCell[] = [];
  for (let offset = 83; offset >= 0; offset -= 1) {
    const dStr = shiftNptDate(todayNpt, -offset);
    activityCells.push({
      date: dStr,
      minutes: minutesByDate.get(dStr) ?? 0,
      mcqs: mcqsByDate.get(dStr) ?? 0,
    });
  }

  const last7Cells = activityCells.slice(-7);
  const weeklyMinutes = last7Cells.reduce((sum, c) => sum + c.minutes, 0);
  const last7DaysBars = last7Cells.map((cell) => {
    const [yy, mm, dd] = cell.date.split("-").map(Number);
    const weekday = WEEKDAY_NAMES[new Date(Date.UTC(yy, mm - 1, dd)).getUTCDay()];
    return {
      label: weekday,
      date: cell.date,
      minutes: cell.minutes,
      mcqs: cell.mcqs,
    };
  });

  const totalAvailableMcqs = isCeePrimary
    ? ceeHomepageStats.totalPublishedMcqs
    : 0;
  const dailyTargetMinutes = upcomingGoals.reduce(
    (sum, g) => sum + Number(g.target_minutes ?? 0),
    0
  ) || 60;
  const dailyGoalPercent = Math.min(
    100,
    Math.round((todayStudyMinutes / Math.max(1, dailyTargetMinutes)) * 100)
  );

  const recentThreads = (threadsRes.data ?? []) as {
    id: string;
    title: string;
    created_at: string;
    accepted_reply_id: string | null;
  }[];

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

  const todayPlanRows = plannerData.tasks.filter(
    (t) => t.scheduled_npt_date === todayNpt
  );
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

  const nextBestActions: Array<{
    tag: string;
    title: string;
    detail: string;
    href: string;
    cta: string;
    toneClass: string;
  }> = [];

  if (dueRevisionsCount > 0) {
    nextBestActions.push({
      tag: "Spaced Recall Due",
      title: `${dueRevisionsCount} revision card${dueRevisionsCount === 1 ? "" : "s"} due today`,
      detail: "Clear D1–D30 active-recall reviews before memory decay.",
      href: "/dashboard/revision",
      cta: "Review Now",
      toneClass: "border-l-[#1B6B52] bg-[#F2FAF6] dark:bg-emerald-950/25",
    });
  }
  if (unresolvedMistakesCount > 0) {
    nextBestActions.push({
      tag: "Mistake Fixing",
      title: `${unresolvedMistakesCount} wrong MCQ${unresolvedMistakesCount === 1 ? "" : "s"} waiting`,
      detail: "Re-practice errors from previous quizzes to recover lost marks.",
      href: "/dashboard/mistakes",
      cta: "Practice Mistakes",
      toneClass: "border-l-amber-500 bg-amber-50/70 dark:bg-amber-950/25",
    });
  }
  const topWeak = weakAreas[0] ?? lowChapters[0];
  if (topWeak) {
    nextBestActions.push({
      tag: "Weak Area Drill",
      title: `${topWeak.title} (${topWeak.accuracyPercent}%)`,
      detail: `${topWeak.subjectTitle} · ${topWeak.incorrectCount}/${topWeak.questionsAttempted} missed — targeted drill advised.`,
      href: "/dashboard/adaptive",
      cta: "Targeted Drill",
      toneClass: "border-l-rose-500 bg-rose-50/70 dark:bg-rose-950/25",
    });
  }
  if (continueTarget) {
    nextBestActions.push({
      tag: "Resume Lesson",
      title: continueTarget.lesson?.title ?? continueTarget.topic.title,
      detail: `Continue ${continueTarget.chapter.title} inside ${continueTarget.subject.title}.`,
      href: getContinueLearningHref(continueTarget),
      cta: "Resume Lesson",
      toneClass: "border-l-[#0F294A] bg-[#F4F7FB] dark:bg-sky-950/25",
    });
  }
  if (nextBestActions.length < 3) {
    nextBestActions.push({
      tag: completedTests.length === 0 ? "Baseline Mock" : "Timed Benchmark",
      title:
        completedTests.length === 0
          ? "Attempt a 200-Q or Sectional Mock"
          : "Challenge Your Mock Average",
      detail:
        completedTests.length === 0
          ? "Establish your baseline speed and subject accuracy under +1 / −0.25 rules."
          : `Current average: ${analytics.overview.averageScorePercent}% across ${completedTests.length} test(s).`,
      href: "/dashboard/simulator",
      cta: "Open Simulator",
      toneClass: "border-l-[#1D4E89] bg-indigo-50/50 dark:bg-indigo-950/25",
    });
  }
  const visibleActions = nextBestActions.slice(0, 3);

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

      {/* 3-COLUMN EDUCORE-STYLE WORKSPACE (Sidebar via Shell + Main 8-Col + Right Profile/Progress Rail 4-Col) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* MAIN LEARNING & ACTIVITY COLUMN */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* 1. CALM STUDY HEADER & CONTINUE LEARNING */}
          <section className="rounded-xl bg-[#0F294A] text-white p-5 sm:p-6 border border-[#183B66] space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-200">
                    {isCeePrimary ? (
                      <Stethoscope className="h-3.5 w-3.5" />
                    ) : (
                      <Compass className="h-3.5 w-3.5" />
                    )}
                    <span>
                      {isCeePrimary
                        ? `CEE / MECEE-BL · ${getMecProgramGroupSpec(profile.cee_program_group).code}`
                        : activeTitle}
                    </span>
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
                <DiagnosticLaunchButton label="20-Q Diagnostic" />
              </div>
            </div>

            <DashboardHeroProgressVisual
              progressPercent={progressPercent}
              completedLessonsCount={completedLessonsCount}
              totalLessonsCount={totalLessonsCount}
              totalTopicsCount={totalTopicsCount}
              totalQuestionsAttempted={analytics.overview.totalQuestionsAttempted}
              totalAvailableMcqs={totalAvailableMcqs}
              weeklyMinutes={weeklyMinutes}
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

          {/* 2. TODAY'S STUDY PLAN (HIGHEST PRIORITY ABOVE THE FOLD) */}
          <DailyMissionBoard
            todayNpt={todayNpt}
            pathwaySlug={activeSlug}
            targetExamName={plannerData.settings.target_exam_name}
            daysUntilExam={plannerData.daysUntilExam}
            initialTasks={todayPlanRows}
            pendingLessonsCount={pendingProgressUnits}
            todayMcqsAttempted={plannerData.todayMcqsAttempted}
            dailyMcqTarget={plannerData.settings.daily_mcq_target}
            pendingPyqsCount={plannerData.pendingPyqsCount}
            dueRevisionsCount={dueRevisionsCount}
            weeklyMinutes={weeklyMinutes}
            weeklyTargetHours={plannerData.settings.weekly_study_hours}
            continueLearningHref={
              continueTarget
                ? getContinueLearningHref(continueTarget)
                : `/pathways/${activeSlug}`
            }
          />

          {/* 3. CORE STUDY KPIS */}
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

          {/* 4. SUBJECT-WISE PROGRESS */}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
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
                const visualMeta = getSubjectVisualMeta(item.subject.title);
                const SubIcon = visualMeta.icon;
                const masteryLabel =
                  subAttempted === 0
                    ? "Unattempted"
                    : subAttempted < 3
                    ? "Started"
                    : subAccuracy >= 85
                    ? "Strong"
                    : subAccuracy >= 60
                    ? "Improving"
                    : "Needs Focus";
                const masteryClass =
                  subAttempted >= 3 && subAccuracy < 60
                    ? "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800"
                    : subAttempted >= 3 && subAccuracy >= 85
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800"
                    : "bg-[#EEF3F9] text-[#0F294A] border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700";

                return (
                  <Link
                    key={item.key ?? item.subject.id}
                    href={
                      item.href ??
                      `/pathways/${activeSlug}/subjects/${item.subject.id}`
                    }
                    className={`rounded-xl border border-[#E5E2DA] dark:border-slate-800 border-t-[3px] ${visualMeta.topBorderClass} bg-white dark:bg-[#121C2B] p-4 hover:shadow-sm transition-all flex flex-col justify-between gap-3`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`h-8 w-8 rounded-lg inline-flex items-center justify-center ${visualMeta.iconBoxClass}`}
                        >
                          <SubIcon className="h-4 w-4" />
                        </span>
                        {item.level ? (
                          <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            {item.level.title}
                          </span>
                        ) : (
                          <span
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${masteryClass}`}
                          >
                            {subAttempted > 0 ? `${subAccuracy}% · ${masteryLabel}` : masteryLabel}
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-[#0F294A] dark:text-white mt-2.5">
                        {item.subject.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {item.chapterCount} chapters &bull;{" "}
                        {subAttempted > 0
                          ? `${subCorrect}/${subAttempted} MCQs right`
                          : "Start first quiz"}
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
                      <SubjectAnimatedProgressBar
                        percent={item.progressPercent}
                        barClassName={visualMeta.barClass}
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* 5. NEXT BEST ACTION RECOMMENDATIONS */}
          {visibleActions.length > 0 && (
            <section className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
                  Next Best Actions for Today
                </h2>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Ranked from your live study &amp; quiz record
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {visibleActions.map((act) => (
                  <Link
                    key={`${act.tag}:${act.title}`}
                    href={act.href}
                    className={`rounded-xl border border-[#E5E2DA] dark:border-slate-800 border-l-4 ${act.toneClass} p-4 hover:shadow-sm transition-all flex flex-col justify-between gap-3`}
                  >
                    <div className="space-y-1">
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {act.tag}
                      </span>
                      <h3 className="text-sm font-bold text-[#0F294A] dark:text-white leading-snug">
                        {act.title}
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {act.detail}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F294A] dark:text-emerald-300">
                      {act.cta}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* 6. LEARNING ACTIVITY OVERVIEW (WEEKLY BARS & CONSISTENCY HEATMAP) */}
          <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-5">
            <WeeklyActivityBars days={last7DaysBars} />
            <div className="pt-4 border-t border-[#ECEAE4] dark:border-slate-800">
              <StudyConsistencyHeatmap cells={activityCells} />
            </div>
          </section>

          {/* 7. RECENTLY STUDIED TOPICS & TEST HISTORY */}
          <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] divide-y md:divide-y-0 md:divide-x divide-[#ECEAE4] dark:divide-slate-800 grid grid-cols-1 md:grid-cols-2">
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
                  Recent Test Results
                </h3>
                <Link
                  href="/dashboard/results"
                  className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
                >
                  All Results →
                </Link>
              </div>
              {completedTests.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  No submitted quizzes yet. Start a practice set or mock test to see recent scores and solutions here.
                </p>
              ) : (
                <ul className="divide-y divide-[#F0EEE8] dark:divide-slate-800 text-xs">
                  {completedTests.slice(0, 3).map((att) => (
                    <li
                      key={att.id}
                      className="py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2"
                    >
                      <Link
                        href={`/dashboard/results/${att.id}`}
                        className="min-w-0 hover:underline"
                      >
                        <p className="font-semibold text-[#0F294A] dark:text-white truncate">
                          {att.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {att.correct_count}/{att.total_questions} correct &bull;{" "}
                          {att.marks_obtained}/{att.max_marks} marks
                        </p>
                      </Link>
                      <span className="text-xs font-bold text-[#1B6B52] dark:text-emerald-300 shrink-0 tabular-nums">
                        {att.accuracy_percent}%
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT EDUCORE-STYLE PROGRESS, PROFILE & REMINDERS RAIL */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-6">
          {/* Card 1: Profile & Today's Study Target Ring */}
          <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Your Profile
              </span>
              <Link
                href="/dashboard/profile"
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Edit Profile
              </Link>
            </div>

            <div className="flex flex-col items-center text-center gap-2.5 pt-1">
              <div className="relative inline-flex items-center justify-center">
                <CircularProgressRing
                  percent={dailyGoalPercent}
                  size={84}
                  strokeWidth={5}
                  accentColor={dailyGoalPercent >= 100 ? "#10B981" : "#1D4E89"}
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <AvatarBadge
                    fullName={profile.full_name}
                    avatarUrl={profile.avatar_url}
                    size="md"
                  />
                </div>
                <MilestoneBurst active={dailyGoalPercent >= 100} />
              </div>

              <div className="space-y-0.5 min-w-0">
                <p className="font-display text-base font-bold text-[#0F294A] dark:text-white truncate">
                  {profile.full_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {todayStudyMinutes}/{dailyTargetMinutes} min logged today ({dailyGoalPercent}%)
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <Link
                  href="/dashboard/leaderboard"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#0F294A]"
                >
                  {myRankRow?.rank ? `Rank #${myRankRow.rank}` : "Rank Unplaced"}
                </Link>
                <span className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                  {unlockedBadges} {unlockedBadges === 1 ? "Badge" : "Badges"}
                </span>
              </div>
            </div>
          </div>

          {/* Card 2: Due Revisions, Mistake Queue & Weak Topics */}
          <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                Due Revisions &amp; Weak Topics
              </h2>
              <Link
                href="/dashboard/revision"
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Open Deck →
              </Link>
            </div>

            <ul className="divide-y divide-[#ECEAE4] dark:divide-slate-800 text-xs">
              <li className="py-2 first:pt-0 flex items-center justify-between">
                <Link
                  href="/dashboard/revision"
                  className="font-semibold text-[#0F294A] dark:text-white hover:underline"
                >
                  D1–D30 Spaced Revision
                </Link>
                <span className="font-semibold text-[#1B6B52] dark:text-emerald-300 tabular-nums">
                  {dueRevisionsCount} due today
                </span>
              </li>
              <li className="py-2 flex items-center justify-between">
                <Link
                  href="/dashboard/mistakes"
                  className="font-semibold text-[#0F294A] dark:text-white hover:underline"
                >
                  Mistake Notebook
                </Link>
                <span className="font-semibold text-amber-700 dark:text-amber-300 tabular-nums">
                  {unresolvedMistakesCount} active
                </span>
              </li>
              <li className="py-2 last:pb-0 flex items-center justify-between">
                <Link
                  href="/dashboard/planner"
                  className="font-semibold text-[#0F294A] dark:text-white hover:underline"
                >
                  7-Day Study Planner
                </Link>
                <span className="font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                  {todayPlanTotal > 0 ? `${todayPlanDone}/${todayPlanTotal} today` : "Configure"}
                </span>
              </li>
            </ul>

            {(weakAreas.length > 0 || lowChapters.length > 0) ? (
              <div className="pt-2 border-t border-[#ECEAE4] dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Lowest Accuracy Topics
                </p>
                {(weakAreas.length > 0 ? weakAreas : lowChapters).slice(0, 3).map((area) => (
                  <div
                    key={area.id}
                    className="flex items-center justify-between gap-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1.5"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#0F294A] dark:text-white truncate">
                        {area.title}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {area.subjectTitle} · {area.incorrectCount}/{area.questionsAttempted} missed
                      </p>
                    </div>
                    <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300 tabular-nums shrink-0">
                      {area.accuracyPercent}%
                    </span>
                  </div>
                ))}
              </div>
            ) : upcomingGoals.length > 0 ? (
              <div className="pt-2 border-t border-[#ECEAE4] dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Upcoming Study Goals
                </p>
                {upcomingGoals.slice(0, 3).map((goal) => (
                  <div
                    key={goal.id}
                    className="flex items-center justify-between gap-2 text-xs rounded-lg bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1.5"
                  >
                    <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                      {goal.title}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 capitalize">
                      {goal.period} · {goal.target_minutes}m
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="pt-2 border-t border-[#ECEAE4] dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                {analytics.recommendations[0]?.message ??
                  "Attempt chapter quizzes to unlock personalized weak-topic reminders."}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href={latestCompletedTest ? `/dashboard/results/${latestCompletedTest.id}` : "/dashboard/study-tracker"}
                className="flex-1 text-center rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                {latestCompletedTest ? "Review Latest Test" : "Log Study Session"}
              </Link>
              <Link
                href="/dashboard/community"
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                ({recentThreads.length})
              </Link>
            </div>
          </div>

          {/* Card 3: Overall Question Breakdown Donut */}
          <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#0F294A] dark:text-white">
                Overall Breakdown
              </h2>
              <Link
                href="/dashboard/analytics"
                className="text-xs font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                Analytics →
              </Link>
            </div>

            <OutcomeDoughnutChart
              correct={analytics.overview.correctAnswers}
              incorrect={analytics.overview.incorrectAnswers}
              unanswered={analytics.overview.unansweredQuestions}
              size={116}
              centerTitle={`${analytics.overview.overallAccuracyPercent}%`}
              centerSubtitle="Accuracy"
            />

            <div className="pt-3 border-t border-[#ECEAE4] dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Avg time/question</span>
              <strong className="text-[#0F294A] dark:text-white tabular-nums">
                {analytics.overview.averageTimePerQuestionSeconds}s
              </strong>
            </div>
          </div>
        </aside>
      </div>

      {/* PERFORMANCE TRAJECTORY CHARTS */}
      {(analytics.testTrends.length > 0 ||
        analytics.subjectAnalytics.some((s) => s.questionsAttempted > 0)) && (
        <LazyPerformanceCharts
          testTrends={analytics.testTrends}
          subjectTrends={analytics.subjectTrends}
          subjectSeriesKeys={analytics.subjectSeriesKeys}
          subjectComparison={analytics.subjectAnalytics.map((s) => ({
            subject: s.subjectTitle,
            accuracyPercent: s.accuracyPercent,
            questionsAttempted: s.questionsAttempted,
          }))}
        />
      )}

      {/* 6. CHAPTER MASTERY HEATMAP */}
      <ChapterMasteryHeatmap chapters={analytics.chapterHeatmap} compact />

      {/* 7. SUPPORT */}
      <SupportContactStrip compact />
    </div>
  );
}
