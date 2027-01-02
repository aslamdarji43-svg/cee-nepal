import { getMecProgramGroupSpec } from "../../data/mec-syllabus.ts";
import type {
  CeeProgramGroup,
  MistakeErrorCategory,
  MistakeMasteryStatus,
  QuestionDifficulty,
  RevisionCardRecord,
  RevisionIntervalStage,
  RevisionRecallRating,
  SimulatorTier,
  StudyPlanFocus,
  StudyPlanTaskType,
  SubjectPriorityLevel,
} from "@/types/database";

export interface MistakeCategoryMeta {
  value: MistakeErrorCategory;
  label: string;
  description: string;
  badgeClass: string;
}

export const MISTAKE_CATEGORIES: MistakeCategoryMeta[] = [
  {
    value: "conceptual",
    label: "Conceptual Gap",
    description: "Core principle or mechanism misunderstood.",
    badgeClass: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200",
  },
  {
    value: "calculation",
    label: "Calculation Error",
    description: "Unit conversion, sign, or arithmetic slip.",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  {
    value: "forgotten_formula",
    label: "Forgotten Formula / Fact",
    description: "Formula, constant, or NCERT/CEE fact forgotten.",
    badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
  },
  {
    value: "misreading",
    label: "Misread Question",
    description: "Missed words like NOT, EXCEPT, incorrect, or units.",
    badgeClass: "bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-200",
  },
  {
    value: "silly",
    label: "Silly / Rush Mistake",
    description: "Marked the wrong option despite knowing the answer.",
    badgeClass: "bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-200",
  },
  {
    value: "uncategorized",
    label: "Uncategorized",
    description: "Needs review and error tagging.",
    badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
];

export interface MistakeSummary {
  total: number;
  unresolved: number;
  improving: number;
  mastered: number;
  byCategory: Record<MistakeErrorCategory, number>;
}

/**
 * Summarizes mistake notebook entries by mastery status and error category.
 */
export function summarizeMistakeEntries(
  entries: Array<{
    mastery_status: MistakeMasteryStatus;
    error_category: MistakeErrorCategory;
  }>
): MistakeSummary {
  const byCategory: Record<MistakeErrorCategory, number> = {
    uncategorized: 0,
    conceptual: 0,
    calculation: 0,
    silly: 0,
    forgotten_formula: 0,
    misreading: 0,
  };

  let unresolved = 0;
  let improving = 0;
  let mastered = 0;

  for (const entry of entries) {
    if (entry.mastery_status === "mastered") {
      mastered += 1;
    } else if (entry.mastery_status === "improving") {
      improving += 1;
    } else {
      unresolved += 1;
    }
    byCategory[entry.error_category] = (byCategory[entry.error_category] ?? 0) + 1;
  }

  return {
    total: entries.length,
    unresolved,
    improving,
    mastered,
    byCategory,
  };
}

export const REVISION_STAGE_DAYS: Record<RevisionIntervalStage, number> = {
  D1: 1,
  D3: 3,
  D7: 7,
  D14: 14,
  D30: 30,
  MASTERED: 60,
};

export interface RevisionTransition {
  nextStage: RevisionIntervalStage;
  nextDays: number;
  isForgotten: boolean;
}

/**
 * Computes next D1 -> D3 -> D7 -> D14 -> D30 -> MASTERED stage matching server RPC logic.
 */
export function computeRevisionTransition(
  currentStage: RevisionIntervalStage,
  rating: RevisionRecallRating,
  recallCorrect = true
): RevisionTransition {
  if (rating === "forgot" || !recallCorrect) {
    return { nextStage: "D1", nextDays: 1, isForgotten: true };
  }

  if (rating === "hard") {
    const nextStage: RevisionIntervalStage =
      currentStage === "MASTERED" ? "D14" : currentStage;
    return {
      nextStage,
      nextDays: REVISION_STAGE_DAYS[nextStage],
      isForgotten: false,
    };
  }

  if (rating === "good") {
    const order: RevisionIntervalStage[] = ["D1", "D3", "D7", "D14", "D30", "MASTERED"];
    const idx = order.indexOf(currentStage);
    const nextStage = order[Math.min(order.length - 1, Math.max(0, idx) + 1)] ?? "MASTERED";
    return {
      nextStage,
      nextDays: REVISION_STAGE_DAYS[nextStage],
      isForgotten: false,
    };
  }

  // Easy skips ahead by 2 stages when early
  const easyMap: Record<RevisionIntervalStage, RevisionIntervalStage> = {
    D1: "D7",
    D3: "D14",
    D7: "D30",
    D14: "MASTERED",
    D30: "MASTERED",
    MASTERED: "MASTERED",
  };
  const nextStage = easyMap[currentStage];
  return {
    nextStage,
    nextDays: REVISION_STAGE_DAYS[nextStage],
    isForgotten: false,
  };
}

export interface RevisionDeckSummary {
  totalCards: number;
  dueToday: number;
  overdueCount: number;
  forgottenCount: number;
  masteredCount: number;
  stageCounts: Record<RevisionIntervalStage, number>;
}

/**
 * Computes spaced repetition counts and due reminders relative to current NPT date (YYYY-MM-DD).
 */
export function summarizeRevisionDeck(
  cards: Pick<
    RevisionCardRecord,
    "due_npt_date" | "interval_stage" | "is_forgotten_flag" | "lapse_count"
  >[],
  todayNpt: string
): RevisionDeckSummary {
  const stageCounts: Record<RevisionIntervalStage, number> = {
    D1: 0,
    D3: 0,
    D7: 0,
    D14: 0,
    D30: 0,
    MASTERED: 0,
  };

  let dueToday = 0;
  let overdueCount = 0;
  let forgottenCount = 0;
  let masteredCount = 0;

  for (const card of cards) {
    stageCounts[card.interval_stage] = (stageCounts[card.interval_stage] ?? 0) + 1;
    if (card.interval_stage === "MASTERED") {
      masteredCount += 1;
    }
    if (card.is_forgotten_flag || card.lapse_count > 0) {
      forgottenCount += 1;
    }
    if (card.due_npt_date <= todayNpt) {
      dueToday += 1;
      if (card.due_npt_date < todayNpt) {
        overdueCount += 1;
      }
    }
  }

  return {
    totalCards: cards.length,
    dueToday,
    overdueCount,
    forgottenCount,
    masteredCount,
    stageCounts,
  };
}

export interface AdaptiveCalibrationResult {
  recommendedDifficulty: QuestionDifficulty;
  reason: string;
  difficultyWeights: Record<QuestionDifficulty, number>;
}

/**
 * Calibrates recommended question difficulty from student's real accuracy and recent mock percentage.
 */
export function calibrateAdaptiveDifficulty(params: {
  overallAccuracy: number;
  totalQuestionsAttempted: number;
  recentMockAveragePercent: number | null;
  unresolvedMistakesCount: number;
}): AdaptiveCalibrationResult {
  const {
    overallAccuracy,
    totalQuestionsAttempted,
    recentMockAveragePercent,
    unresolvedMistakesCount,
  } = params;

  if (totalQuestionsAttempted < 10) {
    return {
      recommendedDifficulty: "medium",
      reason:
        "Diagnostic baseline active (< 10 MCQs attempted). Balanced Medium set selected to map your strengths.",
      difficultyWeights: { easy: 0.3, medium: 0.5, hard: 0.2 },
    };
  }

  const effectiveScore =
    recentMockAveragePercent !== null
      ? Math.round(overallAccuracy * 0.65 + recentMockAveragePercent * 0.35)
      : overallAccuracy;

  if (effectiveScore < 55 || unresolvedMistakesCount >= 25) {
    return {
      recommendedDifficulty: "easy",
      reason: `Accuracy at ${overallAccuracy}% (${unresolvedMistakesCount} unresolved mistakes). Prioritizing foundational Easy + Medium reinforcement before Hard drills.`,
      difficultyWeights: { easy: 0.55, medium: 0.35, hard: 0.1 },
    };
  }

  if (effectiveScore >= 78 && unresolvedMistakesCount < 15) {
    return {
      recommendedDifficulty: "hard",
      reason: `Strong ${overallAccuracy}% accuracy detected. Stepping up to Hard rank-booster questions with Medium pacing checks.`,
      difficultyWeights: { easy: 0.1, medium: 0.35, hard: 0.55 },
    };
  }

  return {
    recommendedDifficulty: "medium",
    reason: `Steady ${overallAccuracy}% performance. Targeting Medium application MCQs paired with targeted weak-chapter remediation.`,
    difficultyWeights: { easy: 0.2, medium: 0.55, hard: 0.25 },
  };
}

export interface AdaptiveCandidateQuestion {
  id: string;
  difficulty: QuestionDifficulty;
  chapter_id: string | null;
  subject_id: string;
}

/**
 * Selects adaptive questions prioritizing weak chapters and calibrated difficulty without duplicates.
 */
export function selectAdaptiveQuestionIds(params: {
  pool: AdaptiveCandidateQuestion[];
  weakChapterIds: string[];
  weakSubjectIds: string[];
  mistakeQuestionIds: Set<string>;
  recommendedDifficulty: QuestionDifficulty;
  count: number;
}): string[] {
  const {
    pool,
    weakChapterIds,
    weakSubjectIds,
    mistakeQuestionIds,
    recommendedDifficulty,
    count,
  } = params;

  const weakChapters = new Set(weakChapterIds);
  const weakSubjects = new Set(weakSubjectIds);

  const scored = pool.map((q) => {
    let score = Math.random() * 8; // light variety tie-breaker within equal priority tiers
    if (q.chapter_id && weakChapters.has(q.chapter_id)) score += 55;
    else if (weakSubjects.has(q.subject_id)) score += 20;
    if (mistakeQuestionIds.has(q.id)) score += 35;
    if (q.difficulty === recommendedDifficulty) score += 22;
    else if (q.difficulty === "medium") score += 10;
    return { id: q.id, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, Math.max(1, count)).map((item) => item.id);
}

export type CeeSectionKey = "zoology" | "botany" | "chemistry" | "physics" | "mat";

export interface SimulatorBlueprint {
  tier: SimulatorTier;
  label: string;
  subtitle: string;
  totalQuestions: number;
  durationMinutes: number;
  sectionTargets: Record<CeeSectionKey, number>;
}

/**
 * Official MECEE-BL proportional blueprints (200 Qs: Zool 40, Bot 40, Chem 50, Phys 50, MAT 20).
 */
export const CEE_SIMULATOR_BLUEPRINTS: Record<SimulatorTier, SimulatorBlueprint> = {
  full_200: {
    tier: "full_200",
    label: "Full MECEE-BL Mock Simulator (200 MCQs)",
    subtitle: "Full 3-hour exam simulation matching official 25% Physics, 25% Chemistry, 20% Zoology, 20% Botany, 10% MAT weighting.",
    totalQuestions: 200,
    durationMinutes: 180,
    sectionTargets: {
      physics: 50,
      chemistry: 50,
      botany: 40,
      zoology: 40,
      mat: 20,
    },
  },
  half_100: {
    tier: "half_100",
    label: "Half-Length Timed CEE Mock (100 MCQs)",
    subtitle: "90-minute high-intensity proportional CEE mock across all 5 subjects.",
    totalQuestions: 100,
    durationMinutes: 90,
    sectionTargets: {
      physics: 25,
      chemistry: 25,
      botany: 20,
      zoology: 20,
      mat: 10,
    },
  },
  sectional_50: {
    tier: "sectional_50",
    label: "Rapid Full-Syllabus Sprint (50 MCQs)",
    subtitle: "45-minute balanced diagnostic sprint covering every CEE subject.",
    totalQuestions: 50,
    durationMinutes: 45,
    sectionTargets: {
      physics: 13,
      chemistry: 12,
      botany: 10,
      zoology: 10,
      mat: 5,
    },
  },
};

/**
 * Normalizes raw `chapters.mec_section` DB strings (e.g. "Physics", "Mental Agility Test (MAT)")
 * into lowercase `CeeSectionKey` identifiers, falling back to `classifyCeeQuestionSection`.
 */
export function normalizeCeeSectionKey(
  rawSection: string | null | undefined,
  fallback?: {
    subjectSlug?: string | null;
    subjectName?: string | null;
    chapterSlug?: string | null;
    chapterTitle?: string | null;
  }
): CeeSectionKey {
  const normalized = (rawSection ?? "").trim().toLowerCase();
  if (normalized === "physics" || normalized.includes("physics")) return "physics";
  if (normalized === "chemistry" || normalized.includes("chemistry")) return "chemistry";
  if (normalized === "botany" || normalized.includes("botany")) return "botany";
  if (normalized === "zoology" || normalized.includes("zoology")) return "zoology";
  if (
    normalized === "mat" ||
    normalized.includes("mental agility") ||
    /\bmat\b/.test(normalized)
  ) {
    return "mat";
  }
  return classifyCeeQuestionSection(fallback ?? {});
}

/**
 * Classifies a CEE question into Physics, Chemistry, Botany, Zoology, or MAT using subject and chapter slugs.
 */
export function classifyCeeQuestionSection(params: {
  subjectSlug?: string | null;
  subjectName?: string | null;
  chapterSlug?: string | null;
  chapterTitle?: string | null;
}): CeeSectionKey {
  const s = `${params.subjectSlug ?? ""} ${params.subjectName ?? ""}`.toLowerCase();
  const c = `${params.chapterSlug ?? ""} ${params.chapterTitle ?? ""}`.toLowerCase();

  if (s.includes("physics")) return "physics";
  if (s.includes("chemistry")) return "chemistry";
  if (s.includes("mat") || s.includes("mental")) return "mat";
  if (s.includes("botany") || c.startsWith("botany-") || c.includes("botany")) return "botany";
  if (s.includes("zoology") || c.startsWith("zoology-") || c.includes("zoology")) return "zoology";
  // Biology questions without explicit botany/zoology slug default to zoology unless plant/botany cues appear
  if (
    c.includes("plant") ||
    c.includes("photosyn") ||
    c.includes("algae") ||
    c.includes("fungi") ||
    c.includes("bryo") ||
    c.includes("pterido") ||
    c.includes("angiosperm") ||
    c.includes("morphology")
  ) {
    return "botany";
  }
  return "zoology";
}

export interface SimulatorCandidateQuestion {
  id: string;
  section: CeeSectionKey;
}

export interface GroupSimulatorBlueprint extends SimulatorBlueprint {
  supported: boolean;
  unsupportedReason?: string;
}

/**
 * Resolves the exact simulator section distribution and support status for any
 * MEC Revised 2026 program group (Groups I–IV) without mixing PCB weights improperly.
 */
export function getGroupSimulatorBlueprint(
  groupId: CeeProgramGroup | null | undefined,
  tier: SimulatorTier
): GroupSimulatorBlueprint {
  const spec = getMecProgramGroupSpec(groupId);
  if (spec.id === "group_1_mbbs") {
    return { ...CEE_SIMULATOR_BLUEPRINTS[tier], supported: true };
  }

  if (spec.id === "group_4_bns") {
    if (tier === "sectional_50") {
      return {
        tier: "sectional_50",
        label: "Group IV MAT Benchmark Drill (20 MCQs)",
        subtitle:
          "18-minute timed MAT section aligned strictly to BNS/BMS Group IV weighting (MAT 20 Qs); zero PCB questions mixed in.",
        totalQuestions: 20,
        durationMinutes: 18,
        sectionTargets: {
          physics: 0,
          chemistry: 0,
          botany: 0,
          zoology: 0,
          mat: 20,
        },
        supported: true,
      };
    }
    return {
      tier,
      label:
        tier === "full_200"
          ? "Full BNS / BMS Exam (200 MCQs · PCL Pending)"
          : "Half-Length BNS / BMS Mock (PCL Pending)",
      subtitle: spec.readinessNote,
      totalQuestions: tier === "full_200" ? 200 : 100,
      durationMinutes: tier === "full_200" ? 180 : 90,
      sectionTargets: {
        physics: 0,
        chemistry: 0,
        botany: 0,
        zoology: 0,
        mat: spec.sectionWeights.mat,
      },
      supported: false,
      unsupportedReason: spec.readinessNote,
    };
  }

  // Group II & Group III share exact 40Z / 40B / 40C / 40P / 20 MAT live core (180 Qs live + 20 PCL pending)
  if (tier === "full_200") {
    return {
      tier: "full_200",
      label: `Full ${spec.code} Mock (200 MCQs · 20 PCL Pending)`,
      subtitle: spec.readinessNote,
      totalQuestions: 200,
      durationMinutes: 180,
      sectionTargets: {
        zoology: spec.sectionWeights.zoology,
        botany: spec.sectionWeights.botany,
        chemistry: spec.sectionWeights.chemistry,
        physics: spec.sectionWeights.physics,
        mat: spec.sectionWeights.mat,
      },
      supported: false,
      unsupportedReason: spec.readinessNote,
    };
  }

  if (tier === "half_100") {
    return {
      tier: "half_100",
      label: `${spec.code} Science + MAT Mock (100 MCQs)`,
      subtitle:
        "90-minute drill scaled strictly to Group II/III Science+MAT weights (22Z · 22B · 22C · 22P · 12 MAT).",
      totalQuestions: 100,
      durationMinutes: 90,
      sectionTargets: {
        zoology: 22,
        botany: 22,
        chemistry: 22,
        physics: 22,
        mat: 12,
      },
      supported: true,
    };
  }

  return {
    tier: "sectional_50",
    label: `${spec.code} Diagnostic Sprint (50 MCQs)`,
    subtitle:
      "45-minute balanced drill scaled strictly to Group II/III weights (11Z · 11B · 11C · 11P · 6 MAT).",
    totalQuestions: 50,
    durationMinutes: 45,
    sectionTargets: {
      zoology: 11,
      botany: 11,
      chemistry: 11,
      physics: 11,
      mat: 6,
    },
    supported: true,
  };
}

/**
 * Allocates simulator questions proportionally across sections and fills any residual quota from remaining pool.
 */
export function buildSimulatorQuestionSelection(
  pool: SimulatorCandidateQuestion[],
  tier: SimulatorTier,
  randomShuffle: <T>(items: T[]) => T[],
  blueprintOverride?: SimulatorBlueprint
): { questionIds: string[]; sectionCounts: Record<CeeSectionKey, number> } {
  const blueprint = blueprintOverride ?? CEE_SIMULATOR_BLUEPRINTS[tier];
  const buckets: Record<CeeSectionKey, string[]> = {
    physics: [],
    chemistry: [],
    botany: [],
    zoology: [],
    mat: [],
  };

  for (const item of pool) {
    buckets[item.section].push(item.id);
  }

  const chosen = new Set<string>();
  const sectionCounts: Record<CeeSectionKey, number> = {
    physics: 0,
    chemistry: 0,
    botany: 0,
    zoology: 0,
    mat: 0,
  };

  (Object.keys(blueprint.sectionTargets) as CeeSectionKey[]).forEach((sec) => {
    const shuffled = randomShuffle(buckets[sec]);
    const target = blueprint.sectionTargets[sec];
    for (const qId of shuffled.slice(0, target)) {
      chosen.add(qId);
      sectionCounts[sec] += 1;
    }
  });

  if (chosen.size < blueprint.totalQuestions) {
    const allowedSections = new Set(
      (Object.keys(blueprint.sectionTargets) as CeeSectionKey[]).filter(
        (k) => blueprint.sectionTargets[k] > 0
      )
    );
    const leftovers = randomShuffle(
      pool.filter(
        (item) => !chosen.has(item.id) && allowedSections.has(item.section)
      )
    );
    for (const item of leftovers) {
      if (chosen.size >= blueprint.totalQuestions) break;
      chosen.add(item.id);
      sectionCounts[item.section] += 1;
    }
  }

  return {
    questionIds: Array.from(chosen),
    sectionCounts,
  };
}

export interface ChapterBlueprintQuota {
  chapterId: string;
  chapterTitle: string;
  mecSection: CeeSectionKey;
  requiredWeight: number;
}

export interface StrictBlueprintCandidate {
  id: string;
  chapterId: string;
  mecSection: CeeSectionKey;
  microConceptId?: string | null;
}

export interface ChapterShortfallDiagnostic {
  chapterId: string;
  chapterTitle: string;
  mecSection: CeeSectionKey;
  requiredWeight: number;
  availableCount: number;
  shortfall: number;
}

export interface StrictMecBlueprintSelectionResult {
  ok: boolean;
  questionIds: string[];
  sectionCounts: Record<CeeSectionKey, number>;
  chapterCounts: Record<string, number>;
  missingChapters: ChapterShortfallDiagnostic[];
  errorMessage: string | null;
}

/**
 * Strictly enforces official MEC chapterwise distribution (sum = 200 across 32 chapters).
 * Never substitutes questions from other chapters or pads under-filled chapters.
 */
export function buildStrictMecChapterMockSelection(
  pool: StrictBlueprintCandidate[],
  quotas: ChapterBlueprintQuota[],
  randomShuffle: <T>(items: T[]) => T[]
): StrictMecBlueprintSelectionResult {
  const sectionCounts: Record<CeeSectionKey, number> = {
    zoology: 0,
    botany: 0,
    chemistry: 0,
    physics: 0,
    mat: 0,
  };
  const chapterCounts: Record<string, number> = {};
  const missingChapters: ChapterShortfallDiagnostic[] = [];

  const buckets = new Map<string, StrictBlueprintCandidate[]>();
  for (const item of pool) {
    const arr = buckets.get(item.chapterId) ?? [];
    arr.push(item);
    buckets.set(item.chapterId, arr);
  }

  for (const quota of quotas) {
    if (quota.requiredWeight <= 0) continue;
    const available = buckets.get(quota.chapterId)?.length ?? 0;
    if (available < quota.requiredWeight) {
      missingChapters.push({
        chapterId: quota.chapterId,
        chapterTitle: quota.chapterTitle,
        mecSection: quota.mecSection,
        requiredWeight: quota.requiredWeight,
        availableCount: available,
        shortfall: quota.requiredWeight - available,
      });
    }
  }

  if (missingChapters.length > 0) {
    const summary = missingChapters
      .slice(0, 4)
      .map(
        (m) =>
          `${m.chapterTitle} (${m.availableCount}/${m.requiredWeight})`
      )
      .join(", ");
    return {
      ok: false,
      questionIds: [],
      sectionCounts,
      chapterCounts,
      missingChapters,
      errorMessage: `Official 200-Q MEC blueprint blocked: insufficient verified questions in ${summary}${missingChapters.length > 4 ? ` (+${missingChapters.length - 4} more)` : ""}.`,
    };
  }

  const orderedSectionKeys: CeeSectionKey[] = [
    "zoology",
    "botany",
    "chemistry",
    "physics",
    "mat",
  ];
  const orderedIds: string[] = [];
  const usedIds = new Set<string>();

  for (const sec of orderedSectionKeys) {
    const secQuotas = quotas.filter((q) => q.mecSection === sec);
    const secPicked: string[] = [];

    for (const quota of secQuotas) {
      if (quota.requiredWeight <= 0) continue;
      const candidates = randomShuffle(
        (buckets.get(quota.chapterId) ?? []).filter((c) => !usedIds.has(c.id))
      );

      // Spread selection across distinct micro-concepts within the chapter when possible
      const chosenForChapter: string[] = [];
      const seenMc = new Set<string>();
      for (const c of candidates) {
        if (chosenForChapter.length >= quota.requiredWeight) break;
        if (c.microConceptId && !seenMc.has(c.microConceptId)) {
          seenMc.add(c.microConceptId);
          chosenForChapter.push(c.id);
          usedIds.add(c.id);
        }
      }
      for (const c of candidates) {
        if (chosenForChapter.length >= quota.requiredWeight) break;
        if (!usedIds.has(c.id)) {
          chosenForChapter.push(c.id);
          usedIds.add(c.id);
        }
      }

      chapterCounts[quota.chapterId] = chosenForChapter.length;
      sectionCounts[sec] += chosenForChapter.length;
      secPicked.push(...chosenForChapter);
    }

    // Shuffle within each MEC section (1-40 Zoology, 41-80 Botany, etc.) for realistic paper ordering
    orderedIds.push(...randomShuffle(secPicked));
  }

  return {
    ok: true,
    questionIds: orderedIds,
    sectionCounts,
    chapterCounts,
    missingChapters: [],
    errorMessage: null,
  };
}

export interface PlanTaskCandidate {
  id: string;
  scheduled_npt_date: string;
  is_completed: boolean;
  was_rescheduled: boolean;
  rescheduled_from_date: string | null;
}

/**
 * Finds uncompleted tasks from past NPT dates so they can be rolled over to today automatically.
 */
export function findMissedTasksForRollover<T extends PlanTaskCandidate>(
  tasks: T[],
  todayNpt: string
): T[] {
  return tasks.filter(
    (task) => !task.is_completed && task.scheduled_npt_date < todayNpt
  );
}

export interface GeneratedStudyTaskInput {
  scheduled_npt_date: string;
  task_type: StudyPlanTaskType;
  title: string;
  description: string;
  estimated_minutes: number;
  priority_score: number;
  subject_id: string | null;
  chapter_id: string | null;
}

export interface PlannerChapterCandidate {
  subjectId: string;
  chapterId: string;
  chapterTitle: string;
  mecWeight?: number;
}

/**
 * Generates an actionable 7-day personalized study schedule combining weak subjects,
 * due spaced revisions, unresolved mistakes, high-weightage syllabus lessons, PYQ drills,
 * selected study days, subject priorities, and realistic daily time budgets.
 */
export function buildPersonalizedStudyPlan(params: {
  todayNpt: string;
  dailyHours: number;
  focus: StudyPlanFocus;
  daysAhead?: number;
  dueRevisionsCount: number;
  unresolvedMistakesCount: number;
  weakSubjects: Array<{ subjectId: string; subjectName: string; accuracy: number }>;
  incompleteChapters: PlannerChapterCandidate[];
  includeSpacedRevisions: boolean;
  targetExamDate: string | null;
  studyDays?: number[];
  subjectPriorities?: Record<string, SubjectPriorityLevel>;
  dailyMcqTarget?: number;
  pendingPyqsCount?: number;
}): GeneratedStudyTaskInput[] {
  const {
    todayNpt,
    dailyHours,
    focus,
    daysAhead = 7,
    dueRevisionsCount,
    unresolvedMistakesCount,
    weakSubjects,
    incompleteChapters,
    includeSpacedRevisions,
    targetExamDate,
    studyDays = [0, 1, 2, 3, 4, 5, 6],
    subjectPriorities = {},
    dailyMcqTarget = 40,
    pendingPyqsCount = 0,
  } = params;

  const studyDaySet = new Set(
    studyDays.length > 0 ? studyDays : [0, 1, 2, 3, 4, 5, 6]
  );
  const dailyMinutesBudget = Math.max(45, Math.min(720, Math.round(dailyHours * 60)));
  const tasks: GeneratedStudyTaskInput[] = [];

  const [y, m, d] = todayNpt.split("-").map(Number);
  const baseDateUtc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));

  const addDaysIso = (offset: number) => {
    const dt = new Date(baseDateUtc.getTime() + offset * 86400000);
    return {
      dateStr: dt.toISOString().slice(0, 10),
      dayOfWeek: dt.getUTCDay(),
    };
  };

  const priorityRank = (level?: SubjectPriorityLevel) =>
    level === "high" ? 2 : level === "low" ? 0 : 1;

  const prioritizedWeakSubjects = [...weakSubjects].sort((a, b) => {
    const pDiff =
      priorityRank(subjectPriorities[b.subjectId]) -
      priorityRank(subjectPriorities[a.subjectId]);
    if (pDiff !== 0) return pDiff;
    return a.accuracy - b.accuracy;
  });

  const prioritizedChapters = [...incompleteChapters].sort((a, b) => {
    const pDiff =
      priorityRank(subjectPriorities[b.subjectId]) -
      priorityRank(subjectPriorities[a.subjectId]);
    if (pDiff !== 0) return pDiff;
    return (b.mecWeight ?? 0) - (a.mecWeight ?? 0);
  });

  const daysUntilExam = targetExamDate
    ? Math.max(
        1,
        Math.round(
          (new Date(`${targetExamDate}T00:00:00Z`).getTime() - baseDateUtc.getTime()) /
            86400000
        )
      )
    : null;

  let activeStudyDayIndex = 0;

  for (let day = 0; day < daysAhead; day++) {
    const { dateStr, dayOfWeek } = addDaysIso(day);
    const isSelectedStudyDay = studyDaySet.has(dayOfWeek);

    // On off/rest days, only schedule a lightweight 15-min revision check if due on day 0
    if (!isSelectedStudyDay) {
      if (includeSpacedRevisions && day === 0 && dueRevisionsCount > 0) {
        tasks.push({
          scheduled_npt_date: dateStr,
          task_type: "spaced_revision",
          title: `Light Rest-Day Recall (${Math.min(10, dueRevisionsCount)} Cards)`,
          description:
            "Selected off-day in your schedule — quick 15-minute D1–D30 recall check only.",
          estimated_minutes: 15,
          priority_score: 70,
          subject_id: null,
          chapter_id: null,
        });
      }
      continue;
    }

    let remainingMins = dailyMinutesBudget;
    const seqIdx = activeStudyDayIndex;
    activeStudyDayIndex += 1;

    // 1. Spaced Revision block (higher urgency if dueRevisionsCount > 0)
    if (
      includeSpacedRevisions &&
      (seqIdx === 0 || seqIdx % 2 === 0 || focus === "revision_heavy")
    ) {
      const mins = Math.min(45, Math.max(15, Math.round(dailyMinutesBudget * 0.18)));
      tasks.push({
        scheduled_npt_date: dateStr,
        task_type: "spaced_revision",
        title:
          day === 0 && dueRevisionsCount > 0
            ? `Complete ${dueRevisionsCount} Due D1–D30 Revisions`
            : "Scheduled Spaced Revision Session",
        description:
          "Active recall review for due D1, D3, D7, D14, and D30 cards to prevent forgetting.",
        estimated_minutes: mins,
        priority_score: 96,
        subject_id: null,
        chapter_id: null,
      });
      remainingMins -= mins;
    }

    // 2. Mistake Review block if unresolved mistakes exist
    if (
      unresolvedMistakesCount > 0 &&
      remainingMins >= 25 &&
      (seqIdx === 0 || seqIdx % 2 === 0 || focus === "weak_first")
    ) {
      const mins = Math.min(40, Math.max(20, Math.round(remainingMins * 0.25)));
      tasks.push({
        scheduled_npt_date: dateStr,
        task_type: "mistake_review",
        title:
          day === 0
            ? `Review ${Math.min(15, unresolvedMistakesCount)} Mistake Notebook Qs`
            : "Mistake Notebook Error-Recovery Drill",
        description:
          "Re-attempt wrong MCQs and mark concepts understood after verifying solutions.",
        estimated_minutes: mins,
        priority_score: 92,
        subject_id:
          prioritizedWeakSubjects[seqIdx % Math.max(1, prioritizedWeakSubjects.length)]
            ?.subjectId ?? null,
        chapter_id: null,
      });
      remainingMins -= mins;
    }

    // 3. Timed Simulator on Key Checkpoints (respecting realistic time budget)
    const shouldScheduleMock =
      (focus === "mock_intensive" && (day === 1 || day === 3 || day === 5)) ||
      (daysUntilExam !== null && daysUntilExam <= 30 && (day === 2 || day === 5)) ||
      day === 3 ||
      day === 6;

    if (shouldScheduleMock && remainingMins >= 45) {
      const fullMock = remainingMins >= 165 && (day === 6 || focus === "mock_intensive");
      const mins = fullMock ? 180 : remainingMins >= 95 ? 90 : 45;
      tasks.push({
        scheduled_npt_date: dateStr,
        task_type: "mock_simulator",
        title: fullMock
          ? "Full 200-Q MECEE-BL CEE Simulator"
          : mins === 90
          ? "Half-Length 100-Q CEE Timed Mock"
          : "50-Q Full-Syllabus CEE Speed Sprint",
        description:
          "Timed examination with negative marking (-0.25) and weak-chapter diagnostic report.",
        estimated_minutes: mins,
        priority_score: 88,
        subject_id: null,
        chapter_id: null,
      });
      remainingMins -= mins;
    }

    // 4. Syllabus Lesson Progression (Prioritized by Subject Priority + MEC Weight)
    if (remainingMins >= 30 && prioritizedChapters.length > 0) {
      const chapter = prioritizedChapters[seqIdx % prioritizedChapters.length];
      const mins = Math.min(75, Math.max(25, Math.round(remainingMins * 0.48)));
      tasks.push({
        scheduled_npt_date: dateStr,
        task_type: "syllabus_lesson",
        title: `Study Chapter: ${chapter.chapterTitle}`,
        description:
          chapter.mecWeight && chapter.mecWeight > 0
            ? `MEC weightage: ~${chapter.mecWeight} Qs. Read lessons, mark complete, and schedule D1 recall.`
            : "Complete unread chapter lessons and Smart Notes before attempting chapter MCQs.",
        estimated_minutes: mins,
        priority_score: 84,
        subject_id: chapter.subjectId,
        chapter_id: chapter.chapterId,
      });
      remainingMins -= mins;
    }

    // 5. Daily MCQ / Verified PYQ Target Block
    const mcqTargetForDay = Math.max(10, Math.min(dailyMcqTarget, Math.round(remainingMins * 1.1)));
    if (remainingMins >= 20) {
      if (pendingPyqsCount > 0 && seqIdx % 2 === 1) {
        const pyqBatch = Math.min(30, mcqTargetForDay);
        tasks.push({
          scheduled_npt_date: dateStr,
          task_type: "pyq_practice",
          title: `Solve ${pyqBatch} Verified Past Year Questions (PYQs)`,
          description:
            "Build exam pattern familiarity using authentic past medical entrance MCQs.",
          estimated_minutes: Math.min(60, remainingMins),
          priority_score: 82,
          subject_id: prioritizedWeakSubjects[0]?.subjectId ?? null,
          chapter_id: null,
        });
      } else if (prioritizedWeakSubjects.length > 0) {
        const targetSubject =
          prioritizedWeakSubjects[seqIdx % prioritizedWeakSubjects.length];
        tasks.push({
          scheduled_npt_date: dateStr,
          task_type: "weak_topic_drill",
          title: `Attempt ${mcqTargetForDay} ${targetSubject.subjectName} MCQs`,
          description: `Targeted practice (current accuracy ${targetSubject.accuracy}%) to convert weak topics into gains.`,
          estimated_minutes: Math.min(60, remainingMins),
          priority_score: 86,
          subject_id: targetSubject.subjectId,
          chapter_id: null,
        });
      } else if (prioritizedChapters.length > 0) {
        const chap = prioritizedChapters[seqIdx % prioritizedChapters.length];
        tasks.push({
          scheduled_npt_date: dateStr,
          task_type: "weak_topic_drill",
          title: `Attempt ${mcqTargetForDay} MCQs: ${chap.chapterTitle}`,
          description:
            "Reinforce today's chapter concepts with timed MCQs and immediate mistake logging.",
          estimated_minutes: Math.min(50, remainingMins),
          priority_score: 80,
          subject_id: chap.subjectId,
          chapter_id: chap.chapterId,
        });
      }
    }
  }

  return tasks;
}

export interface ExamDatePacingSummary {
  daysUntilExam: number;
  contentDaysRemaining: number;
  mockWindowDays: number;
  inFinalRevisionWindow: boolean;
  incompleteChaptersCount: number;
  recommendedChaptersPerWeek: number;
}

/**
 * Reserves the final 14 days before a student's target exam date for 200-Q mocks
 * and revision, computing weekly syllabus completion targets for the remaining chapters.
 */
export function computeExamDatePacingSummary(params: {
  daysUntilExam: number | null;
  incompleteChaptersCount: number;
}): ExamDatePacingSummary | null {
  const { daysUntilExam, incompleteChaptersCount } = params;
  if (daysUntilExam === null || daysUntilExam <= 0) return null;

  const mockWindowDays = Math.min(14, daysUntilExam);
  const contentDaysRemaining = Math.max(0, daysUntilExam - 14);
  const inFinalRevisionWindow = contentDaysRemaining === 0;
  const contentWeeks = Math.max(1, contentDaysRemaining / 7);
  const recommendedChaptersPerWeek =
    incompleteChaptersCount === 0
      ? 0
      : inFinalRevisionWindow
      ? incompleteChaptersCount
      : Math.ceil(incompleteChaptersCount / contentWeeks);

  return {
    daysUntilExam,
    contentDaysRemaining,
    mockWindowDays,
    inFinalRevisionWindow,
    incompleteChaptersCount,
    recommendedChaptersPerWeek,
  };
}
