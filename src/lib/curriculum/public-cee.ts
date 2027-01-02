import { cacheLife, cacheTag } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { getCanonicalMecStats } from "@/data/mec-syllabus";
import {
  normalizeChapterSmartNoteRow,
  normalizeSmartNoteSectionRow,
} from "@/lib/learning/smart-notes-validator";
import type {
  ChapterSmartNoteRecord,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";
import type { LearningPathwayId } from "@/types/database";

export interface CeePublicSubjectOverview {
  key: "physics" | "chemistry" | "botany" | "zoology" | "mat";
  title: string;
  description: string;
  chaptersCount: number;
  mcqCount: number;
  href: string;
}

export interface CeePublicHomepageData {
  totalPublishedMcqs: number;
  totalCeeChapters: number;
  totalSubjectsDisplayed: number;
  subjects: CeePublicSubjectOverview[];
}

function getFallbackCeeHomepageStats(): CeePublicHomepageData {
  const canonical = getCanonicalMecStats();
  return {
    totalPublishedMcqs: 0,
    totalCeeChapters: canonical.totalChapters,
    totalSubjectsDisplayed: 5,
    subjects: [
      {
        key: "physics",
        title: "Physics",
        description:
          "Mechanics, optics, thermodynamics, electrodynamics, and modern physics numericals aligned to CEE weightage.",
        chaptersCount: canonical.sectionChapterCounts.Physics,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "chemistry",
        title: "Chemistry",
        description:
          "Physical chemistry numericals, inorganic periodicity, and high-yield organic reaction mechanisms.",
        chaptersCount: canonical.sectionChapterCounts.Chemistry,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "botany",
        title: "Botany",
        description:
          "Cell biology, genetics, biodiversity, plant anatomy, physiology, and applied botany.",
        chaptersCount: canonical.sectionChapterCounts.Botany,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "zoology",
        title: "Zoology",
        description:
          "Human physiology, animal classification, evolutionary biology, tissues, and immunology.",
        chaptersCount: canonical.sectionChapterCounts.Zoology,
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
      {
        key: "mat",
        title: "Mental Ability Test (MAT)",
        description:
          "Verbal reasoning, quantitative aptitude, spatial puzzles, and timed CEE analytical drills.",
        chaptersCount: canonical.sectionChapterCounts["Mental Agility Test (MAT)"],
        mcqCount: 0,
        href: "/pathways/cee-mecee-bl",
      },
    ],
  };
}

export async function loadCeeHomepageStats(): Promise<CeePublicHomepageData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum", "questions", "cee-homepage");

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return getFallbackCeeHomepageStats();
  }

  const { data: ceePathway } = await supabase
    .from("pathways")
    .select("id")
    .eq("slug", "cee-mecee-bl")
    .eq("is_published", true)
    .maybeSingle<{ id: string }>();

  if (!ceePathway) {
    return getFallbackCeeHomepageStats();
  }

  const [subjectsRes, countRowsRes] = await Promise.all([
    supabase
      .from("subjects")
      .select("id, slug")
      .eq("pathway_id", ceePathway.id)
      .eq("is_published", true),
    supabase.rpc("get_cee_public_subject_counts"),
  ]);

  const ceeSubjects = (subjectsRes.data ?? []) as { id: string; slug: string }[];
  const subjectIds = ceeSubjects.map((s) => s.id);
  const { data: ceeChaptersData } =
    subjectIds.length > 0
      ? await supabase
          .from("chapters")
          .select("id, slug, subject_id")
          .in("subject_id", subjectIds)
          .eq("is_published", true)
      : { data: [] };

  const ceeChapters = (ceeChaptersData ?? []) as {
    id: string;
    slug: string;
    subject_id: string;
  }[];

  const physicsSub = ceeSubjects.find((s) => s.slug === "physics");
  const chemSub = ceeSubjects.find((s) => s.slug === "chemistry");
  const bioSub = ceeSubjects.find((s) => s.slug === "biology");
  const matSub = ceeSubjects.find((s) => s.slug === "mat");

  const bioChapters = bioSub
    ? ceeChapters.filter((c) => c.subject_id === bioSub.id)
    : [];
  const botanyChapterIds = new Set(
    bioChapters
      .filter((c) => c.slug.startsWith("botany-"))
      .map((c) => c.id)
  );
  const zoologyChapterIds = new Set(
    bioChapters
      .filter((c) => c.slug.startsWith("zoology-"))
      .map((c) => c.id)
  );

  // Fetch aggregate-only published CEE MCQ counts via public-safe RPC
  const rows = (countRowsRes.data ?? []) as {
    subject_id: string;
    chapter_id: string | null;
    mcq_count: number | string;
  }[];

  let physicsMcqs = 0;
  let chemMcqs = 0;
  let botanyMcqs = 0;
  let zoologyMcqs = 0;
  let matMcqs = 0;
  let totalPublishedMcqs = 0;

  for (const row of rows) {
    const cnt = Number(row.mcq_count ?? 0);
    totalPublishedMcqs += cnt;
    if (physicsSub && row.subject_id === physicsSub.id) physicsMcqs += cnt;
    else if (chemSub && row.subject_id === chemSub.id) chemMcqs += cnt;
    else if (matSub && row.subject_id === matSub.id) matMcqs += cnt;
    else if (bioSub && row.subject_id === bioSub.id) {
      if (row.chapter_id && botanyChapterIds.has(row.chapter_id))
        botanyMcqs += cnt;
      else if (row.chapter_id && zoologyChapterIds.has(row.chapter_id))
        zoologyMcqs += cnt;
      else zoologyMcqs += cnt;
    }
  }

  const subjects: CeePublicSubjectOverview[] = [
    {
      key: "physics",
      title: "Physics",
      description:
        "Mechanics, optics, thermodynamics, electrodynamics, and modern physics numericals aligned to CEE weightage.",
      chaptersCount: physicsSub
        ? ceeChapters.filter((c) => c.subject_id === physicsSub.id).length
        : 0,
      mcqCount: physicsMcqs,
      href: physicsSub
        ? `/pathways/cee-mecee-bl/subjects/${physicsSub.id}`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "chemistry",
      title: "Chemistry",
      description:
        "Physical chemistry numericals, inorganic periodicity, and high-yield organic reaction mechanisms.",
      chaptersCount: chemSub
        ? ceeChapters.filter((c) => c.subject_id === chemSub.id).length
        : 0,
      mcqCount: chemMcqs,
      href: chemSub
        ? `/pathways/cee-mecee-bl/subjects/${chemSub.id}`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "botany",
      title: "Botany",
      description:
        "Cell biology, genetics, biodiversity, plant anatomy, physiology, and applied botany.",
      chaptersCount: botanyChapterIds.size,
      mcqCount: botanyMcqs,
      href: bioSub
        ? `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=botany`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "zoology",
      title: "Zoology",
      description:
        "Human physiology, animal classification, evolutionary biology, tissues, and immunology.",
      chaptersCount: zoologyChapterIds.size,
      mcqCount: zoologyMcqs,
      href: bioSub
        ? `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=zoology`
        : "/pathways/cee-mecee-bl",
    },
    {
      key: "mat",
      title: "Mental Ability Test",
      description:
        "Verbal reasoning, quantitative aptitude, spatial puzzles, and timed CEE analytical drills.",
      chaptersCount: matSub
        ? ceeChapters.filter((c) => c.subject_id === matSub.id).length
        : 0,
      mcqCount: matMcqs,
      href: matSub
        ? `/pathways/cee-mecee-bl/subjects/${matSub.id}`
        : "/pathways/cee-mecee-bl",
    },
  ];

  return {
    totalPublishedMcqs,
    totalCeeChapters: ceeChapters.length,
    totalSubjectsDisplayed: 5,
    subjects,
  };
}

export interface PublicContentVerificationStats {
  verifiedMcqs: number;
  verifiedPyqs: number;
  originalMcqs: number;
  publishedSmartNotes: number;
  publishedLessons: number;
  lastUpdatedAt: string | null;
}

export interface PlatformCurriculumCounts {
  ceeChapters: number;
  ceeTopics: number;
  ceeMicroConcepts: number;
  ceeLessons: number;
  platformLessons: number;
  publishedSmartNotes: number;
  ceeVerifiedMcqs: number;
  ceeVerifiedPyqs: number;
  ceeOriginalMcqs: number;
}

export async function loadPlatformCurriculumCounts(): Promise<PlatformCurriculumCounts> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cee-homepage", "curriculum", "questions");

  const canonical = getCanonicalMecStats();
  const fallback: PlatformCurriculumCounts = {
    ceeChapters: canonical.totalChapters,
    ceeTopics: 0,
    ceeMicroConcepts: canonical.totalMicroConcepts,
    ceeLessons: 0,
    platformLessons: 0,
    publishedSmartNotes: 0,
    ceeVerifiedMcqs: 0,
    ceeVerifiedPyqs: 0,
    ceeOriginalMcqs: 0,
  };

  const supabase = createPublicSupabaseClient();
  if (!supabase) return fallback;

  const { data } = await supabase.rpc("get_platform_curriculum_counts");
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return fallback;

  return {
    ceeChapters: Number(row.cee_chapters ?? canonical.totalChapters),
    ceeTopics: Number(row.cee_topics ?? 0),
    ceeMicroConcepts: Number(row.cee_micro_concepts ?? canonical.totalMicroConcepts),
    ceeLessons: Number(row.cee_lessons ?? 0),
    platformLessons: Number(row.platform_lessons ?? 0),
    publishedSmartNotes: Number(row.published_smart_notes ?? 0),
    ceeVerifiedMcqs: Number(row.cee_verified_mcqs ?? 0),
    ceeVerifiedPyqs: Number(row.cee_verified_pyqs ?? 0),
    ceeOriginalMcqs: Number(row.cee_original_mcqs ?? 0),
  };
}

export async function loadCeeChapterMcqCounts(): Promise<Record<string, number>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum", "questions", "cee-homepage");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return {};

  const { data } = await supabase.rpc("get_cee_public_subject_counts");
  const out: Record<string, number> = {};
  for (const row of (data ?? []) as Array<{
    chapter_id: string | null;
    mcq_count: number | string;
  }>) {
    if (!row.chapter_id) continue;
    out[String(row.chapter_id)] =
      (out[String(row.chapter_id)] ?? 0) + Number(row.mcq_count ?? 0);
  }
  return out;
}

export interface PublicTestimonialItem {
  id: string;
  displayName: string;
  pathway: LearningPathwayId;
  targetBatch: string;
  quote: string;
  rating: number;
  isFeatured: boolean;
  createdAt: string;
}

export interface PublicHomepageTrustData {
  verificationStats: PublicContentVerificationStats;
  testimonials: PublicTestimonialItem[];
}

export async function loadPublicHomepageTrustData(): Promise<PublicHomepageTrustData> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cee-homepage", "testimonials", "questions");

  const fallbackStats: PublicContentVerificationStats = {
    verifiedMcqs: 0,
    verifiedPyqs: 0,
    originalMcqs: 0,
    publishedSmartNotes: 0,
    publishedLessons: 0,
    lastUpdatedAt: null,
  };

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return { verificationStats: fallbackStats, testimonials: [] };
  }

  const [statsRes, testimonialsRes] = await Promise.all([
    supabase.rpc("get_public_content_verification_stats"),
    supabase
      .from("student_testimonials")
      .select(
        "id, display_name, pathway, target_batch, quote, rating, is_featured, created_at"
      )
      .eq("status", "approved")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const rawStat = Array.isArray(statsRes.data) ? statsRes.data[0] : statsRes.data;
  const verificationStats: PublicContentVerificationStats = rawStat
    ? {
        verifiedMcqs: Number(rawStat.verified_mcqs ?? 0),
        verifiedPyqs: Number(rawStat.verified_pyqs ?? 0),
        originalMcqs: Number(rawStat.original_mcqs ?? 0),
        publishedSmartNotes: Number(rawStat.published_smart_notes ?? 0),
        publishedLessons: Number(rawStat.published_lessons ?? 0),
        lastUpdatedAt: rawStat.last_updated_at
          ? String(rawStat.last_updated_at)
          : null,
      }
    : fallbackStats;

  const testimonials: PublicTestimonialItem[] = (testimonialsRes.data ?? []).map(
    (row) => ({
      id: String(row.id),
      displayName: String(row.display_name),
      pathway: (row.pathway as LearningPathwayId) ?? "cee-mecee-bl",
      targetBatch: String(row.target_batch ?? ""),
      quote: String(row.quote),
      rating: Number(row.rating ?? 5),
      isFeatured: Boolean(row.is_featured),
      createdAt: String(row.created_at),
    })
  );

  return { verificationStats, testimonials };
}

export interface PublicSampleMcqOption {
  option_label: "A" | "B" | "C" | "D";
  option_text: string;
}

export interface PublicSampleMcqItem {
  id: string;
  question_text: string;
  difficulty: "easy" | "medium" | "hard";
  source: string;
  source_year: number | null;
  cognitive_level: string;
  subject_title: string;
  chapter_title: string;
  mec_section: string;
  options: PublicSampleMcqOption[];
}

export interface FreeSampleLearningBundle {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  sampleLessonId: string | null;
  sampleLessonTitle: string | null;
  chapterNote: ChapterSmartNoteRecord | null;
  previewSections: SmartNoteSectionRecord[];
  totalChapterSections: number;
  sampleMcqs: PublicSampleMcqItem[];
}

export async function loadHeroSampleMcq(): Promise<PublicSampleMcqItem | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cee-sample", "questions");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase.rpc("get_public_sample_mcqs", { p_limit: 12 });
  const rows = (data ?? []) as Array<Record<string, unknown>>;
  if (rows.length === 0) return null;

  const preferred =
    rows.find((r) => String(r.id) === "1b405766-19de-4183-8dbd-4c8f4fdd8269") ??
    rows[0];

  return {
    id: String(preferred.id),
    question_text: String(preferred.question_text),
    difficulty:
      preferred.difficulty === "easy" || preferred.difficulty === "hard"
        ? preferred.difficulty
        : "medium",
    source: String(preferred.source ?? ""),
    source_year:
      preferred.source_year === null ? null : Number(preferred.source_year),
    cognitive_level: String(preferred.cognitive_level ?? "understanding"),
    subject_title: String(preferred.subject_title ?? "Botany"),
    chapter_title: String(preferred.chapter_title ?? "Cell Biology"),
    mec_section: String(preferred.mec_section ?? "CEE"),
    options: Array.isArray(preferred.options)
      ? (preferred.options as PublicSampleMcqOption[])
      : [],
  };
}

export async function loadFreeSampleLearningBundle(): Promise<FreeSampleLearningBundle> {
  "use cache";
  cacheLife("minutes");
  cacheTag("cee-sample", "questions");

  const empty: FreeSampleLearningBundle = {
    chapterId: "01fc2b68-d1fa-4078-adca-d947cc931640",
    chapterSlug: "botany-cell-biology",
    chapterTitle: "Cell – The Basic Unit of Life",
    sampleLessonId: "4ded6a5b-bbda-4f34-8778-d7bf1e871cf5",
    sampleLessonTitle: "Cell – The Basic Unit of Life",
    chapterNote: null,
    previewSections: [],
    totalChapterSections: 0,
    sampleMcqs: [],
  };

  const supabase = createPublicSupabaseClient();
  if (!supabase) return empty;

  const [lessonRes, mcqsRes] = await Promise.all([
    supabase
      .from("lessons")
      .select("id, title, structured_content")
      .eq("is_free_sample", true)
      .eq("is_published", true)
      .limit(1)
      .maybeSingle(),
    supabase.rpc("get_public_sample_mcqs", { p_limit: 8 }),
  ]);

  let chapterNote: ChapterSmartNoteRecord | null = null;
  let allSections: SmartNoteSectionRecord[] = [];

  const structuredRaw =
    lessonRes.data &&
    typeof lessonRes.data.structured_content === "object" &&
    lessonRes.data.structured_content !== null
      ? (lessonRes.data.structured_content as Record<string, unknown>)
      : null;

  if (structuredRaw && Array.isArray(structuredRaw.sections)) {
    chapterNote = normalizeChapterSmartNoteRow({
      id: lessonRes.data?.id ?? empty.sampleLessonId,
      chapter_id: empty.chapterId,
      pathway_id: "",
      subject_id: "",
      mec_section: "botany",
      title: structuredRaw.title ?? lessonRes.data?.title ?? empty.chapterTitle,
      summary_intro: structuredRaw.summary_intro ?? "",
      learning_objectives: structuredRaw.learning_objectives ?? [],
      importance_note: structuredRaw.importance_note ?? null,
      estimated_reading_minutes: structuredRaw.estimated_reading_minutes ?? 28,
      one_page_revision: structuredRaw.one_page_revision ?? {},
      is_official_mec_aligned: true,
      review_status: "published",
      coverage_status: "published",
      is_published: true,
    });

    allSections = (structuredRaw.sections as Array<Record<string, unknown>>).map(
      (sec, idx) =>
        normalizeSmartNoteSectionRow({
          ...sec,
          chapter_id: empty.chapterId,
          display_order: sec.display_order ?? idx + 1,
          is_published: true,
        })
    );
  } else {
    const [noteRes, sectionsRes] = await Promise.all([
      supabase
        .from("chapter_smart_notes")
        .select("*")
        .eq("chapter_id", empty.chapterId)
        .eq("is_published", true)
        .maybeSingle(),
      supabase
        .from("smart_note_sections")
        .select("*")
        .eq("chapter_id", empty.chapterId)
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
    ]);

    chapterNote = noteRes.data
      ? normalizeChapterSmartNoteRow(noteRes.data as Record<string, unknown>)
      : null;
    allSections = (sectionsRes.data ?? []).map((row) =>
      normalizeSmartNoteSectionRow(row as Record<string, unknown>)
    );
  }

  // Show Sections 1–4 (includes Introduction, Types of Cells, Plant vs Animal, & all 13 Organelles + 7 SVG diagrams)
  // while keeping Sections 5–8 (Comparisons, Glossary, 30 Exam Facts, 15 Traps, 10 Tricks) for free registered accounts.
  const previewSections = allSections.slice(0, 4);

  const sampleMcqs: PublicSampleMcqItem[] = (
    (mcqsRes.data ?? []) as Array<Record<string, unknown>>
  ).map((row) => ({
    id: String(row.id),
    question_text: String(row.question_text),
    difficulty:
      row.difficulty === "easy" || row.difficulty === "hard"
        ? row.difficulty
        : "medium",
    source: String(row.source ?? ""),
    source_year: row.source_year === null ? null : Number(row.source_year),
    cognitive_level: String(row.cognitive_level ?? "understanding"),
    subject_title: String(row.subject_title ?? "CEE Science"),
    chapter_title: String(row.chapter_title ?? "Sample Chapter"),
    mec_section: String(row.mec_section ?? "CEE"),
    options: Array.isArray(row.options)
      ? (row.options as PublicSampleMcqOption[])
      : [],
  }));

  return {
    chapterId: empty.chapterId,
    chapterSlug: empty.chapterSlug,
    chapterTitle: empty.chapterTitle,
    sampleLessonId: lessonRes.data?.id ? String(lessonRes.data.id) : empty.sampleLessonId,
    sampleLessonTitle: lessonRes.data?.title
      ? String(lessonRes.data.title)
      : empty.sampleLessonTitle,
    chapterNote,
    previewSections,
    totalChapterSections: allSections.length,
    sampleMcqs,
  };
}
