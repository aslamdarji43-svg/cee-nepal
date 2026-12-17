import type { OptionLabel } from "@/types/database";

export interface ScoringInputItem {
  selectedLabel: OptionLabel | null;
  correctLabel: OptionLabel;
}

export interface ScoringSummary {
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  marksObtained: number;
  maxMarks: number;
  accuracyPercent: number;
}

/**
 * Pure reference implementation matching PostgreSQL `finalize_exam_attempt`.
 */
export function calculateExamScore(
  items: ScoringInputItem[],
  marksPerCorrect: number,
  negativeMarksPerWrong: number
): ScoringSummary {
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let marksObtained = 0;

  for (const item of items) {
    if (!item.selectedLabel) {
      unansweredCount += 1;
    } else if (item.selectedLabel === item.correctLabel) {
      correctCount += 1;
      marksObtained += marksPerCorrect;
    } else {
      incorrectCount += 1;
      marksObtained -= negativeMarksPerWrong;
    }
  }

  const totalQuestions = items.length;
  const maxMarks = Number((totalQuestions * marksPerCorrect).toFixed(2));
  const roundedMarks = Number(marksObtained.toFixed(2));
  const accuracyPercent =
    totalQuestions > 0
      ? Number(((correctCount / totalQuestions) * 100).toFixed(2))
      : 0;

  return {
    totalQuestions,
    correctCount,
    incorrectCount,
    unansweredCount,
    marksObtained: roundedMarks,
    maxMarks,
    accuracyPercent,
  };
}

/**
 * Fisher-Yates shuffle returning up to `limit` unique items without duplicates.
 */
export function pickUniqueRandomItems<T>(items: T[], limit: number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.max(0, Math.min(limit, copy.length)));
}
