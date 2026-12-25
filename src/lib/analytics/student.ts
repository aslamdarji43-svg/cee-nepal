import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  computeStudentAnalytics,
  type StudentAnalyticsReport,
} from "./compute";
import type {
  AttemptAnswerRecord,
  ChapterRecord,
  ExamAttemptRecord,
  LessonRecord,
  PathwayRecord,
  ProgramLevelRecord,
  QuestionRecord,
  StudentLessonProgressRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export * from "./compute";

export async function loadStudentAnalyticsReport(
  userId: string,
  pathwaySlug: string
): Promise<StudentAnalyticsReport> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return computeStudentAnalytics({
      activePathway: null,
      levels: [],
      subjects: [],
      chapters: [],
      topics: [],
      lessons: [],
      attempts: [],
      answers: [],
      questions: [],
      microConcepts: [],
      lessonProgress: [],
    });
  }

  const [
    pathwaysRes,
    levelsRes,
    subjectsRes,
    chaptersRes,
    topicsRes,
    lessonsRes,
    attemptsRes,
    lessonProgressRes,
    microConceptsRes,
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
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: true }),
    supabase
      .from("student_lesson_progress")
      .select("*")
      .eq("user_id", userId)
      .order("last_accessed_at", { ascending: false }),
    supabase
      .from("syllabus_micro_nodes")
      .select("id, title, chapter_id")
      .eq("node_level", "micro_concept")
      .eq("is_published", true),
  ]);

  const pathways = (pathwaysRes.data ?? []) as PathwayRecord[];
  const activePathway =
    pathways.find((p) => p.slug === pathwaySlug) ?? pathways[0] ?? null;

  const attempts = !attemptsRes.error
    ? ((attemptsRes.data ?? []) as ExamAttemptRecord[])
    : [];
  const attemptIds = attempts.map((a) => a.id);

  let answers: AttemptAnswerRecord[] = [];
  let questions: Pick<
    QuestionRecord,
    | "id"
    | "pathway_id"
    | "subject_id"
    | "chapter_id"
    | "topic_id"
    | "micro_concept_id"
  >[] = [];

  if (attemptIds.length > 0) {
    const { data: answerRows } = await supabase
      .from("attempt_answers")
      .select("*")
      .in("attempt_id", attemptIds);
    answers = (answerRows ?? []) as AttemptAnswerRecord[];

    const qIds = Array.from(new Set(answers.map((a) => a.question_id)));
    if (qIds.length > 0) {
      const { data: qRows } = await supabase
        .from("questions")
        .select(
          "id, pathway_id, subject_id, chapter_id, topic_id, micro_concept_id"
        )
        .in("id", qIds);
      questions = (qRows ?? []) as typeof questions;
    }
  }

  return computeStudentAnalytics({
    activePathway,
    levels: (levelsRes.data ?? []) as ProgramLevelRecord[],
    subjects: (subjectsRes.data ?? []) as SubjectRecord[],
    chapters: (chaptersRes.data ?? []) as ChapterRecord[],
    topics: (topicsRes.data ?? []) as TopicRecord[],
    lessons: !lessonsRes.error ? ((lessonsRes.data ?? []) as LessonRecord[]) : [],
    attempts,
    answers,
    questions,
    microConcepts: !microConceptsRes.error
      ? ((microConceptsRes.data ?? []) as {
          id: string;
          title: string;
          chapter_id: string;
        }[])
      : [],
    lessonProgress: !lessonProgressRes.error
      ? ((lessonProgressRes.data ?? []) as StudentLessonProgressRecord[])
      : [],
  });
}
