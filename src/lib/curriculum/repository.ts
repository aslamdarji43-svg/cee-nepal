import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  SAMPLE_CHAPTERS,
  SAMPLE_LEVELS,
  SAMPLE_PATHWAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TOPICS,
} from "@/data/sample-curriculum";
import type {
  ChapterRecord,
  PathwayRecord,
  ProgramLevelRecord,
  StudentTopicProgressRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export interface CurriculumDataset {
  isLiveDatabase: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  progress: StudentTopicProgressRecord[];
}

export interface PathwaySummaryItem {
  pathway: PathwayRecord;
  subjectCount: number;
  chapterCount: number;
  topicCount: number;
  completedTopicCount: number;
  progressPercent: number;
}

export interface SubjectStats {
  subject: SubjectRecord;
  level: ProgramLevelRecord | null;
  chapterCount: number;
  topicCount: number;
  completedTopicCount: number;
  progressPercent: number;
}

export interface ChapterStats {
  chapter: ChapterRecord;
  topicCount: number;
  completedTopicCount: number;
  inProgressTopicCount: number;
  status: "not_started" | "in_progress" | "completed";
  progressPercent: number;
}

export interface ContinueLearningTarget {
  pathway: PathwayRecord;
  subject: SubjectRecord;
  chapter: ChapterRecord;
  topic: TopicRecord;
  status: "in_progress" | "completed" | "not_started";
  lastViewedAt: string | null;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function getFallbackDataset(): CurriculumDataset {
  return {
    isLiveDatabase: false,
    pathways: SAMPLE_PATHWAYS,
    levels: SAMPLE_LEVELS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    progress: [],
  };
}

/**
 * Loads curriculum from Supabase (respecting RLS) or falls back cleanly to
 * clearly labelled sample data when Supabase isn't configured or migrated yet.
 */
export async function loadCurriculumDataset(
  userId?: string | null
): Promise<CurriculumDataset> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getFallbackDataset();
  }

  const [pathwaysRes, levelsRes, subjectsRes, chaptersRes, topicsRes, progressRes] =
    await Promise.all([
      supabase.from("pathways").select("*").order("display_order", { ascending: true }),
      supabase.from("program_levels").select("*").order("display_order", { ascending: true }),
      supabase.from("subjects").select("*").order("display_order", { ascending: true }),
      supabase.from("chapters").select("*").order("display_order", { ascending: true }),
      supabase.from("topics").select("*").order("display_order", { ascending: true }),
      userId
        ? supabase
            .from("student_topic_progress")
            .select("*")
            .eq("user_id", userId)
            .order("last_viewed_at", { ascending: false })
        : Promise.resolve({ data: [] as StudentTopicProgressRecord[], error: null }),
    ]);

  if (
    pathwaysRes.error ||
    levelsRes.error ||
    subjectsRes.error ||
    chaptersRes.error ||
    topicsRes.error
  ) {
    // Graceful fallback if Milestone 3 SQL migration hasn't been applied yet
    return getFallbackDataset();
  }

  return {
    isLiveDatabase: true,
    pathways: (pathwaysRes.data ?? []) as PathwayRecord[],
    levels: (levelsRes.data ?? []) as ProgramLevelRecord[],
    subjects: (subjectsRes.data ?? []) as SubjectRecord[],
    chapters: (chaptersRes.data ?? []) as ChapterRecord[],
    topics: (topicsRes.data ?? []) as TopicRecord[],
    progress: (progressRes.data ?? []) as StudentTopicProgressRecord[],
  };
}

export function buildPathwaySummaries(
  dataset: CurriculumDataset
): PathwaySummaryItem[] {
  const completedIds = new Set(
    dataset.progress
      .filter((p) => p.status === "completed")
      .map((p) => p.topic_id)
  );

  return dataset.pathways.map((pathway) => {
    const pathwaySubjects = dataset.subjects.filter(
      (s) => s.pathway_id === pathway.id
    );
    const subjectIds = new Set(pathwaySubjects.map((s) => s.id));
    const pathwayChapters = dataset.chapters.filter((c) =>
      subjectIds.has(c.subject_id)
    );
    const chapterIds = new Set(pathwayChapters.map((c) => c.id));
    const pathwayTopics = dataset.topics.filter((t) =>
      chapterIds.has(t.chapter_id)
    );

    const completedTopicCount = pathwayTopics.filter((t) =>
      completedIds.has(t.id)
    ).length;
    const topicCount = pathwayTopics.length;
    const progressPercent =
      topicCount > 0 ? Math.round((completedTopicCount / topicCount) * 100) : 0;

    return {
      pathway,
      subjectCount: pathwaySubjects.length,
      chapterCount: pathwayChapters.length,
      topicCount,
      completedTopicCount,
      progressPercent,
    };
  });
}

export function buildSubjectStatsForPathway(
  dataset: CurriculumDataset,
  pathwayId: string
): SubjectStats[] {
  const completedIds = new Set(
    dataset.progress
      .filter((p) => p.status === "completed")
      .map((p) => p.topic_id)
  );
  const levelMap = new Map(dataset.levels.map((l) => [l.id, l]));

  return dataset.subjects
    .filter((s) => s.pathway_id === pathwayId)
    .map((subject) => {
      const chapters = dataset.chapters.filter(
        (c) => c.subject_id === subject.id
      );
      const chapterIds = new Set(chapters.map((c) => c.id));
      const topics = dataset.topics.filter((t) => chapterIds.has(t.chapter_id));
      const completedTopicCount = topics.filter((t) =>
        completedIds.has(t.id)
      ).length;
      const topicCount = topics.length;

      return {
        subject,
        level: subject.level_id ? levelMap.get(subject.level_id) ?? null : null,
        chapterCount: chapters.length,
        topicCount,
        completedTopicCount,
        progressPercent:
          topicCount > 0
            ? Math.round((completedTopicCount / topicCount) * 100)
            : 0,
      };
    });
}

export function buildChapterStatsForSubject(
  dataset: CurriculumDataset,
  subjectId: string
): ChapterStats[] {
  const progressMap = new Map(dataset.progress.map((p) => [p.topic_id, p]));

  return dataset.chapters
    .filter((c) => c.subject_id === subjectId)
    .map((chapter) => {
      const topics = dataset.topics.filter((t) => t.chapter_id === chapter.id);
      const topicCount = topics.length;
      const completedTopicCount = topics.filter(
        (t) => progressMap.get(t.id)?.status === "completed"
      ).length;
      const inProgressTopicCount = topics.filter(
        (t) => progressMap.get(t.id)?.status === "in_progress"
      ).length;

      let status: "not_started" | "in_progress" | "completed" = "not_started";
      if (topicCount > 0 && completedTopicCount === topicCount) {
        status = "completed";
      } else if (completedTopicCount > 0 || inProgressTopicCount > 0) {
        status = "in_progress";
      }

      return {
        chapter,
        topicCount,
        completedTopicCount,
        inProgressTopicCount,
        status,
        progressPercent:
          topicCount > 0
            ? Math.round((completedTopicCount / topicCount) * 100)
            : 0,
      };
    });
}

export function findContinueLearningTarget(
  dataset: CurriculumDataset,
  pathwaySlug?: string
): ContinueLearningTarget | null {
  const pathway = pathwaySlug
    ? dataset.pathways.find((p) => p.slug === pathwaySlug)
    : undefined;

  // 1. Check most recently viewed topic in progress
  for (const item of dataset.progress) {
    if (pathway && item.pathway_id !== pathway.id) continue;
    const targetPathway = dataset.pathways.find((p) => p.id === item.pathway_id);
    const subject = dataset.subjects.find((s) => s.id === item.subject_id);
    const chapter = dataset.chapters.find((c) => c.id === item.chapter_id);
    const topic = dataset.topics.find((t) => t.id === item.topic_id);
    if (targetPathway && subject && chapter && topic) {
      return {
        pathway: targetPathway,
        subject,
        chapter,
        topic,
        status: item.status,
        lastViewedAt: item.last_viewed_at,
      };
    }
  }

  // 2. Fallback to the first available published topic in the target pathway
  const fallbackPathway = pathway ?? dataset.pathways[0];
  if (!fallbackPathway) return null;

  const subject = dataset.subjects.find(
    (s) => s.pathway_id === fallbackPathway.id
  );
  if (!subject) return null;

  const chapter = dataset.chapters.find((c) => c.subject_id === subject.id);
  if (!chapter) return null;

  const topic = dataset.topics.find((t) => t.chapter_id === chapter.id);
  if (!topic) return null;

  return {
    pathway: fallbackPathway,
    subject,
    chapter,
    topic,
    status: "not_started",
    lastViewedAt: null,
  };
}
