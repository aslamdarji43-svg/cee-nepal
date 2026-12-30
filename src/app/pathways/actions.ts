"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";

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

  // Automatically schedule a D1 spaced-repetition card on lesson completion without duplicates
  if (nextStatus === "completed") {
    const [{ data: existingCard }, { data: lessonRow }, { data: topicRow }] =
      await Promise.all([
        supabase
          .from("revision_cards")
          .select("id")
          .eq("user_id", user.id)
          .eq("source_lesson_id", lessonId)
          .maybeSingle(),
        supabase
          .from("lessons")
          .select("title, description, written_content")
          .eq("id", lessonId)
          .maybeSingle(),
        supabase
          .from("topics")
          .select("title")
          .eq("id", topicId)
          .maybeSingle(),
      ]);

    if (!existingCard && lessonRow) {
      const l = lessonRow as {
        title: string;
        description: string | null;
        written_content: string | null;
      };
      const topicTitle = (topicRow as { title?: string } | null)?.title ?? "";
      const rawBody = (l.description || l.written_content || "")
        .replace(/[#>*_`]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const summary =
        rawBody.slice(0, 650) ||
        `Recall definitions, mechanisms, and exam facts covered in "${l.title}".`;
      const todayNpt = getNptDateString();

      await supabase.from("revision_cards").insert({
        user_id: user.id,
        pathway_id: pathwayId,
        subject_id: subjectId,
        chapter_id: chapterId,
        topic_id: topicId,
        source_lesson_id: lessonId,
        front_prompt: `Recall key concepts & formulas from: ${l.title}${topicTitle ? ` (${topicTitle})` : ""}`,
        back_answer: summary,
        formula_hint: topicTitle ? `Topic: ${topicTitle}` : "",
        interval_stage: "D1",
        interval_days: 1,
        due_npt_date: todayNpt,
        due_at: now,
      });
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
  revalidatePath("/dashboard/bookmarks");
  revalidatePath("/dashboard/revision");
  revalidatePath("/dashboard/planner");
  revalidatePath("/dashboard/weekly-report");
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
