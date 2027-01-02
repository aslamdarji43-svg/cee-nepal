"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { loadAdaptiveWorkspaceData } from "@/lib/learning/adaptive";
import {
  normalizeCeeSectionKey,
  selectAdaptiveQuestionIds,
} from "@/lib/learning/engines";
import {
  createAttemptWithQuestions,
  shuffleItems,
} from "@/lib/learning/attempts";
import type { MecSection } from "@/types/smart-notes";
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

const DIAGNOSTIC_SPLIT: Record<MecSection, number> = {
  zoology: 4,
  botany: 4,
  chemistry: 5,
  physics: 5,
  mat: 2,
};

/**
 * Launches a balanced 20-question placement diagnostic (4 Zoology, 4 Botany,
 * 5 Chemistry, 5 Physics, 2 MAT for CEE; balanced multi-subject for NEB/PRC)
 * using server-protected answer keys and +1 / -0.25 marking.
 */
export async function startDiagnosticAssessmentAction(
  _prev: AdaptiveActionState
): Promise<AdaptiveActionState> {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/adaptive");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const workspace = await loadAdaptiveWorkspaceData(
    userId,
    profile.learning_pathway
  );
  if (!workspace.pathwayId) {
    return { error: "Active learning pathway not found." };
  }

  const [subjectsRes, chaptersRes, poolRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, title")
      .eq("pathway_id", workspace.pathwayId),
    supabase
      .from("chapters")
      .select("id, slug, title, mec_section, subject_id")
      .eq("pathway_id", workspace.pathwayId),
    fetchAllRows<{
      id: string;
      subject_id: string;
      chapter_id: string | null;
      difficulty: QuestionDifficulty;
    }>((from, to) =>
      supabase
        .from("questions")
        .select("id, subject_id, chapter_id, difficulty")
        .eq("pathway_id", workspace.pathwayId as string)
        .eq("is_published", true)
        .eq("is_verified", true)
        .eq("is_archived", false)
        .range(from, to)
    ),
  ]);

  if (poolRes.error || poolRes.data.length === 0) {
    return {
      error: "Not enough verified questions are published yet for a diagnostic test.",
    };
  }

  const subjectById = new Map(
    ((subjectsRes.data ?? []) as Array<{ id: string; slug: string; title: string }>).map(
      (s) => [s.id, s]
    )
  );
  const chapterById = new Map(
    (
      (chaptersRes.data ?? []) as Array<{
        id: string;
        slug: string;
        title: string;
        mec_section: string | null;
        subject_id: string;
      }>
    ).map((c) => [c.id, c])
  );

  let selectedIds: string[] = [];

  if (profile.learning_pathway === "cee-mecee-bl") {
    const bySection = new Map<MecSection, typeof poolRes.data>([
      ["zoology", []],
      ["botany", []],
      ["chemistry", []],
      ["physics", []],
      ["mat", []],
    ]);

    for (const q of poolRes.data) {
      const ch = q.chapter_id ? chapterById.get(q.chapter_id) : undefined;
      const sub = subjectById.get(q.subject_id);
      const sec = normalizeCeeSectionKey(ch?.mec_section, {
        subjectSlug: sub?.slug,
        subjectName: sub?.title,
        chapterSlug: ch?.slug,
        chapterTitle: ch?.title,
      });
      bySection.get(sec)?.push(q);
    }

    const pickedSet = new Set<string>();
    for (const sec of ["zoology", "botany", "chemistry", "physics", "mat"] as MecSection[]) {
      const target = DIAGNOSTIC_SPLIT[sec];
      const candidates = shuffleItems(bySection.get(sec) ?? []);
      const seenChapters = new Set<string>();
      for (const item of candidates) {
        if (pickedSet.has(item.id)) continue;
        if (item.chapter_id && !seenChapters.has(item.chapter_id)) {
          pickedSet.add(item.id);
          seenChapters.add(item.chapter_id);
        }
        if (Array.from(pickedSet).filter((id) => (bySection.get(sec) ?? []).some((x) => x.id === id)).length >= target) {
          break;
        }
      }
      for (const item of candidates) {
        const secPicked = Array.from(pickedSet).filter((id) =>
          (bySection.get(sec) ?? []).some((x) => x.id === id)
        ).length;
        if (secPicked >= target) break;
        if (!pickedSet.has(item.id)) pickedSet.add(item.id);
      }
    }
    selectedIds = Array.from(pickedSet);
  }

  // Fallback / top-up to 20 questions across available subjects if needed
  if (selectedIds.length < 20) {
    const picked = new Set(selectedIds);
    for (const item of shuffleItems(poolRes.data)) {
      if (picked.size >= Math.min(20, poolRes.data.length)) break;
      if (!picked.has(item.id)) picked.add(item.id);
    }
    selectedIds = Array.from(picked);
  }

  const title =
    profile.learning_pathway === "cee-mecee-bl"
      ? "20-Question Placement Diagnostic (4Z / 4B / 5C / 5P / 2 MAT)"
      : "20-Question Placement Diagnostic";

  const { attemptId, error } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: workspace.pathwayId,
    attemptMode: "custom_practice",
    title,
    questionIds: selectedIds,
    durationMinutes: 20,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
  });

  if (error || !attemptId) {
    return { error: error ?? "Could not launch placement diagnostic." };
  }

  redirect(`/dashboard/practice/attempt/${attemptId}`);
}
