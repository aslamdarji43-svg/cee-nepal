import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import {
  computeStudentAnalytics,
  type StudentAnalyticsReport,
} from "./compute";
import type {
  AttemptAnswerRecord,
  ExamAttemptRecord,
  QuestionRecord,
} from "@/types/database";

export * from "./compute";

const loadAnalyticsForRequest = cache(
  async (
    userId: string,
    pathwaySlug: string
  ): Promise<StudentAnalyticsReport> => {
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

    const [curriculum, microConceptsRes, attemptsRes] = await Promise.all([
      loadCurriculumDataset(userId),
      supabase
        .from("syllabus_micro_nodes")
        .select("id, title, chapter_id")
        .eq("node_level", "micro_concept")
        .eq("is_published", true),
      supabase
        .from("exam_attempts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: true }),
    ]);

    const activePathway =
      curriculum.pathways.find((p) => p.slug === pathwaySlug) ??
      curriculum.pathways[0] ??
      null;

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
      levels: curriculum.levels,
      subjects: curriculum.subjects,
      chapters: curriculum.chapters,
      topics: curriculum.topics,
      lessons: curriculum.lessons,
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
      lessonProgress: curriculum.lessonProgress,
    });
  }
);

export async function loadStudentAnalyticsReport(
  userId: string,
  pathwaySlug: string
): Promise<StudentAnalyticsReport> {
  return loadAnalyticsForRequest(userId, pathwaySlug);
}
