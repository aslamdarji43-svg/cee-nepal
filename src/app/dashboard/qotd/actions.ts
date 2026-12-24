"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile, requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import type { OptionLabel, QuestionDifficulty } from "@/types/database";

async function requireDb() {
  const client = await createServerSupabaseClient();
  if (!client) throw new Error("Supabase is not configured.");
  return client;
}

export async function recordQotdViewAction(dailyQuestionId: string) {
  await requireAuthenticatedProfile("/dashboard/qotd");
  if (!isValidUuid(dailyQuestionId)) return { ok: false };
  const supabase = await requireDb();
  await supabase.rpc("record_qotd_view", {
    p_daily_question_id: dailyQuestionId,
  });
  return { ok: true };
}

export async function submitQotdAnswerAction(
  dailyQuestionId: string,
  selectedLabel: OptionLabel
) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/qotd");
  if (!isValidUuid(dailyQuestionId)) {
    return { ok: false, error: "Invalid daily question ID." };
  }
  const rate = checkRateLimit(`qotd-sub:${userId}`, 10, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "Too many requests. Please wait a moment." };
  }

  const supabase = await requireDb();
  const { data, error } = await supabase.rpc("submit_qotd_answer", {
    p_daily_question_id: dailyQuestionId,
    p_selected_label: selectedLabel,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/qotd");
  revalidatePath("/dashboard/achievements");
  revalidatePath("/dashboard/leaderboard");
  revalidatePath("/dashboard");
  return { ok: true, result: data };
}

function buildNptWindow(dateStr: string): { opensAt: string; closesAt: string } {
  // dateStr is YYYY-MM-DD in Asia/Kathmandu (+05:45)
  const opensAt = new Date(`${dateStr}T00:00:00+05:45`).toISOString();
  const closesAt = new Date(`${dateStr}T23:59:59+05:45`).toISOString();
  return { opensAt, closesAt };
}

export async function adminCreateQotdAction(input: {
  pathwayId: string;
  subjectId: string | null;
  sourceQuestionId: string | null;
  scheduledDate: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctLabel: OptionLabel;
  explanation: string;
  imageUrl: string | null;
  difficulty: QuestionDifficulty;
  pointsReward: number;
  isPublished: boolean;
}) {
  const { userId } = await requireAdminProfile();
  if (!isValidUuid(input.pathwayId)) {
    return { ok: false, error: "Valid pathway is required." };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.scheduledDate)) {
    return { ok: false, error: "Scheduled date must be YYYY-MM-DD (NPT)." };
  }
  if (input.questionText.trim().length < 5) {
    return { ok: false, error: "Question statement must be at least 5 characters." };
  }

  const { opensAt, closesAt } = buildNptWindow(input.scheduledDate);
  const points = Math.min(200, Math.max(5, Math.round(input.pointsReward || 25)));

  const supabase = await requireDb();
  const { data: inserted, error: dqError } = await supabase
    .from("daily_questions")
    .insert({
      pathway_id: input.pathwayId,
      subject_id:
        input.subjectId && isValidUuid(input.subjectId) ? input.subjectId : null,
      source_question_id:
        input.sourceQuestionId && isValidUuid(input.sourceQuestionId)
          ? input.sourceQuestionId
          : null,
      scheduled_date: input.scheduledDate,
      question_text: input.questionText.trim(),
      option_a: input.optionA.trim(),
      option_b: input.optionB.trim(),
      option_c: input.optionC.trim(),
      option_d: input.optionD.trim(),
      image_url: input.imageUrl?.trim() || null,
      difficulty: input.difficulty,
      points_reward: points,
      opens_at: opensAt,
      closes_at: closesAt,
      is_published: Boolean(input.isPublished),
      created_by: userId,
    })
    .select("id")
    .single();

  if (dqError || !inserted) {
    return { ok: false, error: dqError?.message ?? "Unable to schedule QOTD." };
  }

  const { error: solError } = await supabase
    .from("daily_question_solutions")
    .insert({
      daily_question_id: inserted.id,
      correct_label: input.correctLabel,
      explanation: input.explanation.trim(),
    });

  if (solError) {
    await supabase.from("daily_questions").delete().eq("id", inserted.id);
    return { ok: false, error: solError.message };
  }

  await supabase.from("admin_activity_logs").insert({
    admin_id: userId,
    action: "create_qotd",
    resource_type: "daily_question",
    resource_id: inserted.id,
    summary: `Scheduled QOTD for ${input.scheduledDate} (published=${input.isPublished})`,
  });

  revalidatePath("/admin/qotd");
  revalidatePath("/dashboard/qotd");
  return { ok: true, id: inserted.id };
}

export async function adminUpdateQotdAction(input: {
  id: string;
  pathwayId: string;
  scheduledDate: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctLabel: OptionLabel;
  explanation: string;
  imageUrl: string | null;
  difficulty: QuestionDifficulty;
  pointsReward: number;
  isPublished: boolean;
}) {
  const { userId } = await requireAdminProfile();
  if (!isValidUuid(input.id) || !isValidUuid(input.pathwayId)) {
    return { ok: false, error: "Invalid QOTD ID." };
  }

  const supabase = await requireDb();
  const { data: existing } = await supabase
    .from("daily_questions")
    .select("is_published")
    .eq("id", input.id)
    .maybeSingle();

  if (!existing) return { ok: false, error: "Daily question not found." };
  if (existing.is_published) {
    return {
      ok: false,
      error: "Unpublish this daily question before editing it.",
    };
  }

  const { opensAt, closesAt } = buildNptWindow(input.scheduledDate);
  const { error } = await supabase
    .from("daily_questions")
    .update({
      pathway_id: input.pathwayId,
      scheduled_date: input.scheduledDate,
      question_text: input.questionText.trim(),
      option_a: input.optionA.trim(),
      option_b: input.optionB.trim(),
      option_c: input.optionC.trim(),
      option_d: input.optionD.trim(),
      image_url: input.imageUrl?.trim() || null,
      difficulty: input.difficulty,
      points_reward: Math.min(200, Math.max(5, Math.round(input.pointsReward || 25))),
      opens_at: opensAt,
      closes_at: closesAt,
      is_published: Boolean(input.isPublished),
    })
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  await supabase
    .from("daily_question_solutions")
    .upsert({
      daily_question_id: input.id,
      correct_label: input.correctLabel,
      explanation: input.explanation.trim(),
    });

  await supabase.from("admin_activity_logs").insert({
    admin_id: userId,
    action: "update_qotd",
    resource_type: "daily_question",
    resource_id: input.id,
    summary: `Updated QOTD for ${input.scheduledDate}`,
  });

  revalidatePath("/admin/qotd");
  revalidatePath("/dashboard/qotd");
  return { ok: true };
}

export async function adminToggleQotdPublishAction(
  id: string,
  nextPublished: boolean
) {
  const { userId } = await requireAdminProfile();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid ID." };

  const supabase = await requireDb();
  const { error } = await supabase
    .from("daily_questions")
    .update({ is_published: nextPublished })
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  await supabase.from("admin_activity_logs").insert({
    admin_id: userId,
    action: nextPublished ? "publish_qotd" : "unpublish_qotd",
    resource_type: "daily_question",
    resource_id: id,
    summary: `${nextPublished ? "Published" : "Unpublished"} QOTD`,
  });

  revalidatePath("/admin/qotd");
  revalidatePath("/dashboard/qotd");
  return { ok: true };
}

export async function adminDeleteQotdAction(id: string) {
  const { userId } = await requireAdminProfile();
  if (!isValidUuid(id)) return { ok: false, error: "Invalid ID." };
  const supabase = await requireDb();
  const { error } = await supabase.from("daily_questions").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  await supabase.from("admin_activity_logs").insert({
    admin_id: userId,
    action: "delete_qotd",
    resource_type: "daily_question",
    resource_id: id,
    summary: "Deleted QOTD",
  });

  revalidatePath("/admin/qotd");
  revalidatePath("/dashboard/qotd");
  return { ok: true };
}
