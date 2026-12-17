"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function recordTopicVisit(params: {
  userId: string;
  pathwayId: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
}): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const { data: existing } = await supabase
    .from("student_topic_progress")
    .select("id, status")
    .eq("user_id", params.userId)
    .eq("topic_id", params.topicId)
    .maybeSingle();

  const now = new Date().toISOString();

  if (existing) {
    await supabase
      .from("student_topic_progress")
      .update({ last_viewed_at: now })
      .eq("id", existing.id)
      .eq("user_id", params.userId);
    return;
  }

  await supabase.from("student_topic_progress").insert({
    user_id: params.userId,
    pathway_id: params.pathwayId,
    subject_id: params.subjectId,
    chapter_id: params.chapterId,
    topic_id: params.topicId,
    status: "in_progress",
    last_viewed_at: now,
  });
}

export async function toggleTopicCompletionAction(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const pathwayId = String(formData.get("pathwayId") ?? "");
  const subjectId = String(formData.get("subjectId") ?? "");
  const chapterId = String(formData.get("chapterId") ?? "");
  const topicId = String(formData.get("topicId") ?? "");
  const pathwaySlug = String(formData.get("pathwaySlug") ?? "");
  const nextStatus =
    String(formData.get("nextStatus") ?? "") === "completed"
      ? "completed"
      : "in_progress";

  if (!pathwayId || !subjectId || !chapterId || !topicId) return;

  const now = new Date().toISOString();
  const completedAt = nextStatus === "completed" ? now : null;

  const { data: existing } = await supabase
    .from("student_topic_progress")
    .select("id")
    .eq("user_id", user.id)
    .eq("topic_id", topicId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("student_topic_progress")
      .update({
        status: nextStatus,
        completed_at: completedAt,
        last_viewed_at: now,
      })
      .eq("id", existing.id)
      .eq("user_id", user.id);
  } else {
    await supabase.from("student_topic_progress").insert({
      user_id: user.id,
      pathway_id: pathwayId,
      subject_id: subjectId,
      chapter_id: chapterId,
      topic_id: topicId,
      status: nextStatus,
      completed_at: completedAt,
      last_viewed_at: now,
    });
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
  if (pathwaySlug) {
    revalidatePath(`/pathways/${pathwaySlug}`);
    revalidatePath(`/pathways/${pathwaySlug}/subjects/${subjectId}`);
    revalidatePath(`/pathways/${pathwaySlug}/chapters/${chapterId}`);
    revalidatePath(`/pathways/${pathwaySlug}/topics/${topicId}`);
  }
}
