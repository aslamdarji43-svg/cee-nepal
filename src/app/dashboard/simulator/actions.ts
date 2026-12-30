"use server";

import { redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import {
  buildSimulatorQuestionSelection,
  buildStrictMecChapterMockSelection,
  CEE_SIMULATOR_BLUEPRINTS,
  normalizeCeeSectionKey,
  type ChapterBlueprintQuota,
  type StrictBlueprintCandidate,
} from "@/lib/learning/engines";
import { createAttemptWithQuestions, shuffleItems } from "@/lib/learning/attempts";
import { getMecProgramGroupSpec } from "@/data/mec-syllabus";
import type { CeeProgramGroup, SimulatorTier } from "@/types/database";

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
  const programGroupRaw = String(
    formData.get("programGroup") ?? "group_1_mbbs"
  ) as CeeProgramGroup;
  const groupSpec = getMecProgramGroupSpec(programGroupRaw);
  if (tier === "full_200" && !groupSpec.fullBankSupported) {
    return {
      error: `${groupSpec.code} (${groupSpec.shortLabel}) requires dedicated specialty PCL MCQs before launching a full 200-Q official mock. Switch to Group I for a 200-Q mock or run a 50-Q / 100-Q Science & MAT sprint.`,
    };
  }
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
    supabase
      .from("chapters")
      .select("id, subject_id, slug, title, mec_section, mec_question_weight, is_official_mec")
      .eq("is_official_mec", true)
      .order("display_order", { ascending: true }),
    fetchAllRows<{
      id: string;
      subject_id: string;
      chapter_id: string | null;
      micro_concept_id: string | null;
    }>((from, to) =>
      supabase
        .from("questions")
        .select("id, subject_id, chapter_id, micro_concept_id")
        .eq("pathway_id", ceePathwayId)
        .eq("is_published", true)
        .eq("is_verified", true)
        .eq("is_archived", false)
        .eq("is_official_mec_eligible", true)
        .range(from, to)
    ),
  ]);

  if (qRes.error || qRes.data.length === 0) {
    return { error: "No approved official CEE questions are currently available." };
  }

  const subjectRows = (subjectsRes.data ?? []) as Array<{
    id: string;
    slug: string;
    title: string;
  }>;
  const subjectMap = new Map(subjectRows.map((s) => [s.id, s]));

  const officialChapters = (
    (chaptersRes.data ?? []) as Array<{
      id: string;
      subject_id: string;
      slug: string;
      title: string;
      mec_section: string | null;
      mec_question_weight: number;
      is_official_mec: boolean;
    }>
  ).filter((c) => subjectMap.has(c.subject_id));
  const chapterMap = new Map(officialChapters.map((c) => [c.id, c]));

  const blueprint = CEE_SIMULATOR_BLUEPRINTS[tier];
  let questionIds: string[] = [];

  if (tier === "full_200") {
    const quotas: ChapterBlueprintQuota[] = officialChapters
      .filter((c) => Number(c.mec_question_weight) > 0)
      .map((c) => {
        const subj = subjectMap.get(c.subject_id);
        return {
          chapterId: c.id,
          chapterTitle: c.title,
          mecSection: normalizeCeeSectionKey(c.mec_section, {
            subjectSlug: subj?.slug,
            subjectName: subj?.title,
            chapterSlug: c.slug,
            chapterTitle: c.title,
          }),
          requiredWeight: Number(c.mec_question_weight),
        };
      });

    const totalBlueprintWeight = quotas.reduce(
      (sum, q) => sum + q.requiredWeight,
      0
    );
    if (totalBlueprintWeight !== 200) {
      return {
        error: `Official MEC chapter weights currently sum to ${totalBlueprintWeight} instead of 200. An administrator must verify chapter weights before launching an official 200-Q mock.`,
      };
    }

    const strictPool: StrictBlueprintCandidate[] = qRes.data
      .filter((q) => Boolean(q.chapter_id && chapterMap.has(q.chapter_id)))
      .map((q) => {
        const subj = subjectMap.get(q.subject_id);
        const ch = chapterMap.get(q.chapter_id!)!;
        return {
          id: q.id,
          chapterId: ch.id,
          mecSection: normalizeCeeSectionKey(ch.mec_section, {
            subjectSlug: subj?.slug,
            subjectName: subj?.title,
            chapterSlug: ch.slug,
            chapterTitle: ch.title,
          }),
          microConceptId: q.micro_concept_id,
        };
      });

    const strictResult = buildStrictMecChapterMockSelection(
      strictPool,
      quotas,
      shuffleItems
    );

    if (!strictResult.ok) {
      return {
        error:
          strictResult.errorMessage ??
          "Official 200-Q MEC blueprint requirements are not yet satisfied.",
      };
    }

    questionIds = strictResult.questionIds;
  } else {
    const pool = qRes.data
      .filter((q) => Boolean(q.chapter_id && chapterMap.has(q.chapter_id)))
      .map((q) => {
        const subj = subjectMap.get(q.subject_id);
        const ch = chapterMap.get(q.chapter_id!)!;
        return {
          id: q.id,
          section: normalizeCeeSectionKey(ch.mec_section, {
            subjectSlug: subj?.slug,
            subjectName: subj?.title,
            chapterSlug: ch.slug,
            chapterTitle: ch.title,
          }),
        };
      });

    questionIds = buildSimulatorQuestionSelection(
      pool,
      tier,
      shuffleItems
    ).questionIds;
  }

  if (questionIds.length === 0) {
    return { error: "Could not assemble questions for simulator." };
  }

  const attemptTitle =
    tier === "full_200"
      ? `Official 200-Q MEC Blueprint Mock (${questionIds.length} Qs)`
      : `${blueprint.label} — Practice Sprint (${questionIds.length} Qs)`;

  const { attemptId, error } = await createAttemptWithQuestions({
    supabase,
    userId,
    pathwayId: ceePathwayId,
    attemptMode: "cee_simulator",
    simulatorTier: tier,
    title: attemptTitle,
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
