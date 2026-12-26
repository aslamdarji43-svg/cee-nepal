import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import {
  QotdClient,
  type PastQotdItem,
  type QotdSubmissionLite,
} from "@/components/ecosystem/QotdClient";
import type {
  DailyQuestionRecord,
  DailyQuestionSolutionRecord,
  QotdPublicStats,
  QotdWeeklyRankingRow,
} from "@/types/database";

export default async function QotdPage({
  searchParams,
}: {
  searchParams: Promise<{ pathway?: string }>;
}) {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/qotd");
  const resolved = await searchParams;
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: pathwayRows } = await supabase
    .from("pathways")
    .select("id, slug, short_title")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  const pathways = (pathwayRows ?? []) as {
    id: string;
    slug: string;
    short_title: string;
  }[];

  const requestedSlug = resolved.pathway ?? profile.learning_pathway;
  const selectedPathway =
    pathways.find((p) => p.slug === requestedSlug) ?? pathways[0];

  if (!selectedPathway) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-8 text-center text-sm text-slate-600 dark:text-slate-300">
        No learning pathways are published yet.
      </div>
    );
  }

  const todayNpt = getNptDateString();
  const nowIso = new Date().toISOString();
  const nowMs = Date.parse(nowIso);

  const [questionsRes, weeklyRes, subjectsRes, mySubsRes] = await Promise.all([
    supabase
      .from("daily_questions")
      .select("*")
      .eq("pathway_id", selectedPathway.id)
      .eq("is_published", true)
      .lte("opens_at", nowIso)
      .order("scheduled_date", { ascending: false })
      .limit(12),
    supabase.rpc("get_qotd_weekly_rankings", {
      p_pathway_id: selectedPathway.id,
    }),
    supabase
      .from("subjects")
      .select("id, name")
      .eq("pathway_id", selectedPathway.id),
    supabase
      .from("qotd_submissions")
      .select("daily_question_id, selected_label, is_correct, points_awarded, response_seconds, submitted_at")
      .eq("user_id", userId)
      .eq("pathway_id", selectedPathway.id)
      .order("submitted_at", { ascending: false })
      .limit(20),
  ]);

  const subjectMap = new Map(
    ((subjectsRes.data ?? []) as { id: string; name: string }[]).map((s) => [
      s.id,
      s.name,
    ])
  );
  const subMap = new Map<string, QotdSubmissionLite>();
  for (const s of (mySubsRes.data ?? []) as QotdSubmissionLite[]) {
    subMap.set(s.daily_question_id, s);
  }

  const allDqs = (questionsRes.data ?? []) as DailyQuestionRecord[];
  const todayQuestion =
    allDqs.find((q) => q.scheduled_date === todayNpt) ?? allDqs[0] ?? null;

  const pastQuestions = allDqs.filter(
    (q) =>
      q.id !== todayQuestion?.id &&
      new Date(q.closes_at).getTime() <= nowMs
  );

  const closedIds = allDqs
    .filter((q) => new Date(q.closes_at).getTime() <= nowMs)
    .map((q) => q.id);

  // RLS guarantees solutions only return when closes_at <= now() (or admin)
  const { data: solutionsData } =
    closedIds.length > 0
      ? await supabase
          .from("daily_question_solutions")
          .select("daily_question_id, correct_label, explanation")
          .in("daily_question_id", closedIds)
      : { data: [] };

  const solMap = new Map<string, DailyQuestionSolutionRecord>();
  for (const sol of (solutionsData ?? []) as DailyQuestionSolutionRecord[]) {
    solMap.set(sol.daily_question_id, sol);
  }

  const todayStatsRes = todayQuestion
    ? await supabase.rpc("get_qotd_public_stats", {
        p_daily_question_id: todayQuestion.id,
      })
    : { data: null };

  const todayClosed =
    Boolean(todayQuestion) &&
    new Date(todayQuestion!.closes_at).getTime() <= nowMs;

  const pastItems: PastQotdItem[] = await Promise.all(
    pastQuestions.slice(0, 6).map(async (q) => {
      const { data: st } = await supabase.rpc("get_qotd_public_stats", {
        p_daily_question_id: q.id,
      });
      return {
        question: q,
        solution: solMap.get(q.id) ?? null,
        submission: subMap.get(q.id) ?? null,
        subjectName: q.subject_id ? subjectMap.get(q.subject_id) ?? null : null,
        stats: (st ?? null) as QotdPublicStats | null,
      };
    })
  );

  return (
    <QotdClient
      pathways={pathways}
      selectedPathwayId={selectedPathway.id}
      serverNowIso={nowIso}
      todayQuestion={todayQuestion}
      todaySubjectName={
        todayQuestion?.subject_id
          ? subjectMap.get(todayQuestion.subject_id) ?? null
          : null
      }
      todaySubmission={
        todayQuestion ? subMap.get(todayQuestion.id) ?? null : null
      }
      todaySolution={
        todayQuestion && todayClosed ? solMap.get(todayQuestion.id) ?? null : null
      }
      todayStats={(todayStatsRes.data ?? null) as QotdPublicStats | null}
      weeklyRankings={(weeklyRes.data ?? []) as QotdWeeklyRankingRow[]}
      pastItems={pastItems}
    />
  );
}
