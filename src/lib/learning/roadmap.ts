import { getMecProgramGroupSpec } from "../../data/mec-syllabus.ts";
import type {
  ChapterMasteryHeatmapItem,
  StudentAnalyticsReport,
} from "@/lib/analytics/compute";
import type { CeeProgramGroup } from "@/types/database";

export interface RoadmapTargetChapter {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectTitle: string;
  mecWeight: number;
  accuracyPercent: number;
  questionsAttempted: number;
  estimatedGainMarks: number;
  tier: ChapterMasteryHeatmapItem["tier"];
}

export interface RoadmapDailyStep {
  id: string;
  stepNumber: number;
  title: string;
  reason: string;
  estimatedMinutes: number;
  href: string;
  ctaLabel: string;
  priority: "critical" | "high" | "medium";
}

export interface RankImprovementRoadmap {
  programGroup: CeeProgramGroup;
  programGroupCode: string;
  programGroupLabel: string;
  liveScaleMaxMarks: number;
  specialtyPendingMarks: number;
  hasSufficientData: boolean;
  projectedScoreOutOf200: number | null;
  targetScoreOutOf200: number;
  gapToTarget: number | null;
  subjectProjections: Array<{
    key: string;
    label: string;
    weight: number;
    questionsAttempted: number;
    accuracyPercent: number;
    estimatedMarks: number;
  }>;
  topGainChapters: RoadmapTargetChapter[];
  dailySteps: RoadmapDailyStep[];
}

/**
 * Pure rule-based rank improvement planner combining live MCQ accuracy,
 * Chapter Mastery Heatmap weights, active mistakes, and D1-D30 revision queue.
 * Adapts subject weights strictly to MEC Program Group I–IV.
 */
export function buildRankImprovementRoadmap(input: {
  report: StudentAnalyticsReport;
  dueRevisionCount: number;
  unresolvedMistakeCount: number;
  pendingPlanTasksCount: number;
  programGroup?: CeeProgramGroup | null;
  targetScoreOutOf200?: number;
}): RankImprovementRoadmap {
  const groupSpec = getMecProgramGroupSpec(input.programGroup);
  const liveScaleMaxMarks = Math.max(20, groupSpec.liveScoredQuestions);
  const targetScoreOutOf200 =
    input.targetScoreOutOf200 ??
    Math.round(liveScaleMaxMarks * 0.75);
  const { report } = input;
  const hasSufficientData = report.overview.totalQuestionsAttempted >= 10;

  const subjectSpecs = [
    { key: "zoology", match: "zoology", label: "Zoology", weight: groupSpec.sectionWeights.zoology },
    { key: "botany", match: "botany", label: "Botany", weight: groupSpec.sectionWeights.botany },
    { key: "chemistry", match: "chem", label: "Chemistry", weight: groupSpec.sectionWeights.chemistry },
    { key: "physics", match: "phys", label: "Physics", weight: groupSpec.sectionWeights.physics },
    { key: "mat", match: "mat", label: "Mental Ability (MAT)", weight: groupSpec.sectionWeights.mat },
  ].filter((spec) => spec.weight > 0);

  const subjectProjections = subjectSpecs.map((spec) => {
    const chaps = report.chapterHeatmap.filter((c) => {
      const k = `${c.mecSection ?? ""} ${c.subjectTitle}`.toLowerCase();
      return k.includes(spec.match);
    });
    const attempted = chaps.reduce((s, c) => s + c.questionsAttempted, 0);
    const correct = chaps.reduce((s, c) => s + c.correctCount, 0);
    const accuracyPercent =
      attempted > 0 ? Number(((correct / attempted) * 100).toFixed(1)) : 0;
    const estimatedMarks =
      attempted > 0
        ? Number(((correct / attempted) * spec.weight).toFixed(1))
        : 0;

    return {
      key: spec.key,
      label: spec.label,
      weight: spec.weight,
      questionsAttempted: attempted,
      accuracyPercent,
      estimatedMarks,
    };
  });

  const projectedScoreOutOf200 = hasSufficientData
    ? Number(
        subjectProjections
          .reduce((sum, s) => sum + s.estimatedMarks, 0)
          .toFixed(1)
      )
    : null;

  const gapToTarget =
    projectedScoreOutOf200 !== null
      ? Number(Math.max(0, targetScoreOutOf200 - projectedScoreOutOf200).toFixed(1))
      : null;

  const topGainChapters: RoadmapTargetChapter[] = [...report.chapterHeatmap]
    .filter((c) => c.mecWeight > 0)
    .map((c) => {
      const errorFraction =
        c.questionsAttempted >= 3
          ? Math.max(0, (100 - c.accuracyPercent) / 100)
          : 0.5;
      const estimatedGainMarks = Number((c.mecWeight * errorFraction).toFixed(1));
      return {
        chapterId: c.chapterId,
        chapterSlug: c.chapterSlug,
        chapterTitle: c.chapterTitle,
        subjectTitle: c.subjectTitle,
        mecWeight: c.mecWeight,
        accuracyPercent: c.accuracyPercent,
        questionsAttempted: c.questionsAttempted,
        estimatedGainMarks,
        tier: c.tier,
      };
    })
    .sort((a, b) => {
      if (a.tier === "weak" && b.tier !== "weak") return -1;
      if (b.tier === "weak" && a.tier !== "weak") return 1;
      return b.estimatedGainMarks - a.estimatedGainMarks;
    })
    .slice(0, 6);

  const dailySteps: RoadmapDailyStep[] = [];
  if (input.dueRevisionCount > 0) {
    dailySteps.push({
      id: "step-revision",
      stepNumber: dailySteps.length + 1,
      title: `Clear ${input.dueRevisionCount} Due Spaced-Repetition Flashcard(s)`,
      reason: "Lock D1→D3→D7→D14→D30 active recall formulas and definitions before learning new topics.",
      estimatedMinutes: Math.min(30, Math.max(10, input.dueRevisionCount * 2)),
      href: "/dashboard/revision",
      ctaLabel: "Open Revision Deck",
      priority: "critical",
    });
  }

  if (input.unresolvedMistakeCount > 0) {
    dailySteps.push({
      id: "step-mistakes",
      stepNumber: dailySteps.length + 1,
      title: `Re-drill ${input.unresolvedMistakeCount} Active Mistake(s)`,
      reason: "Eliminating repeated conceptual & calculation errors raises net score fastest under -0.25 marking.",
      estimatedMinutes: 25,
      href: "/dashboard/mistakes",
      ctaLabel: "Practice My Mistakes",
      priority: "critical",
    });
  }

  const topChap = topGainChapters[0];
  if (topChap) {
    dailySteps.push({
      id: "step-notes-weak",
      stepNumber: dailySteps.length + 1,
      title: `Revise High-Yield Notes: ${topChap.chapterTitle}`,
      reason:
        topChap.questionsAttempted >= 3
          ? `MEC Weight ${topChap.mecWeight} Qs • Current accuracy ${topChap.accuracyPercent}% (${topChap.questionsAttempted} solved).`
          : `MEC Weight ${topChap.mecWeight} Qs • Build baseline accuracy in this chapter first.`,
      estimatedMinutes: 35,
      href: `/dashboard/notes/${topChap.chapterSlug}`,
      ctaLabel: "Open Smart Notes",
      priority: topChap.tier === "weak" ? "high" : "medium",
    });
  }

  dailySteps.push({
    id: "step-omr-practice",
    stepNumber: dailySteps.length + 1,
    title: hasSufficientData
      ? "Run a Timed 50-Q OMR Practice Sprint"
      : "Complete a 20-Q Diagnostic OMR Session",
    reason:
      hasSufficientData
        ? "Simulate physical bubble marking speed and catch alignment drift before your next 200-Q mock."
        : "Record at least 10+ chapter answers so CEE Nepal can compute your exact weighted score / 200.",
    estimatedMinutes: hasSufficientData ? 50 : 20,
    href: "/dashboard/omr",
    ctaLabel: "Launch OMR Practice",
    priority: "high",
  });

  if (input.pendingPlanTasksCount > 0) {
    dailySteps.push({
      id: "step-planner",
      stepNumber: dailySteps.length + 1,
      title: `Check ${input.pendingPlanTasksCount} Pending Task(s) in Smart Planner`,
      reason: "Keep your 7-day study schedule aligned with NPT daily targets.",
      estimatedMinutes: 15,
      href: "/dashboard/planner",
      ctaLabel: "View Smart Planner",
      priority: "medium",
    });
  }

  return {
    programGroup: groupSpec.id,
    programGroupCode: groupSpec.code,
    programGroupLabel: groupSpec.shortLabel,
    liveScaleMaxMarks,
    specialtyPendingMarks: groupSpec.sectionWeights.specialtyPending,
    hasSufficientData,
    projectedScoreOutOf200,
    targetScoreOutOf200,
    gapToTarget,
    subjectProjections,
    topGainChapters,
    dailySteps,
  };
}
