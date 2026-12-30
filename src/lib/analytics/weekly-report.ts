import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import {
  addDaysNpt,
  buildWeeklyPerformanceReport,
  getNptWeekWindow,
  type WeeklyPerformanceReport,
} from "./weekly-report-core";

export * from "./weekly-report-core";

export async function loadWeeklyPerformanceReport(
  userId: string,
  pathwaySlug: string,
  weekOffset = 0
): Promise<WeeklyPerformanceReport> {
  const safeOffset = Math.max(-8, Math.min(0, Math.round(weekOffset)));
  const todayNpt = getNptDateString();
  const { weekStartNpt, weekEndNpt } = getNptWeekWindow(todayNpt, safeOffset);

  const supabase = await createServerSupabaseClient();
  const curriculum = await loadCurriculumDataset(userId);
  const activePathway =
    curriculum.pathways.find((p) => p.slug === pathwaySlug) ??
    curriculum.pathways[0] ??
    null;
  const resolvedSlug = activePathway?.slug ?? pathwaySlug;
  const resolvedTitle = activePathway?.title ?? "CEE / MECEE-BL";

  if (!supabase) {
    return buildWeeklyPerformanceReport({
      weekOffset: safeOffset,
      weekStartNpt,
      weekEndNpt,
      pathwaySlug: resolvedSlug,
      pathwayTitle: resolvedTitle,
      targetWeeklyHours: 28,
      dailyMcqTarget: 40,
      activeStudyDaysCount: 7,
      sessions: [],
      lessonProgress: [],
      lessons: curriculum.lessons,
      topics: curriculum.topics,
      chapters: curriculum.chapters,
      subjects: curriculum.subjects,
      attempts: [],
      answers: [],
      questions: [],
      revisionLogs: [],
    });
  }

  const [settingsRes, sessionsRes, attemptsRes, revLogsRes] = await Promise.all([
    supabase
      .from("study_plan_settings")
      .select("weekly_study_hours, daily_mcq_target, study_days")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("study_sessions")
      .select("npt_date, duration_minutes")
      .eq("user_id", userId)
      .gte("npt_date", weekStartNpt)
      .lte("npt_date", weekEndNpt),
    supabase
      .from("exam_attempts")
      .select("id, attempt_mode, status, marks_obtained, max_marks, submitted_at, created_at")
      .eq("user_id", userId)
      .in("status", ["submitted", "expired"])
      .gte("created_at", `${addDaysNpt(weekStartNpt, -1)}T00:00:00Z`),
    supabase
      .from("revision_review_logs")
      .select("npt_date, recall_correct")
      .eq("user_id", userId)
      .gte("npt_date", weekStartNpt)
      .lte("npt_date", weekEndNpt),
  ]);

  const attempts = (attemptsRes.data ?? []) as Array<{
    id: string;
    attempt_mode: string;
    status: string;
    marks_obtained: number;
    max_marks: number;
    submitted_at: string | null;
    created_at: string;
  }>;
  const attIds = attempts.map((a) => a.id);

  let answers: Array<{
    attempt_id: string;
    question_id: string;
    selected_label: string | null;
    is_correct: boolean | null;
    marks_awarded: number;
  }> = [];
  const questions: Array<{
    id: string;
    subject_id: string;
    chapter_id: string | null;
    source: string | null;
    source_year: number | null;
    question_style: string | null;
  }> = [];

  if (attIds.length > 0) {
    const { data: ansRows } = await supabase
      .from("attempt_answers")
      .select("attempt_id, question_id, selected_label, is_correct, marks_awarded")
      .in("attempt_id", attIds);
    answers = (ansRows ?? []) as typeof answers;

    const qIds = Array.from(new Set(answers.map((a) => a.question_id)));
    for (let i = 0; i < qIds.length; i += 200) {
      const chunk = qIds.slice(i, i + 200);
      const { data: qRows } = await supabase
        .from("questions")
        .select("id, subject_id, chapter_id, source, source_year, question_style")
        .in("id", chunk);
      if (qRows) questions.push(...(qRows as typeof questions));
    }
  }

  const sData = settingsRes.data as {
    weekly_study_hours?: number;
    daily_mcq_target?: number;
    study_days?: number[];
  } | null;

  return buildWeeklyPerformanceReport({
    weekOffset: safeOffset,
    weekStartNpt,
    weekEndNpt,
    pathwaySlug: resolvedSlug,
    pathwayTitle: resolvedTitle,
    targetWeeklyHours: Number(sData?.weekly_study_hours ?? 28),
    dailyMcqTarget: Number(sData?.daily_mcq_target ?? 40),
    activeStudyDaysCount: Array.isArray(sData?.study_days)
      ? Math.max(1, sData.study_days.length)
      : 7,
    sessions: (sessionsRes.data ?? []) as Array<{
      npt_date: string;
      duration_minutes: number;
    }>,
    lessonProgress: curriculum.lessonProgress,
    lessons: curriculum.lessons,
    topics: curriculum.topics,
    chapters: curriculum.chapters,
    subjects: curriculum.subjects,
    attempts,
    answers,
    questions,
    revisionLogs: (revLogsRes.data ?? []) as Array<{
      npt_date: string;
      recall_correct: boolean;
    }>,
  });
}
