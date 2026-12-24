import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadStudentAnalyticsReport } from "@/lib/analytics/student";
import {
  calibrateAdaptiveDifficulty,
  type AdaptiveCalibrationResult,
} from "@/lib/learning/engines";
import type {
  AdaptiveLearningPlanRecord,
  ExamAttemptRecord,
} from "@/types/database";

export interface AdaptiveSubjectGap {
  subjectId: string;
  subjectTitle: string;
  questionsAttempted: number;
  accuracyPercent: number;
}

export interface AdaptiveChapterGap {
  chapterId: string;
  title: string;
  subjectTitle: string;
  questionsAttempted: number;
  accuracyPercent: number;
}

export interface AdaptiveWorkspacePayload {
  pathwayId: string | null;
  pathwayTitle: string;
  overallAccuracy: number;
  totalQuestionsAttempted: number;
  recentMockAveragePercent: number | null;
  unresolvedMistakesCount: number;
  forgottenCardsCount: number;
  calibration: AdaptiveCalibrationResult;
  weakSubjects: AdaptiveSubjectGap[];
  weakChapters: AdaptiveChapterGap[];
  allSubjects: Array<{ id: string; title: string }>;
  savedPlans: AdaptiveLearningPlanRecord[];
  recommendedDailyCount: number;
}

/**
 * Computes real-time knowledge gaps and calibrates adaptive difficulty using the
 * student's actual MCQ accuracy, mock exam scores, mistake notebook, and revision lapses.
 */
export async function loadAdaptiveWorkspaceData(
  userId: string,
  pathwaySlug: string
): Promise<AdaptiveWorkspacePayload> {
  const supabase = await createServerSupabaseClient();
  const report = await loadStudentAnalyticsReport(userId, pathwaySlug);

  if (!supabase) {
    const calibration = calibrateAdaptiveDifficulty({
      overallAccuracy: 0,
      totalQuestionsAttempted: 0,
      recentMockAveragePercent: null,
      unresolvedMistakesCount: 0,
    });
    return {
      pathwayId: report.pathway?.id ?? null,
      pathwayTitle: report.pathway?.title ?? "CEE / MECEE-BL",
      overallAccuracy: 0,
      totalQuestionsAttempted: 0,
      recentMockAveragePercent: null,
      unresolvedMistakesCount: 0,
      forgottenCardsCount: 0,
      calibration,
      weakSubjects: [],
      weakChapters: [],
      allSubjects: [],
      savedPlans: [],
      recommendedDailyCount: 15,
    };
  }

  const pathwayId = report.pathway?.id ?? null;

  const [mistakesRes, forgottenRes, mocksRes, plansRes, subjectsRes] =
    await Promise.all([
      supabase
        .from("mistake_notebook_entries")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .in("mastery_status", ["unresolved", "improving"]),
      supabase
        .from("revision_cards")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .or("is_forgotten_flag.eq.true,lapse_count.gt.0"),
      supabase
        .from("exam_attempts")
        .select("marks_obtained, max_marks, attempt_mode, submitted_at")
        .eq("user_id", userId)
        .in("status", ["submitted", "expired"])
        .in("attempt_mode", ["configured_exam", "cee_simulator"])
        .order("submitted_at", { ascending: false })
        .limit(5),
      supabase
        .from("adaptive_learning_plans")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(5),
      pathwayId
        ? supabase
            .from("subjects")
            .select("id, title")
            .eq("pathway_id", pathwayId)
            .eq("is_published", true)
            .order("display_order", { ascending: true })
        : supabase
            .from("subjects")
            .select("id, title")
            .eq("is_published", true)
            .order("display_order", { ascending: true }),
    ]);

  const recentMocks = (mocksRes.data ?? []) as Array<
    Pick<ExamAttemptRecord, "marks_obtained" | "max_marks">
  >;
  const recentMockAveragePercent =
    recentMocks.length > 0
      ? Math.round(
          recentMocks.reduce(
            (sum, m) =>
              sum +
              (m.max_marks > 0
                ? (Number(m.marks_obtained) / Number(m.max_marks)) * 100
                : 0),
            0
          ) / recentMocks.length
        )
      : null;

  const unresolvedMistakesCount = mistakesRes.count ?? 0;
  const forgottenCardsCount = forgottenRes.count ?? 0;

  const calibration = calibrateAdaptiveDifficulty({
    overallAccuracy: report.overview.overallAccuracyPercent,
    totalQuestionsAttempted: report.overview.totalQuestionsAttempted,
    recentMockAveragePercent,
    unresolvedMistakesCount,
  });

  const weakSubjects: AdaptiveSubjectGap[] = report.subjectAnalytics
    .filter((s) => s.questionsAttempted >= 3)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .map((s) => ({
      subjectId: s.subjectId,
      subjectTitle: s.subjectTitle,
      questionsAttempted: s.questionsAttempted,
      accuracyPercent: s.accuracyPercent,
    }));

  const weakChapters: AdaptiveChapterGap[] = report.chapterAnalytics
    .filter((c) => c.strength === "weak" || c.strength === "developing")
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .slice(0, 8)
    .map((c) => ({
      chapterId: c.id,
      title: c.title,
      subjectTitle: c.subjectTitle,
      questionsAttempted: c.questionsAttempted,
      accuracyPercent: c.accuracyPercent,
    }));

  const recommendedDailyCount =
    unresolvedMistakesCount >= 20 || report.overview.overallAccuracyPercent < 60
      ? 25
      : 15;

  return {
    pathwayId,
    pathwayTitle: report.pathway?.title ?? "CEE / MECEE-BL",
    overallAccuracy: report.overview.overallAccuracyPercent,
    totalQuestionsAttempted: report.overview.totalQuestionsAttempted,
    recentMockAveragePercent,
    unresolvedMistakesCount,
    forgottenCardsCount,
    calibration,
    weakSubjects,
    weakChapters,
    allSubjects: (subjectsRes.data ?? []) as Array<{ id: string; title: string }>,
    savedPlans: (plansRes.data ?? []) as AdaptiveLearningPlanRecord[],
    recommendedDailyCount,
  };
}
