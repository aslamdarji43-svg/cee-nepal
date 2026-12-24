import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import { findMissedTasksForRollover } from "@/lib/learning/engines";
import type {
  StudyPlanSettingsRecord,
  StudyPlanTaskRecord,
} from "@/types/database";

export interface SmartPlannerPayload {
  todayNpt: string;
  pathwayId: string | null;
  pathwayTitle: string;
  settings: StudyPlanSettingsRecord;
  tasks: StudyPlanTaskRecord[];
  rolledOverCount: number;
  todayStudiedMinutes: number;
  dueRevisionsCount: number;
  unresolvedMistakesCount: number;
  syllabusCompletionPercent: number;
  daysUntilExam: number | null;
  weakSubjects: Array<{ subjectId: string; subjectName: string; accuracy: number }>;
  incompleteChapters: Array<{
    subjectId: string;
    chapterId: string;
    chapterTitle: string;
  }>;
}

/**
 * Loads the Smart Study Planner with live Study Tracker, Smart Revision, Mistake Notebook,
 * syllabus completion, and automatic rollover for missed past targets.
 */
export async function loadSmartPlannerData(
  userId: string,
  pathwaySlug: string
): Promise<SmartPlannerPayload> {
  const todayNpt = getNptDateString();
  const supabase = await createServerSupabaseClient();
  const report = await loadStudentAnalyticsReport(userId, pathwaySlug);

  const defaultSettings: StudyPlanSettingsRecord = {
    user_id: userId,
    pathway_id: report.pathway?.id ?? null,
    target_exam_date: null,
    daily_study_hours: 4,
    preferred_focus: "balanced",
    include_spaced_revisions: true,
    updated_at: new Date().toISOString(),
  };

  if (!supabase) {
    return {
      todayNpt,
      pathwayId: report.pathway?.id ?? null,
      pathwayTitle: report.pathway?.title ?? "CEE / MECEE-BL",
      settings: defaultSettings,
      tasks: [],
      rolledOverCount: 0,
      todayStudiedMinutes: 0,
      dueRevisionsCount: 0,
      unresolvedMistakesCount: 0,
      syllabusCompletionPercent: 0,
      daysUntilExam: null,
      weakSubjects: [],
      incompleteChapters: [],
    };
  }

  const pathwayId = report.pathway?.id ?? null;

  const [
    settingsRes,
    tasksRes,
    todaySessionsRes,
    dueCardsRes,
    mistakesRes,
    chaptersRes,
    lessonsRes,
    progressRes,
  ] = await Promise.all([
    supabase
      .from("study_plan_settings")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase
      .from("study_plan_tasks")
      .select("*")
      .eq("user_id", userId)
      .order("scheduled_npt_date", { ascending: true })
      .order("priority_score", { ascending: false })
      .limit(200),
    supabase
      .from("study_sessions")
      .select("duration_minutes")
      .eq("user_id", userId)
      .eq("npt_date", todayNpt),
    supabase
      .from("revision_cards")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .lte("due_npt_date", todayNpt),
    supabase
      .from("mistake_notebook_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("mastery_status", ["unresolved", "improving"]),
    supabase
      .from("chapters")
      .select("id, subject_id, title")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, chapter_id")
      .eq("is_published", true),
    supabase
      .from("student_lesson_progress")
      .select("lesson_id, status")
      .eq("user_id", userId),
  ]);

  let tasks = (tasksRes.data ?? []) as StudyPlanTaskRecord[];

  // Automatic missed-target rollover into today's NPT queue
  const missedTasks = findMissedTasksForRollover(tasks, todayNpt);
  let rolledOverCount = 0;

  if (missedTasks.length > 0) {
    rolledOverCount = missedTasks.length;
    await Promise.all(
      missedTasks.map((task) =>
        supabase
          .from("study_plan_tasks")
          .update({
            scheduled_npt_date: todayNpt,
            was_rescheduled: true,
            rescheduled_from_date:
              task.rescheduled_from_date ?? task.scheduled_npt_date,
          })
          .eq("id", task.id)
          .eq("user_id", userId)
      )
    );

    tasks = tasks.map((t) =>
      !t.is_completed && t.scheduled_npt_date < todayNpt
        ? {
            ...t,
            scheduled_npt_date: todayNpt,
            was_rescheduled: true,
            rescheduled_from_date: t.rescheduled_from_date ?? t.scheduled_npt_date,
          }
        : t
    );
  }

  const settings = (settingsRes.data as StudyPlanSettingsRecord | null) ?? defaultSettings;

  const todayStudiedMinutes = (
    (todaySessionsRes.data ?? []) as Array<{ duration_minutes: number }>
  ).reduce((sum, r) => sum + (Number(r.duration_minutes) || 0), 0);

  const completedLessons = new Set(
    ((progressRes.data ?? []) as Array<{ lesson_id: string; status: string }>)
      .filter((p) => p.status === "completed")
      .map((p) => p.lesson_id)
  );
  const allLessons = (lessonsRes.data ?? []) as Array<{
    id: string;
    chapter_id: string;
  }>;
  const lessonChapterIdsWithRemaining = new Set(
    allLessons
      .filter((l) => !completedLessons.has(l.id))
      .map((l) => l.chapter_id)
  );

  const subjectIdsInPathway = new Set(
    report.subjectAnalytics.map((s) => s.subjectId)
  );
  const allChapters = (chaptersRes.data ?? []) as Array<{
    id: string;
    subject_id: string;
    title: string;
  }>;
  const incompleteChapters = allChapters
    .filter(
      (c) =>
        (subjectIdsInPathway.size === 0 || subjectIdsInPathway.has(c.subject_id)) &&
        (lessonChapterIdsWithRemaining.has(c.id) || lessonChapterIdsWithRemaining.size === 0)
    )
    .slice(0, 12)
    .map((c) => ({
      subjectId: c.subject_id,
      chapterId: c.id,
      chapterTitle: c.title,
    }));

  const weakSubjects = report.subjectAnalytics
    .filter((s) => s.questionsAttempted > 0)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .map((s) => ({
      subjectId: s.subjectId,
      subjectName: s.subjectTitle,
      accuracy: s.accuracyPercent,
    }));

  const daysUntilExam = settings.target_exam_date
    ? Math.max(
        0,
        Math.round(
          (new Date(`${settings.target_exam_date}T00:00:00Z`).getTime() -
            new Date(`${todayNpt}T00:00:00Z`).getTime()) /
            86400000
        )
      )
    : null;

  return {
    todayNpt,
    pathwayId,
    pathwayTitle: report.pathway?.title ?? "CEE / MECEE-BL",
    settings,
    tasks: tasks.filter((t) => t.scheduled_npt_date >= todayNpt),
    rolledOverCount,
    todayStudiedMinutes,
    dueRevisionsCount: dueCardsRes.count ?? 0,
    unresolvedMistakesCount: mistakesRes.count ?? 0,
    syllabusCompletionPercent: report.learningIntegration.pathwayProgressPercent,
    daysUntilExam,
    weakSubjects,
    incompleteChapters,
  };
}
