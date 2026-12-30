import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  AchievementDefinition,
  CommunityReplyRecord,
  CommunityThreadRecord,
  LeaderboardEntry,
  LeaderboardPeriod,
  LeaderboardScope,
  StudentAchievementRecord,
  StudyGoalRecord,
  StudySessionRecord,
} from "@/types/database";

async function requireDb() {
  const client = await createServerSupabaseClient();
  if (!client) throw new Error("Supabase is not configured.");
  return client;
}

export async function getLeaderboardData(
  scope: LeaderboardScope,
  period: LeaderboardPeriod,
  historyKey: string | null = null
): Promise<{
  entries: LeaderboardEntry[];
  historyKeys: string[];
}> {
  const supabase = await requireDb();

  const [rpcRes, historyRes] = await Promise.all([
    supabase.rpc("get_pathway_leaderboard", {
      p_scope: scope,
      p_period: period,
      p_history_key: historyKey,
    }),
    period !== "all_time"
      ? supabase
          .from("leaderboard_snapshots")
          .select("period_key")
          .eq("scope_key", scope)
          .eq("period_type", period)
          .order("period_key", { ascending: false })
          .limit(50)
      : Promise.resolve({ data: [], error: null }),
  ]);

  const rows = ((rpcRes.data ?? []) as LeaderboardEntry[]).map((row) => ({
    ...row,
    total_points: Number(row.total_points ?? 0),
    mcq_score: Number(row.mcq_score ?? 0),
    mock_score: Number(row.mock_score ?? 0),
    consistency_score: Number(row.consistency_score ?? 0),
    achievement_score: Number(row.achievement_score ?? 0),
    mcq_accuracy: Number(row.mcq_accuracy ?? 0),
    mock_average: Number(row.mock_average ?? 0),
    showcased_badge_slugs: row.showcased_badge_slugs ?? [],
  }));

  const rawKeys = (historyRes.data ?? []) as { period_key: string }[];
  const historyKeys = Array.from(new Set(rawKeys.map((k) => k.period_key)));

  return { entries: rows, historyKeys };
}

export interface AchievementProgressMetrics {
  currentStreak: number;
  longestStreak: number;
  totalActiveDays: number;
  studySessionsCount: number;
  totalStudyMinutes: number;
  answeredMcqs: number;
  mcqAccuracyPercent: number;
  completedTests: number;
  bestMockScorePercent: number;
  firstTestAccuracyPercent: number | null;
  latestTestAccuracyPercent: number | null;
  improvementDeltaPercent: number | null;
  chaptersCompletedCount: number;
  mistakesMasteredCount: number;
  discussionPosts: number;
  helpfulVotesReceived: number;
  acceptedSolutions: number;
}

export async function getStudentAchievementsData(userId: string): Promise<{
  definitions: AchievementDefinition[];
  unlocked: StudentAchievementRecord[];
  totalPoints: number;
  metrics: AchievementProgressMetrics;
}> {
  const supabase = await requireDb();

  // Trigger idempotent server evaluation before reading state
  await supabase.rpc("evaluate_my_achievements");

  const [
    defsRes,
    unlockedRes,
    streakRes,
    sessionsRes,
    attemptsRes,
    answersRes,
    threadsCountRes,
    repliesRes,
    mistakesMasteredRes,
    lessonProgRes,
    topicsRes,
    lessonsRes,
  ] = await Promise.all([
    supabase
      .from("achievement_definitions")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("student_achievements")
      .select("*")
      .eq("user_id", userId)
      .order("unlocked_at", { ascending: false }),
    supabase.rpc("compute_user_npt_streaks", { p_user_id: userId }),
    supabase
      .from("study_sessions")
      .select("duration_minutes")
      .eq("user_id", userId),
    supabase
      .from("exam_attempts")
      .select("total_questions, accuracy_percent, created_at")
      .eq("user_id", userId)
      .in("status", ["submitted", "expired"])
      .order("created_at", { ascending: true }),
    supabase
      .from("attempt_answers")
      .select("selected_label, is_correct, exam_attempts!inner(user_id, status)")
      .eq("exam_attempts.user_id", userId)
      .in("exam_attempts.status", ["submitted", "expired"]),
    supabase
      .from("community_threads")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    supabase
      .from("community_replies")
      .select("helpful_count, is_accepted")
      .eq("user_id", userId),
    supabase
      .from("mistake_notebook_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("mastery_status", "mastered"),
    supabase
      .from("student_lesson_progress")
      .select("lesson_id")
      .eq("user_id", userId)
      .eq("status", "completed"),
    supabase.from("topics").select("id, chapter_id").eq("is_published", true),
    supabase.from("lessons").select("id, topic_id").eq("is_published", true),
  ]);

  const definitions = (defsRes.data ?? []) as AchievementDefinition[];
  const unlocked = (unlockedRes.data ?? []) as StudentAchievementRecord[];
  const totalPoints = unlocked.reduce(
    (sum, item) => sum + Number(item.points_awarded ?? 0),
    0
  );

  const streakRow = Array.isArray(streakRes.data)
    ? streakRes.data[0]
    : streakRes.data;
  const sessions = (sessionsRes.data ?? []) as { duration_minutes: number }[];
  const attempts = (attemptsRes.data ?? []) as {
    total_questions: number;
    accuracy_percent: number;
  }[];
  const answers = (answersRes.data ?? []) as {
    selected_label: string | null;
    is_correct: boolean | null;
  }[];
  const replies = (repliesRes.data ?? []) as {
    helpful_count: number;
    is_accepted: boolean;
  }[];

  const answeredMcqs = answers.filter((a) => a.selected_label !== null).length;
  const correctMcqs = answers.filter((a) => a.is_correct === true).length;
  const mcqAccuracyPercent =
    answeredMcqs > 0 ? Number(((correctMcqs / answeredMcqs) * 100).toFixed(1)) : 0;

  const eligibleMocks = attempts.filter((a) => Number(a.total_questions) >= 10);
  const bestMockScorePercent =
    eligibleMocks.length > 0
      ? Math.max(...eligibleMocks.map((a) => Number(a.accuracy_percent ?? 0)))
      : 0;

  const firstTestAccuracyPercent =
    attempts.length >= 2 ? Number(attempts[0].accuracy_percent ?? 0) : null;
  const latestTestAccuracyPercent =
    attempts.length >= 2
      ? Number(attempts[attempts.length - 1].accuracy_percent ?? 0)
      : null;
  const improvementDeltaPercent =
    firstTestAccuracyPercent !== null && latestTestAccuracyPercent !== null
      ? Number((latestTestAccuracyPercent - firstTestAccuracyPercent).toFixed(1))
      : null;

  const completedLessonIds = new Set(
    ((lessonProgRes.data ?? []) as Array<{ lesson_id: string }>).map(
      (r) => r.lesson_id
    )
  );
  const topicChapMap = new Map(
    ((topicsRes.data ?? []) as Array<{ id: string; chapter_id: string }>).map(
      (t) => [t.id, t.chapter_id]
    )
  );
  const lessonsByChap = new Map<string, string[]>();
  for (const l of (lessonsRes.data ?? []) as Array<{ id: string; topic_id: string }>) {
    const cId = topicChapMap.get(l.topic_id);
    if (!cId) continue;
    const arr = lessonsByChap.get(cId) ?? [];
    arr.push(l.id);
    lessonsByChap.set(cId, arr);
  }
  let chaptersCompletedCount = 0;
  for (const lIds of lessonsByChap.values()) {
    if (lIds.length > 0 && lIds.every((id) => completedLessonIds.has(id))) {
      chaptersCompletedCount += 1;
    }
  }

  return {
    definitions,
    unlocked,
    totalPoints,
    metrics: {
      currentStreak: Number(streakRow?.current_streak ?? 0),
      longestStreak: Number(streakRow?.longest_streak ?? 0),
      totalActiveDays: Number(streakRow?.total_active_days ?? 0),
      studySessionsCount: sessions.length,
      totalStudyMinutes: sessions.reduce(
        (sum, s) => sum + Number(s.duration_minutes ?? 0),
        0
      ),
      answeredMcqs,
      mcqAccuracyPercent,
      completedTests: attempts.length,
      bestMockScorePercent,
      firstTestAccuracyPercent,
      latestTestAccuracyPercent,
      improvementDeltaPercent,
      chaptersCompletedCount,
      mistakesMasteredCount: mistakesMasteredRes.count ?? 0,
      discussionPosts: (threadsCountRes.count ?? 0) + replies.length,
      helpfulVotesReceived: replies.reduce(
        (sum, r) => sum + Number(r.helpful_count ?? 0),
        0
      ),
      acceptedSolutions: replies.filter((r) => r.is_accepted).length,
    },
  };
}

export async function getStudyTrackerData(userId: string): Promise<{
  sessions: StudySessionRecord[];
  goals: StudyGoalRecord[];
  streaks: { current_streak: number; longest_streak: number; total_active_days: number };
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
}> {
  const supabase = await requireDb();
  const [sessionsRes, goalsRes, streakRes, pathwaysRes, subjectsRes] =
    await Promise.all([
      supabase
        .from("study_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("completed_at", { ascending: false })
        .limit(40),
      supabase
        .from("study_goals")
        .select("*")
        .eq("user_id", userId)
        .order("is_completed", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(40),
      supabase.rpc("compute_user_npt_streaks", { p_user_id: userId }),
      supabase
        .from("pathways")
        .select("id, slug, short_title")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("subjects")
        .select("id, pathway_id, name")
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
    ]);

  const streakRow = Array.isArray(streakRes.data)
    ? streakRes.data[0]
    : streakRes.data;

  return {
    sessions: (sessionsRes.data ?? []) as StudySessionRecord[],
    goals: (goalsRes.data ?? []) as StudyGoalRecord[],
    streaks: {
      current_streak: Number(streakRow?.current_streak ?? 0),
      longest_streak: Number(streakRow?.longest_streak ?? 0),
      total_active_days: Number(streakRow?.total_active_days ?? 0),
    },
    pathways: (pathwaysRes.data ?? []) as {
      id: string;
      slug: string;
      short_title: string;
    }[],
    subjects: (subjectsRes.data ?? []) as {
      id: string;
      pathway_id: string;
      name: string;
    }[],
  };
}

export interface CommunityThreadWithMeta extends CommunityThreadRecord {
  author_handle: string;
  author_avatar: string | null;
  pathway_label: string | null;
  subject_name: string | null;
  chapter_title: string | null;
  replies: (CommunityReplyRecord & {
    author_handle: string;
    author_avatar: string | null;
    viewer_voted: boolean;
  })[];
}

export interface StudyPartnerCard {
  user_id: string;
  display_handle: string;
  avatar_url: string | null;
  learning_pathway: string;
  total_achievement_points: number;
}

export interface CommunityRoomLinkItem {
  id: string;
  title: string;
  category: string;
  shared_target: string;
}

export async function getCommunityData(userId: string): Promise<{
  threads: CommunityThreadWithMeta[];
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
  chapters: { id: string; subject_id: string; title: string }[];
  partners: StudyPartnerCard[];
  activeRooms: CommunityRoomLinkItem[];
}> {
  const supabase = await requireDb();
  const [
    threadsRes,
    repliesRes,
    votesRes,
    cardsRes,
    pathwaysRes,
    subjectsRes,
    chaptersRes,
    roomsRes,
  ] = await Promise.all([
    supabase
      .from("community_threads")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(60),
    supabase
      .from("community_replies")
      .select("*")
      .order("is_accepted", { ascending: false })
      .order("helpful_count", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(300),
    supabase
      .from("community_helpful_votes")
      .select("reply_id")
      .eq("user_id", userId),
    supabase
      .from("student_public_cards")
      .select(
        "user_id, display_handle, avatar_url, learning_pathway, show_on_leaderboard, total_achievement_points"
      )
      .order("total_achievement_points", { ascending: false })
      .limit(40),
    supabase
      .from("pathways")
      .select("id, slug, short_title")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("subjects")
      .select("id, pathway_id, name")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("chapters")
      .select("id, subject_id, title")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("study_rooms")
      .select("id, title, category, shared_target")
      .eq("is_active", true)
      .eq("is_private", false)
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const cardRows = (cardsRes.data ?? []) as Array<{
    user_id: string;
    display_handle: string;
    avatar_url: string | null;
    learning_pathway: string;
    show_on_leaderboard: boolean;
    total_achievement_points: number;
  }>;

  const cardMap = new Map<string, { display_handle: string; avatar_url: string | null }>();
  for (const c of cardRows) {
    cardMap.set(c.user_id, {
      display_handle: c.display_handle,
      avatar_url: c.avatar_url,
    });
  }

  const pathways = (pathwaysRes.data ?? []) as {
    id: string;
    slug: string;
    short_title: string;
  }[];
  const subjects = (subjectsRes.data ?? []) as {
    id: string;
    pathway_id: string;
    name: string;
  }[];
  const chapters = (chaptersRes.data ?? []) as {
    id: string;
    subject_id: string;
    title: string;
  }[];
  const pathwayMap = new Map(pathways.map((p) => [p.id, p.short_title]));
  const subjectMap = new Map(subjects.map((s) => [s.id, s.name]));
  const chapterMap = new Map(chapters.map((c) => [c.id, c.title]));
  const votedSet = new Set(
    ((votesRes.data ?? []) as { reply_id: string }[]).map((v) => v.reply_id)
  );

  const repliesByThread = new Map<
    string,
    CommunityThreadWithMeta["replies"]
  >();
  for (const r of (repliesRes.data ?? []) as CommunityReplyRecord[]) {
    const author = cardMap.get(r.user_id);
    const list = repliesByThread.get(r.thread_id) ?? [];
    list.push({
      ...r,
      author_handle: author?.display_handle ?? "Student",
      author_avatar: author?.avatar_url ?? null,
      viewer_voted: votedSet.has(r.id),
    });
    repliesByThread.set(r.thread_id, list);
  }

  const threads: CommunityThreadWithMeta[] = (
    (threadsRes.data ?? []) as CommunityThreadRecord[]
  ).map((t) => {
    const author = cardMap.get(t.user_id);
    return {
      ...t,
      thread_category: t.thread_category ?? "chapter_doubt",
      chapter_id: t.chapter_id ?? null,
      author_handle: author?.display_handle ?? "Student",
      author_avatar: author?.avatar_url ?? null,
      pathway_label: t.pathway_id ? pathwayMap.get(t.pathway_id) ?? null : null,
      subject_name: t.subject_id ? subjectMap.get(t.subject_id) ?? null : null,
      chapter_title: t.chapter_id ? chapterMap.get(t.chapter_id) ?? null : null,
      replies: repliesByThread.get(t.id) ?? [],
    };
  });

  const partners: StudyPartnerCard[] = cardRows
    .filter((c) => c.show_on_leaderboard && c.user_id !== userId)
    .slice(0, 12)
    .map((c) => ({
      user_id: c.user_id,
      display_handle: c.display_handle,
      avatar_url: c.avatar_url,
      learning_pathway: c.learning_pathway,
      total_achievement_points: Number(c.total_achievement_points ?? 0),
    }));

  const activeRooms = (roomsRes.data ?? []) as CommunityRoomLinkItem[];

  return { threads, pathways, subjects, chapters, partners, activeRooms };
}
