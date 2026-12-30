import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  AdminActivityLogRecord,
  ExamAttemptRecord,
  LessonResourceRecord,
  QuestionRecord,
  StudentLessonProgressRecord,
  StudentProfile,
} from "@/types/database";

export interface AdminOverviewData {
  totalStudents: number;
  totalMaterials: number;
  totalQuestions: number;
  totalPublishedQuestions: number;
  totalDraftQuestions: number;
  totalUnverifiedQuestions: number;
  totalExams: number;
  totalLessons: number;
  totalPublishedLessons: number;
  totalSmartNotes: number;
  totalCeeVerifiedMcqs: number;
  totalAttempts: number;
  recentStudents: Pick<
    StudentProfile,
    "id" | "full_name" | "email" | "learning_pathway" | "is_suspended" | "created_at"
  >[];
  recentUploads: LessonResourceRecord[];
  recentAttempts: ExamAttemptRecord[];
  recentQuestions: QuestionRecord[];
  draftCounts: {
    pathways: number;
    subjects: number;
    chapters: number;
    topics: number;
    lessons: number;
    materials: number;
    questions: number;
    exams: number;
  };
  recentLogs: AdminActivityLogRecord[];
}

export interface AdminStudentsPayload {
  students: StudentProfile[];
  lessonProgress: StudentLessonProgressRecord[];
  attempts: ExamAttemptRecord[];
  publishedLessonCountByPathway: Record<string, number>;
}

export async function loadAdminOverviewData(): Promise<AdminOverviewData> {
  const empty: AdminOverviewData = {
    totalStudents: 0,
    totalMaterials: 0,
    totalQuestions: 0,
    totalPublishedQuestions: 0,
    totalDraftQuestions: 0,
    totalUnverifiedQuestions: 0,
    totalExams: 0,
    totalLessons: 0,
    totalPublishedLessons: 0,
    totalSmartNotes: 0,
    totalCeeVerifiedMcqs: 0,
    totalAttempts: 0,
    recentStudents: [],
    recentUploads: [],
    recentAttempts: [],
    recentQuestions: [],
    draftCounts: {
      pathways: 0,
      subjects: 0,
      chapters: 0,
      topics: 0,
      lessons: 0,
      materials: 0,
      questions: 0,
      exams: 0,
    },
    recentLogs: [],
  };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return empty;

  const [
    studentsCountRes,
    materialsCountRes,
    totalQCountRes,
    publishedQCountRes,
    unverifiedQCountRes,
    examsCountRes,
    lessonsCountRes,
    publishedLessonsCountRes,
    smartNotesCountRes,
    platformCountsRes,
    attemptsCountRes,
    recentStudentsRes,
    recentUploadsRes,
    recentAttemptsRes,
    recentQuestionsRes,
    draftPathwaysRes,
    draftSubjectsRes,
    draftChaptersRes,
    draftTopicsRes,
    draftLessonsRes,
    draftMaterialsRes,
    draftQuestionsRes,
    draftExamsRes,
    logsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "student"),
    supabase.from("lesson_resources").select("id", { count: "exact", head: true }),
    supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("is_archived", false),
    supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true)
      .eq("is_archived", false),
    supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("is_verified", false)
      .eq("is_archived", false),
    supabase.from("exams").select("id", { count: "exact", head: true }),
    supabase.from("lessons").select("id", { count: "exact", head: true }),
    supabase
      .from("lessons")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase
      .from("chapter_smart_notes")
      .select("id", { count: "exact", head: true })
      .eq("is_published", true),
    supabase.rpc("get_platform_curriculum_counts"),
    supabase.from("exam_attempts").select("id", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("id, full_name, email, learning_pathway, is_suspended, created_at")
      .eq("role", "student")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("lesson_resources")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("exam_attempts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("questions")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("pathways")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("subjects")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("chapters")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("topics")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("lessons")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("lesson_resources")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false)
      .eq("is_archived", false),
    supabase
      .from("exams")
      .select("id", { count: "exact", head: true })
      .eq("is_published", false),
    supabase
      .from("admin_activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const platformRow = Array.isArray(platformCountsRes.data)
    ? platformCountsRes.data[0]
    : platformCountsRes.data;

  return {
    totalStudents: studentsCountRes.count ?? 0,
    totalMaterials: materialsCountRes.count ?? 0,
    totalQuestions: totalQCountRes.count ?? 0,
    totalPublishedQuestions: publishedQCountRes.count ?? 0,
    totalDraftQuestions: draftQuestionsRes.count ?? 0,
    totalUnverifiedQuestions: unverifiedQCountRes.count ?? 0,
    totalExams: examsCountRes.count ?? 0,
    totalLessons: lessonsCountRes.count ?? 0,
    totalPublishedLessons:
      Number(platformRow?.platform_lessons ?? publishedLessonsCountRes.count ?? 0),
    totalSmartNotes:
      Number(platformRow?.published_smart_notes ?? smartNotesCountRes.count ?? 0),
    totalCeeVerifiedMcqs: Number(platformRow?.cee_verified_mcqs ?? 0),
    totalAttempts: attemptsCountRes.count ?? 0,
    recentStudents: (recentStudentsRes.data ?? []) as AdminOverviewData["recentStudents"],
    recentUploads: (recentUploadsRes.data ?? []) as LessonResourceRecord[],
    recentAttempts: (recentAttemptsRes.data ?? []) as ExamAttemptRecord[],
    recentQuestions: (recentQuestionsRes.data ?? []) as QuestionRecord[],
    draftCounts: {
      pathways: draftPathwaysRes.count ?? 0,
      subjects: draftSubjectsRes.count ?? 0,
      chapters: draftChaptersRes.count ?? 0,
      topics: draftTopicsRes.count ?? 0,
      lessons: draftLessonsRes.count ?? 0,
      materials: draftMaterialsRes.count ?? 0,
      questions: draftQuestionsRes.count ?? 0,
      exams: draftExamsRes.count ?? 0,
    },
    recentLogs: !logsRes.error
      ? ((logsRes.data ?? []) as AdminActivityLogRecord[])
      : [],
  };
}

export async function loadAdminStudentsData(): Promise<AdminStudentsPayload> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      students: [],
      lessonProgress: [],
      attempts: [],
      publishedLessonCountByPathway: {},
    };
  }

  const [studentsRes, progressRes, attemptsRes, pathwaysRes, subjectsRes, chaptersRes, topicsRes, lessonsRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select(
          "id, full_name, email, avatar_url, learning_pathway, role, is_suspended, suspended_at, suspension_reason, created_at, updated_at"
        )
        .eq("role", "student")
        .order("created_at", { ascending: false }),
      supabase
        .from("student_lesson_progress")
        .select("*")
        .eq("status", "completed"),
      supabase
        .from("exam_attempts")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("pathways").select("id, slug").eq("is_published", true),
      supabase.from("subjects").select("id, pathway_id").eq("is_published", true),
      supabase.from("chapters").select("id, subject_id").eq("is_published", true),
      supabase.from("topics").select("id, chapter_id").eq("is_published", true),
      supabase.from("lessons").select("id, topic_id").eq("is_published", true),
    ]);

  const subjectToPathway = new Map(
    (subjectsRes.data ?? []).map((s) => [s.id as string, s.pathway_id as string])
  );
  const chapterToPathway = new Map(
    (chaptersRes.data ?? []).map((c) => [
      c.id as string,
      subjectToPathway.get(c.subject_id as string) ?? "",
    ])
  );
  const topicToPathway = new Map(
    (topicsRes.data ?? []).map((t) => [
      t.id as string,
      chapterToPathway.get(t.chapter_id as string) ?? "",
    ])
  );
  const pathwayIdToSlug = new Map(
    (pathwaysRes.data ?? []).map((p) => [p.id as string, p.slug as string])
  );

  const countBySlug: Record<string, number> = {};
  for (const lesson of lessonsRes.data ?? []) {
    const pId = topicToPathway.get(lesson.topic_id as string);
    const slug = pId ? pathwayIdToSlug.get(pId) : undefined;
    if (slug) {
      countBySlug[slug] = (countBySlug[slug] ?? 0) + 1;
    }
  }

  return {
    students: (studentsRes.data ?? []) as StudentProfile[],
    lessonProgress: !progressRes.error
      ? ((progressRes.data ?? []) as StudentLessonProgressRecord[])
      : [],
    attempts: !attemptsRes.error
      ? ((attemptsRes.data ?? []) as ExamAttemptRecord[])
      : [],
    publishedLessonCountByPathway: countBySlug,
  };
}

export async function loadAdminResourceCounts(): Promise<LessonResourceRecord[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];
  const { data } = await supabase.from("lesson_resources").select("*");
  return (data ?? []) as LessonResourceRecord[];
}
