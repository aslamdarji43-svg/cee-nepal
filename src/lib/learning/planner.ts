import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import {
  buildPersonalizedStudyPlan,
  findMissedTasksForRollover,
  type PlannerChapterCandidate,
} from "@/lib/learning/engines";
import type {
  StudyPlanSettingsRecord,
  StudyPlanTaskRecord,
  SubjectPriorityLevel,
} from "@/types/database";

export interface PlannerSubjectOption {
  id: string;
  title: string;
  completedChapters: number;
  totalChapters: number;
}

export interface PlannerChapterStatusItem {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  subjectTitle: string;
  mecWeight: number;
  completedLessons: number;
  totalLessons: number;
  completionPercent: number;
  accuracyPercent: number | null;
}

export interface SmartPlannerPayload {
  todayNpt: string;
  pathwayId: string | null;
  pathwaySlug: string;
  pathwayTitle: string;
  settings: StudyPlanSettingsRecord;
  tasks: StudyPlanTaskRecord[];
  rolledOverCount: number;
  todayStudiedMinutes: number;
  weeklyStudiedMinutes: number;
  todayMcqsAttempted: number;
  pendingPyqsCount: number;
  dueRevisionsCount: number;
  unresolvedMistakesCount: number;
  syllabusCompletionPercent: number;
  daysUntilExam: number | null;
  weakSubjects: Array<{ subjectId: string; subjectName: string; accuracy: number }>;
  incompleteChapters: PlannerChapterCandidate[];
  subjectCatalog: PlannerSubjectOption[];
  chapterCompletionList: PlannerChapterStatusItem[];
}

function getMondayNptDate(todayNpt: string): string {
  const [y, m, d] = todayNpt.split("-").map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const day = utc.getUTCDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  return new Date(utc.getTime() + diffToMon * 86400000).toISOString().slice(0, 10);
}

function normalizeStudyDays(raw: unknown): number[] {
  if (!Array.isArray(raw)) return [0, 1, 2, 3, 4, 5, 6];
  const valid = raw
    .map((n) => Number(n))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  return valid.length > 0 ? Array.from(new Set(valid)).sort() : [0, 1, 2, 3, 4, 5, 6];
}

function normalizeSubjectPriorities(
  raw: unknown
): Record<string, SubjectPriorityLevel> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const result: Record<string, SubjectPriorityLevel> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (v === "high" || v === "medium" || v === "low") {
      result[k] = v;
    }
  }
  return result;
}

/**
 * Loads the Smart Study Planner with live Study Tracker, Smart Revision, Mistake Notebook,
 * syllabus completion, verified PYQ backlog, and automatic rollover for missed past targets.
 */
export async function loadSmartPlannerData(
  userId: string,
  pathwaySlug: string
): Promise<SmartPlannerPayload> {
  const todayNpt = getNptDateString();
  const weekStartNpt = getMondayNptDate(todayNpt);
  const supabase = await createServerSupabaseClient();
  const [report, curriculum] = await Promise.all([
    loadStudentAnalyticsReport(userId, pathwaySlug),
    loadCurriculumDataset(userId),
  ]);

  const activePathway = report.pathway;
  const pathwayId = activePathway?.id ?? null;
  const resolvedSlug = activePathway?.slug ?? pathwaySlug;
  const defaultExamTitle =
    resolvedSlug === "cee-mecee-bl"
      ? "MECEE-BL MBBS/BDS"
      : resolvedSlug === "neb-pcb"
        ? "NEB Class 11/12 Science"
        : "PRC Diploma Entrance";

  const defaultSettings: StudyPlanSettingsRecord = {
    user_id: userId,
    pathway_id: pathwayId,
    target_exam_name: defaultExamTitle,
    target_exam_date: null,
    daily_study_hours: 4,
    daily_mcq_target: 40,
    weekly_study_hours: 28,
    study_days: [0, 1, 2, 3, 4, 5, 6],
    subject_priorities: {},
    preferred_focus: "balanced",
    include_spaced_revisions: true,
    updated_at: new Date().toISOString(),
  };

  if (!supabase) {
    return {
      todayNpt,
      pathwayId,
      pathwaySlug: resolvedSlug,
      pathwayTitle: activePathway?.title ?? "CEE / MECEE-BL",
      settings: defaultSettings,
      tasks: [],
      rolledOverCount: 0,
      todayStudiedMinutes: 0,
      weeklyStudiedMinutes: 0,
      todayMcqsAttempted: 0,
      pendingPyqsCount: 0,
      dueRevisionsCount: 0,
      unresolvedMistakesCount: 0,
      syllabusCompletionPercent: 0,
      daysUntilExam: null,
      weakSubjects: [],
      incompleteChapters: [],
      subjectCatalog: [],
      chapterCompletionList: [],
    };
  }

  const [
    settingsRes,
    tasksRes,
    weekSessionsRes,
    dueCardsRes,
    mistakesRes,
    todayAttemptsRes,
    totalPyqsRes,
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
      .select("npt_date, duration_minutes")
      .eq("user_id", userId)
      .gte("npt_date", weekStartNpt),
    supabase
      .from("revision_cards")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .neq("interval_stage", "MASTERED")
      .lte("due_npt_date", todayNpt),
    supabase
      .from("mistake_notebook_entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("mastery_status", ["unresolved", "improving"]),
    supabase
      .from("exam_attempts")
      .select("total_questions, correct_count, incorrect_count, submitted_at, created_at, status")
      .eq("user_id", userId)
      .gte("created_at", new Date(Date.now() - 48 * 3600000).toISOString()),
    pathwayId
      ? supabase
          .from("questions")
          .select("id", { count: "exact", head: true })
          .eq("pathway_id", pathwayId)
          .eq("is_published", true)
          .eq("is_archived", false)
          .or("question_style.eq.pyq,source_year.not.is.null")
      : Promise.resolve({ count: 0 }),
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

  const rawSettings = settingsRes.data as Partial<StudyPlanSettingsRecord> | null;
  const settings: StudyPlanSettingsRecord = {
    user_id: userId,
    pathway_id: rawSettings?.pathway_id ?? pathwayId,
    target_exam_name: rawSettings?.target_exam_name?.trim() || defaultExamTitle,
    target_exam_date: rawSettings?.target_exam_date ?? null,
    daily_study_hours: Number(rawSettings?.daily_study_hours ?? 4),
    daily_mcq_target: Number(rawSettings?.daily_mcq_target ?? 40),
    weekly_study_hours: Number(rawSettings?.weekly_study_hours ?? 28),
    study_days: normalizeStudyDays(rawSettings?.study_days),
    subject_priorities: normalizeSubjectPriorities(rawSettings?.subject_priorities),
    preferred_focus: rawSettings?.preferred_focus ?? "balanced",
    include_spaced_revisions: rawSettings?.include_spaced_revisions ?? true,
    updated_at: rawSettings?.updated_at ?? new Date().toISOString(),
  };

  const sessionRows = (weekSessionsRes.data ?? []) as Array<{
    npt_date: string;
    duration_minutes: number;
  }>;
  const todayStudiedMinutes = sessionRows
    .filter((r) => r.npt_date === todayNpt)
    .reduce((sum, r) => sum + (Number(r.duration_minutes) || 0), 0);
  const weeklyStudiedMinutes = sessionRows.reduce(
    (sum, r) => sum + (Number(r.duration_minutes) || 0),
    0
  );

  const todayMcqsAttempted = (
    (todayAttemptsRes.data ?? []) as Array<{
      total_questions: number;
      correct_count: number;
      incorrect_count: number;
      submitted_at: string | null;
      created_at: string;
      status: string;
    }>
  )
    .filter((a) => {
      if (a.status === "in_progress") return false;
      const d = getNptDateString(new Date(a.submitted_at ?? a.created_at));
      return d === todayNpt;
    })
    .reduce(
      (sum, a) =>
        sum + Math.max(0, Number(a.correct_count) + Number(a.incorrect_count)),
      0
    );

  // Build chapter & subject completion using real curriculum hierarchy (topic -> chapter -> subject)
  const pathwaySubjects = curriculum.subjects.filter(
    (s) => !pathwayId || s.pathway_id === pathwayId
  );
  const subjectTitleMap = new Map(pathwaySubjects.map((s) => [s.id, s.title]));
  const pathwaySubjectIds = new Set(pathwaySubjects.map((s) => s.id));
  const pathwayChapters = curriculum.chapters.filter((c) =>
    pathwaySubjectIds.has(c.subject_id)
  );
  const topicsByChapter = new Map<string, string[]>();
  for (const t of curriculum.topics) {
    const arr = topicsByChapter.get(t.chapter_id) ?? [];
    arr.push(t.id);
    topicsByChapter.set(t.chapter_id, arr);
  }
  const lessonsByTopic = new Map<string, string[]>();
  for (const l of curriculum.lessons) {
    const arr = lessonsByTopic.get(l.topic_id) ?? [];
    arr.push(l.id);
    lessonsByTopic.set(l.topic_id, arr);
  }
  const completedLessonSet = new Set(
    curriculum.lessonProgress
      .filter((lp) => lp.status === "completed")
      .map((lp) => lp.lesson_id)
  );
  const heatmapByChapter = new Map(
    report.chapterHeatmap.map((c) => [c.chapterId, c])
  );

  const chapterCompletionList: PlannerChapterStatusItem[] = pathwayChapters.map(
    (chap) => {
      const tIds = topicsByChapter.get(chap.id) ?? [];
      const lessonIds = tIds.flatMap((tId) => lessonsByTopic.get(tId) ?? []);
      const completedLessons = lessonIds.filter((lId) =>
        completedLessonSet.has(lId)
      ).length;
      const totalLessons = lessonIds.length;
      const hm = heatmapByChapter.get(chap.id);
      return {
        chapterId: chap.id,
        chapterSlug: chap.slug,
        chapterTitle: chap.title,
        subjectId: chap.subject_id,
        subjectTitle: subjectTitleMap.get(chap.subject_id) ?? "Subject",
        mecWeight: Number(chap.mec_question_weight ?? 0),
        completedLessons,
        totalLessons,
        completionPercent:
          totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : 0,
        accuracyPercent:
          hm && hm.questionsAttempted > 0 ? hm.accuracyPercent : null,
      };
    }
  );

  const subjectCatalog: PlannerSubjectOption[] = pathwaySubjects.map((sub) => {
    const chaps = chapterCompletionList.filter((c) => c.subjectId === sub.id);
    return {
      id: sub.id,
      title: sub.title,
      completedChapters: chaps.filter(
        (c) => c.totalLessons > 0 && c.completedLessons >= c.totalLessons
      ).length,
      totalChapters: chaps.length,
    };
  });

  const incompleteChapters: PlannerChapterCandidate[] = chapterCompletionList
    .filter((c) => c.totalLessons === 0 || c.completedLessons < c.totalLessons)
    .sort((a, b) => b.mecWeight - a.mecWeight)
    .slice(0, 18)
    .map((c) => ({
      subjectId: c.subjectId,
      chapterId: c.chapterId,
      chapterTitle: c.chapterTitle,
      mecWeight: c.mecWeight,
    }));

  const weakSubjects = report.subjectAnalytics
    .filter((s) => s.questionsAttempted > 0)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .map((s) => ({
      subjectId: s.subjectId,
      subjectName: s.subjectTitle,
      accuracy: s.accuracyPercent,
    }));

  const pendingPyqsCount = Math.max(0, Number(totalPyqsRes.count ?? 0));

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
    pathwaySlug: resolvedSlug,
    pathwayTitle: activePathway?.title ?? "CEE / MECEE-BL",
    settings,
    tasks: tasks.filter((t) => t.scheduled_npt_date >= todayNpt),
    rolledOverCount,
    todayStudiedMinutes,
    weeklyStudiedMinutes,
    todayMcqsAttempted,
    pendingPyqsCount,
    dueRevisionsCount: dueCardsRes.count ?? 0,
    unresolvedMistakesCount: mistakesRes.count ?? 0,
    syllabusCompletionPercent: report.learningIntegration.pathwayProgressPercent,
    daysUntilExam,
    weakSubjects,
    incompleteChapters,
    subjectCatalog,
    chapterCompletionList,
  };
}

/**
 * Ensures the student has concrete personalized tasks for Today's Mission on the dashboard
 * so every returning or new learner sees actionable steps stored persistently in study_plan_tasks.
 */
export async function ensureTodayMissionTasksForUser(
  userId: string,
  pathwaySlug: string
): Promise<SmartPlannerPayload> {
  const payload = await loadSmartPlannerData(userId, pathwaySlug);
  const todayTasks = payload.tasks.filter(
    (t) => t.scheduled_npt_date === payload.todayNpt
  );

  if (todayTasks.length > 0) {
    return payload;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return payload;

  const generated = buildPersonalizedStudyPlan({
    todayNpt: payload.todayNpt,
    dailyHours: payload.settings.daily_study_hours,
    focus: payload.settings.preferred_focus,
    daysAhead: 1,
    dueRevisionsCount: payload.dueRevisionsCount,
    unresolvedMistakesCount: payload.unresolvedMistakesCount,
    weakSubjects: payload.weakSubjects,
    incompleteChapters: payload.incompleteChapters,
    includeSpacedRevisions: payload.settings.include_spaced_revisions,
    targetExamDate: payload.settings.target_exam_date,
    studyDays: [new Date(`${payload.todayNpt}T00:00:00Z`).getUTCDay()],
    subjectPriorities: payload.settings.subject_priorities,
    dailyMcqTarget: payload.settings.daily_mcq_target,
    pendingPyqsCount: payload.pendingPyqsCount,
  });

  if (generated.length === 0) {
    return payload;
  }

  const { data: inserted } = await supabase
    .from("study_plan_tasks")
    .insert(
      generated.map((t) => ({
        user_id: userId,
        pathway_id: payload.pathwayId,
        subject_id: t.subject_id,
        chapter_id: t.chapter_id,
        scheduled_npt_date: t.scheduled_npt_date,
        task_type: t.task_type,
        title: t.title,
        description: t.description,
        estimated_minutes: t.estimated_minutes,
        priority_score: t.priority_score,
      }))
    )
    .select("*");

  return {
    ...payload,
    tasks: [...((inserted ?? []) as StudyPlanTaskRecord[]), ...payload.tasks],
  };
}
