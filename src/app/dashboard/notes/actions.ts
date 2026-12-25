"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";

export async function saveSmartNoteProgressAction(input: {
  chapterId: string;
  lastSectionId: string | null;
  completedSectionIds: string[];
  completedCheckIds: string[];
  weakCheckIds?: string[];
  highlightedBlockKeys?: string[];
  chapterPersonalNote?: string;
  totalSectionsCount: number;
  fontSizePref: "sm" | "md" | "lg";
}): Promise<{ ok: boolean; percentComplete?: number; error?: string }> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/notes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Database connection unavailable." };

  const total = Math.max(1, input.totalSectionsCount);
  const uniqueSections = Array.from(new Set(input.completedSectionIds));
  const uniqueChecks = Array.from(new Set(input.completedCheckIds));
  const uniqueWeakChecks = Array.from(new Set(input.weakCheckIds ?? []));
  const uniqueHighlights = Array.from(new Set(input.highlightedBlockKeys ?? [])).slice(0, 200);
  const chapterPersonalNote = (input.chapterPersonalNote ?? "").slice(0, 4000);
  const percentComplete = Math.min(
    100,
    Math.round((uniqueSections.length / total) * 100)
  );
  const nowIso = new Date().toISOString();

  const { error } = await supabase.from("smart_note_progress").upsert(
    {
      user_id: userId,
      chapter_id: input.chapterId,
      last_section_id: input.lastSectionId,
      completed_section_ids: uniqueSections,
      completed_check_ids: uniqueChecks,
      weak_check_ids: uniqueWeakChecks,
      highlighted_block_keys: uniqueHighlights,
      chapter_personal_note: chapterPersonalNote,
      percent_complete: percentComplete,
      font_size_pref: input.fontSizePref,
      last_read_at: nowIso,
      completed_at: percentComplete >= 100 ? nowIso : null,
    },
    { onConflict: "user_id,chapter_id" }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/notes");
  revalidatePath(`/dashboard/notes/${input.chapterId}`);
  return { ok: true, percentComplete };
}

export async function toggleSmartNoteBookmarkAction(input: {
  chapterId: string;
  sectionId: string;
  personalNote?: string;
  remove?: boolean;
}): Promise<{ ok: boolean; bookmarked: boolean; error?: string }> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/notes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, bookmarked: false, error: "Database connection unavailable." };

  if (input.remove) {
    const { error } = await supabase
      .from("smart_note_bookmarks")
      .delete()
      .eq("user_id", userId)
      .eq("section_id", input.sectionId);
    if (error) return { ok: false, bookmarked: true, error: error.message };
    revalidatePath(`/dashboard/notes/${input.chapterId}`);
    revalidatePath("/dashboard/notes");
    return { ok: true, bookmarked: false };
  }

  const { error } = await supabase.from("smart_note_bookmarks").upsert(
    {
      user_id: userId,
      chapter_id: input.chapterId,
      section_id: input.sectionId,
      personal_note: (input.personalNote ?? "").slice(0, 2000),
    },
    { onConflict: "user_id,section_id" }
  );

  if (error) return { ok: false, bookmarked: false, error: error.message };

  revalidatePath(`/dashboard/notes/${input.chapterId}`);
  revalidatePath("/dashboard/notes");
  return { ok: true, bookmarked: true };
}

export async function saveFlashcardToRevisionDeckAction(input: {
  pathwayId: string;
  subjectId: string;
  chapterId: string;
  frontPrompt: string;
  backAnswer: string;
  formulaHint?: string | null;
}): Promise<{ ok: boolean; alreadyExists?: boolean; error?: string }> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/notes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Database connection unavailable." };

  const front = input.frontPrompt.trim();
  const back = input.backAnswer.trim();
  if (!front || !back) {
    return { ok: false, error: "Flashcard prompt and answer are required." };
  }

  const { data: existing } = await supabase
    .from("revision_cards")
    .select("id")
    .eq("user_id", userId)
    .eq("chapter_id", input.chapterId)
    .eq("front_prompt", front)
    .maybeSingle();

  if (existing) {
    return { ok: true, alreadyExists: true };
  }

  const { error } = await supabase.from("revision_cards").insert({
    user_id: userId,
    pathway_id: input.pathwayId,
    subject_id: input.subjectId,
    chapter_id: input.chapterId,
    topic_id: null,
    front_prompt: front,
    back_answer: back,
    formula_hint: input.formulaHint?.trim() || null,
    interval_stage: "D1",
    interval_days: 1,
    ease_factor: 2.5,
    due_npt_date: getNptDateString(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/revision");
  return { ok: true };
}
