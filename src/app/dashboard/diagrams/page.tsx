import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { ALL_MEC_CHAPTER_SMART_NOTES } from "@/data/mec-smart-notes";
import { MEC_SYLLABUS_BLUEPRINT } from "@/data/mec-syllabus";
import { TEXTBOOK_VISUAL_DIAGRAMS } from "@/data/textbook-diagrams";
import {
  DiagramExplorerClient,
  type DiagramExplorerItem,
} from "@/components/notes/DiagramExplorerClient";
import type {
  DiagramBlock,
  KnowledgeCheckBlock,
  MecSection,
  SvgDiagramKey,
} from "@/types/smart-notes";

export const metadata = {
  title: "Interactive Diagram Learning | CEE Nepal",
  description:
    "Explore clickable, labelled MECEE-BL diagrams across Physics, Chemistry, Botany, Zoology, and MAT with zoom viewer and concept checks.",
};

export default async function InteractiveDiagramsPage() {
  await requireAuthenticatedProfile("/dashboard/diagrams");

  const items: DiagramExplorerItem[] = [];
  const seenKeys = new Set<SvgDiagramKey>();
  const blueprintMap = new Map(
    MEC_SYLLABUS_BLUEPRINT.map((bp) => [bp.chapterSlug, bp])
  );

  for (const ch of ALL_MEC_CHAPTER_SMART_NOTES) {
    const bp = blueprintMap.get(ch.chapterSlug);
    const secLower = (bp?.section ?? "").toLowerCase();
    const mecSection: MecSection =
      secLower.includes("zoology")
        ? "zoology"
        : secLower.includes("botany")
          ? "botany"
          : secLower.includes("chem")
            ? "chemistry"
            : secLower.includes("phys")
              ? "physics"
              : "mat";
    const chapterTitle = bp?.chapterTitle ?? ch.title;

    for (const topic of ch.topicSections) {
      const checks = topic.blocks.filter(
        (b): b is KnowledgeCheckBlock => b.type === "knowledge_check"
      );
      const diagrams = topic.blocks.filter(
        (b): b is DiagramBlock => b.type === "diagram" && Boolean(b.diagramKey)
      );

      diagrams.forEach((diag, idx) => {
        if (!diag.diagramKey) return;
        const uniqueId = `${ch.chapterSlug}:${diag.diagramKey}:${idx}`;
        if (seenKeys.has(diag.diagramKey)) return;
        seenKeys.add(diag.diagramKey);

        items.push({
          id: uniqueId,
          title: diag.title,
          caption: diag.caption,
          diagramKey: diag.diagramKey,
          mecSection,
          chapterSlug: ch.chapterSlug,
          chapterTitle,
          topicTitle: topic.topicTitle,
          relatedCheck: checks[idx] ?? checks[0] ?? null,
        });
      });
    }
  }

  for (const tb of TEXTBOOK_VISUAL_DIAGRAMS) {
    items.push({
      id: tb.id,
      title: tb.title,
      caption: tb.caption,
      imageUrl: tb.imageUrl,
      hotspots: tb.hotspots,
      sourceLabel: tb.sourceBook,
      lessonSlug: tb.lessonSlug,
      mecSection: tb.mecSection,
      chapterSlug: tb.chapterSlug,
      chapterTitle: tb.chapterTitle,
      topicTitle: tb.topicTitle,
      relatedCheck: tb.relatedCheck,
    });
  }

  return <DiagramExplorerClient items={items} />;
}
