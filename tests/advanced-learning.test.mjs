import assert from "node:assert/strict";
import test from "node:test";
import {
  buildPersonalizedStudyPlan,
  buildSimulatorQuestionSelection,
  calibrateAdaptiveDifficulty,
  classifyCeeQuestionSection,
  computeRevisionTransition,
  findMissedTasksForRollover,
  selectAdaptiveQuestionIds,
  summarizeMistakeEntries,
  summarizeRevisionDeck,
} from "../src/lib/learning/engines.ts";

test("summarizeMistakeEntries aggregates mastery and error categories accurately", () => {
  const summary = summarizeMistakeEntries([
    { mastery_status: "unresolved", error_category: "conceptual" },
    { mastery_status: "unresolved", error_category: "calculation" },
    { mastery_status: "improving", error_category: "conceptual" },
    { mastery_status: "mastered", error_category: "silly" },
  ]);

  assert.equal(summary.total, 4);
  assert.equal(summary.unresolved, 2);
  assert.equal(summary.improving, 1);
  assert.equal(summary.mastered, 1);
  assert.equal(summary.byCategory.conceptual, 2);
  assert.equal(summary.byCategory.calculation, 1);
  assert.equal(summary.byCategory.silly, 1);
});

test("computeRevisionTransition enforces D1 -> D3 -> D7 -> D14 -> D30 -> MASTERED and reset on forgot", () => {
  const d1ToD3 = computeRevisionTransition("D1", "good", true);
  assert.equal(d1ToD3.nextStage, "D3");
  assert.equal(d1ToD3.nextDays, 3);
  assert.equal(d1ToD3.isForgotten, false);

  const d3ToD7 = computeRevisionTransition("D3", "good", true);
  assert.equal(d3ToD7.nextStage, "D7");

  const d7ToD14 = computeRevisionTransition("D7", "good", true);
  assert.equal(d7ToD14.nextStage, "D14");

  const d14ToD30 = computeRevisionTransition("D14", "good", true);
  assert.equal(d14ToD30.nextStage, "D30");

  const d30ToMastered = computeRevisionTransition("D30", "good", true);
  assert.equal(d30ToMastered.nextStage, "MASTERED");

  const forgotReset = computeRevisionTransition("D14", "forgot", false);
  assert.equal(forgotReset.nextStage, "D1");
  assert.equal(forgotReset.nextDays, 1);
  assert.equal(forgotReset.isForgotten, true);
});

test("summarizeRevisionDeck counts due today, overdue, forgotten, and mastered cards", () => {
  const deck = summarizeRevisionDeck(
    [
      {
        due_npt_date: "2026-12-22",
        interval_stage: "D1",
        is_forgotten_flag: true,
        lapse_count: 2,
      },
      {
        due_npt_date: "2026-12-24",
        interval_stage: "D7",
        is_forgotten_flag: false,
        lapse_count: 0,
      },
      {
        due_npt_date: "2027-01-10",
        interval_stage: "MASTERED",
        is_forgotten_flag: false,
        lapse_count: 0,
      },
    ],
    "2026-12-24"
  );

  assert.equal(deck.totalCards, 3);
  assert.equal(deck.dueToday, 2);
  assert.equal(deck.overdueCount, 1);
  assert.equal(deck.forgottenCount, 1);
  assert.equal(deck.masteredCount, 1);
});

test("calibrateAdaptiveDifficulty adjusts difficulty based on real student accuracy & mock average", () => {
  const beginner = calibrateAdaptiveDifficulty({
    overallAccuracy: 40,
    totalQuestionsAttempted: 4,
    recentMockAveragePercent: null,
    unresolvedMistakesCount: 2,
  });
  assert.equal(beginner.recommendedDifficulty, "medium");

  const struggling = calibrateAdaptiveDifficulty({
    overallAccuracy: 48,
    totalQuestionsAttempted: 80,
    recentMockAveragePercent: 42,
    unresolvedMistakesCount: 18,
  });
  assert.equal(struggling.recommendedDifficulty, "easy");

  const topPerformer = calibrateAdaptiveDifficulty({
    overallAccuracy: 85,
    totalQuestionsAttempted: 150,
    recentMockAveragePercent: 82,
    unresolvedMistakesCount: 5,
  });
  assert.equal(topPerformer.recommendedDifficulty, "hard");
});

test("selectAdaptiveQuestionIds prioritizes weak chapters without duplicate selection", () => {
  const pool = [
    { id: "q1", difficulty: "medium", chapter_id: "c_strong", subject_id: "s1" },
    { id: "q2", difficulty: "hard", chapter_id: "c_weak", subject_id: "s1" },
    { id: "q3", difficulty: "easy", chapter_id: "c_weak", subject_id: "s2" },
    { id: "q4", difficulty: "easy", chapter_id: "c_other", subject_id: "s2" },
  ];

  const picked = selectAdaptiveQuestionIds({
    pool,
    weakChapterIds: ["c_weak"],
    weakSubjectIds: ["s2"],
    mistakeQuestionIds: new Set(["q3"]),
    recommendedDifficulty: "easy",
    count: 2,
  });

  assert.equal(picked.length, 2);
  assert.equal(new Set(picked).size, 2);
  assert.ok(picked.includes("q3"));
  assert.ok(picked.includes("q2"));
});

test("buildSimulatorQuestionSelection allocates official 200-Q MECEE-BL blueprint proportions", () => {
  const pool = [];
  for (let i = 0; i < 80; i++) pool.push({ id: `p${i}`, section: "physics" });
  for (let i = 0; i < 80; i++) pool.push({ id: `c${i}`, section: "chemistry" });
  for (let i = 0; i < 60; i++) pool.push({ id: `b${i}`, section: "botany" });
  for (let i = 0; i < 60; i++) pool.push({ id: `z${i}`, section: "zoology" });
  for (let i = 0; i < 30; i++) pool.push({ id: `m${i}`, section: "mat" });

  assert.equal(
    classifyCeeQuestionSection({
      subjectSlug: "biology",
      chapterSlug: "botany-plant-kingdom",
    }),
    "botany"
  );
  assert.equal(
    classifyCeeQuestionSection({
      subjectSlug: "biology",
      chapterSlug: "zoology-animal-tissues",
    }),
    "zoology"
  );

  const result = buildSimulatorQuestionSelection(pool, "full_200", (arr) => [...arr]);
  assert.equal(result.questionIds.length, 200);
  assert.equal(result.sectionCounts.physics, 50);
  assert.equal(result.sectionCounts.chemistry, 50);
  assert.equal(result.sectionCounts.botany, 40);
  assert.equal(result.sectionCounts.zoology, 40);
  assert.equal(result.sectionCounts.mat, 20);
});

test("findMissedTasksForRollover and buildPersonalizedStudyPlan detect missed tasks and build 7-day schedules", () => {
  const missed = findMissedTasksForRollover(
    [
      {
        id: "t1",
        scheduled_npt_date: "2026-12-22",
        is_completed: false,
        was_rescheduled: false,
        rescheduled_from_date: null,
      },
      {
        id: "t2",
        scheduled_npt_date: "2026-12-22",
        is_completed: true,
        was_rescheduled: false,
        rescheduled_from_date: null,
      },
      {
        id: "t3",
        scheduled_npt_date: "2026-12-24",
        is_completed: false,
        was_rescheduled: false,
        rescheduled_from_date: null,
      },
    ],
    "2026-12-24"
  );

  assert.equal(missed.length, 1);
  assert.equal(missed[0].id, "t1");

  const plan = buildPersonalizedStudyPlan({
    todayNpt: "2026-12-24",
    dailyHours: 4,
    focus: "balanced",
    daysAhead: 7,
    dueRevisionsCount: 5,
    unresolvedMistakesCount: 10,
    weakSubjects: [{ subjectId: "s1", subjectName: "Physics", accuracy: 45 }],
    incompleteChapters: [
      { subjectId: "s1", chapterId: "ch1", chapterTitle: "Rotational Dynamics" },
    ],
    includeSpacedRevisions: true,
    targetExamDate: "2027-01-15",
  });

  assert.ok(plan.length >= 14);
  assert.ok(plan.some((t) => t.task_type === "spaced_revision"));
  assert.ok(plan.some((t) => t.task_type === "mock_simulator"));
  assert.ok(plan.some((t) => t.task_type === "weak_topic_drill"));
});
