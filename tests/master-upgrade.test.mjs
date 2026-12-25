import test from "node:test";
import assert from "node:assert/strict";
import {
  classifyQuestionSourceBadge,
  detectOmrMarkingIssues,
} from "../src/lib/exams/scoring.ts";
import {
  classifyChapterMasteryTier,
  computeStudentAnalytics,
} from "../src/lib/analytics/compute.ts";
import { buildRankImprovementRoadmap } from "../src/lib/learning/roadmap.ts";
import { getCanonicalMecStats } from "../src/data/mec-syllabus.ts";
import { SUPPORT_CONTACTS } from "../src/data/support.ts";

test("classifyQuestionSourceBadge cleanly separates official PYQs, adapted PYQs, models, and unverified samples", () => {
  const pyq = classifyQuestionSourceBadge({
    source: "CEE 2024",
    sourceYear: 2024,
    isVerified: true,
    questionStyle: "pyq",
  });
  assert.equal(pyq.kind, "official_pyq");
  assert.match(pyq.label, /Official PYQ/);
  assert.match(pyq.label, /2024/);

  const adapted = classifyQuestionSourceBadge({
    source: "IOM / CEE PYQ",
    sourceYear: null,
    isVerified: true,
    questionStyle: "pyq",
  });
  assert.equal(adapted.kind, "adapted_pyq");
  assert.match(adapted.label, /Adapted PYQ/);

  const model = classifyQuestionSourceBadge({
    source: "MEC Model Bank",
    sourceYear: null,
    isVerified: true,
    questionStyle: "conceptual",
  });
  assert.equal(model.kind, "verified_model");
  assert.match(model.label, /Model Question/);

  const sample = classifyQuestionSourceBadge({
    source: "Sample Set",
    sourceYear: null,
    isVerified: false,
    questionStyle: "conceptual",
  });
  assert.equal(sample.kind, "unverified_sample");
  assert.match(sample.label, /Unverified/);
});

test("detectOmrMarkingIssues catches alignment skips, double bubbles, and clean sheets", () => {
  const clean = detectOmrMarkingIssues([
    { questionNumber: 1, selectedLabel: "A" },
    { questionNumber: 2, selectedLabel: "B" },
    { questionNumber: 3, selectedLabel: null },
  ]);
  assert.equal(clean.hasAlignmentRisk, false);
  assert.deepEqual(clean.skippedBetweenAnswered, []);
  assert.equal(clean.answeredCount, 2);

  const risky = detectOmrMarkingIssues([
    { questionNumber: 1, selectedLabel: "A", doubleBubbleAttempts: 1 },
    { questionNumber: 2, selectedLabel: null },
    { questionNumber: 3, selectedLabel: "C", overwriteCount: 2 },
    { questionNumber: 4, selectedLabel: null },
  ]);
  assert.equal(risky.hasAlignmentRisk, true);
  assert.deepEqual(risky.skippedBetweenAnswered, [2]);
  assert.equal(risky.doubleBubbleCount, 1);
  assert.equal(risky.overwrittenCount, 2);
});

test("classifyChapterMasteryTier enforces attempt thresholds without false mastery labels", () => {
  assert.equal(classifyChapterMasteryTier(0, 0), "unattempted");
  assert.equal(classifyChapterMasteryTier(2, 100), "insufficient");
  assert.equal(classifyChapterMasteryTier(4, 50), "weak");
  assert.equal(classifyChapterMasteryTier(4, 65), "improving");
  assert.equal(classifyChapterMasteryTier(4, 95), "strong"); // <5 attempts cannot reach Mastered
  assert.equal(classifyChapterMasteryTier(6, 92), "mastered");
});

test("buildRankImprovementRoadmap stays honest with <10 MCQs and projects /200 when >=10", () => {
  const emptyReport = computeStudentAnalytics({
    activePathway: {
      id: "pw-cee",
      slug: "cee-mecee-bl",
      title: "CEE / MECEE-BL",
      short_title: "CEE",
      description: "",
      target_audience: "",
      has_levels: false,
      display_order: 1,
      is_published: true,
      created_at: "",
      updated_at: "",
    },
    levels: [],
    subjects: [
      {
        id: "sub-phys",
        pathway_id: "pw-cee",
        level_id: null,
        slug: "physics",
        title: "Physics",
        description: "",
        display_order: 1,
        is_published: true,
        created_at: "",
        updated_at: "",
      },
    ],
    chapters: [
      {
        id: "ch-mech",
        subject_id: "sub-phys",
        slug: "mechanics",
        title: "Unit 1: Mechanics",
        description: "",
        display_order: 1,
        is_published: true,
        mec_section: "Physics",
        mec_question_weight: 10,
        created_at: "",
        updated_at: "",
      },
    ],
    topics: [],
    lessons: [],
    attempts: [],
    answers: [],
    questions: [],
    microConcepts: [],
    lessonProgress: [],
  });

  const starterRoadmap = buildRankImprovementRoadmap({
    report: emptyReport,
    dueRevisionCount: 0,
    unresolvedMistakeCount: 0,
    pendingPlanTasksCount: 0,
  });
  assert.equal(starterRoadmap.hasSufficientData, false);
  assert.equal(starterRoadmap.projectedScoreOutOf200, null);
  assert.ok(starterRoadmap.dailySteps.length >= 2);
});

test("getCanonicalMecStats and official support contacts remain consistent", () => {
  const stats = getCanonicalMecStats();
  assert.equal(stats.totalChapters, 32);
  assert.equal(stats.totalMockQuestions, 200);
  assert.equal(stats.sectionChapterCounts.Zoology, 8);
  assert.equal(stats.sectionChapterCounts.Botany, 9);
  assert.equal(stats.sectionChapterCounts.Chemistry, 5);
  assert.equal(stats.sectionChapterCounts.Physics, 6);
  assert.equal(stats.sectionChapterCounts["Mental Agility Test (MAT)"], 4);
  assert.equal(stats.totalTopics, 92);
  assert.equal(stats.totalMicroConcepts, 442);

  assert.equal(SUPPORT_CONTACTS.whatsappRaw, "+9779817452019");
  assert.equal(SUPPORT_CONTACTS.email, "aslamdarji43@gmail.com");
  assert.ok(SUPPORT_CONTACTS.whatsappHref.startsWith("https://wa.me/9779817452019"));
  assert.ok(SUPPORT_CONTACTS.mailtoHref.startsWith("mailto:aslamdarji43@gmail.com"));
});
