import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import {
  summarizeRevisionDeck,
  type RevisionDeckSummary,
} from "@/lib/learning/engines";
import type { RevisionCardRecord } from "@/types/database";

export interface HydratedRevisionCard {
  card: RevisionCardRecord;
  subjectTitle: string;
  chapterTitle: string | null;
  isDueToday: boolean;
  isOverdue: boolean;
  isUpcoming: boolean;
  isCompleted: boolean;
}

export interface RevisionWorkspacePayload {
  todayNpt: string;
  cards: HydratedRevisionCard[];
  summary: RevisionDeckSummary;
  subjects: Array<{ id: string; title: string }>;
  pathwayId: string | null;
  pathwayTitle: string;
  importableMistakesCount: number;
  importableLessonsCount: number;
  recentReviewCount7d: number;
  totalReviewsLogged: number;
  recallAccuracyPercent: number | null;
  upcomingCount: number;
}

/**
 * Loads the student's D1-D30 Spaced Repetition flashcards, due/overdue/upcoming/completed queues,
 * recall accuracy from review logs, and mistake/lesson import counts in Asia/Kathmandu timezone.
 */
export async function loadRevisionWorkspaceData(
  userId: string,
  preferredPathwaySlug?: string
): Promise<RevisionWorkspacePayload> {
  const todayNpt = getNptDateString();
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      todayNpt,
      cards: [],
      summary: summarizeRevisionDeck([], todayNpt),
      subjects: [],
      pathwayId: null,
      pathwayTitle: "CEE / MECEE-BL",
      importableMistakesCount: 0,
      importableLessonsCount: 0,
      recentReviewCount7d: 0,
      totalReviewsLogged: 0,
      recallAccuracyPercent: null,
      upcomingCount: 0,
    };
  }

  const [
    cardsRes,
    pathwaysRes,
    subjectsRes,
    chaptersRes,
    mistakesRes,
    completedLessonsRes,
    logsRes,
  ] = await Promise.all([
    supabase
      .from("revision_cards")
      .select("*")
      .eq("user_id", userId)
      .order("due_npt_date", { ascending: true })
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("pathways")
      .select("id, slug, title")
      .order("display_order", { ascending: true }),
    supabase
      .from("subjects")
      .select("id, title, pathway_id")
      .order("display_order", { ascending: true }),
    supabase.from("chapters").select("id, title"),
    supabase
      .from("mistake_notebook_entries")
      .select("question_id")
      .eq("user_id", userId)
      .in("mastery_status", ["unresolved", "improving"]),
    supabase
      .from("student_lesson_progress")
      .select("lesson_id")
      .eq("user_id", userId)
      .eq("status", "completed"),
    supabase
      .from("revision_review_logs")
      .select("id, npt_date, recall_correct")
      .eq("user_id", userId)
      .order("reviewed_at", { ascending: false })
      .limit(300),
  ]);

  const rawCards = (cardsRes.data ?? []) as RevisionCardRecord[];
  const pathways = (pathwaysRes.data ?? []) as Array<{
    id: string;
    slug: string;
    title: string;
  }>;
  const activePathway =
    pathways.find((p) => p.slug === preferredPathwaySlug) ?? pathways[0] ?? null;

  const allSubjects = (subjectsRes.data ?? []) as Array<{
    id: string;
    title: string;
    pathway_id: string;
  }>;
  const pathwaySubjects = activePathway
    ? allSubjects.filter((s) => s.pathway_id === activePathway.id)
    : allSubjects;

  const subjectMap = new Map(allSubjects.map((s) => [s.id, s.title]));
  const chapterMap = new Map(
    ((chaptersRes.data ?? []) as Array<{ id: string; title: string }>).map((c) => [
      c.id,
      c.title,
    ])
  );

  const existingQuestionIds = new Set(
    rawCards.map((c) => c.source_question_id).filter((v): v is string => Boolean(v))
  );
  const existingLessonIds = new Set(
    rawCards.map((c) => c.source_lesson_id).filter((v): v is string => Boolean(v))
  );

  const importableMistakesCount = (
    (mistakesRes.data ?? []) as Array<{ question_id: string }>
  ).filter((m) => !existingQuestionIds.has(m.question_id)).length;

  const importableLessonsCount = (
    (completedLessonsRes.data ?? []) as Array<{ lesson_id: string }>
  ).filter((l) => !existingLessonIds.has(l.lesson_id)).length;

  const logs = (logsRes.data ?? []) as Array<{
    id: string;
    npt_date: string;
    recall_correct: boolean;
  }>;
  const sevenDaysAgo = new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10);
  const recentReviewCount7d = logs.filter((l) => l.npt_date >= sevenDaysAgo).length;
  const totalReviewsLogged = logs.length;
  const recallAccuracyPercent =
    totalReviewsLogged > 0
      ? Number(
          (
            (logs.filter((l) => l.recall_correct).length / totalReviewsLogged) *
            100
          ).toFixed(1)
        )
      : null;

  const hydratedCards: HydratedRevisionCard[] = rawCards.map((card) => {
    const isCompleted = card.interval_stage === "MASTERED";
    const isOverdue = !isCompleted && card.due_npt_date < todayNpt;
    const isDueToday = !isCompleted && card.due_npt_date <= todayNpt;
    const isUpcoming = !isCompleted && card.due_npt_date > todayNpt;
    return {
      card,
      subjectTitle: card.subject_id
        ? subjectMap.get(card.subject_id) ?? "General"
        : "General",
      chapterTitle: card.chapter_id ? chapterMap.get(card.chapter_id) ?? null : null,
      isDueToday,
      isOverdue,
      isUpcoming,
      isCompleted,
    };
  });

  const summary = summarizeRevisionDeck(rawCards, todayNpt);
  const upcomingCount = hydratedCards.filter((c) => c.isUpcoming).length;

  return {
    todayNpt,
    cards: hydratedCards,
    summary,
    subjects: pathwaySubjects.map((s) => ({ id: s.id, title: s.title })),
    pathwayId: activePathway?.id ?? null,
    pathwayTitle: activePathway?.title ?? "CEE / MECEE-BL",
    importableMistakesCount,
    importableLessonsCount,
    recentReviewCount7d,
    totalReviewsLogged,
    recallAccuracyPercent,
    upcomingCount,
  };
}
