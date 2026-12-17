import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  SAMPLE_CHAPTERS,
  SAMPLE_LESSONS,
  SAMPLE_LESSON_RESOURCES,
  SAMPLE_LEVELS,
  SAMPLE_PATHWAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TOPICS,
} from "@/data/sample-curriculum";
import type {
  ChapterRecord,
  LessonBookmarkRecord,
  LessonRecord,
  LessonResourceRecord,
  PathwayRecord,
  ProgramLevelRecord,
  StudentLessonProgressRecord,
  StudentTopicProgressRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export interface CurriculumDataset {
  isLiveDatabase: boolean;
  hasLessonsSchema: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
  lessonResources: LessonResourceRecord[];
  progress: StudentTopicProgressRecord[];
  lessonProgress: StudentLessonProgressRecord[];
  bookmarks: LessonBookmarkRecord[];
}

export interface PathwaySummaryItem {
  pathway: PathwayRecord;
  subjectCount: number;
  chapterCount: number;
  topicCount: number;
  lessonCount: number;
  completedCount: number;
  totalProgressUnits: number;
  progressPercent: number;
}

export interface SubjectStats {
  subject: SubjectRecord;
  level: ProgramLevelRecord | null;
  chapterCount: number;
  topicCount: number;
  lessonCount: number;
  completedCount: number;
  progressPercent: number;
}

export interface ChapterStats {
  chapter: ChapterRecord;
  topicCount: number;
  lessonCount: number;
  completedCount: number;
  inProgressCount: number;
  status: "not_started" | "in_progress" | "completed";
  progressPercent: number;
}

export interface ContinueLearningTarget {
  pathway: PathwayRecord;
  subject: SubjectRecord;
  chapter: ChapterRecord;
  topic: TopicRecord;
  lesson: LessonRecord | null;
  status: "in_progress" | "completed" | "not_started";
  lastAccessedAt: string | null;
}

export interface BookmarkedLessonItem {
  bookmark: LessonBookmarkRecord;
  lesson: LessonRecord;
  topic: TopicRecord;
  chapter: ChapterRecord;
  subject: SubjectRecord;
  pathway: PathwayRecord;
  isCompleted: boolean;
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

function getFallbackDataset(): CurriculumDataset {
  return {
    isLiveDatabase: false,
    hasLessonsSchema: false,
    pathways: SAMPLE_PATHWAYS,
    levels: SAMPLE_LEVELS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    lessons: SAMPLE_LESSONS,
    lessonResources: SAMPLE_LESSON_RESOURCES,
    progress: [],
    lessonProgress: [],
    bookmarks: [],
  };
}

/**
 * Loads curriculum, lessons, resources, progress, and bookmarks from Supabase
 * (enforced by RLS), falling back cleanly if Supabase or migrations aren't applied yet.
 */
export async function loadCurriculumDataset(
  userId?: string | null
): Promise<CurriculumDataset> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return getFallbackDataset();
  }

  const [
    pathwaysRes,
    levelsRes,
    subjectsRes,
    chaptersRes,
    topicsRes,
    progressRes,
    lessonsRes,
    resourcesRes,
    lessonProgressRes,
    bookmarksRes,
  ] = await Promise.all([
    supabase
      .from("pathways")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("program_levels")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("subjects")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("chapters")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("topics")
      .select("*")
      .order("display_order", { ascending: true }),
    userId
      ? supabase
          .from("student_topic_progress")
          .select("*")
          .eq("user_id", userId)
          .order("last_viewed_at", { ascending: false })
      : Promise.resolve({
          data: [] as StudentTopicProgressRecord[],
          error: null,
        }),
    supabase
      .from("lessons")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("lesson_resources")
      .select("*")
      .order("display_order", { ascending: true }),
    userId
      ? supabase
          .from("student_lesson_progress")
          .select("*")
          .eq("user_id", userId)
          .order("last_accessed_at", { ascending: false })
      : Promise.resolve({
          data: [] as StudentLessonProgressRecord[],
          error: null,
        }),
    userId
      ? supabase
          .from("lesson_bookmarks")
          .select("*")
          .eq("user_id", userId)
          .order("created_at", { ascending: false })
      : Promise.resolve({
          data: [] as LessonBookmarkRecord[],
          error: null,
        }),
  ]);

  if (
    pathwaysRes.error ||
    levelsRes.error ||
    subjectsRes.error ||
    chaptersRes.error ||
    topicsRes.error
  ) {
    return getFallbackDataset();
  }

  const hasLessonsSchema = !lessonsRes.error && !resourcesRes.error;

  return {
    isLiveDatabase: true,
    hasLessonsSchema,
    pathways: (pathwaysRes.data ?? []) as PathwayRecord[],
    levels: (levelsRes.data ?? []) as ProgramLevelRecord[],
    subjects: (subjectsRes.data ?? []) as SubjectRecord[],
    chapters: (chaptersRes.data ?? []) as ChapterRecord[],
    topics: (topicsRes.data ?? []) as TopicRecord[],
    lessons: hasLessonsSchema
      ? ((lessonsRes.data ?? []) as LessonRecord[])
      : [],
    lessonResources: hasLessonsSchema
      ? ((resourcesRes.data ?? []) as LessonResourceRecord[])
      : [],
    progress: (progressRes.data ?? []) as StudentTopicProgressRecord[],
    lessonProgress: !lessonProgressRes.error
      ? ((lessonProgressRes.data ?? []) as StudentLessonProgressRecord[])
      : [],
    bookmarks: !bookmarksRes.error
      ? ((bookmarksRes.data ?? []) as LessonBookmarkRecord[])
      : [],
  };
}

export function buildPathwaySummaries(
  dataset: CurriculumDataset
): PathwaySummaryItem[] {
  const completedLessonIds = new Set(
    dataset.lessonProgress
      .filter((p) => p.status === "completed")
      .map((p) => p.lesson_id)
  );
  const completedTopicIds = new Set(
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
    const topicIds = new Set(pathwayTopics.map((t) => t.id));
    const pathwayLessons = dataset.lessons.filter((l) =>
      topicIds.has(l.topic_id)
    );

    const useLessons = pathwayLessons.length > 0;
    const totalProgressUnits = useLessons
      ? pathwayLessons.length
      : pathwayTopics.length;
    const completedCount = useLessons
      ? pathwayLessons.filter((l) => completedLessonIds.has(l.id)).length
      : pathwayTopics.filter((t) => completedTopicIds.has(t.id)).length;

    const progressPercent =
      totalProgressUnits > 0
        ? Math.round((completedCount / totalProgressUnits) * 100)
        : 0;

    return {
      pathway,
      subjectCount: pathwaySubjects.length,
      chapterCount: pathwayChapters.length,
      topicCount: pathwayTopics.length,
      lessonCount: pathwayLessons.length,
      completedCount,
      totalProgressUnits,
      progressPercent,
    };
  });
}

export function buildSubjectStatsForPathway(
  dataset: CurriculumDataset,
  pathwayId: string
): SubjectStats[] {
  const completedLessonIds = new Set(
    dataset.lessonProgress
      .filter((p) => p.status === "completed")
      .map((p) => p.lesson_id)
  );
  const completedTopicIds = new Set(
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
      const topicIds = new Set(topics.map((t) => t.id));
      const lessons = dataset.lessons.filter((l) => topicIds.has(l.topic_id));

      const useLessons = lessons.length > 0;
      const totalUnits = useLessons ? lessons.length : topics.length;
      const completedCount = useLessons
        ? lessons.filter((l) => completedLessonIds.has(l.id)).length
        : topics.filter((t) => completedTopicIds.has(t.id)).length;

      return {
        subject,
        level: subject.level_id ? levelMap.get(subject.level_id) ?? null : null,
        chapterCount: chapters.length,
        topicCount: topics.length,
        lessonCount: lessons.length,
        completedCount,
        progressPercent:
          totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0,
      };
    });
}

export function buildChapterStatsForSubject(
  dataset: CurriculumDataset,
  subjectId: string
): ChapterStats[] {
  const lessonProgressMap = new Map(
    dataset.lessonProgress.map((p) => [p.lesson_id, p])
  );
  const topicProgressMap = new Map(
    dataset.progress.map((p) => [p.topic_id, p])
  );

  return dataset.chapters
    .filter((c) => c.subject_id === subjectId)
    .map((chapter) => {
      const topics = dataset.topics.filter((t) => t.chapter_id === chapter.id);
      const topicIds = new Set(topics.map((t) => t.id));
      const lessons = dataset.lessons.filter((l) => topicIds.has(l.topic_id));

      const useLessons = lessons.length > 0;
      const totalUnits = useLessons ? lessons.length : topics.length;
      const completedCount = useLessons
        ? lessons.filter(
            (l) => lessonProgressMap.get(l.id)?.status === "completed"
          ).length
        : topics.filter(
            (t) => topicProgressMap.get(t.id)?.status === "completed"
          ).length;

      const inProgressCount = useLessons
        ? lessons.filter(
            (l) => lessonProgressMap.get(l.id)?.status === "in_progress"
          ).length
        : topics.filter(
            (t) => topicProgressMap.get(t.id)?.status === "in_progress"
          ).length;

      let status: "not_started" | "in_progress" | "completed" = "not_started";
      if (totalUnits > 0 && completedCount === totalUnits) {
        status = "completed";
      } else if (completedCount > 0 || inProgressCount > 0) {
        status = "in_progress";
      }

      return {
        chapter,
        topicCount: topics.length,
        lessonCount: lessons.length,
        completedCount,
        inProgressCount,
        status,
        progressPercent:
          totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0,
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

  // 1. Check most recently accessed lesson
  for (const item of dataset.lessonProgress) {
    if (pathway && item.pathway_id !== pathway.id) continue;
    const targetPathway = dataset.pathways.find(
      (p) => p.id === item.pathway_id
    );
    const subject = dataset.subjects.find((s) => s.id === item.subject_id);
    const chapter = dataset.chapters.find((c) => c.id === item.chapter_id);
    const topic = dataset.topics.find((t) => t.id === item.topic_id);
    const lesson = dataset.lessons.find((l) => l.id === item.lesson_id);
    if (targetPathway && subject && chapter && topic && lesson) {
      return {
        pathway: targetPathway,
        subject,
        chapter,
        topic,
        lesson,
        status: item.status,
        lastAccessedAt: item.last_accessed_at,
      };
    }
  }

  // 2. Fallback to most recently viewed topic
  for (const item of dataset.progress) {
    if (pathway && item.pathway_id !== pathway.id) continue;
    const targetPathway = dataset.pathways.find(
      (p) => p.id === item.pathway_id
    );
    const subject = dataset.subjects.find((s) => s.id === item.subject_id);
    const chapter = dataset.chapters.find((c) => c.id === item.chapter_id);
    const topic = dataset.topics.find((t) => t.id === item.topic_id);
    if (targetPathway && subject && chapter && topic) {
      const firstLesson =
        dataset.lessons.find((l) => l.topic_id === topic.id) ?? null;
      return {
        pathway: targetPathway,
        subject,
        chapter,
        topic,
        lesson: firstLesson,
        status: item.status,
        lastAccessedAt: item.last_viewed_at,
      };
    }
  }

  // 3. Fallback to first available lesson or topic in the pathway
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

  const firstLesson =
    dataset.lessons.find((l) => l.topic_id === topic.id) ?? null;

  return {
    pathway: fallbackPathway,
    subject,
    chapter,
    topic,
    lesson: firstLesson,
    status: "not_started",
    lastAccessedAt: null,
  };
}

export function getContinueLearningHref(target: ContinueLearningTarget): string {
  if (target.lesson) {
    return `/pathways/${target.pathway.slug}/lessons/${target.lesson.id}`;
  }
  return `/pathways/${target.pathway.slug}/topics/${target.topic.id}`;
}

export function buildBookmarkedLessons(
  dataset: CurriculumDataset
): BookmarkedLessonItem[] {
  const completedIds = new Set(
    dataset.lessonProgress
      .filter((p) => p.status === "completed")
      .map((p) => p.lesson_id)
  );

  const items: BookmarkedLessonItem[] = [];

  for (const bookmark of dataset.bookmarks) {
    const lesson = dataset.lessons.find((l) => l.id === bookmark.lesson_id);
    if (!lesson) continue;
    const topic = dataset.topics.find((t) => t.id === lesson.topic_id);
    if (!topic) continue;
    const chapter = dataset.chapters.find((c) => c.id === topic.chapter_id);
    if (!chapter) continue;
    const subject = dataset.subjects.find((s) => s.id === chapter.subject_id);
    if (!subject) continue;
    const pathway = dataset.pathways.find((p) => p.id === subject.pathway_id);
    if (!pathway) continue;

    items.push({
      bookmark,
      lesson,
      topic,
      chapter,
      subject,
      pathway,
      isCompleted: completedIds.has(lesson.id),
    });
  }

  return items;
}
