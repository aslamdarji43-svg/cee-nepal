import type { SupabaseClient } from "@supabase/supabase-js";
import type { AttemptMode, SimulatorTier } from "@/types/database";

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffleItems<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export interface CreateAttemptParams {
  supabase: SupabaseClient;
  userId: string;
  pathwayId: string;
  subjectId?: string | null;
  chapterId?: string | null;
  topicId?: string | null;
  attemptMode: AttemptMode;
  simulatorTier?: SimulatorTier | null;
  title: string;
  questionIds: string[];
  durationMinutes: number;
  marksPerCorrect?: number;
  negativeMarksPerWrong?: number;
}

/**
 * Inserts a server-timed `exam_attempts` record and its `attempt_answers` rows cleanly.
 * Rolls back the attempt row if inserting answers fails so no orphan attempts persist.
 */
export async function createAttemptWithQuestions(
  params: CreateAttemptParams
): Promise<{ attemptId: string | null; error: string | null }> {
  const {
    supabase,
    userId,
    pathwayId,
    subjectId = null,
    chapterId = null,
    topicId = null,
    attemptMode,
    simulatorTier = null,
    title,
    questionIds,
    durationMinutes,
    marksPerCorrect = 1,
    negativeMarksPerWrong = 0.25,
  } = params;

  const uniqueIds = Array.from(new Set(questionIds));
  if (uniqueIds.length === 0) {
    return { attemptId: null, error: "No matching questions are available for this session." };
  }

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationMinutes * 60 * 1000);
  const maxMarks = Number((uniqueIds.length * marksPerCorrect).toFixed(2));

  const { data: attempt, error: attemptError } = await supabase
    .from("exam_attempts")
    .insert({
      user_id: userId,
      exam_id: null,
      attempt_mode: attemptMode,
      simulator_tier: simulatorTier,
      title,
      pathway_id: pathwayId,
      subject_id: subjectId,
      chapter_id: chapterId,
      topic_id: topicId,
      status: "in_progress",
      total_questions: uniqueIds.length,
      duration_minutes: durationMinutes,
      marks_per_correct: marksPerCorrect,
      negative_marks_per_wrong: negativeMarksPerWrong,
      max_marks: maxMarks,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single();

  if (attemptError || !attempt) {
    return {
      attemptId: null,
      error: attemptError?.message || "Could not initialize attempt on server.",
    };
  }

  const attemptId = (attempt as { id: string }).id;
  const answerRows = uniqueIds.map((qId, idx) => ({
    attempt_id: attemptId,
    question_id: qId,
    display_order: idx + 1,
  }));

  const { error: answersError } = await supabase
    .from("attempt_answers")
    .insert(answerRows);

  if (answersError) {
    await supabase.from("exam_attempts").delete().eq("id", attemptId);
    return {
      attemptId: null,
      error: answersError.message || "Could not load selected questions for attempt.",
    };
  }

  return { attemptId, error: null };
}
