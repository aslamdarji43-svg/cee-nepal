import { cache } from "react";
import { cacheLife, cacheTag } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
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
  StructuredLessonContent,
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
  key?: string;
  href?: string;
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

interface PublicCurriculumCatalog {
  isLiveDatabase: boolean;
  hasLessonsSchema: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
}

async function loadCachedPublishedCatalog(): Promise<PublicCurriculumCatalog> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum", "lessons");

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    const fb = getFallbackDataset();
    return {
      isLiveDatabase: fb.isLiveDatabase,
      hasLessonsSchema: fb.hasLessonsSchema,
      pathways: fb.pathways,
      levels: fb.levels,
      subjects: fb.subjects,
      chapters: fb.chapters,
      topics: fb.topics,
      lessons: fb.lessons,
    };
  }

  const [
    pathwaysRes,
    levelsRes,
    subjectsRes,
    chaptersRes,
    topicsRes,
    lessonsRes,
  ] = await Promise.all([
    supabase
      .from("pathways")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("program_levels")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("subjects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("chapters")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("topics")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("lessons")
      .select(
        "id, topic_id, slug, title, description, video_url, duration_minutes, display_order, is_published, created_at, updated_at"
      )
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
  ]);

  if (
    pathwaysRes.error ||
    levelsRes.error ||
    subjectsRes.error ||
    chaptersRes.error ||
    topicsRes.error
  ) {
    const fb = getFallbackDataset();
    return {
      isLiveDatabase: fb.isLiveDatabase,
      hasLessonsSchema: fb.hasLessonsSchema,
      pathways: fb.pathways,
      levels: fb.levels,
      subjects: fb.subjects,
      chapters: fb.chapters,
      topics: fb.topics,
      lessons: fb.lessons,
    };
  }

  const hasLessonsSchema = !lessonsRes.error;
  const lessonMetadata = hasLessonsSchema
    ? ((lessonsRes.data ?? []) as Omit<LessonRecord, "written_content">[]).map(
        (l) => ({
          ...l,
          written_content: "",
        })
      )
    : [];

  return {
    isLiveDatabase: true,
    hasLessonsSchema,
    pathways: (pathwaysRes.data ?? []) as PathwayRecord[],
    levels: (levelsRes.data ?? []) as ProgramLevelRecord[],
    subjects: (subjectsRes.data ?? []) as SubjectRecord[],
    chapters: (chaptersRes.data ?? []) as ChapterRecord[],
    topics: (topicsRes.data ?? []) as TopicRecord[],
    lessons: lessonMetadata,
  };
}

/**
 * Fetches full written_content for a single lesson on demand when the student opens it,
 * avoiding downloading all 150 lesson bodies in catalog/navigation routes.
 */
export async function loadLessonWrittenContent(
  lessonId: string
): Promise<string | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("lessons")
    .select("written_content")
    .eq("id", lessonId)
    .maybeSingle<{ written_content: string }>();

  if (error || !data) return null;
  return data.written_content ?? "";
}

export interface LessonRichPayload {
  writtenContent: string;
  structuredContent: StructuredLessonContent | null;
  miniExam: {
    id: string;
    title: string;
    description: string | null;
    exam_type: string;
    total_questions: number;
    duration_minutes: number;
    marks_per_correct: number;
    negative_marks_per_wrong: number;
    max_marks: number;
  } | null;
  practiceQuestions: Array<{
    id: string;
    question_text: string;
    difficulty: "easy" | "medium" | "hard";
    source: string;
    source_year?: number | null;
    is_verified?: boolean;
    question_style?: string | null;
    options: Array<{
      option_label: "A" | "B" | "C" | "D";
      option_text: string;
    }>;
  }>;
  hasPublishedSmartNote: boolean;
}

export async function loadPublishedSmartNoteChapterSlugs(): Promise<
  Set<string>
> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return new Set();

  const { data, error } = await supabase
    .from("chapter_smart_notes")
    .select("chapters!inner(slug)")
    .eq("is_published", true);

  if (error || !data) return new Set();
  const slugs = new Set<string>();
  for (const row of data) {
    const ch = Array.isArray(row.chapters) ? row.chapters[0] : row.chapters;
    const slug = (ch as { slug?: string } | null)?.slug;
    if (slug) slugs.add(String(slug));
  }
  return slugs;
}

export async function loadLessonRichPayload({
  lessonId,
  chapterId,
  topicId,
  isAuthenticated,
}: {
  lessonId: string;
  chapterId: string;
  topicId: string;
  isAuthenticated: boolean;
}): Promise<LessonRichPayload> {
  const empty: LessonRichPayload = {
    writtenContent: "",
    structuredContent: null,
    miniExam: null,
    practiceQuestions: [],
    hasPublishedSmartNote: false,
  };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return empty;

  const [lessonRes, smartNoteRes] = await Promise.all([
    supabase
      .from("lessons")
      .select("written_content, structured_content, mini_exam_id")
      .eq("id", lessonId)
      .maybeSingle<{
        written_content: string | null;
        structured_content: StructuredLessonContent | null;
        mini_exam_id: string | null;
      }>(),
    supabase
      .from("chapter_smart_notes")
      .select("id")
      .eq("chapter_id", chapterId)
      .eq("is_published", true)
      .maybeSingle<{ id: string }>(),
  ]);

  const writtenContent = lessonRes.data?.written_content ?? "";
  const rawStructured = lessonRes.data?.structured_content ?? null;
  const structuredContent =
    rawStructured &&
    Array.isArray(rawStructured.sections) &&
    rawStructured.sections.length > 0
      ? rawStructured
      : null;
  const miniExamId = lessonRes.data?.mini_exam_id ?? null;

  let miniExam: LessonRichPayload["miniExam"] = null;
  let practiceQuestions: LessonRichPayload["practiceQuestions"] = [];

  if (isAuthenticated && structuredContent) {
    const [examRes, qRes] = await Promise.all([
      miniExamId
        ? supabase
            .from("exams")
            .select(
              "id, title, description, exam_type, total_questions, duration_minutes, marks_per_correct, negative_marks_per_wrong, max_marks"
            )
            .eq("id", miniExamId)
            .eq("is_published", true)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      supabase
        .from("questions")
        .select(
          "id, question_text, difficulty, source, source_year, is_verified, question_style, question_options(option_label, option_text, display_order)"
        )
        .eq("chapter_id", chapterId)
        .eq("is_published", true)
        .eq("is_verified", true)
        .eq("is_archived", false)
        .or(`topic_id.eq.${topicId},source.eq.Original CEE Nepal Botany Lesson Practice`)
        .order("created_at", { ascending: true })
        .limit(60),
    ]);

    if (examRes.data) {
      const e = examRes.data as Record<string, unknown>;
      miniExam = {
        id: String(e.id),
        title: String(e.title),
        description: e.description ? String(e.description) : null,
        exam_type: String(e.exam_type),
        total_questions: Number(e.total_questions ?? 10),
        duration_minutes: Number(e.duration_minutes ?? 10),
        marks_per_correct: Number(e.marks_per_correct ?? 1),
        negative_marks_per_wrong: Number(e.negative_marks_per_wrong ?? 0.25),
        max_marks: Number(e.max_marks ?? 10),
      };
    }

    const rawQuestions = (qRes.data ?? []) as Array<{
      id: string;
      question_text: string;
      difficulty: string;
      source: string | null;
      source_year?: number | null;
      is_verified?: boolean;
      question_style?: string | null;
      question_options: Array<{
        option_label: string;
        option_text: string;
        display_order: number;
      }> | null;
    }>;

    // Prioritize the dedicated lesson practice questions (e.g. 25 Original CEE Nepal Botany Lesson Practice MCQs)
    const originalLessonMcqs = rawQuestions.filter(
      (q) => q.source === "Original CEE Nepal Botany Lesson Practice"
    );
    const chosenPool =
      originalLessonMcqs.length > 0 ? originalLessonMcqs : rawQuestions;

    practiceQuestions = chosenPool.map((q) => ({
      id: String(q.id),
      question_text: String(q.question_text),
      difficulty:
        q.difficulty === "easy" || q.difficulty === "hard"
          ? q.difficulty
          : "medium",
      source: String(q.source ?? ""),
      source_year: q.source_year ?? null,
      is_verified: q.is_verified !== false,
      question_style: q.question_style ?? null,
      options: [...(q.question_options ?? [])]
        .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0))
        .map((opt) => ({
          option_label: (opt.option_label as "A" | "B" | "C" | "D") ?? "A",
          option_text: String(opt.option_text),
        })),
    }));
  }

  return {
    writtenContent,
    structuredContent,
    miniExam,
    practiceQuestions,
    hasPublishedSmartNote: Boolean(smartNoteRes.data),
  };
}

/**
 * Loads curriculum, lessons, resources, progress, and bookmarks from Supabase
 * (enforced by RLS), using cached public catalog for published curriculum trees
 * and React.cache for per-request deduplication.
 */
const loadCurriculumDatasetImpl = cache(
  async (
    userId: string,
    includeDrafts: boolean,
    includeLessonContent: boolean
  ): Promise<CurriculumDataset> => {
    if (!includeDrafts && !includeLessonContent && !userId) {
      const catalog = await loadCachedPublishedCatalog();
      return {
        ...catalog,
        lessonResources: [],
        progress: [],
        lessonProgress: [],
        bookmarks: [],
      };
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return getFallbackDataset();
    }

    if (!includeDrafts && !includeLessonContent) {
      const [
        catalog,
        resourcesRes,
        progressRes,
        lessonProgressRes,
        bookmarksRes,
      ] = await Promise.all([
        loadCachedPublishedCatalog(),
        supabase
          .from("lesson_resources")
          .select("*")
          .eq("is_published", true)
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

      return {
        ...catalog,
        hasLessonsSchema: catalog.hasLessonsSchema && !resourcesRes.error,
        lessonResources: !resourcesRes.error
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
        : Promise.resolve({
            data: [] as StudentTopicProgressRecord[],
            error: null,
          }),
      supabase.from("lessons").select("*").order("display_order", { ascending: true }),
      supabase.from("lesson_resources").select("*").order("display_order", { ascending: true }),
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
);

export async function loadCurriculumDataset(
  userId?: string | null,
  options?: { includeDrafts?: boolean; includeLessonContent?: boolean }
): Promise<CurriculumDataset> {
  return loadCurriculumDatasetImpl(
    userId ?? "",
    options?.includeDrafts === true,
    options?.includeLessonContent === true
  );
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

  const activePathway = dataset.pathways.find((p) => p.id === pathwayId);
  const baseSubjects = dataset.subjects.filter((s) => s.pathway_id === pathwayId);

  const computeForSlice = (
    subject: SubjectRecord,
    sliceChapters: ChapterRecord[],
    override?: { key: string; title: string; href: string }
  ): SubjectStats => {
    const chapterIds = new Set(sliceChapters.map((c) => c.id));
    const topics = dataset.topics.filter((t) => chapterIds.has(t.chapter_id));
    const topicIds = new Set(topics.map((t) => t.id));
    const lessons = dataset.lessons.filter((l) => topicIds.has(l.topic_id));

    const useLessons = lessons.length > 0;
    const totalUnits = useLessons ? lessons.length : topics.length;
    const completedCount = useLessons
      ? lessons.filter((l) => completedLessonIds.has(l.id)).length
      : topics.filter((t) => completedTopicIds.has(t.id)).length;

    return {
      key: override?.key ?? subject.slug,
      href:
        override?.href ??
        `/pathways/${activePathway?.slug ?? "cee-mecee-bl"}/subjects/${subject.id}`,
      subject: override ? { ...subject, title: override.title } : subject,
      level: subject.level_id ? levelMap.get(subject.level_id) ?? null : null,
      chapterCount: sliceChapters.length,
      topicCount: topics.length,
      lessonCount: lessons.length,
      completedCount,
      progressPercent:
        totalUnits > 0 ? Math.round((completedCount / totalUnits) * 100) : 0,
    };
  };

  if (activePathway?.slug === "cee-mecee-bl") {
    const orderedStats: SubjectStats[] = [];
    const physicsSub = baseSubjects.find((s) => s.slug === "physics");
    const chemSub = baseSubjects.find((s) => s.slug === "chemistry");
    const bioSub = baseSubjects.find((s) => s.slug === "biology");
    const matSub = baseSubjects.find((s) => s.slug === "mat");

    if (physicsSub) {
      orderedStats.push(
        computeForSlice(
          physicsSub,
          dataset.chapters.filter((c) => c.subject_id === physicsSub.id),
          {
            key: "physics",
            title: "Physics",
            href: `/pathways/cee-mecee-bl/subjects/${physicsSub.id}`,
          }
        )
      );
    }
    if (chemSub) {
      orderedStats.push(
        computeForSlice(
          chemSub,
          dataset.chapters.filter((c) => c.subject_id === chemSub.id),
          {
            key: "chemistry",
            title: "Chemistry",
            href: `/pathways/cee-mecee-bl/subjects/${chemSub.id}`,
          }
        )
      );
    }
    if (bioSub) {
      const bioChaps = dataset.chapters.filter((c) => c.subject_id === bioSub.id);
      orderedStats.push(
        computeForSlice(
          bioSub,
          bioChaps.filter((c) => c.slug.startsWith("botany-")),
          {
            key: "botany",
            title: "Botany",
            href: `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=botany`,
          }
        )
      );
      orderedStats.push(
        computeForSlice(
          bioSub,
          bioChaps.filter((c) => c.slug.startsWith("zoology-")),
          {
            key: "zoology",
            title: "Zoology",
            href: `/pathways/cee-mecee-bl/subjects/${bioSub.id}?branch=zoology`,
          }
        )
      );
    }
    if (matSub) {
      orderedStats.push(
        computeForSlice(
          matSub,
          dataset.chapters.filter((c) => c.subject_id === matSub.id),
          {
            key: "mat",
            title: "Mental Agility Test (MAT)",
            href: `/pathways/cee-mecee-bl/subjects/${matSub.id}`,
          }
        )
      );
    }
    if (orderedStats.length > 0) return orderedStats;
  }

  return baseSubjects.map((subject) =>
    computeForSlice(
      subject,
      dataset.chapters.filter((c) => c.subject_id === subject.id)
    )
  );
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
