import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeSvgMarkup } from "../src/lib/security/svg-sanitizer.ts";
import {
  buildChapterVisualToolkit,
  synthesizeChapterMindMap,
} from "../src/lib/learning/visual-synthesizer.ts";
import { ZOOLOGY_SMART_NOTES } from "../src/data/mec-smart-notes/zoology.ts";
import { BOTANY_SMART_NOTES } from "../src/data/mec-smart-notes/botany.ts";
import { CHEMISTRY_SMART_NOTES } from "../src/data/mec-smart-notes/chemistry.ts";
import { PHYSICS_SMART_NOTES } from "../src/data/mec-smart-notes/physics.ts";
import { MAT_SMART_NOTES } from "../src/data/mec-smart-notes/mat.ts";

test("sanitizeSvgMarkup strips scripts, event handlers, foreignObject, and unsafe URIs", () => {
  const malicious = `<?xml version="1.0"?>
    <svg viewBox="0 0 100 100" onload="alert(1)">
      <script>fetch("https://evil.test")</script>
      <foreignObject width="50" height="50"><div>xss</div></foreignObject>
      <a href="javascript:alert(2)"><circle cx="50" cy="50" r="20" onclick="steal()" fill="#0F294A" /></a>
    </svg>`;

  const res = sanitizeSvgMarkup(malicious);
  assert.equal(res.ok, true);
  assert.ok(res.sanitized);
  assert.equal(/<script/i.test(res.sanitized), false);
  assert.equal(/foreignObject/i.test(res.sanitized), false);
  assert.equal(/onload=/i.test(res.sanitized), false);
  assert.equal(/onclick=/i.test(res.sanitized), false);
  assert.equal(/javascript:/i.test(res.sanitized), false);
  assert.equal(/<circle\b/i.test(res.sanitized), true);
});

test("sanitizeSvgMarkup rejects non-SVG markup cleanly", () => {
  const res = sanitizeSvgMarkup("<div>Not an SVG</div>");
  assert.equal(res.ok, false);
  assert.match(res.error ?? "", /<svg/i);
});

test("visual toolkit synthesizes real content across all 5 MECEE-BL subjects accurately", () => {
  const subjectSeeds = [
    { sec: "physics", seed: PHYSICS_SMART_NOTES[0] },
    { sec: "chemistry", seed: CHEMISTRY_SMART_NOTES[0] },
    { sec: "botany", seed: BOTANY_SMART_NOTES[0] },
    { sec: "zoology", seed: ZOOLOGY_SMART_NOTES[0] },
    { sec: "mat", seed: MAT_SMART_NOTES[0] },
  ];

  for (const { sec, seed } of subjectSeeds) {
    const chapterId = `chap-${seed.chapterSlug}`;
    const note = {
      id: `note-${seed.chapterSlug}`,
      chapter_id: chapterId,
      pathway_id: "pw-cee",
      subject_id: `sub-${sec}`,
      mec_section: sec,
      title: seed.title,
      summary_intro: seed.summaryIntro,
      learning_objectives: seed.learningObjectives,
      importance_note: seed.importanceNote,
      estimated_reading_minutes: seed.estimatedReadingMinutes,
      one_page_revision: seed.onePageRevision,
      is_official_mec_aligned: seed.isOfficialMecAligned,
      review_status: "published",
      is_published: true,
      created_by: null,
      updated_by: null,
      created_at: "",
      updated_at: "",
    };

    const sections = [
      ...seed.topicSections.map((t, idx) => ({
        id: `sec-${seed.chapterSlug}-${idx}`,
        chapter_note_id: note.id,
        chapter_id: chapterId,
        micro_node_id: null,
        section_type: t.sectionType,
        title: t.topicTitle,
        subtitle: t.subtitle,
        short_summary: t.shortSummary,
        content_blocks: t.blocks,
        is_official_mec: true,
        needs_admin_review: false,
        estimated_minutes: t.estimatedMinutes,
        display_order: idx + 1,
        is_published: true,
        created_at: "",
        updated_at: "",
      })),
      {
        id: `sec-${seed.chapterSlug}-facts`,
        chapter_note_id: note.id,
        chapter_id: chapterId,
        micro_node_id: null,
        section_type: "exam_facts",
        title: seed.examFactsSection.title,
        subtitle: seed.examFactsSection.subtitle,
        short_summary: "",
        content_blocks: seed.examFactsSection.blocks,
        is_official_mec: true,
        needs_admin_review: false,
        estimated_minutes: 4,
        display_order: 99,
        is_published: true,
        created_at: "",
        updated_at: "",
      },
    ];

    const mindMap = synthesizeChapterMindMap({
      chapterId,
      chapterTitle: seed.title,
      chapterNote: note,
      sections,
    });

    assert.equal(mindMap.centralTopic, seed.title);
    assert.ok(mindMap.branches.length >= 2, `${sec} should synthesize >=2 branches`);

    const toolkit = buildChapterVisualToolkit({
      chapterId,
      chapterSlug: seed.chapterSlug,
      chapterTitle: seed.title,
      subjectId: `sub-${sec}`,
      mecSection: sec,
      chapterNote: note,
      sections,
      explicitResources: [
        {
          id: `custom-${sec}-1`,
          chapter_id: chapterId,
          topic_id: null,
          lesson_id: null,
          subject_id: `sub-${sec}`,
          pathway_id: "pw-cee",
          mec_section: sec,
          subtopic_label: "Verified Admin Add-on",
          resource_type: "concept_postcard",
          title: `Admin Verified Card (${sec})`,
          summary: "",
          payload: {
            layout: "concept",
            definition: "Explicit CMS card",
            explanation: "Merged cleanly ahead of synthesized items.",
            keyFacts: ["Fact A"],
          },
          source_reference: "MEC Syllabus",
          author_name: "Admin",
          verification_status: "verified",
          is_published: true,
          display_order: 1,
          created_by: null,
          updated_by: null,
          created_at: "",
          updated_at: "",
        },
      ],
      interactions: [],
    });

    assert.ok(toolkit.mindMaps.length >= 1, `${sec} mind map present`);
    assert.ok(
      toolkit.conceptPostcards.some((c) => c.sourceOrigin === "admin_cms"),
      `${sec} merges admin CMS card`
    );
    if (sec === "physics") {
      assert.equal(toolkit.hasFormulaSheet, true, "Physics chapter exposes formula sheet");
    }
  }
});
