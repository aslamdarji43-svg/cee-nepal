"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { buildPersonalizedStudyPlan } from "@/lib/learning/engines";
import { loadSmartPlannerData } from "@/lib/learning/planner";
import type {
  StudyPlanFocus,
  StudyPlanTaskType,
  SubjectPriorityLevel,
} from "@/types/database";

export interface PlannerActionState {
  error?: string;
  success?: string;
}

const VALID_FOCUS = new Set<StudyPlanFocus>([
  "balanced",
  "weak_first",
  "mock_intensive",
  "revision_heavy",
]);

const VALID_TASK_TYPES = new Set<StudyPlanTaskType>([
  "weak_topic_drill",
  "spaced_revision",
  "syllabus_lesson",
  "mock_simulator",
  "mistake_review",
  "pyq_practice",
]);

export async function saveStudyPlanSettingsAndGenerateAction(
  _prev: PlannerActionState,
  formData: FormData
): Promise<PlannerActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const targetExamNameRaw = String(formData.get("targetExamName") ?? "").trim();
  const targetExamName =
    targetExamNameRaw.length >= 2
      ? targetExamNameRaw.slice(0, 120)
      : "MECEE-BL MBBS/BDS";

  const targetExamDateRaw = String(formData.get("targetExamDate") ?? "").trim();
  const targetExamDate = /^\d{4}-\d{2}-\d{2}$/.test(targetExamDateRaw)
    ? targetExamDateRaw
    : null;

  const hoursRaw = Number(formData.get("dailyHours") ?? 4);
  const dailyHours = Number.isFinite(hoursRaw)
    ? Math.max(0.5, Math.min(16, Number(hoursRaw.toFixed(1))))
    : 4;

  const mcqRaw = Number(formData.get("dailyMcqTarget") ?? 40);
  const dailyMcqTarget = Number.isFinite(mcqRaw)
    ? Math.max(5, Math.min(300, Math.round(mcqRaw)))
    : 40;

  const studyDayNums = formData
    .getAll("studyDays")
    .map((v) => Number(v))
    .filter((n) => Number.isInteger(n) && n >= 0 && n <= 6);
  const studyDays =
    studyDayNums.length > 0
      ? Array.from(new Set(studyDayNums)).sort()
      : [0, 1, 2, 3, 4, 5, 6];

  const weeklyHoursRaw = Number(formData.get("weeklyStudyHours") ?? 0);
  const weeklyStudyHours =
    Number.isFinite(weeklyHoursRaw) && weeklyHoursRaw >= 1
      ? Math.min(112, Number(weeklyHoursRaw.toFixed(1)))
      : Number(Math.max(1, Math.min(112, dailyHours * studyDays.length)).toFixed(1));

  const subjectPriorities: Record<string, SubjectPriorityLevel> = {};
  for (const [key, val] of formData.entries()) {
    if (!key.startsWith("priority_")) continue;
    const subId = key.slice("priority_".length);
    const level = String(val);
    if (subId && (level === "high" || level === "medium" || level === "low")) {
      subjectPriorities[subId] = level;
    }
  }

  const focusRaw = String(formData.get("preferredFocus") ?? "balanced") as StudyPlanFocus;
  const preferredFocus: StudyPlanFocus = VALID_FOCUS.has(focusRaw)
    ? focusRaw
    : "balanced";
  const includeSpacedRevisions =
    formData.get("includeSpacedRevisions") === "on" ||
    formData.get("includeSpacedRevisions") === "true";

  const snapshot = await loadSmartPlannerData(userId, profile.learning_pathway);

  const { error: upsertErr } = await supabase
    .from("study_plan_settings")
    .upsert(
      {
        user_id: userId,
        pathway_id: snapshot.pathwayId,
        target_exam_name: targetExamName,
        target_exam_date: targetExamDate,
        daily_study_hours: dailyHours,
        daily_mcq_target: dailyMcqTarget,
        weekly_study_hours: weeklyStudyHours,
        study_days: studyDays,
        subject_priorities: subjectPriorities,
        preferred_focus: preferredFocus,
        include_spaced_revisions: includeSpacedRevisions,
      },
      { onConflict: "user_id" }
    );

  if (upsertErr) {
    return { error: upsertErr.message };
  }

  // Clear upcoming uncompleted generated tasks before rebuilding, preserving completed & rolled-over items
  await supabase
    .from("study_plan_tasks")
    .delete()
    .eq("user_id", userId)
    .gte("scheduled_npt_date", snapshot.todayNpt)
    .eq("is_completed", false)
    .eq("was_rescheduled", false);

  const generated = buildPersonalizedStudyPlan({
    todayNpt: snapshot.todayNpt,
    dailyHours,
    focus: preferredFocus,
    daysAhead: 7,
    dueRevisionsCount: snapshot.dueRevisionsCount,
    unresolvedMistakesCount: snapshot.unresolvedMistakesCount,
    weakSubjects: snapshot.weakSubjects,
    incompleteChapters: snapshot.incompleteChapters,
    includeSpacedRevisions,
    targetExamDate,
    studyDays,
    subjectPriorities,
    dailyMcqTarget,
    pendingPyqsCount: snapshot.pendingPyqsCount,
  });

  if (generated.length > 0) {
    const { error: insertErr } = await supabase.from("study_plan_tasks").insert(
      generated.map((t) => ({
        user_id: userId,
        pathway_id: snapshot.pathwayId,
        subject_id: t.subject_id,
        chapter_id: t.chapter_id,
        scheduled_npt_date: t.scheduled_npt_date,
        task_type: t.task_type,
        title: t.title,
        description: t.description,
        estimated_minutes: t.estimated_minutes,
        priority_score: t.priority_score,
      }))
    );

    if (insertErr) {
      return { error: insertErr.message };
    }
  }

  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/weekly-report");
  return {
    success: `Generated a realistic 7-day study schedule (${generated.length} priority tasks across ${studyDays.length} active study day${studyDays.length === 1 ? "" : "s"}).`,
  };
}

export async function togglePlanTaskCompleteAction(
  taskId: string,
  complete: boolean,
  estimatedMinutes: number,
  subjectId: string | null,
  taskTitle: string
): Promise<PlannerActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const nowIso = new Date().toISOString();
  const { error } = await supabase
    .from("study_plan_tasks")
    .update({
      is_completed: complete,
      completed_at: complete ? nowIso : null,
    })
    .eq("id", taskId)
    .eq("user_id", userId);

  if (error) return { error: error.message };

  // When marking complete, log session using valid study_sessions schema columns
  if (complete) {
    const todayNpt = getNptDateString();
    const { data: pw } = await supabase
      .from("pathways")
      .select("id")
      .eq("slug", profile.learning_pathway)
      .maybeSingle();

    await supabase.from("study_sessions").insert({
      user_id: userId,
      pathway_id: (pw as { id?: string } | null)?.id ?? null,
      subject_id: subjectId || null,
      duration_minutes: Math.max(5, Math.min(360, Math.round(estimatedMinutes))),
      notes: `Mission: ${taskTitle}`.slice(0, 480),
      session_type: "self_study",
      completed_at: nowIso,
      npt_date: todayNpt,
    });
    await supabase.rpc("evaluate_my_achievements");
  }

  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard/study-tracker");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/weekly-report");
  return {
    success: complete
      ? "Task completed & study minutes recorded."
      : "Task reopened.",
  };
}

export async function addCustomPlanTaskAction(
  _prev: PlannerActionState,
  formData: FormData
): Promise<PlannerActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const title = String(formData.get("title") ?? "").trim();
  const minsRaw = Number(formData.get("estimatedMinutes") ?? 45);
  const estimatedMinutes = Number.isFinite(minsRaw)
    ? Math.max(5, Math.min(360, Math.round(minsRaw)))
    : 45;
  const dateRaw = String(formData.get("scheduledDate") ?? "").trim();
  const todayNpt = getNptDateString();
  const scheduledNptDate = /^\d{4}-\d{2}-\d{2}$/.test(dateRaw)
    ? dateRaw
    : todayNpt;
  const taskTypeRaw = String(
    formData.get("taskType") ?? "syllabus_lesson"
  ) as StudyPlanTaskType;
  const taskType: StudyPlanTaskType = VALID_TASK_TYPES.has(taskTypeRaw)
    ? taskTypeRaw
    : "syllabus_lesson";
  const subjectId = String(formData.get("subjectId") ?? "").trim() || null;

  if (title.length < 2) {
    return { error: "Task title must be at least 2 characters." };
  }

  const { data: pw } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", profile.learning_pathway)
    .maybeSingle();

  const { error } = await supabase.from("study_plan_tasks").insert({
    user_id: userId,
    pathway_id: (pw as { id?: string } | null)?.id ?? null,
    subject_id: subjectId,
    scheduled_npt_date: scheduledNptDate,
    task_type: taskType,
    title: title.slice(0, 200),
    description: "Custom scheduled target.",
    estimated_minutes: estimatedMinutes,
    priority_score: 75,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard");
  return { success: "Custom study task added." };
}

export async function editPlanTaskAction(input: {
  taskId: string;
  title: string;
  scheduledDate: string;
  estimatedMinutes: number;
  taskType: StudyPlanTaskType;
}): Promise<PlannerActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const cleanTitle = input.title.trim();
  if (cleanTitle.length < 2) {
    return { error: "Task title must be at least 2 characters." };
  }
  const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(input.scheduledDate)
    ? input.scheduledDate
    : getNptDateString();
  const mins = Math.max(5, Math.min(360, Math.round(input.estimatedMinutes || 30)));
  const taskType = VALID_TASK_TYPES.has(input.taskType)
    ? input.taskType
    : "syllabus_lesson";

  const { error } = await supabase
    .from("study_plan_tasks")
    .update({
      title: cleanTitle.slice(0, 200),
      scheduled_npt_date: cleanDate,
      estimated_minutes: mins,
      task_type: taskType,
    })
    .eq("id", input.taskId)
    .eq("user_id", userId);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard");
  return { success: "Study task updated." };
}

export async function deletePlanTaskAction(
  taskId: string
): Promise<PlannerActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("study_plan_tasks")
    .delete()
    .eq("id", taskId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard");
  return { success: "Task removed." };
}
