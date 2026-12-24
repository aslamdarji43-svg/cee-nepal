import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bookmark,
  BookOpen,
  Bot,
  ClipboardCheck,
  Compass,
  Flame,
  MessageSquare,
  PlayCircle,
  ShieldAlert,
  Trophy,
  Video,
  Zap,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getPathwayInfo } from "@/data/pathways";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import {
  buildBookmarkedLessons,
  buildPathwaySummaries,
  findContinueLearningTarget,
  getContinueLearningHref,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";
import { loadStudentTestHistory } from "@/lib/exams/repository";

export const metadata = {
  title: "Student Dashboard",
};

function getGreeting(): string {
  const hour = new Date().getHours();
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

  const [
    dataset,
    history,
    streakRes,
    badgeCountRes,
    qotdTodayRes,
    roomsCountRes,
  ] = await Promise.all([
    loadCurriculumDataset(userId),
    loadStudentTestHistory(userId),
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
      ? supabase
          .from("daily_questions")
          .select("id, difficulty, points_reward")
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
  ]);

  const streakRow = Array.isArray(streakRes.data)
    ? streakRes.data[0]
    : streakRes.data;
  const currentStreak = Number(streakRow?.current_streak ?? 0);
  const unlockedBadges = badgeCountRes.count ?? 0;
  const qotdAvailable = (qotdTodayRes.data ?? []).length;
  const publicRoomsCount = roomsCountRes.count ?? 10;
  const completedTests = history.filter((a) => a.status !== "in_progress");
  const latestCompletedTest = completedTests[0] ?? null;
  const summaries = buildPathwaySummaries(dataset);
  const activeSummary =
    summaries.find((s) => s.pathway.slug === profile.learning_pathway) ??
    summaries[0] ??
    null;
  const continueTarget = findContinueLearningTarget(
    dataset,
    profile.learning_pathway
  );
  const bookmarkedLessons = buildBookmarkedLessons(dataset);

  const fallbackPathway = getPathwayInfo(profile.learning_pathway);
  const activeTitle = activeSummary?.pathway.title ?? fallbackPathway.title;
  const activeAudience =
    activeSummary?.pathway.audience ?? fallbackPathway.audience;
  const activeSlug = activeSummary?.pathway.slug ?? fallbackPathway.slug;
  const progressPercent = activeSummary?.progressPercent ?? 0;
  const completedCount = activeSummary?.completedCount ?? 0;
  const totalLessons =
    (activeSummary?.lessonCount ?? 0) > 0
      ? activeSummary?.lessonCount ?? 0
      : activeSummary?.topicCount ?? 0;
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

      {/* Welcome Section */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#102A4C] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
              {greeting}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {profile.full_name}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-xs font-semibold text-white">
                <Compass className="h-3.5 w-3.5 text-blue-200" />
                Pathway: {activeTitle}
              </span>
              <span className="text-xs text-blue-100/90">{activeAudience}</span>
            </div>
          </div>

          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors shrink-0"
          >
            Manage Profile &amp; Pathway
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Dashboard Cards Grid */}
      <section
        aria-label="Student overview cards"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {/* 1. Continue learning */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <PlayCircle className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                {continueTarget?.lastAccessedAt ? "Resume" : "Start"}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Continue Learning
            </h2>
            {continueTarget ? (
              <div className="mt-1.5 space-y-1">
                <p className="text-sm font-semibold text-slate-800">
                  {continueTarget.lesson?.title ?? continueTarget.topic.title}
                </p>
                <p className="text-xs text-slate-500">
                  {continueTarget.subject.title} • {continueTarget.chapter.title}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Explore your pathway to start tracking lessons.
              </p>
            )}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href={
                continueTarget
                  ? getContinueLearningHref(continueTarget)
                  : "/dashboard/learning"
              }
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              {continueTarget?.lastAccessedAt
                ? "Resume Last Lesson"
                : "Start First Lesson"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 2. My courses */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                {activeSummary?.subjectCount ?? 0} Subjects
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              My Courses
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Active pathway:{" "}
              <span className="font-semibold text-[#0B1F3A]">{activeTitle}</span>{" "}
              with {activeSummary?.chapterCount ?? 0} chapters and{" "}
              {totalLessons} lessons available.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
            <Link
              href={`/pathways/${activeSlug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Open Pathway
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/learning"
              className="text-xs font-semibold text-slate-500 hover:text-[#0B1F3A]"
            >
              All Tracks
            </Link>
          </div>
        </article>

        {/* 3. Bookmarked Lessons */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <Bookmark className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                {bookmarkedLessons.length} Saved
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Bookmarked Lessons
            </h2>
            {bookmarkedLessons.length === 0 ? (
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Save important lessons and PDF notes while studying for quick
                revision before exams.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {bookmarkedLessons.slice(0, 2).map((item) => (
                  <li key={item.bookmark.id} className="truncate font-medium">
                    • {item.lesson.title}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/bookmarks"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              View Bookmarks
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 4. Practice MCQs */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                Active
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Practice MCQs
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Launch custom topic/chapter drills or timed mock examinations with
              server-side scoring and explanations.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Start Practice / Exam
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 5. Test history */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                {completedTests.length}{" "}
                {completedTests.length === 1 ? "Test" : "Tests"}
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Test History
            </h2>
            {latestCompletedTest ? (
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                Latest: <strong>{latestCompletedTest.title}</strong> —{" "}
                {latestCompletedTest.marks_obtained}/
                {latestCompletedTest.max_marks} (
                {latestCompletedTest.accuracy_percent}% accuracy).
              </p>
            ) : (
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                You have not completed any practice tests yet. Your scores and
                answer explanations will appear here.
              </p>
            )}
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/results"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Go to Test Results
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 6. Learning progress */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <BarChart3 className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                {completedCount} / {totalLessons} Done
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Learning Progress
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Complete lessons inside{" "}
              <span className="font-semibold text-[#0B1F3A]">{activeTitle}</span>{" "}
              to update your chapter and pathway progress.
            </p>
          </div>
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Overall Pathway Completion</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D4ED8] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </article>
      </section>

      {/* Ecosystem & Community Hub */}
      <section aria-label="Study ecosystem" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
            Daily Challenge, Rankings &amp; Study Ecosystem
          </h2>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Nepal Standard Time (NPT)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Question of the Day */}
          <Link
            href="/dashboard/qotd"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 flex items-center justify-center">
                  <Zap className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                  {qotdAvailable > 0 ? "Live Today" : "Archive"}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-3">
                Question of the Day
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                1 daily syllabus MCQ per pathway. Closes 11:59 PM NPT.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
              Solve Today&rsquo;s QOTD <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* National Leaderboard */}
          <Link
            href="/dashboard/leaderboard"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-[#1D4ED8] flex items-center justify-center">
                  <Trophy className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8] dark:text-blue-300">
                  {profile.total_achievement_points ?? 0} Badge Pts
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-3">
                National Leaderboard
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Separate merit rankings for CEE, NEB 11, NEB 12 &amp; PRC.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
              View Your Rank <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Streaks & Achievements */}
          <Link
            href="/dashboard/achievements"
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-orange-600 flex items-center justify-center">
                  <Flame className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-orange-50 dark:bg-orange-950/60 px-2.5 py-0.5 text-[10px] font-bold text-orange-700 dark:text-orange-300">
                  {currentStreak}d Streak • {unlockedBadges}/23
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-3">
                Badges &amp; Study Streak
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Earn server-verified badges &amp; showcase them on your profile.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400">
              Explore 23 Badges <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          {/* Study Rooms & CEE AI */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between">
                <div className="h-9 w-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center">
                  <Bot className="h-4 w-4" />
                </div>
                <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
                  {publicRoomsCount} Rooms Open
                </span>
              </div>
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-3">
                Study Rooms &amp; AI Companion
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Synced Pomodoro focus rooms, peer Q&amp;A, and Gemini AI doubt solving.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <Link
                href="/dashboard/rooms"
                className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-blue-400 hover:underline"
              >
                <Video className="h-3.5 w-3.5" />
                Rooms
              </Link>
              <Link
                href="/dashboard/community"
                className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-blue-400 hover:underline"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Doubts
              </Link>
              <Link
                href="/dashboard/ai"
                className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Bot className="h-3.5 w-3.5" />
                AI Chat
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
