import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import {
  normalizeCeeSectionKey,
  type CeeSectionKey,
} from "@/lib/learning/engines";
import type {
  AttemptPercentileReport,
  CeeProgramGroup,
  ExamAttemptRecord,
} from "@/types/database";

export interface CeeSimulatorPoolCounts {
  physics: number;
  chemistry: number;
  botany: number;
  zoology: number;
  mat: number;
  total: number;
}

export interface SimulatorChapterBlueprintRow {
  chapterId: string;
  chapterTitle: string;
  mecSection: CeeSectionKey;
  requiredWeight: number;
  approvedCount: number;
  shortfall: number;
  ready: boolean;
}

export interface CeeSimulatorData {
  ceePathwayId: string | null;
  programGroup: CeeProgramGroup;
  poolCounts: CeeSimulatorPoolCounts;
  blueprintChapters: SimulatorChapterBlueprintRow[];
  isOfficial200Ready: boolean;
  underfilledChapterCount: number;
  recentAttempts: ExamAttemptRecord[];
  latestPercentile: AttemptPercentileReport | null;
}

/**
 * Loads live CEE approved & official-eligible question pool counts per MECEE-BL section and chapter,
 * plus the student's previous timed simulator attempts and latest platform percentile.
 */
export async function loadCeeSimulatorData(
  userId: string,
  programGroup: CeeProgramGroup = "group_1_mbbs"
): Promise<CeeSimulatorData> {
  const supabase = await createServerSupabaseClient();
  const emptyCounts: CeeSimulatorPoolCounts = {
    physics: 0,
    chemistry: 0,
    botany: 0,
    zoology: 0,
    mat: 0,
    total: 0,
  };

  if (!supabase) {
    return {
      ceePathwayId: null,
      programGroup,
      poolCounts: emptyCounts,
      blueprintChapters: [],
      isOfficial200Ready: false,
      underfilledChapterCount: 0,
      recentAttempts: [],
      latestPercentile: null,
    };
  }

  const { data: ceePathway } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", "cee-mecee-bl")
    .maybeSingle();

  const ceePathwayId = (ceePathway as { id?: string } | null)?.id ?? null;
  if (!ceePathwayId) {
    return {
      ceePathwayId: null,
      programGroup,
      poolCounts: emptyCounts,
      blueprintChapters: [],
      isOfficial200Ready: false,
      underfilledChapterCount: 0,
      recentAttempts: [],
      latestPercentile: null,
    };
  }

  const [subjectsRes, chaptersRes, qRes, attemptsRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, title")
      .eq("pathway_id", ceePathwayId),
    supabase
      .from("chapters")
      .select("id, subject_id, slug, title, mec_section, mec_question_weight, is_official_mec, display_order")
      .eq("is_official_mec", true)
      .order("display_order", { ascending: true }),
    fetchAllRows<{ id: string; subject_id: string; chapter_id: string | null }>(
      (from, to) =>
        supabase
          .from("questions")
          .select("id, subject_id, chapter_id")
          .eq("pathway_id", ceePathwayId)
          .eq("is_published", true)
          .eq("is_verified", true)
          .eq("is_archived", false)
          .eq("is_official_mec_eligible", true)
          .range(from, to)
    ),
    supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("attempt_mode", "cee_simulator")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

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

  const counts: CeeSimulatorPoolCounts = { ...emptyCounts };
  const chapterCounts = new Map<string, number>();

  for (const q of qRes.data) {
    if (!q.chapter_id || !chapterMap.has(q.chapter_id)) continue;
    const subj = subjectMap.get(q.subject_id);
    const ch = chapterMap.get(q.chapter_id)!;
    const section: CeeSectionKey = normalizeCeeSectionKey(ch.mec_section, {
      subjectSlug: subj?.slug,
      subjectName: subj?.title,
      chapterSlug: ch.slug,
      chapterTitle: ch.title,
    });
    counts[section] += 1;
    counts.total += 1;
    chapterCounts.set(ch.id, (chapterCounts.get(ch.id) ?? 0) + 1);
  }

  const blueprintChapters: SimulatorChapterBlueprintRow[] = officialChapters
    .filter((c) => Number(c.mec_question_weight) > 0)
    .map((c) => {
      const subj = subjectMap.get(c.subject_id);
      const sec = normalizeCeeSectionKey(c.mec_section, {
        subjectSlug: subj?.slug,
        subjectName: subj?.title,
        chapterSlug: c.slug,
        chapterTitle: c.title,
      });
      const requiredWeight = Number(c.mec_question_weight);
      const approvedCount = chapterCounts.get(c.id) ?? 0;
      const shortfall = Math.max(0, requiredWeight - approvedCount);
      return {
        chapterId: c.id,
        chapterTitle: c.title,
        mecSection: sec,
        requiredWeight,
        approvedCount,
        shortfall,
        ready: shortfall === 0,
      };
    });

  const underfilledChapterCount = blueprintChapters.filter((b) => !b.ready).length;
  const totalWeight = blueprintChapters.reduce((sum, b) => sum + b.requiredWeight, 0);
  const isOfficial200Ready =
    blueprintChapters.length > 0 &&
    totalWeight === 200 &&
    underfilledChapterCount === 0;

  const recentAttempts = (attemptsRes.data ?? []) as ExamAttemptRecord[];
  const latestDone = recentAttempts.find(
    (a) => a.status === "submitted" || a.status === "expired"
  );

  let latestPercentile: AttemptPercentileReport | null = null;
  if (latestDone) {
    const { data: pctData } = await supabase.rpc("get_attempt_percentile", {
      p_attempt_id: latestDone.id,
    });
    if (pctData && typeof pctData === "object") {
      latestPercentile = pctData as AttemptPercentileReport;
    }
  }

  return {
    ceePathwayId,
    programGroup,
    poolCounts: counts,
    blueprintChapters,
    isOfficial200Ready,
    underfilledChapterCount,
    recentAttempts,
    latestPercentile,
  };
}
