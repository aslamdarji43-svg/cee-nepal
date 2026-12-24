import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import {
  classifyCeeQuestionSection,
  type CeeSectionKey,
} from "@/lib/learning/engines";
import type { AttemptPercentileReport, ExamAttemptRecord } from "@/types/database";

export interface CeeSimulatorPoolCounts {
  physics: number;
  chemistry: number;
  botany: number;
  zoology: number;
  mat: number;
  total: number;
}

export interface CeeSimulatorData {
  ceePathwayId: string | null;
  poolCounts: CeeSimulatorPoolCounts;
  recentAttempts: ExamAttemptRecord[];
  latestPercentile: AttemptPercentileReport | null;
}

/**
 * Loads live CEE published question pool counts per MECEE-BL subject section
 * and the student's previous timed simulator attempts + latest platform percentile.
 */
export async function loadCeeSimulatorData(
  userId: string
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
      poolCounts: emptyCounts,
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
      poolCounts: emptyCounts,
      recentAttempts: [],
      latestPercentile: null,
    };
  }

  const [subjectsRes, chaptersRes, qRes, attemptsRes] = await Promise.all([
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
    supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .eq("attempt_mode", "cee_simulator")
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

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

  const counts: CeeSimulatorPoolCounts = { ...emptyCounts };
  for (const q of qRes.data) {
    const subj = subjectMap.get(q.subject_id);
    const ch = q.chapter_id ? chapterMap.get(q.chapter_id) : undefined;
    const section: CeeSectionKey = classifyCeeQuestionSection({
      subjectSlug: subj?.slug,
      subjectName: subj?.title,
      chapterSlug: ch?.slug,
      chapterTitle: ch?.title,
    });
    counts[section] += 1;
    counts.total += 1;
  }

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
    poolCounts: counts,
    recentAttempts,
    latestPercentile,
  };
}
