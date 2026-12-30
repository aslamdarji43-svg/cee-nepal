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

    const [
      curriculum,
      microConceptsRes,
      attemptsRes,
      revCardsRes,
      revLogsRes,
    ] = await Promise.all([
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
      supabase
        .from("revision_cards")
        .select("interval_stage")
        .eq("user_id", userId),
      supabase
        .from("revision_review_logs")
        .select("recall_correct")
        .eq("user_id", userId)
        .limit(500),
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
    const questions: Array<{
      id: string;
      pathway_id: string;
      subject_id: string;
      chapter_id: string | null;
      topic_id: string | null;
      micro_concept_id: string | null;
      source: string | null;
      source_year: number | null;
      question_style: string | null;
    }> = [];

    if (attemptIds.length > 0) {
      const { data: answerRows } = await supabase
        .from("attempt_answers")
        .select("*")
        .in("attempt_id", attemptIds);
      answers = (answerRows ?? []) as AttemptAnswerRecord[];

      const qIds = Array.from(new Set(answers.map((a) => a.question_id)));
      for (let i = 0; i < qIds.length; i += 200) {
        const chunk = qIds.slice(i, i + 200);
        const { data: qRows } = await supabase
          .from("questions")
          .select(
            "id, pathway_id, subject_id, chapter_id, topic_id, micro_concept_id, source, source_year, question_style"
          )
          .in("id", chunk);
        if (qRows) questions.push(...(qRows as typeof questions));
      }
    }

    const revLogs = (revLogsRes.data ?? []) as Array<{ recall_correct: boolean }>;
    const reviewsCount = revLogs.length;
    const recallAccuracyPercent =
      reviewsCount > 0
        ? Number(
            (
              (revLogs.filter((r) => r.recall_correct).length / reviewsCount) *
              100
            ).toFixed(1)
          )
        : null;
    const masteredCount = (
      (revCardsRes.data ?? []) as Array<{ interval_stage: string }>
    ).filter((c) => c.interval_stage === "MASTERED").length;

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
      revisionStats: {
        reviewsCount,
        recallAccuracyPercent,
        masteredCount,
      },
      referenceNowMs: Date.now(),
    });
  }
);

export async function loadStudentAnalyticsReport(
  userId: string,
  pathwaySlug: string
): Promise<StudentAnalyticsReport> {
  return loadAnalyticsForRequest(userId, pathwaySlug);
}
