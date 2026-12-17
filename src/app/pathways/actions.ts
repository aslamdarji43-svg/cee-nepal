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
    .select("id")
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

export async function recordLessonAccess(params: {
  userId: string;
  pathwayId: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  lessonId: string;
}): Promise<void> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const now = new Date().toISOString();

  const { data: existing } = await supabase
    .from("student_lesson_progress")
    .select("id")
    .eq("user_id", params.userId)
    .eq("lesson_id", params.lessonId)
    .maybeSingle();

  if (existing) {
    await supabase
      .from("student_lesson_progress")
      .update({ last_accessed_at: now })
      .eq("id", existing.id)
      .eq("user_id", params.userId);
  } else {
    await supabase.from("student_lesson_progress").insert({
      user_id: params.userId,
      pathway_id: params.pathwayId,
      subject_id: params.subjectId,
      chapter_id: params.chapterId,
      topic_id: params.topicId,
      lesson_id: params.lessonId,
      status: "in_progress",
      last_accessed_at: now,
    });
  }
}

export async function toggleLessonCompletionAction(formData: FormData) {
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
  const lessonId = String(formData.get("lessonId") ?? "");
  const pathwaySlug = String(formData.get("pathwaySlug") ?? "");
  const nextStatus =
    String(formData.get("nextStatus") ?? "") === "completed"
      ? "completed"
      : "in_progress";

  if (!pathwayId || !subjectId || !chapterId || !topicId || !lessonId) return;

  const now = new Date().toISOString();
  const completedAt = nextStatus === "completed" ? now : null;

  await supabase.from("student_lesson_progress").upsert(
    {
      user_id: user.id,
      pathway_id: pathwayId,
      subject_id: subjectId,
      chapter_id: chapterId,
      topic_id: topicId,
      lesson_id: lessonId,
      status: nextStatus,
      last_accessed_at: now,
      completed_at: completedAt,
    },
    { onConflict: "user_id,lesson_id" }
  );

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
  revalidatePath("/dashboard/bookmarks");
  if (pathwaySlug) {
    revalidatePath(`/pathways/${pathwaySlug}`);
    revalidatePath(`/pathways/${pathwaySlug}/subjects/${subjectId}`);
    revalidatePath(`/pathways/${pathwaySlug}/chapters/${chapterId}`);
    revalidatePath(`/pathways/${pathwaySlug}/topics/${topicId}`);
    revalidatePath(`/pathways/${pathwaySlug}/lessons/${lessonId}`);
  }
}

export async function toggleLessonBookmarkAction(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const lessonId = String(formData.get("lessonId") ?? "");
  const pathwaySlug = String(formData.get("pathwaySlug") ?? "");
  const shouldBookmark = String(formData.get("shouldBookmark") ?? "") === "true";

  if (!lessonId) return;

  if (shouldBookmark) {
    await supabase
      .from("lesson_bookmarks")
      .upsert(
        { user_id: user.id, lesson_id: lessonId },
        { onConflict: "user_id,lesson_id" }
      );
  } else {
    await supabase
      .from("lesson_bookmarks")
      .delete()
      .eq("user_id", user.id)
      .eq("lesson_id", lessonId);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/bookmarks");
  if (pathwaySlug) {
    revalidatePath(`/pathways/${pathwaySlug}/lessons/${lessonId}`);
  }
}
