"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import {
  buildSimulatorQuestionSelection,
  CEE_SIMULATOR_BLUEPRINTS,
  classifyCeeQuestionSection,
} from "@/lib/learning/engines";
import { createAttemptWithQuestions, shuffleItems } from "@/lib/learning/attempts";
import type { SimulatorTier } from "@/types/database";

export interface SimulatorActionState {
  error?: string;
}

const VALID_TIERS = new Set<SimulatorTier>(["full_200", "half_100", "sectional_50"]);

export async function startCeeSimulatorAction(
  _prev: SimulatorActionState,
  formData: FormData
): Promise<SimulatorActionState> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/simulator");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Database unavailable." };

  const tierRaw = String(formData.get("tier") ?? "full_200") as SimulatorTier;
  const tier: SimulatorTier = VALID_TIERS.has(tierRaw) ? tierRaw : "full_200";
  const negRaw = Number(formData.get("negativeMarks") ?? 0.25);
  const negativeMarks = Number.isFinite(negRaw)
    ? Math.max(0, Math.min(1, Number(negRaw.toFixed(2))))
    : 0.25;
  const marksRaw = Number(formData.get("marksPerCorrect") ?? 1);
  const marksPerCorrect = Number.isFinite(marksRaw)
    ? Math.max(1, Math.min(4, Number(marksRaw.toFixed(2))))
    : 1;

  const { data: ceePathway } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", "cee-mecee-bl")
    .maybeSingle();

  const ceePathwayId = (ceePathway as { id?: string } | null)?.id;
  if (!ceePathwayId) {
    return { error: "CEE / MECEE-BL pathway is not available." };
  }

  const [subjectsRes, chaptersRes, qRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, title")
      .eq("pathway_id", ceePathwayId),
    supabase.from("chapters").select("id, slug, title"),
    fetchAllRows<{ id: string; subject_id: string; chapter_id: string | null }>(
      (from, to) =>
        supabase
          .from("questions")
          .select("id, subject_id, chapter_id")
          .eq("pathway_id", ceePathwayId)
          .eq("is_published", true)
          .eq("is_archived", false)
          .range(from, to)
    ),
  ]);

  if (qRes.error || qRes.data.length === 0) {
    return { error: "No published CEE questions are currently available." };
  }

  const subjectMap = new Map(
    ((subjectsRes.data ?? []) as Array<{ id: string; slug: string; title: string }>).map(
      (s) => [s.id, s]
    )
  );
  const chapterMap = new Map(
    ((chaptersRes.data ?? []) as Array<{ id: string; slug: string; title: string }>).map(
      (c) => [c.id, c]
    )
  );

  const pool = qRes.data.map((q) => {
    const subj = subjectMap.get(q.subject_id);
    const ch = q.chapter_id ? chapterMap.get(q.chapter_id) : undefined;
    return {
      id: q.id,
      section: classifyCeeQuestionSection({
        subjectSlug: subj?.slug,
        subjectName: subj?.title,
        chapterSlug: ch?.slug,
        chapterTitle: ch?.title,
      }),
    };
  });

  const blueprint = CEE_SIMULATOR_BLUEPRINTS[tier];
  const { questionIds } = buildSimulatorQuestionSelection(
    pool,
    tier,
    shuffleItems
  );

  if (questionIds.length === 0) {
    return { error: "Could not assemble questions for simulator." };
  }

  const { attemptId, error } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: ceePathwayId,
    attemptMode: "cee_simulator",
    simulatorTier: tier,
    title: `${blueprint.label} (${questionIds.length} Qs)`,
    questionIds,
    durationMinutes: blueprint.durationMinutes,
    marksPerCorrect,
    negativeMarksPerWrong: negativeMarks,
  });

  if (error || !attemptId) {
    return { error: error ?? "Failed to initialize CEE simulator attempt." };
  }

  redirect(`/dashboard/practice/attempt/${attemptId}`);
}
