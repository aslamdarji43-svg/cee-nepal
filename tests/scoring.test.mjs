import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateExamScore,
  classifyQuestionSourceBadge,
  pickUniqueRandomItems,
} from "../src/lib/exams/scoring.ts";
import { parseVideoUrl } from "../src/lib/curriculum/video.ts";

test("calculateExamScore computes standard +1 / -0.25 / 0 scoring accurately", () => {
  const result = calculateExamScore(
    [
      { selectedLabel: "A", correctLabel: "A" },
      { selectedLabel: "B", correctLabel: "C" },
      { selectedLabel: null, correctLabel: "D" },
      { selectedLabel: "D", correctLabel: "D" },
    ],
    1,
    0.25
  );

  assert.equal(result.totalQuestions, 4);
  assert.equal(result.correctCount, 2);
  assert.equal(result.incorrectCount, 1);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.marksObtained, 1.75);
  assert.equal(result.maxMarks, 4);
  assert.equal(result.accuracyPercent, 50);
});

test("calculateExamScore supports custom +4 / -1 and zero negative marking rules", () => {
  const custom = calculateExamScore(
    [
      { selectedLabel: "A", correctLabel: "A" },
      { selectedLabel: "B", correctLabel: "A" },
    ],
    4,
    1
  );
  assert.equal(custom.marksObtained, 3);
  assert.equal(custom.maxMarks, 8);

  const relaxed = calculateExamScore(
    [
      { selectedLabel: "B", correctLabel: "A" },
      { selectedLabel: "C", correctLabel: "A" },
    ],
    1,
    0
  );
  assert.equal(relaxed.marksObtained, 0);
  assert.equal(relaxed.incorrectCount, 2);
});

test("pickUniqueRandomItems returns unique items without repeats", () => {
  const pool = ["q1", "q2", "q3", "q4", "q5", "q6"];
  const picked = pickUniqueRandomItems(pool, 4);

  assert.equal(picked.length, 4);
  assert.equal(new Set(picked).size, 4);
  for (const id of picked) {
    assert.ok(pool.includes(id));
  }

  const capped = pickUniqueRandomItems(pool, 20);
  assert.equal(capped.length, 6);
  assert.equal(new Set(capped).size, 6);
});

test("parseVideoUrl allows YouTube HTTPS and blocks unsafe protocols", () => {
  const yt = parseVideoUrl("https://youtu.be/dQw4w9WgXcQ");
  assert.equal(yt?.kind, "youtube");
  assert.equal(
    yt?.embedUrl,
    "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=0"
  );

  const unsafe = parseVideoUrl("javascript:alert(1)");
  assert.equal(unsafe?.kind, "unsupported");
});

test("classifyQuestionSourceBadge separates original practice from verified PYQs", () => {
  const original = classifyQuestionSourceBadge({
    source: "Original CEE Nepal Botany Lesson Practice",
    sourceYear: null,
    isVerified: true,
    questionStyle: "conceptual",
  });
  assert.equal(original.kind, "verified_model");

  const official = classifyQuestionSourceBadge({
    source: "CEE 2021 PYQ",
    sourceYear: 2021,
    isVerified: true,
    questionStyle: "pyq",
  });
  assert.equal(official.kind, "official_pyq");

  const adapted = classifyQuestionSourceBadge({
    source: "IOM / CEE PYQ",
    sourceYear: null,
    isVerified: true,
    questionStyle: "pyq",
  });
  assert.equal(adapted.kind, "adapted_pyq");
});
