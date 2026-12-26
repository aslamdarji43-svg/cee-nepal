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

export interface QuestionSourceClassification {
  kind: "official_pyq" | "adapted_pyq" | "verified_model" | "unverified_sample";
  label: string;
}

/**
 * Explicitly distinguishes Official PYQs (source + exam year), Adapted PYQs,
 * Original Model questions, and Unverified questions awaiting review.
 */
export function classifyQuestionSourceBadge(input: {
  source?: string | null;
  sourceYear?: number | null;
  isVerified?: boolean;
  questionStyle?: string | null;
}): QuestionSourceClassification {
  const src = (input.source ?? "").trim();
  const isVerified = input.isVerified !== false;
  const isAdapted = /\badapted\b/i.test(src);
  const isOriginalBrandSource =
    /\boriginal\b/i.test(src) || /\bcee\s+nepal\b/i.test(src);
  const isPyq =
    input.questionStyle === "pyq" ||
    Boolean(input.sourceYear) ||
    (!isOriginalBrandSource &&
      /\b(cee|mecee|iom|pahs|bpkihs|pyq)\b/i.test(src));

  if (!isVerified) {
    return {
      kind: "unverified_sample",
      label: src
        ? `Unverified (${src}) — Awaiting Review`
        : "Unverified — Awaiting Academic Review",
    };
  }

  if (isPyq) {
    if (isAdapted || !input.sourceYear) {
      return {
        kind: "adapted_pyq",
        label: src ? `Adapted PYQ • ${src}` : "Adapted PYQ",
      };
    }
    const yearSuffix = input.sourceYear ? ` ${input.sourceYear}` : "";
    const prefix = src ? src : "CEE / IOM PYQ";
    return {
      kind: "official_pyq",
      label: src.includes(String(input.sourceYear))
        ? `Official PYQ • ${prefix}`
        : `Official PYQ • ${prefix}${yearSuffix}`,
    };
  }

  return {
    kind: "verified_model",
    label: src ? `Model Question • ${src}` : "Original Model Question",
  };
}

export interface OmrRowState {
  questionNumber: number;
  selectedLabel: OptionLabel | null;
  doubleBubbleAttempts?: number;
  overwriteCount?: number;
}

export interface OmrMarkingAudit {
  answeredCount: number;
  unbubbledCount: number;
  skippedBetweenAnswered: number[];
  doubleBubbleCount: number;
  overwrittenCount: number;
  hasAlignmentRisk: boolean;
}

/**
 * Evaluates OMR answer sheet rows for realistic paper-OMR errors:
 * - Skipped questions followed by later bubbled rows (off-by-one drift risk)
 * - Double-bubble smudge attempts
 * - Overwritten/erased bubbles
 */
export function detectOmrMarkingIssues(rows: OmrRowState[]): OmrMarkingAudit {
  let lastAnsweredIndex = -1;
  let answeredCount = 0;
  let unbubbledCount = 0;
  let doubleBubbleCount = 0;
  let overwrittenCount = 0;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (row.selectedLabel !== null) {
      answeredCount += 1;
      lastAnsweredIndex = i;
    } else {
      unbubbledCount += 1;
    }
    doubleBubbleCount += Number(row.doubleBubbleAttempts ?? 0);
    overwrittenCount += Number(row.overwriteCount ?? 0);
  }

  const skippedBetweenAnswered: number[] = [];
  if (lastAnsweredIndex > 0) {
    for (let i = 0; i < lastAnsweredIndex; i += 1) {
      if (rows[i].selectedLabel === null) {
        skippedBetweenAnswered.push(rows[i].questionNumber);
      }
    }
  }

  return {
    answeredCount,
    unbubbledCount,
    skippedBetweenAnswered,
    doubleBubbleCount,
    overwrittenCount,
    hasAlignmentRisk: skippedBetweenAnswered.length > 0,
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
