"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { VisualResourceType } from "@/types/visual-learning";

const VALID_TYPES = new Set<VisualResourceType>([
  "mind_map",
  "concept_postcard",
  "formula_sheet",
  "flashcard",
  "comparison_table",
  "flowchart",
  "diagram",
  "revision_note",
]);

export async function upsertStudentVisualInteractionAction(input: {
  chapterId: string;
  subjectId?: string | null;
  resourceKey: string;
  resourceType: VisualResourceType;
  resourceTitle: string;
  resourceHref: string;
  isBookmarked?: boolean;
  isCompleted?: boolean;
  confidenceRating?: "easy" | "medium" | "hard" | null;
}): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/notes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { ok: false, error: "Database connection unavailable." };
  }

  if (!VALID_TYPES.has(input.resourceType) || !input.resourceKey.trim()) {
    return { ok: false, error: "Invalid visual resource metadata." };
  }

  const { data: existing } = await supabase
    .from("student_visual_interactions")
    .select("is_bookmarked, is_completed, confidence_rating")
    .eq("user_id", userId)
    .eq("resource_key", input.resourceKey)
    .maybeSingle();

  const nextBookmarked =
    typeof input.isBookmarked === "boolean"
      ? input.isBookmarked
      : Boolean(existing?.is_bookmarked);
  const nextCompleted =
    typeof input.isCompleted === "boolean"
      ? input.isCompleted
      : Boolean(existing?.is_completed);
  const nextConfidence =
    input.confidenceRating !== undefined
      ? input.confidenceRating
      : ((existing?.confidence_rating as "easy" | "medium" | "hard" | null) ??
        null);

  const { error } = await supabase.from("student_visual_interactions").upsert(
    {
      user_id: userId,
      chapter_id: input.chapterId,
      subject_id: input.subjectId ?? null,
      resource_key: input.resourceKey.trim().slice(0, 200),
      resource_type: input.resourceType,
      resource_title: input.resourceTitle.trim().slice(0, 240),
      resource_href: input.resourceHref.trim().slice(0, 400),
      is_bookmarked: nextBookmarked,
      is_completed: nextCompleted,
      confidence_rating: nextConfidence,
      last_viewed_at: new Date().toISOString(),
    },
    { onConflict: "user_id,resource_key" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/bookmarks");
  revalidatePath(`/dashboard/notes/${input.chapterId}`);
  return { ok: true };
}
