import assert from "node:assert/strict";
import test from "node:test";
import {
  MEC_EXAM_RULES,
  MEC_SYLLABUS_BLUEPRINT,
  flattenMecMicroSyllabus,
} from "../src/data/mec-syllabus.ts";
import { buildStrictMecChapterMockSelection } from "../src/lib/learning/engines.ts";

const SECTION_KEY_MAP = {
  Zoology: "zoology",
  Botany: "botany",
  Chemistry: "chemistry",
  Physics: "physics",
  "Mental Agility Test (MAT)": "mat",
};

test("MEC syllabus blueprint matches exact 200-question distribution across 32 chapters", () => {
  assert.equal(MEC_EXAM_RULES.totalQuestions, 200);
  assert.equal(MEC_EXAM_RULES.durationMinutes, 180);
  assert.equal(MEC_EXAM_RULES.negativeMarksPerWrong, 0.25);
  assert.equal(MEC_SYLLABUS_BLUEPRINT.length, 32);

  const sectionTotals = {
    Zoology: 0,
    Botany: 0,
    Chemistry: 0,
    Physics: 0,
    "Mental Agility Test (MAT)": 0,
  };
  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    sectionTotals[ch.section] += ch.questionWeight;
  }
  assert.deepEqual(sectionTotals, MEC_EXAM_RULES.sectionTotals);

  const flat = flattenMecMicroSyllabus();
  const topics = flat.filter((n) => n.nodeLevel === "topic");
  const subtopics = flat.filter((n) => n.nodeLevel === "subtopic");
  const microConcepts = flat.filter((n) => n.nodeLevel === "micro_concept");

  assert.equal(topics.length, 92);
  assert.equal(subtopics.length, 132);
  assert.equal(microConcepts.length, 442);
  assert.equal(flat.length, 666);

  const matNonTopics = flat.filter(
    (n) => n.section === "Mental Agility Test (MAT)" && n.nodeLevel !== "topic"
  );
  assert.ok(matNonTopics.length > 0);
  assert.ok(
    matNonTopics.every(
      (n) => n.isOfficialMec === false && n.needsAdminReview === true
    )
  );
});

test("buildStrictMecChapterMockSelection enforces exact chapterwise 200-Q quotas and section ordering", () => {
  const quotas = [];
  const pool = [];
  let seq = 0;

  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    const mecSection = SECTION_KEY_MAP[ch.section];
    quotas.push({
      chapterId: ch.chapterSlug,
      chapterTitle: ch.chapterTitle,
      mecSection,
      requiredWeight: ch.questionWeight,
    });

    for (let i = 0; i < ch.questionWeight + 3; i += 1) {
      seq += 1;
      pool.push({
        id: `q-${ch.chapterSlug}-${seq}`,
        chapterId: ch.chapterSlug,
        mecSection,
        microConceptId: `mc-${ch.chapterSlug}-${i % 2}`,
      });
    }
  }

  const res = buildStrictMecChapterMockSelection(pool, quotas, (arr) => [...arr]);
  assert.equal(res.ok, true);
  assert.equal(res.questionIds.length, 200);
  assert.equal(new Set(res.questionIds).size, 200);
  assert.deepEqual(res.sectionCounts, {
    zoology: 40,
    botany: 40,
    chemistry: 50,
    physics: 50,
    mat: 20,
  });

  for (const q of quotas) {
    assert.equal(res.chapterCounts[q.chapterId], q.requiredWeight);
  }
});

test("buildStrictMecChapterMockSelection blocks mock launch instead of padding when any chapter lacks quota", () => {
  const quotas = [];
  const pool = [];

  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    const mecSection = SECTION_KEY_MAP[ch.section];
    quotas.push({
      chapterId: ch.chapterSlug,
      chapterTitle: ch.chapterTitle,
      mecSection,
      requiredWeight: ch.questionWeight,
    });
    const countToAdd =
      ch.chapterSlug === "zoology-medical-technology"
        ? 1
        : ch.questionWeight + 5;
    for (let i = 0; i < countToAdd; i += 1) {
      pool.push({
        id: `q-${ch.chapterSlug}-${i}`,
        chapterId: ch.chapterSlug,
        mecSection,
      });
    }
  }

  const res = buildStrictMecChapterMockSelection(pool, quotas, (arr) => [...arr]);
  assert.equal(res.ok, false);
  assert.equal(res.questionIds.length, 0);
  assert.equal(res.missingChapters.length, 1);
  assert.equal(res.missingChapters[0].chapterId, "zoology-medical-technology");
  assert.equal(res.missingChapters[0].availableCount, 1);
  assert.equal(res.missingChapters[0].requiredWeight, 2);
  assert.equal(res.missingChapters[0].shortfall, 1);
  assert.ok(res.errorMessage?.includes("Official 200-Q MEC blueprint blocked"));
});
