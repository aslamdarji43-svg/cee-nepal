import { cacheLife, cacheTag } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { fetchAllRows } from "@/lib/supabase/paginate";
import type { CeeSectionKey } from "@/lib/learning/engines";

const MEC_SECTION_ORDER: CeeSectionKey[] = [
  "zoology",
  "botany",
  "chemistry",
  "physics",
  "mat",
];

const MEC_SECTION_TARGET_COUNTS: Record<CeeSectionKey, number> = {
  zoology: 40,
  botany: 40,
  chemistry: 50,
  physics: 50,
  mat: 20,
};

function normalizeMecSectionKey(
  rawSection: string | null | undefined,
  subjectTitle?: string | null
): CeeSectionKey {
  const combined = `${rawSection ?? ""} ${subjectTitle ?? ""}`.toLowerCase();
  if (combined.includes("zoology")) return "zoology";
  if (combined.includes("botany")) return "botany";
  if (combined.includes("chem")) return "chemistry";
  if (combined.includes("phys")) return "physics";
  if (
    combined.includes("mat") ||
    combined.includes("mental") ||
    combined.includes("agility")
  ) {
    return "mat";
  }
  return "zoology";
}
import type {
  ChapterRecord,
  CognitiveLevel,
  QuestionStyle,
  SyllabusCoverageStatus,
  SyllabusMicroNodeRecord,
} from "@/types/database";

export interface MicroConceptSummary {
  id: string;
  slug: string;
  title: string;
  isOfficialMec: boolean;
  needsAdminReview: boolean;
  coverageStatus?: SyllabusCoverageStatus;
  officialSourceRef: string;
  auditNote: string;
  keywords: string[];
  totalQuestions: number;
  approvedQuestions: number;
  draftQuestions: number;
  unverifiedQuestions: number;
  numericalQuestions: number;
  pyqQuestions: number;
  userAttempted: number;
  userCorrect: number;
  userAccuracyPercent: number | null;
}

export interface SubtopicTreeNode {
  id: string;
  slug: string;
  title: string;
  isOfficialMec: boolean;
  needsAdminReview: boolean;
  coverageStatus?: SyllabusCoverageStatus;
  officialSourceRef: string;
  auditNote: string;
  totalQuestions: number;
  approvedQuestions: number;
  microConcepts: MicroConceptSummary[];
}

export interface TopicTreeNode {
  id: string;
  slug: string;
  title: string;
  isOfficialMec: boolean;
  needsAdminReview: boolean;
  coverageStatus?: SyllabusCoverageStatus;
  officialSourceRef: string;
  auditNote: string;
  totalQuestions: number;
  approvedQuestions: number;
  subtopics: SubtopicTreeNode[];
}

export interface ChapterCoverageSummary {
  id: string;
  subjectId: string;
  slug: string;
  title: string;
  description: string;
  mecSection: CeeSectionKey;
  mecWeight: number;
  isOfficialMec: boolean;
  coverageStatus?: SyllabusCoverageStatus;
  officialSourceRef: string;
  approvedEligibleCount: number;
  totalQuestionCount: number;
  draftCount: number;
  unverifiedCount: number;
  shortfall: number;
  readyForOfficialMock: boolean;
  topics: TopicTreeNode[];
}

export interface SectionCoverageSummary {
  section: CeeSectionKey;
  label: string;
  requiredWeight: number;
  approvedEligibleCount: number;
  totalQuestionCount: number;
  readyForOfficialMock: boolean;
  chapters: ChapterCoverageSummary[];
}

export interface DuplicateQuestionGroup {
  contentHash: string;
  count: number;
  sampleQuestionIds: string[];
  excerpt: string;
}

export interface MecAuditSummary {
  sectionsCount: number;
  chaptersCount: number;
  topicsCount: number;
  subtopicsCount: number;
  microConceptsCount: number;
  totalMicroNodes: number;
  blueprintTotalWeight: number;
  isOfficialMockReady: boolean;
  totalCeeQuestions: number;
  approvedEligibleQuestions: number;
  draftQuestions: number;
  unverifiedQuestions: number;
  sampleExcludedQuestions: number;
  unmappedChapterQuestions: number;
  unmappedMicroConceptQuestions: number;
  numericalQuestions: number;
  pyqQuestions: number;
  coveredMicroConceptsCount: number;
  zeroQuestionMicroConcepts: Array<{
    id: string;
    title: string;
    chapterId: string;
    chapterTitle: string;
    mecSection: CeeSectionKey;
  }>;
  underfilledChapters: Array<{
    chapterId: string;
    chapterTitle: string;
    mecSection: CeeSectionKey;
    requiredWeight: number;
    approvedEligibleCount: number;
    shortfall: number;
  }>;
  flaggedOrganizationalNodes: Array<{
    id: string;
    title: string;
    nodeLevel: string;
    chapterId: string;
    chapterTitle: string;
    auditNote: string;
  }>;
  duplicateGroups: DuplicateQuestionGroup[];
}

export interface MecMicroSyllabusExplorerData {
  pathwayId: string | null;
  sections: SectionCoverageSummary[];
  audit: MecAuditSummary;
}

const SECTION_LABELS: Record<CeeSectionKey, string> = {
  zoology: "Zoology",
  botany: "Botany",
  chemistry: "Chemistry",
  physics: "Physics",
  mat: "Mental Agility Test (MAT)",
};

interface RawQuestionRow {
  id: string;
  subject_id: string;
  chapter_id: string | null;
  micro_concept_id: string | null;
  question_text?: string;
  difficulty: string;
  cognitive_level: CognitiveLevel | null;
  question_style: QuestionStyle | null;
  is_published: boolean;
  is_verified: boolean;
  is_archived: boolean;
  is_official_mec_eligible: boolean;
  source: string | null;
  content_hash?: string | null;
}

async function loadCachedPublishedMecExplorerInputs(): Promise<{
  pathwayId: string | null;
  subjects: Array<{ id: string; title: string }>;
  chapters: ChapterRecord[];
  nodes: SyllabusMicroNodeRecord[];
  questions: RawQuestionRow[];
}> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum", "questions");

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return { pathwayId: null, subjects: [], chapters: [], nodes: [], questions: [] };
  }

  const { data: pathwayRow } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", "cee-mecee-bl")
    .maybeSingle<{ id: string }>();

  const pathwayId = pathwayRow?.id ?? null;
  if (!pathwayId) {
    return { pathwayId: null, subjects: [], chapters: [], nodes: [], questions: [] };
  }

  const [subjectsRes, chaptersRes, nodesRes, questionsRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug, title")
      .eq("pathway_id", pathwayId)
      .order("display_order", { ascending: true }),
    supabase
      .from("chapters")
      .select("*")
      .eq("is_official_mec", true)
      .order("display_order", { ascending: true }),
    fetchAllRows<SyllabusMicroNodeRecord>((from, to) =>
      supabase
        .from("syllabus_micro_nodes")
        .select("*")
        .eq("pathway_id", pathwayId)
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<RawQuestionRow>((from, to) =>
      supabase
        .from("questions")
        .select(
          "id, subject_id, chapter_id, micro_concept_id, difficulty, cognitive_level, question_style, is_published, is_verified, is_archived, is_official_mec_eligible, source"
        )
        .eq("pathway_id", pathwayId)
        .eq("is_archived", false)
        .eq("is_published", true)
        .eq("is_verified", true)
        .order("id", { ascending: true })
        .range(from, to)
    ),
  ]);

  const ceeSubjectsList = (subjectsRes.data ?? []) as Array<{
    id: string;
    title: string;
  }>;
  const ceeSubjectIds = new Set(ceeSubjectsList.map((s) => s.id));
  const ceeChapters = ((chaptersRes.data ?? []) as ChapterRecord[]).filter((c) =>
    ceeSubjectIds.has(c.subject_id)
  );

  return {
    pathwayId,
    subjects: ceeSubjectsList,
    chapters: ceeChapters,
    nodes: (nodesRes.data ?? []) as SyllabusMicroNodeRecord[],
    questions: (questionsRes.data ?? []) as RawQuestionRow[],
  };
}

export async function loadMecMicroSyllabusExplorer(options?: {
  userId?: string | null;
  includeAdminAudit?: boolean;
}): Promise<MecMicroSyllabusExplorerData> {
  const userId = options?.userId ?? null;
  const includeAdminAudit = Boolean(options?.includeAdminAudit);
  const supabase = await createServerSupabaseClient();

  const emptyAudit: MecAuditSummary = {
    sectionsCount: 5,
    chaptersCount: 0,
    topicsCount: 0,
    subtopicsCount: 0,
    microConceptsCount: 0,
    totalMicroNodes: 0,
    blueprintTotalWeight: 0,
    isOfficialMockReady: false,
    totalCeeQuestions: 0,
    approvedEligibleQuestions: 0,
    draftQuestions: 0,
    unverifiedQuestions: 0,
    sampleExcludedQuestions: 0,
    unmappedChapterQuestions: 0,
    unmappedMicroConceptQuestions: 0,
    numericalQuestions: 0,
    pyqQuestions: 0,
    coveredMicroConceptsCount: 0,
    zeroQuestionMicroConcepts: [],
    underfilledChapters: [],
    flaggedOrganizationalNodes: [],
    duplicateGroups: [],
  };

  if (!supabase) {
    return { pathwayId: null, sections: [], audit: emptyAudit };
  }

  let pathwayId: string | null = null;
  let ceeSubjectsList: Array<{ id: string; title: string }> = [];
  let ceeChapters: ChapterRecord[] = [];
  let nodes: SyllabusMicroNodeRecord[] = [];
  let questions: RawQuestionRow[] = [];

  if (!includeAdminAudit) {
    const cached = await loadCachedPublishedMecExplorerInputs();
    pathwayId = cached.pathwayId;
    ceeSubjectsList = cached.subjects;
    ceeChapters = cached.chapters;
    nodes = cached.nodes;
    questions = cached.questions;
    if (!pathwayId) {
      return { pathwayId: null, sections: [], audit: emptyAudit };
    }
  } else {
    const { data: pathwayRow } = await supabase
      .from("pathways")
      .select("id")
      .eq("slug", "cee-mecee-bl")
      .maybeSingle<{ id: string }>();

    pathwayId = pathwayRow?.id ?? null;
    if (!pathwayId) {
      return { pathwayId: null, sections: [], audit: emptyAudit };
    }

    const [subjectsRes, chaptersRes, nodesRes, questionsRes] = await Promise.all([
      supabase
        .from("subjects")
        .select("id, slug, title")
        .eq("pathway_id", pathwayId)
        .order("display_order", { ascending: true }),
      supabase
        .from("chapters")
        .select("*")
        .eq("is_official_mec", true)
        .order("display_order", { ascending: true }),
      fetchAllRows<SyllabusMicroNodeRecord>((from, to) =>
        supabase
          .from("syllabus_micro_nodes")
          .select("*")
          .eq("pathway_id", pathwayId!)
          .order("display_order", { ascending: true })
          .range(from, to)
      ),
      fetchAllRows<RawQuestionRow>((from, to) =>
        supabase
          .from("questions")
          .select(
            "id, subject_id, chapter_id, micro_concept_id, question_text, difficulty, cognitive_level, question_style, is_published, is_verified, is_archived, is_official_mec_eligible, source, content_hash"
          )
          .eq("pathway_id", pathwayId!)
          .eq("is_archived", false)
          .order("id", { ascending: true })
          .range(from, to)
      ),
    ]);

    ceeSubjectsList = (subjectsRes.data ?? []) as Array<{
      id: string;
      title: string;
    }>;
    const ceeSubjectIds = new Set(ceeSubjectsList.map((s) => s.id));
    ceeChapters = ((chaptersRes.data ?? []) as ChapterRecord[]).filter((c) =>
      ceeSubjectIds.has(c.subject_id)
    );
    nodes = (nodesRes.data ?? []) as SyllabusMicroNodeRecord[];
    questions = (questionsRes.data ?? []) as RawQuestionRow[];
  }

  const ceeSubjectTitleMap = new Map(ceeSubjectsList.map((s) => [s.id, s.title]));
  const chapterMap = new Map(ceeChapters.map((c) => [c.id, c]));

  // Optional per-user mastery per micro-concept from completed attempts
  const userStatsByMicroConcept = new Map<
    string,
    { attempted: number; correct: number }
  >();
  if (userId) {
    const { data: attempts } = await supabase
      .from("exam_attempts")
      .select("id")
      .eq("user_id", userId)
      .eq("pathway_id", pathwayId)
      .in("status", ["submitted", "expired"]);

    const attemptIds = ((attempts ?? []) as Array<{ id: string }>).map((a) => a.id);
    if (attemptIds.length > 0) {
      const qMcMap = new Map<string, string>();
      for (const q of questions) {
        if (q.micro_concept_id) qMcMap.set(q.id, q.micro_concept_id);
      }
      const { data: answers } = await fetchAllRows<{
        question_id: string;
        selected_label: string | null;
        is_correct: boolean | null;
      }>((from, to) =>
        supabase
          .from("attempt_answers")
          .select("question_id, selected_label, is_correct")
          .in("attempt_id", attemptIds)
          .not("selected_label", "is", null)
          .range(from, to)
      );

      for (const ans of answers ?? []) {
        const mcId = qMcMap.get(ans.question_id);
        if (!mcId) continue;
        const curr = userStatsByMicroConcept.get(mcId) ?? {
          attempted: 0,
          correct: 0,
        };
        curr.attempted += 1;
        if (ans.is_correct === true) curr.correct += 1;
        userStatsByMicroConcept.set(mcId, curr);
      }
    }
  }

  // Question stats grouped by chapterId and microConceptId
  const chapterStats = new Map<
    string,
    {
      approvedEligible: number;
      total: number;
      draft: number;
      unverified: number;
    }
  >();
  const mcStats = new Map<
    string,
    {
      total: number;
      approved: number;
      draft: number;
      unverified: number;
      numerical: number;
      pyq: number;
    }
  >();

  let totalCeeQuestions = 0;
  let approvedEligibleQuestions = 0;
  let draftQuestions = 0;
  let unverifiedQuestions = 0;
  let sampleExcludedQuestions = 0;
  let unmappedChapterQuestions = 0;
  let unmappedMicroConceptQuestions = 0;
  let numericalQuestions = 0;
  let pyqQuestions = 0;
  const hashBuckets = new Map<string, Array<{ id: string; text: string }>>();

  for (const q of questions) {
    totalCeeQuestions += 1;
    const isApprovedEligible =
      q.is_published &&
      q.is_verified &&
      !q.is_archived &&
      q.is_official_mec_eligible &&
      Boolean(q.chapter_id && chapterMap.has(q.chapter_id));

    if (isApprovedEligible) approvedEligibleQuestions += 1;
    if (!q.is_published) draftQuestions += 1;
    if (!q.is_verified) unverifiedQuestions += 1;
    if (!q.is_official_mec_eligible) sampleExcludedQuestions += 1;
    if (!q.chapter_id || !chapterMap.has(q.chapter_id)) unmappedChapterQuestions += 1;
    if (!q.micro_concept_id) unmappedMicroConceptQuestions += 1;
    if (q.question_style === "numerical") numericalQuestions += 1;
    const src = (q.source ?? "").toLowerCase();
    const isPyq =
      src.includes("cee") ||
      src.includes("iom") ||
      src.includes("pahs") ||
      src.includes("bpkhis") ||
      src.includes("pyq");
    if (isPyq) pyqQuestions += 1;

    if (includeAdminAudit && q.content_hash) {
      const arr = hashBuckets.get(q.content_hash) ?? [];
      arr.push({
        id: q.id,
        text: (q.question_text ?? "").slice(0, 120),
      });
      hashBuckets.set(q.content_hash, arr);
    }

    if (q.chapter_id) {
      const cs = chapterStats.get(q.chapter_id) ?? {
        approvedEligible: 0,
        total: 0,
        draft: 0,
        unverified: 0,
      };
      cs.total += 1;
      if (isApprovedEligible) cs.approvedEligible += 1;
      if (!q.is_published) cs.draft += 1;
      if (!q.is_verified) cs.unverified += 1;
      chapterStats.set(q.chapter_id, cs);
    }

    if (q.micro_concept_id) {
      const ms = mcStats.get(q.micro_concept_id) ?? {
        total: 0,
        approved: 0,
        draft: 0,
        unverified: 0,
        numerical: 0,
        pyq: 0,
      };
      ms.total += 1;
      if (q.is_published && q.is_verified) ms.approved += 1;
      if (!q.is_published) ms.draft += 1;
      if (!q.is_verified) ms.unverified += 1;
      if (q.question_style === "numerical") ms.numerical += 1;
      if (isPyq) ms.pyq += 1;
      mcStats.set(q.micro_concept_id, ms);
    }
  }

  // Group syllabus nodes by chapter -> topics -> subtopics -> micro_concepts
  const topicsByChapter = new Map<string, SyllabusMicroNodeRecord[]>();
  const subtopicsByTopic = new Map<string, SyllabusMicroNodeRecord[]>();
  const mcsBySubtopic = new Map<string, SyllabusMicroNodeRecord[]>();
  let topicsCount = 0;
  let subtopicsCount = 0;
  let microConceptsCount = 0;

  const flaggedOrganizationalNodes: MecAuditSummary["flaggedOrganizationalNodes"] = [];
  const zeroQuestionMicroConcepts: MecAuditSummary["zeroQuestionMicroConcepts"] = [];
  let coveredMicroConceptsCount = 0;

  for (const node of nodes) {
    if (node.needs_admin_review) {
      const chap = chapterMap.get(node.chapter_id);
      flaggedOrganizationalNodes.push({
        id: node.id,
        title: node.title,
        nodeLevel: node.node_level,
        chapterId: node.chapter_id,
        chapterTitle: chap?.title ?? "Chapter",
        auditNote: node.audit_note,
      });
    }

    if (node.node_level === "topic") {
      topicsCount += 1;
      const list = topicsByChapter.get(node.chapter_id) ?? [];
      list.push(node);
      topicsByChapter.set(node.chapter_id, list);
    } else if (node.node_level === "subtopic" && node.parent_id) {
      subtopicsCount += 1;
      const list = subtopicsByTopic.get(node.parent_id) ?? [];
      list.push(node);
      subtopicsByTopic.set(node.parent_id, list);
    } else if (node.node_level === "micro_concept" && node.parent_id) {
      microConceptsCount += 1;
      const list = mcsBySubtopic.get(node.parent_id) ?? [];
      list.push(node);
      mcsBySubtopic.set(node.parent_id, list);
    }
  }

  const sectionBuckets = new Map<CeeSectionKey, ChapterCoverageSummary[]>();
  for (const sec of MEC_SECTION_ORDER) {
    sectionBuckets.set(sec, []);
  }

  const underfilledChapters: MecAuditSummary["underfilledChapters"] = [];
  let blueprintTotalWeight = 0;

  for (const chap of ceeChapters) {
    const mecSection = normalizeMecSectionKey(
      chap.mec_section,
      ceeSubjectTitleMap.get(chap.subject_id)
    );
    const mecWeight = Number(chap.mec_question_weight ?? 0);
    blueprintTotalWeight += mecWeight;

    const cs = chapterStats.get(chap.id) ?? {
      approvedEligible: 0,
      total: 0,
      draft: 0,
      unverified: 0,
    };
    const shortfall = Math.max(0, mecWeight - cs.approvedEligible);
    const readyForOfficialMock = shortfall === 0;

    if (!readyForOfficialMock && mecWeight > 0) {
      underfilledChapters.push({
        chapterId: chap.id,
        chapterTitle: chap.title,
        mecSection,
        requiredWeight: mecWeight,
        approvedEligibleCount: cs.approvedEligible,
        shortfall,
      });
    }

    const topicNodes = topicsByChapter.get(chap.id) ?? [];
    const builtTopics: TopicTreeNode[] = topicNodes.map((tNode) => {
      const subNodes = subtopicsByTopic.get(tNode.id) ?? [];
      let topicTotalQ = 0;
      let topicApprovedQ = 0;

      const builtSubtopics: SubtopicTreeNode[] = subNodes.map((stNode) => {
        const mcNodes = mcsBySubtopic.get(stNode.id) ?? [];
        let stTotalQ = 0;
        let stApprovedQ = 0;

        const builtMcs: MicroConceptSummary[] = mcNodes.map((mcNode) => {
          const ms = mcStats.get(mcNode.id) ?? {
            total: 0,
            approved: 0,
            draft: 0,
            unverified: 0,
            numerical: 0,
            pyq: 0,
          };
          stTotalQ += ms.total;
          stApprovedQ += ms.approved;

          if (ms.total > 0) {
            coveredMicroConceptsCount += 1;
          } else {
            zeroQuestionMicroConcepts.push({
              id: mcNode.id,
              title: mcNode.title,
              chapterId: chap.id,
              chapterTitle: chap.title,
              mecSection,
            });
          }

          const uStat = userStatsByMicroConcept.get(mcNode.id);
          const userAttempted = uStat?.attempted ?? 0;
          const userCorrect = uStat?.correct ?? 0;
          const userAccuracyPercent =
            userAttempted > 0
              ? Number(((userCorrect / userAttempted) * 100).toFixed(1))
              : null;

          return {
            id: mcNode.id,
            slug: mcNode.slug,
            title: mcNode.title,
            isOfficialMec: mcNode.is_official_mec,
            needsAdminReview: mcNode.needs_admin_review,
            coverageStatus: mcNode.coverage_status,
            officialSourceRef: mcNode.official_source_ref,
            auditNote: mcNode.audit_note,
            keywords: mcNode.keywords ?? [],
            totalQuestions: ms.total,
            approvedQuestions: ms.approved,
            draftQuestions: includeAdminAudit ? ms.draft : 0,
            unverifiedQuestions: includeAdminAudit ? ms.unverified : 0,
            numericalQuestions: ms.numerical,
            pyqQuestions: ms.pyq,
            userAttempted,
            userCorrect,
            userAccuracyPercent,
          };
        });

        topicTotalQ += stTotalQ;
        topicApprovedQ += stApprovedQ;

        return {
          id: stNode.id,
          slug: stNode.slug,
          title: stNode.title,
          isOfficialMec: stNode.is_official_mec,
          needsAdminReview: stNode.needs_admin_review,
          coverageStatus: stNode.coverage_status,
          officialSourceRef: stNode.official_source_ref,
          auditNote: stNode.audit_note,
          totalQuestions: stTotalQ,
          approvedQuestions: stApprovedQ,
          microConcepts: builtMcs,
        };
      });

      return {
        id: tNode.id,
        slug: tNode.slug,
        title: tNode.title,
        isOfficialMec: tNode.is_official_mec,
        needsAdminReview: tNode.needs_admin_review,
        coverageStatus: tNode.coverage_status,
        officialSourceRef: tNode.official_source_ref,
        auditNote: tNode.audit_note,
        totalQuestions: topicTotalQ,
        approvedQuestions: topicApprovedQ,
        subtopics: builtSubtopics,
      };
    });

    const summary: ChapterCoverageSummary = {
      id: chap.id,
      subjectId: chap.subject_id,
      slug: chap.slug,
      title: chap.title,
      description: chap.description,
      mecSection,
      mecWeight,
      isOfficialMec: Boolean(chap.is_official_mec),
      officialSourceRef: chap.official_source_ref ?? "",
      approvedEligibleCount: cs.approvedEligible,
      totalQuestionCount: cs.total,
      draftCount: includeAdminAudit ? cs.draft : 0,
      unverifiedCount: includeAdminAudit ? cs.unverified : 0,
      shortfall,
      readyForOfficialMock,
      topics: builtTopics,
    };

    const arr = sectionBuckets.get(mecSection) ?? [];
    arr.push(summary);
    sectionBuckets.set(mecSection, arr);
  }

  const sections: SectionCoverageSummary[] = MEC_SECTION_ORDER.map((sec) => {
    const chaps = sectionBuckets.get(sec) ?? [];
    const requiredWeight = chaps.reduce((s, c) => s + c.mecWeight, 0) || MEC_SECTION_TARGET_COUNTS[sec];
    const approvedEligibleCount = chaps.reduce(
      (s, c) => s + c.approvedEligibleCount,
      0
    );
    const totalQuestionCount = chaps.reduce((s, c) => s + c.totalQuestionCount, 0);
    return {
      section: sec,
      label: SECTION_LABELS[sec],
      requiredWeight,
      approvedEligibleCount,
      totalQuestionCount,
      readyForOfficialMock: chaps.every((c) => c.readyForOfficialMock),
      chapters: chaps,
    };
  });

  const duplicateGroups: DuplicateQuestionGroup[] = includeAdminAudit
    ? Array.from(hashBuckets.entries())
        .filter(([, rows]) => rows.length > 1)
        .map(([contentHash, rows]) => ({
          contentHash,
          count: rows.length,
          sampleQuestionIds: rows.map((r) => r.id),
          excerpt: rows[0]?.text ?? "",
        }))
    : [];

  return {
    pathwayId,
    sections,
    audit: {
      sectionsCount: sections.length,
      chaptersCount: ceeChapters.length,
      topicsCount,
      subtopicsCount,
      microConceptsCount,
      totalMicroNodes: nodes.length,
      blueprintTotalWeight,
      isOfficialMockReady:
        blueprintTotalWeight === 200 && underfilledChapters.length === 0,
      totalCeeQuestions,
      approvedEligibleQuestions,
      draftQuestions: includeAdminAudit ? draftQuestions : 0,
      unverifiedQuestions: includeAdminAudit ? unverifiedQuestions : 0,
      sampleExcludedQuestions: includeAdminAudit ? sampleExcludedQuestions : 0,
      unmappedChapterQuestions: includeAdminAudit ? unmappedChapterQuestions : 0,
      unmappedMicroConceptQuestions: includeAdminAudit
        ? unmappedMicroConceptQuestions
        : 0,
      numericalQuestions,
      pyqQuestions,
      coveredMicroConceptsCount,
      zeroQuestionMicroConcepts,
      underfilledChapters,
      flaggedOrganizationalNodes,
      duplicateGroups,
    },
  };
}
