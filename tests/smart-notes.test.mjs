import test from "node:test";
import assert from "node:assert/strict";
import { MEC_SYLLABUS_BLUEPRINT } from "../src/data/mec-syllabus.ts";
import { ZOOLOGY_SMART_NOTES } from "../src/data/mec-smart-notes/zoology.ts";
import { BOTANY_SMART_NOTES } from "../src/data/mec-smart-notes/botany.ts";
import { CHEMISTRY_SMART_NOTES } from "../src/data/mec-smart-notes/chemistry.ts";
import { PHYSICS_SMART_NOTES } from "../src/data/mec-smart-notes/physics.ts";
import { MAT_SMART_NOTES } from "../src/data/mec-smart-notes/mat.ts";
import {
  validateChapterNotesJsonImport,
  validateSmartNoteBlock,
} from "../src/lib/learning/smart-notes-validator.ts";

const ALL_MEC_SMART_NOTES = [
  ...ZOOLOGY_SMART_NOTES,
  ...BOTANY_SMART_NOTES,
  ...CHEMISTRY_SMART_NOTES,
  ...PHYSICS_SMART_NOTES,
  ...MAT_SMART_NOTES,
];

test("all 32 MEC chapters and all 92 official topics are covered by Smart Notes", () => {
  const bySlug = new Map(ALL_MEC_SMART_NOTES.map((c) => [c.chapterSlug, c]));
  const missing = [];
  let topicsCovered = 0;

  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    const seed = bySlug.get(ch.chapterSlug);
    if (!seed) {
      missing.push(`Chapter:${ch.chapterSlug}`);
      continue;
    }
    const seededTopics = new Set(
      seed.topicSections.map((s) => s.topicTitle.trim().toLowerCase())
    );
    for (const t of ch.topics) {
      if (!seededTopics.has(t.title.trim().toLowerCase())) {
        missing.push(`${ch.chapterSlug}:${t.title}`);
      } else {
        topicsCovered += 1;
      }
    }
  }

  assert.equal(ALL_MEC_SMART_NOTES.length, 32);
  assert.equal(topicsCovered, 92);
  assert.deepEqual(missing, []);
});

test("every Smart Note chapter meets enriched Physics/Chemistry/MAT/Bio quality & zero unimplemented SVG keys", async () => {
  const fs = await import("node:fs");
  const regMain = fs.readFileSync("src/components/notes/SvgDiagramRegistry.tsx", "utf8");
  const regExtra = fs.readFileSync("src/components/notes/SvgDiagramRegistryExtra.tsx", "utf8");
  const implementedSvgKeys = new Set(
    [...(regMain + regExtra).matchAll(/case\s+"([^"]+)"/g)].map((m) => m[1])
  );

  for (const ch of ALL_MEC_SMART_NOTES) {
    assert.ok(ch.title.trim().length > 5, `Title missing for ${ch.chapterSlug}`);
    assert.ok(ch.topicSections.length >= 1, `No sections for ${ch.chapterSlug}`);
    assert.ok(
      ch.onePageRevision.summaryBullets.length >= 2,
      `Expected >=2 one-page bullets for ${ch.chapterSlug}`
    );
    assert.ok(
      ch.examFactsSection.blocks.length >= 1,
      `Exam facts missing for ${ch.chapterSlug}`
    );

    const allBlocks = [
      ...ch.topicSections.flatMap((s) => s.blocks),
      ...ch.examFactsSection.blocks,
    ];
    const checkCount = allBlocks.filter((b) => b.type === "knowledge_check").length;
    const flashCount = allBlocks.filter((b) => b.type === "flashcard").length;
    assert.ok(
      checkCount >= 3,
      `Expected >=3 knowledge checks in ${ch.chapterSlug}, found ${checkCount}`
    );
    assert.ok(
      flashCount >= 1,
      `Expected >=1 flashcard in ${ch.chapterSlug}, found ${flashCount}`
    );

    for (const sec of ch.topicSections) {
      for (let i = 0; i < sec.blocks.length; i++) {
        const blk = sec.blocks[i];
        const res = validateSmartNoteBlock(blk, i);
        assert.equal(
          res.ok,
          true,
          `Invalid block in ${ch.chapterSlug} -> ${sec.topicTitle}: ${
            res.ok ? "" : res.error
          }`
        );
        if (blk.type === "diagram" && blk.diagramKey) {
          assert.ok(
            implementedSvgKeys.has(blk.diagramKey),
            `SVG key "${blk.diagramKey}" in ${ch.chapterSlug} is missing an SVG renderer!`
          );
        }
      }
    }
  }
});

test("JSON import validator rejects invalid blocks and accepts well-formed chapter notes", () => {
  const bad = validateChapterNotesJsonImport({
    sections: [
      {
        title: "Broken Section",
        content_blocks: [
          {
            type: "knowledge_check",
            prompt: "Q?",
            options: ["Only 1"],
            correctIndex: 0,
            explanation: "exp",
          },
        ],
      },
    ],
  });
  assert.equal(bad.ok, false);

  const good = validateChapterNotesJsonImport({
    replaceExistingSections: false,
    sections: [
      {
        title: "Cardiac Cycle",
        section_type: "visual",
        estimated_minutes: 6,
        content_blocks: [
          {
            type: "bullet_card",
            title: "Phases",
            bullets: [
              "Joint diastole lasts ~0.4 s",
              "Ventricular systole lasts ~0.3 s",
            ],
          },
          {
            type: "formula_card",
            title: "Cardiac Output",
            formulaLatex: "$$\\text{CO} = \\text{SV} \\times \\text{HR}$$",
            variables: [{ symbol: "SV", meaning: "Stroke Volume" }],
          },
        ],
      },
    ],
  });
  assert.equal(good.ok, true);
  if (good.ok) {
    assert.equal(good.data.sections.length, 1);
    assert.equal(good.data.sections[0].content_blocks.length, 2);
  }
});

test("timeline block validation accepts ordered milestones and rejects malformed events", () => {
  const validTimeline = validateSmartNoteBlock(
    {
      type: "timeline",
      title: "Discovery of DNA as Genetic Material",
      caption: "Chronological landmarks asked in MECEE-BL Botany Genetics",
      events: [
        {
          eraOrYear: "1928",
          title: "Griffith Transformation",
          detail: "Smooth heat-killed S strain transformed rough R strain into virulent form.",
        },
        {
          eraOrYear: "1952",
          title: "Hershey-Chase Blender Experiment",
          detail: "Proved 32P-labelled DNA enters bacteria rather than 35S-labelled protein.",
        },
      ],
    },
    0
  );
  assert.equal(validTimeline.ok, true);
  if (validTimeline.ok) {
    assert.equal(validTimeline.block.events.length, 2);
  }

  const badTimeline = validateSmartNoteBlock(
    {
      type: "timeline",
      title: "Empty Timeline",
      events: [{ eraOrYear: "", title: "Missing stage", detail: "Detail" }],
    },
    0
  );
  assert.equal(badTimeline.ok, false);
});
