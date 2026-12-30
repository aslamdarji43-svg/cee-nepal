"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAttemptWithQuestions, shuffleItems } from "@/lib/learning/attempts";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import type { MistakeErrorCategory } from "@/types/database";

const VALID_CATEGORIES = new Set<MistakeErrorCategory>([
  "uncategorized",
  "conceptual",
  "calculation",
  "silly",
  "forgotten_formula",
  "misreading",
]);

export interface MistakeActionState {
  error?: string;
  success?: string;
}

export async function updateMistakeMetadataAction(
  entryId: string,
  errorCategory: MistakeErrorCategory,
  studentNote: string
): Promise<MistakeActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  if (!VALID_CATEGORIES.has(errorCategory)) {
    return { error: "Invalid mistake category." };
  }

  const trimmedNote = studentNote.trim().slice(0, 1500);
  const { error } = await supabase
    .from("mistake_notebook_entries")
    .update({
      error_category: errorCategory,
      student_note: trimmedNote,
    })
    .eq("id", entryId)
    .eq("user_id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/mistakes");
  return { success: "Mistake note updated." };
}

export async function tagMistakeByQuestionAction(
  questionId: string,
  errorCategory: MistakeErrorCategory,
  studentNote?: string
): Promise<MistakeActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  if (!VALID_CATEGORIES.has(errorCategory)) {
    return { error: "Invalid category." };
  }

  const payload: {
    error_category: MistakeErrorCategory;
    student_note?: string;
  } = { error_category: errorCategory };
  if (typeof studentNote === "string") {
    payload.student_note = studentNote.trim().slice(0, 1500);
  }

  const { error } = await supabase
    .from("mistake_notebook_entries")
    .update(payload)
    .eq("question_id", questionId)
    .eq("user_id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/mistakes");
  return { success: "Categorized in Mistake Notebook." };
}

export async function sendMistakeToRevisionAction(
  entryId: string
): Promise<MistakeActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const { data: entry, error: entryError } = await supabase
    .from("mistake_notebook_entries")
    .select("*")
    .eq("id", entryId)
    .eq("user_id", userId)
    .maybeSingle();

  if (entryError || !entry) {
    return { error: "Mistake entry not found." };
  }

  const row = entry as {
    question_id: string;
    pathway_id: string;
    subject_id: string | null;
    chapter_id: string | null;
    topic_id: string | null;
    student_note: string;
  };

  // Prevent duplicates per source_question_id
  const { data: existing } = await supabase
    .from("revision_cards")
    .select("id")
    .eq("user_id", userId)
    .eq("source_question_id", row.question_id)
    .maybeSingle();

  if (existing) {
    return { success: "Already added to Smart Revision." };
  }

  const [qRes, optRes, solRes] = await Promise.all([
    supabase
      .from("questions")
      .select("question_text")
      .eq("id", row.question_id)
      .single(),
    supabase
      .from("question_options")
      .select("option_label, option_text")
      .eq("question_id", row.question_id)
      .order("option_label", { ascending: true }),
    supabase
      .from("question_solutions")
      .select("correct_label, explanation")
      .eq("question_id", row.question_id)
      .single(),
  ]);

  const qText = (qRes.data as { question_text?: string } | null)?.question_text ?? "";
  const sol = solRes.data as { correct_label: string; explanation: string } | null;
  const opts = (optRes.data ?? []) as Array<{
    option_label: string;
    option_text: string;
  }>;
  const rightOpt = opts.find((o) => o.option_label === sol?.correct_label);

  const backParts = [
    sol
      ? `Correct Option (${sol.correct_label}): ${rightOpt?.option_text ?? ""}`
      : "",
    sol?.explanation ? `Explanation: ${sol.explanation}` : "",
    row.student_note ? `Personal Note: ${row.student_note}` : "",
  ].filter(Boolean);

  const todayNpt = getNptDateString();
  const { error: insertError } = await supabase.from("revision_cards").insert({
    user_id: userId,
    pathway_id: row.pathway_id,
    subject_id: row.subject_id,
    chapter_id: row.chapter_id,
    topic_id: row.topic_id,
    source_question_id: row.question_id,
    front_prompt: qText.slice(0, 1950),
    back_answer: backParts.join("\n\n").slice(0, 2950) || "Review concept carefully.",
    formula_hint: row.student_note.slice(0, 480),
    interval_stage: "D1",
    interval_days: 1,
    due_npt_date: todayNpt,
    due_at: new Date().toISOString(),
  });

  if (insertError) {
    return { error: insertError.message };
  }

  revalidatePath("/dashboard/mistakes");
  revalidatePath("/dashboard/revision");
  return { success: "Added to D1 Smart Revision queue." };
}

export async function markMistakeUnderstoodAction(
  entryId: string
): Promise<MistakeActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("mistake_notebook_entries")
    .update({
      mastery_status: "mastered",
      correct_after_mistake_count: 2,
      last_practiced_correct_at: new Date().toISOString(),
    })
    .eq("id", entryId)
    .eq("user_id", userId);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/mistakes");
  revalidatePath("/dashboard");
  return { success: "Marked concept as understood (Mastered)." };
}

export async function startUnansweredPracticeAction(): Promise<MistakeActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const { data: skippedRows, error } = await supabase
    .from("attempt_answers")
    .select("question_id, exam_attempts!inner(user_id, pathway_id, status)")
    .eq("exam_attempts.user_id", userId)
    .in("exam_attempts.status", ["submitted", "expired"])
    .is("selected_label", null)
    .limit(120);

  if (error) return { error: error.message };

  const uniqueIds = Array.from(
    new Set(
      ((skippedRows ?? []) as Array<{ question_id: string }>).map(
        (r) => r.question_id
      )
    )
  );
  if (uniqueIds.length === 0) {
    return { error: "You have no unanswered questions recorded from submitted tests." };
  }

  const chosen = shuffleItems(uniqueIds).slice(0, 20);
  const { data: pw } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", profile.learning_pathway)
    .maybeSingle();

  const { attemptId, error: createErr } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: (pw as { id?: string } | null)?.id ?? "",
    attemptMode: "mistake_practice",
    title: `Unanswered Test Questions Drill (${chosen.length} Qs)`,
    questionIds: chosen,
    durationMinutes: Math.max(10, Math.round(chosen.length * 1.2)),
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
  });

  if (createErr || !attemptId) {
    return { error: createErr ?? "Could not start drill." };
  }
  redirect(`/dashboard/practice/attempt/${attemptId}`);
}

export async function startMistakePracticeAction(
  _prevState: MistakeActionState,
  formData: FormData
): Promise<MistakeActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/mistakes");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const statusFilter = String(formData.get("statusFilter") ?? "active");
  const subjectId = String(formData.get("subjectId") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const countRaw = Number(formData.get("questionCount") ?? 15);
  const questionCount = Number.isFinite(countRaw)
    ? Math.max(1, Math.min(50, Math.round(countRaw)))
    : 15;

  let query = supabase
    .from("mistake_notebook_entries")
    .select("question_id, pathway_id, mastery_status, subject_id, error_category")
    .eq("user_id", userId);

  if (statusFilter === "active") {
    query = query.in("mastery_status", ["unresolved", "improving"]);
  } else if (statusFilter === "unresolved") {
    query = query.eq("mastery_status", "unresolved");
  }

  if (subjectId) {
    query = query.eq("subject_id", subjectId);
  }
  if (category && category !== "all") {
    query = query.eq("error_category", category);
  }

  const { data: rows, error } = await query.limit(300);
  if (error) {
    return { error: error.message };
  }

  const candidates = (rows ?? []) as Array<{
    question_id: string;
    pathway_id: string;
  }>;

  if (candidates.length === 0) {
    return {
      error:
        "No matching questions found in your Mistake Notebook. Broaden your filter or solve more practice MCQs first.",
    };
  }

  const selected = shuffleItems(candidates).slice(0, questionCount);
  let fallbackPathwayId = selected[0]?.pathway_id;
  if (!fallbackPathwayId) {
    const { data: pw } = await supabase
      .from("pathways")
      .select("id")
      .eq("slug", profile.learning_pathway)
      .maybeSingle();
    fallbackPathwayId = (pw as { id?: string } | null)?.id ?? "";
  }

  const durationMinutes = Math.max(10, Math.round(selected.length * 1.2));
  const { attemptId, error: attemptErr } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: fallbackPathwayId,
    subjectId: subjectId || null,
    attemptMode: "mistake_practice",
    title: `Mistake Recovery Drill (${selected.length} Qs)`,
    questionIds: selected.map((c) => c.question_id),
    durationMinutes,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
  });

  if (attemptErr || !attemptId) {
    return { error: attemptErr ?? "Unable to start mistake recovery test." };
  }

  redirect(`/dashboard/practice/attempt/${attemptId}`);
}
