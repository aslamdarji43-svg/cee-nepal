"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { generateGeminiReply, isGeminiConfigured } from "@/lib/ai/gemini";
import type { RevisionRecallRating } from "@/types/database";

export interface RevisionActionState {
  error?: string;
  success?: string;
}

const VALID_RATINGS = new Set<RevisionRecallRating>(["forgot", "hard", "good", "easy"]);

export async function createRevisionCardAction(
  _prev: RevisionActionState,
  formData: FormData
): Promise<RevisionActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const frontPrompt = String(formData.get("frontPrompt") ?? "").trim();
  const backAnswer = String(formData.get("backAnswer") ?? "").trim();
  const formulaHint = String(formData.get("formulaHint") ?? "").trim();
  const subjectId = String(formData.get("subjectId") ?? "").trim() || null;

  if (frontPrompt.length < 3) {
    return { error: "Front question/concept must be at least 3 characters." };
  }
  if (backAnswer.length < 2) {
    return { error: "Back answer/explanation must be at least 2 characters." };
  }

  const { data: pw } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", profile.learning_pathway)
    .maybeSingle();

  const todayNpt = getNptDateString();
  const { error } = await supabase.from("revision_cards").insert({
    user_id: userId,
    pathway_id: (pw as { id?: string } | null)?.id ?? null,
    subject_id: subjectId,
    front_prompt: frontPrompt.slice(0, 2000),
    back_answer: backAnswer.slice(0, 3000),
    formula_hint: formulaHint.slice(0, 500),
    interval_stage: "D1",
    interval_days: 1,
    due_npt_date: todayNpt,
    due_at: new Date().toISOString(),
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/revision");
  return { success: "Flashcard scheduled for Day 1 active recall." };
}

export async function reviewRevisionCardAction(
  cardId: string,
  rating: RevisionRecallRating,
  recallCorrect = true
): Promise<RevisionActionState> {
  await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  if (!VALID_RATINGS.has(rating)) {
    return { error: "Invalid recall rating." };
  }

  const { error } = await supabase.rpc("review_revision_card", {
    p_card_id: cardId,
    p_rating: rating,
    p_recall_correct: recallCorrect,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/revision");
  revalidatePath("/dashboard/planner");
  return { success: "Revision interval updated." };
}

export async function deleteRevisionCardAction(
  cardId: string
): Promise<RevisionActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const { error } = await supabase
    .from("revision_cards")
    .delete()
    .eq("id", cardId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/dashboard/revision");
  return { success: "Flashcard removed." };
}

export async function importMistakesToRevisionAction(): Promise<RevisionActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const [mistakesRes, cardsRes] = await Promise.all([
    supabase
      .from("mistake_notebook_entries")
      .select("question_id, pathway_id, subject_id, chapter_id, topic_id, student_note")
      .eq("user_id", userId)
      .in("mastery_status", ["unresolved", "improving"])
      .order("wrong_count", { ascending: false })
      .limit(50),
    supabase
      .from("revision_cards")
      .select("source_question_id")
      .eq("user_id", userId)
      .not("source_question_id", "is", null),
  ]);

  const existing = new Set(
    ((cardsRes.data ?? []) as Array<{ source_question_id: string | null }>)
      .map((c) => c.source_question_id)
      .filter((v): v is string => Boolean(v))
  );

  const candidates = (
    (mistakesRes.data ?? []) as Array<{
      question_id: string;
      pathway_id: string;
      subject_id: string | null;
      chapter_id: string | null;
      topic_id: string | null;
      student_note: string;
    }>
  )
    .filter((m) => !existing.has(m.question_id))
    .slice(0, 12);

  if (candidates.length === 0) {
    return { success: "All active mistakes already have flashcards in your deck." };
  }

  const qIds = candidates.map((c) => c.question_id);
  const [qRes, optRes, solRes] = await Promise.all([
    supabase.from("questions").select("id, question_text").in("id", qIds),
    supabase
      .from("question_options")
      .select("question_id, option_label, option_text")
      .in("question_id", qIds),
    supabase
      .from("question_solutions")
      .select("question_id, correct_label, explanation")
      .in("question_id", qIds),
  ]);

  const qMap = new Map(
    ((qRes.data ?? []) as Array<{ id: string; question_text: string }>).map((q) => [
      q.id,
      q.question_text,
    ])
  );
  const solMap = new Map(
    (
      (solRes.data ?? []) as Array<{
        question_id: string;
        correct_label: string;
        explanation: string;
      }>
    ).map((s) => [s.question_id, s])
  );
  const optMap = new Map<string, Map<string, string>>();
  for (const o of (optRes.data ?? []) as Array<{
    question_id: string;
    option_label: string;
    option_text: string;
  }>) {
    const inner = optMap.get(o.question_id) ?? new Map<string, string>();
    inner.set(o.option_label, o.option_text);
    optMap.set(o.question_id, inner);
  }

  const todayNpt = getNptDateString();
  const nowIso = new Date().toISOString();
  const inserts = candidates
    .map((m) => {
      const qText = qMap.get(m.question_id);
      if (!qText) return null;
      const sol = solMap.get(m.question_id);
      const ansText = sol
        ? optMap.get(m.question_id)?.get(sol.correct_label) ?? ""
        : "";
      const back = [
        sol ? `Correct Answer (${sol.correct_label}): ${ansText}` : "",
        sol?.explanation ? `Explanation: ${sol.explanation}` : "",
        m.student_note ? `Personal Note: ${m.student_note}` : "",
      ]
        .filter(Boolean)
        .join("\n\n");

      return {
        user_id: userId,
        pathway_id: m.pathway_id,
        subject_id: m.subject_id,
        chapter_id: m.chapter_id,
        topic_id: m.topic_id,
        source_question_id: m.question_id,
        front_prompt: qText.slice(0, 2000),
        back_answer: back.slice(0, 3000) || "Review concept explanation.",
        formula_hint: m.student_note.slice(0, 500),
        interval_stage: "D1",
        interval_days: 1,
        due_npt_date: todayNpt,
        due_at: nowIso,
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  if (inserts.length === 0) {
    return { error: "Could not load details for selected mistakes." };
  }

  const { error } = await supabase.from("revision_cards").insert(inserts);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/revision");
  revalidatePath("/dashboard/mistakes");
  return { success: `Imported ${inserts.length} mistake flashcards into D1 queue.` };
}

export async function importCompletedLessonsToRevisionAction(): Promise<RevisionActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const [progressRes, cardsRes] = await Promise.all([
    supabase
      .from("student_lesson_progress")
      .select("lesson_id, pathway_id, subject_id, chapter_id, topic_id")
      .eq("user_id", userId)
      .eq("status", "completed")
      .order("completed_at", { ascending: false })
      .limit(40),
    supabase
      .from("revision_cards")
      .select("source_lesson_id")
      .eq("user_id", userId)
      .not("source_lesson_id", "is", null),
  ]);

  const existing = new Set(
    ((cardsRes.data ?? []) as Array<{ source_lesson_id: string | null }>)
      .map((c) => c.source_lesson_id)
      .filter((v): v is string => Boolean(v))
  );

  const candidates = (
    (progressRes.data ?? []) as Array<{
      lesson_id: string;
      pathway_id: string;
      subject_id: string;
      chapter_id: string;
      topic_id: string;
    }>
  )
    .filter((p) => !existing.has(p.lesson_id))
    .slice(0, 15);

  if (candidates.length === 0) {
    return {
      success: "All your completed lessons already have active revision flashcards.",
    };
  }

  const lessonIds = candidates.map((c) => c.lesson_id);
  const topicIds = Array.from(new Set(candidates.map((c) => c.topic_id)));

  const [lessonRes, topicRes] = await Promise.all([
    supabase
      .from("lessons")
      .select("id, title, description, written_content")
      .in("id", lessonIds),
    supabase.from("topics").select("id, title").in("id", topicIds),
  ]);

  const lessonMap = new Map(
    (
      (lessonRes.data ?? []) as Array<{
        id: string;
        title: string;
        description: string | null;
        written_content: string | null;
      }>
    ).map((l) => [l.id, l])
  );
  const topicMap = new Map(
    ((topicRes.data ?? []) as Array<{ id: string; title: string }>).map((t) => [
      t.id,
      t.title,
    ])
  );

  const todayNpt = getNptDateString();
  const nowIso = new Date().toISOString();

  const rows = candidates
    .map((c) => {
      const l = lessonMap.get(c.lesson_id);
      if (!l) return null;
      const tTitle = topicMap.get(c.topic_id) ?? "";
      const summary = (l.description || l.written_content || "")
        .replace(/[#>*_`]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 650);

      return {
        user_id: userId,
        pathway_id: c.pathway_id,
        subject_id: c.subject_id,
        chapter_id: c.chapter_id,
        topic_id: c.topic_id,
        source_lesson_id: c.lesson_id,
        front_prompt: `Recall core concepts & definitions from: ${l.title}${tTitle ? ` (${tTitle})` : ""}`,
        back_answer:
          summary ||
          `Review key mechanisms, units, and CEE facts from "${l.title}".`,
        formula_hint: tTitle ? `Topic: ${tTitle}` : "",
        interval_stage: "D1",
        interval_days: 1,
        due_npt_date: todayNpt,
        due_at: nowIso,
      };
    })
    .filter((row): row is NonNullable<typeof row> => Boolean(row));

  if (rows.length === 0) {
    return { error: "Could not load details for completed lessons." };
  }

  const { error } = await supabase.from("revision_cards").insert(rows);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/revision");
  revalidatePath("/dashboard");
  return { success: `Scheduled ${rows.length} completed lesson(s) into D1 recall.` };
}

export async function generateAiFlashcardsAction(
  subjectId: string,
  subjectName: string,
  topicFocus: string
): Promise<RevisionActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/revision");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const cleanTopic = topicFocus.trim();
  if (cleanTopic.length < 3) {
    return { error: "Please enter a specific chapter or concept to generate cards for." };
  }
  if (!isGeminiConfigured()) {
    return { error: "Gemini AI is currently not configured on the server." };
  }

  const prompt = `Create 4 high-yield active-recall flashcards for a ${profile.learning_pathway.toUpperCase()} student studying ${subjectName || "Medical Entrance Science"} on the topic: "${cleanTopic}".
Return ONLY a valid JSON array (no markdown fences) of 4 objects with keys:
- "front": concise active-recall question or formula prompt (LaTeX allowed using $...$)
- "back": clear, accurate answer + key exam trap/explanation
- "hint": short 1-line formula or memory cue.`;

  let rawReply = "";
  try {
    const res = await generateGeminiReply({
      mode: "academic",
      profile,
      history: [],
      userMessage: prompt,
    });
    rawReply = res.text;
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "AI flashcard generation temporarily unavailable.",
    };
  }

  const cleaned = rawReply
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const match = cleaned.match(/\[[\s\S]*\]/);
  if (!match) {
    return { error: "Could not parse generated flashcards. Please try a simpler topic name." };
  }

  let parsed: Array<{ front?: string; back?: string; hint?: string }> = [];
  try {
    parsed = JSON.parse(match[0]);
  } catch {
    return { error: "AI returned malformed JSON. Please retry once." };
  }

  const { data: pw } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", profile.learning_pathway)
    .maybeSingle();
  const todayNpt = getNptDateString();
  const nowIso = new Date().toISOString();

  const rows = parsed
    .slice(0, 5)
    .filter(
      (item) =>
        typeof item.front === "string" &&
        item.front.trim().length >= 3 &&
        typeof item.back === "string" &&
        item.back.trim().length >= 2
    )
    .map((item) => ({
      user_id: userId,
      pathway_id: (pw as { id?: string } | null)?.id ?? null,
      subject_id: subjectId || null,
      front_prompt: String(item.front).trim().slice(0, 2000),
      back_answer: String(item.back).trim().slice(0, 3000),
      formula_hint: String(item.hint ?? "").trim().slice(0, 500),
      interval_stage: "D1",
      interval_days: 1,
      due_npt_date: todayNpt,
      due_at: nowIso,
    }));

  if (rows.length === 0) {
    return { error: "No valid flashcards were produced. Try refining your topic." };
  }

  const { error } = await supabase.from("revision_cards").insert(rows);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/revision");
  return { success: `Added ${rows.length} AI flashcards on "${cleanTopic}" to D1.` };
}
