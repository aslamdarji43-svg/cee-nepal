import assert from "node:assert/strict";
import test from "node:test";
import {
  CSV_TEMPLATE_CONTENT,
  parseCsvMatrix,
  validateQuestionCsv,
} from "../src/lib/exams/csv.ts";
import {
  SAMPLE_CHAPTERS,
  SAMPLE_PATHWAYS,
  SAMPLE_SUBJECTS,
  SAMPLE_TOPICS,
} from "../src/data/sample-curriculum.ts";

test("parseCsvMatrix parses quoted commas and escaped quotes properly", () => {
  const matrix = parseCsvMatrix(
    'a,b,c\n"hello, world","quoted ""value""",plain'
  );
  assert.equal(matrix.length, 2);
  assert.deepEqual(matrix[1], ["hello, world", 'quoted "value"', "plain"]);
});

test("validateQuestionCsv validates template rows and catches invalid/duplicate rows", () => {
  const templateCheck = validateQuestionCsv(CSV_TEMPLATE_CONTENT, {
    pathways: SAMPLE_PATHWAYS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    existingQuestions: [],
  });
  assert.equal(templateCheck.headerError, undefined);
  assert.equal(templateCheck.rows.length, 2);
  assert.equal(templateCheck.rows[0].status, "valid");
  assert.equal(templateCheck.rows[1].status, "valid");

  const badCsv = [
    "pathway_slug,subject_slug,chapter_slug,topic_slug,question_text,option_a,option_b,option_c,option_d,correct_option,explanation,difficulty,marks,negative_marks,publish",
    'cee-mecee-bl,physics,,,"Duplicate question?",A,B,C,D,B,Exp,easy,1,0.25,false',
    'cee-mecee-bl,physics,,,"Duplicate question?",A,B,C,D,B,Exp,easy,1,0.25,false',
    'cee-mecee-bl,physics,,,"Missing option row",A,,C,D,Z,Exp,extreme,-1,-5,false',
  ].join("\n");

  const result = validateQuestionCsv(badCsv, {
    pathways: SAMPLE_PATHWAYS,
    subjects: SAMPLE_SUBJECTS,
    chapters: SAMPLE_CHAPTERS,
    topics: SAMPLE_TOPICS,
    existingQuestions: [],
  });

  assert.equal(result.rows[0].status, "valid");
  assert.equal(result.rows[1].status, "duplicate");
  assert.equal(result.rows[2].status, "invalid");
  assert.ok(result.rows[2].errors.length >= 3);
});
