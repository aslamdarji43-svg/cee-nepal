import type { MecBlueprintChapterSpec } from "@/data/mec-syllabus";
import { BOTANY_SMART_NOTES } from "./botany";
import { CHEMISTRY_SMART_NOTES } from "./chemistry";
import { MAT_SMART_NOTES } from "./mat";
import { PHYSICS_SMART_NOTES } from "./physics";
import { ZOOLOGY_SMART_NOTES } from "./zoology";
import type { ChapterSmartNoteSeed } from "./types";

export * from "./types";
export {
  ZOOLOGY_SMART_NOTES,
  BOTANY_SMART_NOTES,
  CHEMISTRY_SMART_NOTES,
  PHYSICS_SMART_NOTES,
  MAT_SMART_NOTES,
};

export const ALL_MEC_CHAPTER_SMART_NOTES: ChapterSmartNoteSeed[] = [
  ...ZOOLOGY_SMART_NOTES,
  ...BOTANY_SMART_NOTES,
  ...CHEMISTRY_SMART_NOTES,
  ...PHYSICS_SMART_NOTES,
  ...MAT_SMART_NOTES,
];

export function getMecChapterSmartNoteSeed(
  chapterSlug: string
): ChapterSmartNoteSeed | undefined {
  return ALL_MEC_CHAPTER_SMART_NOTES.find((c) => c.chapterSlug === chapterSlug);
}

/**
 * Verifies every official chapter & topic in the provided MEC blueprint has note coverage.
 */
export function verifyAllMecTopicsCovered(
  blueprint: MecBlueprintChapterSpec[]
): {
  chaptersCovered: number;
  topicsCovered: number;
  missingTopics: { chapterSlug: string; topicTitle: string }[];
} {
  const missingTopics: { chapterSlug: string; topicTitle: string }[] = [];
  let chaptersCovered = 0;
  let topicsCovered = 0;

  for (const ch of blueprint) {
    const note = getMecChapterSmartNoteSeed(ch.chapterSlug);
    if (note) chaptersCovered += 1;

    const noteTopicTitles = new Set(
      (note?.topicSections ?? []).map((t) => t.topicTitle.trim().toLowerCase())
    );
    for (const tp of ch.topics) {
      if (noteTopicTitles.has(tp.title.trim().toLowerCase())) {
        topicsCovered += 1;
      } else {
        missingTopics.push({
          chapterSlug: ch.chapterSlug,
          topicTitle: tp.title,
        });
      }
    }
  }

  return { chaptersCovered, topicsCovered, missingTopics };
}
