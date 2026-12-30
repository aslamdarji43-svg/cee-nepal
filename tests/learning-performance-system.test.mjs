import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPersonalizedStudyPlan,
  buildSimulatorQuestionSelection,
  buildStrictMecChapterMockSelection,
  getGroupSimulatorBlueprint,
  normalizeCeeSectionKey,
} from "../src/lib/learning/engines.ts";
import { buildRankImprovementRoadmap } from "../src/lib/learning/roadmap.ts";
import {
  stripLeadingBullet,
  stripLeadingStepNumber,
} from "../src/components/math/formatProse.ts";
import { renderMixedKatexHtml } from "../src/components/math/katexRender.ts";
import { computeStudentAnalytics } from "../src/lib/analytics/compute.ts";
import {
  buildWeeklyPerformanceReport,
  getNptWeekWindow,
} from "../src/lib/analytics/weekly-report-core.ts";
import {
  MEC_PROGRAM_GROUPS,
  getMecProgramGroupSpec,
} from "../src/data/mec-syllabus.ts";
import {
  SAMPLE_CHAPTERS,
  SAMPLE_LESSONS,
  SAMPLE_LEVELS,
  SAMPLE_PATHWAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TOPICS,
} from "../src/data/sample-curriculum.ts";

const CEE = SAMPLE_PATHWAYS[0];
const PHY = SAMPLE_SUBJECTS[0];
const CHEM = SAMPLE_SUBJECTS[1];

test("buildPersonalizedStudyPlan respects selected study days, subject priorities, and daily MCQ target", () => {
  // 2026-12-28 is Monday (day 1). Pick only Mon(1), Wed(3), Fri(5) + high priority on CHEM
  const plan = buildPersonalizedStudyPlan({
    todayNpt: "2026-12-28",
    dailyHours: 3,
    focus: "balanced",
    daysAhead: 7,
    dueRevisionsCount: 4,
    unresolvedMistakesCount: 6,
    weakSubjects: [
      { subjectId: PHY.id, subjectName: "Physics", accuracy: 50 },
      { subjectId: CHEM.id, subjectName: "Chemistry", accuracy: 55 },
    ],
    incompleteChapters: [
      { subjectId: PHY.id, chapterId: "ch-phy", chapterTitle: "Mechanics", mecWeight: 10 },
      { subjectId: CHEM.id, chapterId: "ch-chem", chapterTitle: "Organic Chemistry", mecWeight: 17 },
    ],
    includeSpacedRevisions: true,
    targetExamDate: "2027-02-01",
    studyDays: [1, 3, 5],
    subjectPriorities: { [CHEM.id]: "high", [PHY.id]: "low" },
    dailyMcqTarget: 50,
    pendingPyqsCount: 120,
  });

  // Off-days (Tue 2026-12-29, Thu 2026-12-31, Sat 2027-01-02, Sun 2027-01-03) should not receive heavy study blocks
  const offDayTasks = plan.filter((t) =>
    ["2026-12-29", "2026-12-31", "2027-01-02", "2027-01-03"].includes(t.scheduled_npt_date)
  );
  assert.equal(offDayTasks.length, 0);

  // Monday 2026-12-28 should schedule Chemistry (high priority) before Physics
  const mondayLesson = plan.find(
    (t) => t.scheduled_npt_date === "2026-12-28" && t.task_type === "syllabus_lesson"
  );
  assert.ok(mondayLesson);
  assert.equal(mondayLesson.subject_id, CHEM.id);

  // Should schedule a PYQ batch across active study days
  assert.ok(plan.some((t) => t.task_type === "pyq_practice"));
});

test("computeStudentAnalytics separates PYQ vs Model, negative loss, stale topics, and real improvement delta", () => {
  const questions = [
    {
      id: "q-pyq-1",
      pathway_id: CEE.id,
      subject_id: PHY.id,
      chapter_id: SAMPLE_CHAPTERS[0].id,
      topic_id: SAMPLE_TOPICS[0].id,
      question_style: "pyq",
      source_year: 2024,
    },
    {
      id: "q-pyq-2",
      pathway_id: CEE.id,
      subject_id: PHY.id,
      chapter_id: SAMPLE_CHAPTERS[0].id,
      topic_id: SAMPLE_TOPICS[0].id,
      question_style: "pyq",
      source_year: 2025,
    },
    {
      id: "q-model-1",
      pathway_id: CEE.id,
      subject_id: CHEM.id,
      chapter_id: SAMPLE_CHAPTERS[1].id,
      topic_id: SAMPLE_TOPICS[1].id,
      question_style: "conceptual",
      source_year: null,
    },
  ];

  const base = {
    user_id: "u1",
    exam_id: null,
    attempt_mode: "custom_practice",
    subject_id: null,
    chapter_id: null,
    topic_id: null,
    duration_minutes: 15,
    marks_per_correct: 1,
    negative_marks_per_wrong: 0.25,
    started_at: "2026-12-01T08:00:00Z",
    expires_at: "2026-12-01T08:15:00Z",
    created_at: "2026-12-01T08:00:00Z",
    updated_at: "2026-12-01T08:10:00Z",
  };

  const attempts = [
    {
      ...base,
      id: "a1",
      title: "Early Test",
      pathway_id: CEE.id,
      status: "submitted",
      total_questions: 2,
      max_marks: 2,
      marks_obtained: -0.5,
      correct_count: 0,
      incorrect_count: 2,
      unanswered_count: 0,
      accuracy_percent: 0,
      submitted_at: "2026-12-01T08:10:00Z",
      time_taken_seconds: 100,
    },
    {
      ...base,
      id: "a2",
      title: "Later Test",
      pathway_id: CEE.id,
      status: "submitted",
      total_questions: 1,
      max_marks: 1,
      marks_obtained: 1,
      correct_count: 1,
      incorrect_count: 0,
      unanswered_count: 0,
      accuracy_percent: 100,
      submitted_at: "2026-12-28T08:10:00Z",
      time_taken_seconds: 50,
    },
  ];

  const answers = [
    {
      id: "ans1",
      attempt_id: "a1",
      question_id: "q-pyq-1",
      display_order: 1,
      selected_label: "A",
      marked_for_review: false,
      is_correct: false,
      marks_awarded: -0.25,
      created_at: "",
      updated_at: "",
    },
    {
      id: "ans2",
      attempt_id: "a1",
      question_id: "q-model-1",
      display_order: 2,
      selected_label: "B",
      marked_for_review: false,
      is_correct: false,
      marks_awarded: -0.25,
      created_at: "",
      updated_at: "",
    },
    {
      id: "ans3",
      attempt_id: "a2",
      question_id: "q-pyq-2",
      display_order: 1,
      selected_label: "C",
      marked_for_review: false,
      is_correct: true,
      marks_awarded: 1,
      created_at: "",
      updated_at: "",
    },
  ];

  const refNow = new Date("2026-12-30T10:00:00Z").getTime();
  const report = computeStudentAnalytics({
    activePathway: CEE,
    levels: SAMPLE_LEVELS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    lessons: SAMPLE_LESSONS,
    attempts,
    answers,
    questions,
    lessonProgress: [],
    revisionStats: { reviewsCount: 10, recallAccuracyPercent: 80, masteredCount: 2 },
    referenceNowMs: refNow,
  });

  assert.equal(report.sourceBreakdown.pyq.attempted, 2);
  assert.equal(report.sourceBreakdown.pyq.accuracyPercent, 50);
  assert.equal(report.sourceBreakdown.model.attempted, 1);
  assert.equal(report.sourceBreakdown.model.accuracyPercent, 0);
  assert.equal(report.negativeMarking.grossPositiveMarks, 1);
  assert.equal(report.negativeMarking.marksLostToNegatives, 0.5);
  assert.equal(report.improvementOverTime.firstHalfAvgScorePercent, -25);
  assert.equal(report.improvementOverTime.secondHalfAvgScorePercent, 100);
  assert.equal(report.improvementOverTime.deltaPercent, 125);
  // Topic 1 was last practiced 2026-12-01 (29 days before 2026-12-30) -> attention required
  assert.ok(
    report.attentionRequiredAreas.some((a) => a.daysSinceLastPractice >= 10)
  );
  assert.equal(report.revisionEffectiveness.recallAccuracyPercent, 80);
});

test("Weekly Performance Report computes NPT Mon-Sun windows and real weekly metrics", () => {
  // Wednesday 2026-12-30 -> week Mon 2026-12-28 .. Sun 2027-01-03
  const currentWin = getNptWeekWindow("2026-12-30", 0);
  assert.equal(currentWin.weekStartNpt, "2026-12-28");
  assert.equal(currentWin.weekEndNpt, "2027-01-03");

  const prevWin = getNptWeekWindow("2026-12-30", -1);
  assert.equal(prevWin.weekStartNpt, "2026-12-21");
  assert.equal(prevWin.weekEndNpt, "2026-12-27");

  const report = buildWeeklyPerformanceReport({
    weekOffset: 0,
    weekStartNpt: "2026-12-28",
    weekEndNpt: "2027-01-03",
    pathwaySlug: "cee-mecee-bl",
    pathwayTitle: "CEE / MECEE-BL",
    targetWeeklyHours: 20,
    dailyMcqTarget: 40,
    activeStudyDaysCount: 5,
    sessions: [
      { npt_date: "2026-12-28", duration_minutes: 120 },
      { npt_date: "2026-12-29", duration_minutes: 180 },
      { npt_date: "2026-12-20", duration_minutes: 300 }, // previous week excluded
    ],
    lessonProgress: [
      {
        lesson_id: "les-1",
        status: "completed",
        completed_at: "2026-12-29T10:00:00Z",
      },
    ],
    lessons: [{ id: "les-1", topic_id: "top-1" }],
    topics: [{ id: "top-1", chapter_id: "ch-1" }],
    chapters: [{ id: "ch-1", slug: "mechanics", title: "Mechanics", subject_id: "sub-phy" }],
    subjects: [{ id: "sub-phy", title: "Physics" }],
    attempts: [
      {
        id: "w-att-1",
        attempt_mode: "cee_simulator",
        status: "submitted",
        marks_obtained: 2.75,
        max_marks: 4,
        submitted_at: "2026-12-29T12:00:00Z",
        created_at: "2026-12-29T11:30:00Z",
      },
    ],
    answers: [
      {
        attempt_id: "w-att-1",
        question_id: "q1",
        selected_label: "A",
        is_correct: true,
        marks_awarded: 1,
      },
      {
        attempt_id: "w-att-1",
        question_id: "q2",
        selected_label: "B",
        is_correct: true,
        marks_awarded: 1,
      },
      {
        attempt_id: "w-att-1",
        question_id: "q3",
        selected_label: "C",
        is_correct: true,
        marks_awarded: 1,
      },
      {
        attempt_id: "w-att-1",
        question_id: "q4",
        selected_label: "D",
        is_correct: false,
        marks_awarded: -0.25,
      },
    ],
    questions: [
      { id: "q1", subject_id: "sub-phy", chapter_id: "ch-1", source: "CEE 2024", source_year: 2024, question_style: "pyq" },
      { id: "q2", subject_id: "sub-phy", chapter_id: "ch-1", source: "Model", source_year: null, question_style: "conceptual" },
      { id: "q3", subject_id: "sub-phy", chapter_id: "ch-1", source: "Model", source_year: null, question_style: "conceptual" },
      { id: "q4", subject_id: "sub-phy", chapter_id: "ch-1", source: "CEE 2023", source_year: 2023, question_style: "pyq" },
    ],
    revisionLogs: [
      { npt_date: "2026-12-29", recall_correct: true },
      { npt_date: "2026-12-29", recall_correct: false },
    ],
  });

  assert.equal(report.studyMinutes, 300);
  assert.equal(report.studyTargetPercent, 25); // 300 / 1200 mins
  assert.equal(report.lessonsCompletedCount, 1);
  assert.equal(report.chaptersCompletedThisWeekCount, 1);
  assert.equal(report.mcqsAttempted, 4);
  assert.equal(report.pyqsAttempted, 2);
  assert.equal(report.practiceAccuracyPercent, 75);
  assert.equal(report.mockTestsCompleted, 1);
  assert.equal(report.mockAveragePercent, 68.8);
  assert.equal(report.negativeMarksLost, 0.25);
  assert.equal(report.revisionsCompleted, 2);
  assert.equal(report.revisionRecallAccuracyPercent, 50);
  assert.equal(report.strongestSubjects.length, 1);
});

test("normalizeCeeSectionKey converts capitalized/display DB mec_section labels so 200-Q and 100-Q simulator assemble accurately", () => {
  assert.equal(normalizeCeeSectionKey("Physics"), "physics");
  assert.equal(normalizeCeeSectionKey("Chemistry"), "chemistry");
  assert.equal(normalizeCeeSectionKey("Botany"), "botany");
  assert.equal(normalizeCeeSectionKey("Zoology"), "zoology");
  assert.equal(normalizeCeeSectionKey("Mental Agility Test (MAT)"), "mat");

  const quotas = [
    { chapterId: "c-zoo", chapterTitle: "Zoology", mecSection: normalizeCeeSectionKey("Zoology"), requiredWeight: 40 },
    { chapterId: "c-bot", chapterTitle: "Botany", mecSection: normalizeCeeSectionKey("Botany"), requiredWeight: 40 },
    { chapterId: "c-chem", chapterTitle: "Chemistry", mecSection: normalizeCeeSectionKey("Chemistry"), requiredWeight: 50 },
    { chapterId: "c-phy", chapterTitle: "Physics", mecSection: normalizeCeeSectionKey("Physics"), requiredWeight: 50 },
    { chapterId: "c-mat", chapterTitle: "MAT", mecSection: normalizeCeeSectionKey("Mental Agility Test (MAT)"), requiredWeight: 20 },
  ];

  const pool = quotas.flatMap((q) =>
    Array.from({ length: q.requiredWeight + 2 }, (_, idx) => ({
      id: `${q.chapterId}-q-${idx}`,
      chapterId: q.chapterId,
      mecSection: q.mecSection,
    }))
  );

  const strict = buildStrictMecChapterMockSelection(pool, quotas, (arr) => [...arr]);
  assert.equal(strict.ok, true);
  assert.equal(strict.questionIds.length, 200);
  assert.deepEqual(strict.sectionCounts, {
    zoology: 40,
    botany: 40,
    chemistry: 50,
    physics: 50,
    mat: 20,
  });

  const sprint100 = buildSimulatorQuestionSelection(
    pool.map((p) => ({ id: p.id, section: p.mecSection })),
    "half_100",
    (arr) => [...arr]
  );
  assert.equal(sprint100.questionIds.length, 100);
});

test("MEC 2026 program groups I-IV total 200 marks and preserve Group I default", () => {
  assert.equal(MEC_PROGRAM_GROUPS.length, 4);
  const ids = MEC_PROGRAM_GROUPS.map((g) => g.id);
  assert.deepEqual(ids, [
    "group_1_mbbs",
    "group_2_allied",
    "group_3_bph",
    "group_4_bns",
  ]);

  for (const group of MEC_PROGRAM_GROUPS) {
    const sum = group.distribution.reduce((acc, row) => acc + row.questions, 0);
    assert.equal(sum, 200, `${group.id} distribution must total 200`);
    assert.equal(group.durationMinutes, 180);
    assert.equal(group.marksPerCorrect, 1);
    assert.equal(group.negativeMarksPerWrong, 0.25);
    assert.equal(group.fullBankSupported, group.id === "group_1_mbbs");
  }

  assert.equal(getMecProgramGroupSpec(null).id, "group_1_mbbs");
  assert.equal(getMecProgramGroupSpec("unknown").id, "group_1_mbbs");
  assert.equal(getMecProgramGroupSpec("group_2_allied").id, "group_2_allied");
  assert.equal(getMecProgramGroupSpec("group_3_bph").id, "group_3_bph");
  assert.equal(getMecProgramGroupSpec("group_4_bns").id, "group_4_bns");
});

test("renderMixedKatexHtml handles bold wrapping math, mhchem reactions, symbols, and invalid syntax fallback cleanly", () => {
  const boldMathHtml = renderMixedKatexHtml(
    "**Trap 3 — $9+2$ vs $9+0$ Microtubules ($K = \\infty$)**"
  );
  assert.equal(boldMathHtml.includes("**"), false);
  assert.ok(boldMathHtml.includes("<strong>Trap 3 — "));
  assert.ok(boldMathHtml.includes('class="katex"'));

  const chemAndPhysicsHtml = renderMixedKatexHtml(
    "Water $\\ce{2H2 + O2 -> 2H2O}$, Energy $E = mc^2$, Kinetic \\(K = \\frac{1}{2}mv^2\\), pH $\\text{pH} = -\\log[\\text{H}^+]$, $\\lambda = h/p$, units $\\mu\\text{m}, \\Omega, \\theta, \\alpha, \\beta$"
  );
  assert.ok(chemAndPhysicsHtml.includes('class="katex"'));
  assert.equal(chemAndPhysicsHtml.includes("\\("), false);
  assert.equal(chemAndPhysicsHtml.includes("\\)"), false);
  assert.equal(chemAndPhysicsHtml.includes("katex-error"), false);

  const invalidFallback = renderMixedKatexHtml("Broken $\\frac{1$ formula");
  assert.equal(invalidFallback.includes("katex-error"), false);
  assert.ok(invalidFallback.includes("Equation formatting notice"));
});

test("stripLeadingBullet and stripLeadingStepNumber eliminate duplicate list prefixes without harming years", () => {
  assert.equal(
    stripLeadingBullet("• • Explain the cell theory"),
    "Explain the cell theory"
  );
  assert.equal(stripLeadingBullet("- * Osmosis"), "Osmosis");
  assert.equal(
    stripLeadingBullet("**Definition:** A **cell** is the unit of life"),
    "**Definition:** A **cell** is the unit of life"
  );
  assert.equal(
    stripLeadingStepNumber("1. 1 1665 — Robert Hooke"),
    "1665 — Robert Hooke"
  );
  assert.equal(
    stripLeadingStepNumber("2. 2 1674 — Leeuwenhoek"),
    "1674 — Leeuwenhoek"
  );
  assert.equal(
    stripLeadingStepNumber("1665 — Robert Hooke"),
    "1665 — Robert Hooke"
  );
});

test("Group I-IV simulator blueprints and roadmaps enforce program-specific weights", () => {
  const g1 = getGroupSimulatorBlueprint("group_1_mbbs", "full_200");
  assert.equal(g1.supported, true);
  assert.equal(g1.totalQuestions, 200);
  assert.equal(g1.sectionTargets.physics, 50);
  assert.equal(g1.sectionTargets.chemistry, 50);

  const g2Full = getGroupSimulatorBlueprint("group_2_allied", "full_200");
  assert.equal(g2Full.supported, false);

  const g2Half = getGroupSimulatorBlueprint("group_2_allied", "half_100");
  assert.equal(g2Half.supported, true);
  assert.equal(g2Half.sectionTargets.physics, 22);
  assert.equal(g2Half.sectionTargets.chemistry, 22);

  const g4Full = getGroupSimulatorBlueprint("group_4_bns", "full_200");
  assert.equal(g4Full.supported, false);

  const g4Mat = getGroupSimulatorBlueprint("group_4_bns", "sectional_50");
  assert.equal(g4Mat.supported, true);
  assert.equal(g4Mat.totalQuestions, 20);
  assert.equal(g4Mat.sectionTargets.physics, 0);
  assert.equal(g4Mat.sectionTargets.mat, 20);

  const emptyReport = computeStudentAnalytics({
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
  const g4Roadmap = buildRankImprovementRoadmap({
    report: emptyReport,
    dueRevisionCount: 0,
    unresolvedMistakeCount: 0,
    pendingPlanTasksCount: 0,
    programGroup: "group_4_bns",
  });
  assert.equal(g4Roadmap.liveScaleMaxMarks, 20);
  assert.equal(g4Roadmap.specialtyPendingMarks, 180);
  assert.equal(g4Roadmap.subjectProjections.length, 1);
  assert.equal(g4Roadmap.subjectProjections[0].key, "mat");
});
