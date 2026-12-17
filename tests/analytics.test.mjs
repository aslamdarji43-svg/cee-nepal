import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyStrength,
  computeStudentAnalytics,
} from "../src/lib/analytics/compute.ts";
import {
  SAMPLE_CHAPTERS,
  SAMPLE_LESSONS,
  SAMPLE_LEVELS,
  SAMPLE_PATHWAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TOPICS,
} from "../src/data/sample-curriculum.ts";

const CEE_PATHWAY = SAMPLE_PATHWAYS[0];
const NEB_PATHWAY = SAMPLE_PATHWAYS[1];
const PHY_SUB = SAMPLE_SUBJECTS[0];
const CHEM_SUB = SAMPLE_SUBJECTS[1];
const PHY_CHAP = SAMPLE_CHAPTERS[0];
const PHY_TOP = SAMPLE_TOPICS[0];

test("computeStudentAnalytics handles empty student history cleanly", () => {
  const report = computeStudentAnalytics({
    activePathway: CEE_PATHWAY,
    levels: SAMPLE_LEVELS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    lessons: SAMPLE_LESSONS,
    attempts: [],
    answers: [],
    questions: [],
    lessonProgress: [],
  });

  assert.equal(report.overview.totalTestsAttempted, 0);
  assert.equal(report.overview.totalTestsCompleted, 0);
  assert.equal(report.overview.overallAccuracyPercent, 0);
  assert.equal(report.testTrends.length, 0);
  assert.equal(report.recommendations[0].category, "more_practice");
});

test("classifyStrength avoids labelling topics weak when attempts < 3", () => {
  assert.equal(classifyStrength(2, 0), "insufficient_data");
  assert.equal(classifyStrength(3, 33.3), "weak");
  assert.equal(classifyStrength(4, 65), "developing");
  assert.equal(classifyStrength(4, 85), "strong");
});

test("computeStudentAnalytics calculates subject/chapter/topic trends and isolates pathways", () => {
  const q1 = "q-phy-1";
  const q2 = "q-phy-2";
  const q3 = "q-phy-3";
  const qChem = "q-chem-1";
  const qNeb = "q-neb-1";

  const questions = [
    {
      id: q1,
      pathway_id: CEE_PATHWAY.id,
      subject_id: PHY_SUB.id,
      chapter_id: PHY_CHAP.id,
      topic_id: PHY_TOP.id,
    },
    {
      id: q2,
      pathway_id: CEE_PATHWAY.id,
      subject_id: PHY_SUB.id,
      chapter_id: PHY_CHAP.id,
      topic_id: PHY_TOP.id,
    },
    {
      id: q3,
      pathway_id: CEE_PATHWAY.id,
      subject_id: PHY_SUB.id,
      chapter_id: PHY_CHAP.id,
      topic_id: PHY_TOP.id,
    },
    {
      id: qChem,
      pathway_id: CEE_PATHWAY.id,
      subject_id: CHEM_SUB.id,
      chapter_id: null,
      topic_id: null,
    },
    {
      id: qNeb,
      pathway_id: NEB_PATHWAY.id,
      subject_id: SAMPLE_SUBJECTS[4].id,
      chapter_id: null,
      topic_id: null,
    },
  ];

  const baseAttempt = {
    user_id: "u1",
    exam_id: null,
    attempt_mode: "custom_practice",
    subject_id: null,
    chapter_id: null,
    topic_id: null,
    duration_minutes: 10,
    marks_per_correct: 1,
    negative_marks_per_wrong: 0.25,
    started_at: "2026-12-17T08:00:00Z",
    expires_at: "2026-12-17T08:10:00Z",
    created_at: "2026-12-17T08:00:00Z",
    updated_at: "2026-12-17T08:05:00Z",
  };

  const attempts = [
    {
      ...baseAttempt,
      id: "att-1",
      title: "CEE Test 1",
      pathway_id: CEE_PATHWAY.id,
      status: "submitted",
      total_questions: 2,
      max_marks: 2,
      marks_obtained: -0.5,
      correct_count: 0,
      incorrect_count: 2,
      unanswered_count: 0,
      accuracy_percent: 0,
      submitted_at: "2026-12-17T08:05:00Z",
      time_taken_seconds: 120,
    },
    {
      ...baseAttempt,
      id: "att-2",
      title: "CEE Test 2",
      pathway_id: CEE_PATHWAY.id,
      status: "submitted",
      total_questions: 2,
      max_marks: 2,
      marks_obtained: 2,
      correct_count: 2,
      incorrect_count: 0,
      unanswered_count: 0,
      accuracy_percent: 100,
      submitted_at: "2026-12-17T09:05:00Z",
      time_taken_seconds: 80,
    },
    {
      ...baseAttempt,
      id: "att-neb",
      title: "NEB Test",
      pathway_id: NEB_PATHWAY.id,
      status: "submitted",
      total_questions: 1,
      max_marks: 1,
      marks_obtained: 1,
      correct_count: 1,
      incorrect_count: 0,
      unanswered_count: 0,
      accuracy_percent: 100,
      submitted_at: "2026-12-17T10:05:00Z",
      time_taken_seconds: 30,
    },
  ];

  const answers = [
    {
      id: "a1",
      attempt_id: "att-1",
      question_id: q1,
      display_order: 1,
      selected_label: "A",
      marked_for_review: false,
      is_correct: false,
      marks_awarded: -0.25,
      created_at: "2026-12-17T08:01:00Z",
      updated_at: "2026-12-17T08:01:00Z",
    },
    {
      id: "a2",
      attempt_id: "att-1",
      question_id: q2,
      display_order: 2,
      selected_label: "A",
      marked_for_review: false,
      is_correct: false,
      marks_awarded: -0.25,
      created_at: "2026-12-17T08:02:00Z",
      updated_at: "2026-12-17T08:02:00Z",
    },
    {
      id: "a3",
      attempt_id: "att-2",
      question_id: q3,
      display_order: 1,
      selected_label: "B",
      marked_for_review: false,
      is_correct: true,
      marks_awarded: 1,
      created_at: "2026-12-17T09:01:00Z",
      updated_at: "2026-12-17T09:01:00Z",
    },
    {
      id: "a4",
      attempt_id: "att-2",
      question_id: qChem,
      display_order: 2,
      selected_label: "C",
      marked_for_review: false,
      is_correct: true,
      marks_awarded: 1,
      created_at: "2026-12-17T09:02:00Z",
      updated_at: "2026-12-17T09:02:00Z",
    },
  ];

  const report = computeStudentAnalytics({
    activePathway: CEE_PATHWAY,
    levels: SAMPLE_LEVELS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    lessons: SAMPLE_LESSONS,
    attempts,
    answers,
    questions,
    lessonProgress: [],
  });

  assert.equal(report.overview.totalTestsCompleted, 2);
  assert.equal(report.overview.totalQuestionsAttempted, 4);
  assert.equal(report.overview.overallAccuracyPercent, 50);
  assert.equal(report.overview.totalMarksObtained, 1.5);
  assert.equal(report.overview.averageTimePerQuestionSeconds, 50);

  const phyStats = report.subjectAnalytics.find((s) => s.subjectId === PHY_SUB.id);
  assert.ok(phyStats);
  assert.equal(phyStats.questionsAttempted, 3);
  assert.equal(phyStats.accuracyPercent, 33.3);
  assert.equal(phyStats.improvementDelta, 100);

  assert.equal(report.topicAnalytics[0].strength, "weak");
  assert.ok(
    report.recommendations.some((r) => r.category === "weak_topic")
  );
  assert.equal(report.testTrends.length, 2);
});
