"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { buildPersonalizedStudyPlan } from "@/lib/learning/engines";
import { loadSmartPlannerData } from "@/lib/learning/planner";
import type { StudyPlanFocus, StudyPlanTaskType } from "@/types/database";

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

export async function saveStudyPlanSettingsAndGenerateAction(
  _prev: PlannerActionState,
  formData: FormData
): Promise<PlannerActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/planner");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const targetExamDateRaw = String(formData.get("targetExamDate") ?? "").trim();
  const targetExamDate = /^\d{4}-\d{2}-\d{2}$/.test(targetExamDateRaw)
    ? targetExamDateRaw
    : null;
  const hoursRaw = Number(formData.get("dailyHours") ?? 4);
  const dailyHours = Number.isFinite(hoursRaw)
    ? Math.max(0.5, Math.min(16, Number(hoursRaw.toFixed(1))))
    : 4;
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
        target_exam_date: targetExamDate,
        daily_study_hours: dailyHours,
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
  return {
    success: `Generated a personalized 7-day study schedule (${generated.length} priority tasks).`,
  };
}

export async function togglePlanTaskCompleteAction(
  taskId: string,
  complete: boolean,
  estimatedMinutes: number,
  subjectId: string | null,
  taskTitle: string
): Promise<PlannerActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/planner");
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

  // When marking complete, automatically log into existing Study Tracker
  if (complete) {
    const todayNpt = getNptDateString();
    await supabase.from("study_sessions").insert({
      user_id: userId,
      subject_id: subjectId || null,
      duration_minutes: Math.max(10, Math.min(360, Math.round(estimatedMinutes))),
      topic_note: `Planner: ${taskTitle}`.slice(0, 200),
      session_mode: "manual",
      npt_date: todayNpt,
      started_at: nowIso,
      ended_at: nowIso,
    });
    await supabase.rpc("evaluate_my_achievements");
  }

  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard/study-tracker");
  revalidatePath("/dashboard");
  return {
    success: complete
      ? "Task completed & synced to Study Tracker."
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
    scheduled_npt_date: scheduledNptDate,
    task_type: taskTypeRaw,
    title: title.slice(0, 200),
    description: "Custom scheduled target.",
    estimated_minutes: estimatedMinutes,
    priority_score: 75,
  });

  if (error) return { error: error.message };

  revalidatePath("/dashboard/planner");
  return { success: "Custom study task added." };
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
  return { success: "Task removed." };
}
