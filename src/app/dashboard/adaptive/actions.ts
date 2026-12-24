"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { loadAdaptiveWorkspaceData } from "@/lib/learning/adaptive";
import { selectAdaptiveQuestionIds } from "@/lib/learning/engines";
import { createAttemptWithQuestions } from "@/lib/learning/attempts";
import type { QuestionDifficulty } from "@/types/database";

export interface AdaptiveActionState {
  error?: string;
}

export async function startAdaptivePracticeAction(
  _prev: AdaptiveActionState,
  formData: FormData
): Promise<AdaptiveActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/adaptive");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const subjectId = String(formData.get("subjectId") ?? "").trim() || null;
  const difficultyOverride = String(formData.get("difficultyOverride") ?? "auto");
  const countRaw = Number(formData.get("questionCount") ?? 15);
  const questionCount = Number.isFinite(countRaw)
    ? Math.max(5, Math.min(50, Math.round(countRaw)))
    : 15;

  const workspace = await loadAdaptiveWorkspaceData(
    userId,
    profile.learning_pathway
  );

  if (!workspace.pathwayId) {
    return { error: "Active learning pathway not found." };
  }

  const targetDifficulty: QuestionDifficulty =
    difficultyOverride === "easy" ||
    difficultyOverride === "medium" ||
    difficultyOverride === "hard"
      ? difficultyOverride
      : workspace.calibration.recommendedDifficulty;

  const [poolRes, mistakesRes] = await Promise.all([
    fetchAllRows<{
      id: string;
      difficulty: QuestionDifficulty;
      chapter_id: string | null;
      subject_id: string;
    }>((from, to) => {
      let query = supabase
        .from("questions")
        .select("id, difficulty, chapter_id, subject_id")
        .eq("pathway_id", workspace.pathwayId as string)
        .eq("is_published", true)
        .eq("is_archived", false)
        .range(from, to);

      if (subjectId) {
        query = query.eq("subject_id", subjectId);
      }
      return query;
    }),
    supabase
      .from("mistake_notebook_entries")
      .select("question_id")
      .eq("user_id", userId)
      .in("mastery_status", ["unresolved", "improving"]),
  ]);

  if (poolRes.error || poolRes.data.length === 0) {
    return {
      error: "Not enough published questions found for the selected adaptive focus.",
    };
  }

  const mistakeIds = new Set(
    ((mistakesRes.data ?? []) as Array<{ question_id: string }>).map(
      (m) => m.question_id
    )
  );

  const selectedIds = selectAdaptiveQuestionIds({
    pool: poolRes.data,
    weakChapterIds: workspace.weakChapters.map((c) => c.chapterId),
    weakSubjectIds: workspace.weakSubjects
      .filter((s) => s.accuracyPercent < 65)
      .map((s) => s.subjectId),
    mistakeQuestionIds: mistakeIds,
    recommendedDifficulty: targetDifficulty,
    count: Math.min(questionCount, poolRes.data.length),
  });

  const subjLabel = subjectId
    ? workspace.allSubjects.find((s) => s.id === subjectId)?.title ?? "Targeted"
    : "Weak-Gap Mix";
  const durationMinutes = Math.max(10, Math.round(selectedIds.length * 1.1));

  const { attemptId, error } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: workspace.pathwayId,
    subjectId,
    attemptMode: "adaptive_practice",
    title: `Adaptive ${subjLabel} (${targetDifficulty.toUpperCase()} • ${selectedIds.length} Qs)`,
    questionIds: selectedIds,
    durationMinutes,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
  });

  if (error || !attemptId) {
    return { error: error ?? "Could not launch adaptive session." };
  }

  redirect(`/dashboard/practice/attempt/${attemptId}`);
}
