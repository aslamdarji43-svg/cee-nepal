import type {
  ChapterSmartNoteRecord,
  MecSection,
  SmartNoteBlock,
  SmartNoteSectionRecord,
} from "../../types/smart-notes";
import type {
  ChapterVisualResourceRecord,
  ComparisonTablePayload,
  ConceptPostcardLayout,
  ConceptPostcardPayload,
  DiagramPayload,
  FlashcardPayload,
  FlowchartPayload,
  FormulaSheetPayload,
  MindMapNode,
  MindMapNodeType,
  MindMapPayload,
  NormalizedComparisonItem,
  NormalizedConceptPostcardItem,
  NormalizedDiagramItem,
  NormalizedFlashcardItem,
  NormalizedFlowchartItem,
  NormalizedFormulaItem,
  NormalizedMindMapItem,
  StudentVisualInteractionRecord,
  UnifiedChapterVisualToolkit,
} from "../../types/visual-learning";

export interface SynthesizeVisualToolkitInput {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  mecSection: MecSection | null;
  chapterNote: ChapterSmartNoteRecord | null;
  sections: SmartNoteSectionRecord[];
  microTopics?: Array<{ id: string; title: string; mcqCount?: number }>;
  explicitResources: ChapterVisualResourceRecord[];
  interactions: StudentVisualInteractionRecord[];
}

function classifyMindMapNodeType(block: SmartNoteBlock): MindMapNodeType {
  switch (block.type) {
    case "formula_card":
      return "formula";
    case "exam_fact":
    case "mnemonic":
      return "exam_fact";
    case "flowchart":
    case "reaction_pathway":
      return "mechanism";
    case "step_by_step":
      return "example";
    case "bullet_card":
      return block.keyTerm ? "definition" : "topic";
    default:
      return "topic";
  }
}

function inferPostcardLayout(
  mecSection: MecSection | null,
  block: SmartNoteBlock
): ConceptPostcardLayout {
  if (block.type === "reaction_pathway") return "chemistry_reaction";
  if (block.type === "comparison_table") return "comparison";
  if (block.type === "formula_card") {
    return mecSection === "physics" ? "physics_law" : "concept";
  }
  const titleLower =
    "title" in block && typeof block.title === "string"
      ? block.title.toLowerCase()
      : "";
  if (
    titleLower.includes("scientist") ||
    titleLower.includes("discover") ||
    titleLower.includes("theory") ||
    titleLower.includes("hooke") ||
    titleLower.includes("mendel") ||
    titleLower.includes("darwin") ||
    titleLower.includes("bohr")
  ) {
    return "scientist";
  }
  if (
    mecSection === "botany" ||
    mecSection === "zoology"
  ) {
    return titleLower.includes("term") || titleLower.includes("taxonomy")
      ? "terminology"
      : "concept";
  }
  if (mecSection === "physics" && titleLower.includes("law")) {
    return "physics_law";
  }
  return "concept";
}

function stripMarkdownBold(text: string): string {
  return text.replace(/\*\*/g, "").trim();
}

/**
 * Deterministically builds an academically accurate hierarchical Mind Map from
 * a chapter's existing Smart Note sections, micro-syllabus topics, and key blocks.
 * Never fabricates external content.
 */
export function synthesizeChapterMindMap(input: {
  chapterId: string;
  chapterTitle: string;
  chapterNote: ChapterSmartNoteRecord | null;
  sections: SmartNoteSectionRecord[];
  microTopics?: Array<{ id: string; title: string }>;
}): MindMapPayload {
  const { chapterTitle, chapterNote, sections, microTopics = [] } = input;
  const branches: MindMapNode[] = [];

  for (let sIdx = 0; sIdx < sections.length; sIdx++) {
    const sec = sections[sIdx];
    const children: MindMapNode[] = [];

    sec.content_blocks.forEach((blk, bIdx) => {
      if (blk.type === "bullet_card") {
        const subChildren: MindMapNode[] = blk.bullets.slice(0, 4).map((b, i) => ({
          id: `${sec.id}-b-${bIdx}-${i}`,
          label: stripMarkdownBold(b).slice(0, 90),
          nodeType: blk.keyTerm ? "definition" : "topic",
          detail: b,
          targetSectionId: sec.id,
          targetTab: "deep",
        }));
        children.push({
          id: `${sec.id}-blk-${bIdx}`,
          label: blk.keyTerm ? `${blk.title} (${blk.keyTerm})` : blk.title,
          nodeType: classifyMindMapNodeType(blk),
          detail: blk.highlightNote ?? blk.bullets[0],
          targetSectionId: sec.id,
          targetTab: "deep",
          children: subChildren,
        });
      } else if (blk.type === "formula_card") {
        children.push({
          id: `${sec.id}-f-${bIdx}`,
          label: blk.title,
          nodeType: "formula",
          detail: blk.examTip ?? `Formula: ${blk.formulaLatex}`,
          targetSectionId: sec.id,
          targetTab: "formulas",
        });
      } else if (blk.type === "flowchart") {
        children.push({
          id: `${sec.id}-flow-${bIdx}`,
          label: blk.title,
          nodeType: "mechanism",
          detail: blk.nodes.map((n) => n.label).join(" → "),
          targetSectionId: sec.id,
          targetTab: "visuals",
          children: blk.nodes.slice(0, 5).map((n, nIdx) => ({
            id: `${sec.id}-fn-${bIdx}-${nIdx}`,
            label: `${nIdx + 1}. ${n.label}`,
            nodeType: "mechanism",
            detail: n.detail,
            targetSectionId: sec.id,
            targetTab: "visuals",
          })),
        });
      } else if (blk.type === "reaction_pathway") {
        children.push({
          id: `${sec.id}-rxn-${bIdx}`,
          label: blk.title,
          nodeType: "mechanism",
          detail: blk.steps
            .map((st) => `${st.substrate} -> ${st.product}`)
            .join("; "),
          targetSectionId: sec.id,
          targetTab: "visuals",
        });
      } else if (blk.type === "exam_fact" || blk.type === "mnemonic") {
        children.push({
          id: `${sec.id}-ex-${bIdx}`,
          label: blk.title,
          nodeType: "exam_fact",
          detail:
            blk.type === "mnemonic"
              ? `${blk.mnemonic}: ${blk.expansion}`
              : blk.points[0],
          targetSectionId: sec.id,
          targetTab: "quick",
        });
      } else if (blk.type === "step_by_step") {
        children.push({
          id: `${sec.id}-examp-${bIdx}`,
          label: blk.title,
          nodeType: "example",
          detail: blk.finalAnswer ?? blk.steps[0],
          targetSectionId: sec.id,
          targetTab: "deep",
        });
      }
    });

    branches.push({
      id: `branch-${sec.id}`,
      label: sec.title,
      nodeType:
        sec.section_type === "exam_facts"
          ? "exam_fact"
          : sec.section_type === "numerical"
            ? "formula"
            : "topic",
      detail: sec.short_summary || sec.subtitle,
      targetSectionId: sec.id,
      targetTab: sec.section_type === "exam_facts" ? "quick" : "deep",
      children: children.slice(0, 6),
    });
  }

  // Add one-page formula branch if chapter has formulas not yet surfaced
  const onePageFormulas = chapterNote?.one_page_revision?.mustKnowFormulas ?? [];
  if (
    onePageFormulas.length > 0 &&
    !branches.some((b) => b.children?.some((c) => c.nodeType === "formula"))
  ) {
    branches.push({
      id: "branch-onepage-formulas",
      label: "Key Formulas & Relations",
      nodeType: "formula",
      detail: "Essential quantitative expressions for this chapter.",
      targetTab: "formulas",
      children: onePageFormulas.slice(0, 5).map((f, idx) => ({
        id: `onepage-f-${idx}`,
        label: f.title,
        nodeType: "formula",
        detail: `${f.latex}${f.unit ? ` (${f.unit})` : ""}`,
        targetTab: "formulas",
      })),
    });
  }

  // Fallback topic branches if sections are empty
  if (branches.length === 0 && microTopics.length > 0) {
    for (const tp of microTopics) {
      branches.push({
        id: `micro-topic-${tp.id}`,
        label: tp.title,
        nodeType: "topic",
        targetTab: "deep",
      });
    }
  }

  return {
    centralTopic: chapterTitle,
    summary:
      chapterNote?.summary_intro ||
      `Interactive topic map for ${chapterTitle}. Click any branch to jump to the matching note section or revision tab.`,
    branches,
  };
}

/**
 * Combines Admin-managed `chapter_visual_resources` with synthesized visual cards/formulas/
 * flashcards/tables/flowcharts/diagrams from the chapter's verified Smart Note sections.
 */
export function buildChapterVisualToolkit(
  input: SynthesizeVisualToolkitInput
): UnifiedChapterVisualToolkit {
  const {
    chapterId,
    chapterSlug,
    chapterTitle,
    subjectId,
    mecSection,
    chapterNote,
    sections,
    microTopics,
    explicitResources,
    interactions,
  } = input;

  const interactionsByKey: Record<string, StudentVisualInteractionRecord> = {};
  for (const item of interactions) {
    interactionsByKey[item.resource_key] = item;
  }

  const mindMaps: NormalizedMindMapItem[] = [];
  const conceptPostcards: NormalizedConceptPostcardItem[] = [];
  const formulas: NormalizedFormulaItem[] = [];
  const flashcards: NormalizedFlashcardItem[] = [];
  const comparisons: NormalizedComparisonItem[] = [];
  const flowcharts: NormalizedFlowchartItem[] = [];
  const diagrams: NormalizedDiagramItem[] = [];

  // 1. Add Admin-created published & verified resources first
  const sortedExplicit = [...explicitResources].sort(
    (a, b) => a.display_order - b.display_order
  );

  for (const res of sortedExplicit) {
    const baseMeta = {
      resourceKey: res.id,
      title: res.title,
      subtopic: res.subtopic_label || chapterTitle,
      sourceOrigin: "admin_cms" as const,
      verificationStatus: res.verification_status,
      sourceReference: res.source_reference || undefined,
      authorName: res.author_name || undefined,
      updatedAt: res.updated_at,
    };

    switch (res.resource_type) {
      case "mind_map":
        mindMaps.push({
          ...baseMeta,
          summary: res.summary,
          mindMap: res.payload as MindMapPayload,
        });
        break;
      case "concept_postcard":
        conceptPostcards.push({
          ...baseMeta,
          card: res.payload as ConceptPostcardPayload,
        });
        break;
      case "formula_sheet":
        formulas.push({
          ...baseMeta,
          formula: res.payload as FormulaSheetPayload,
        });
        break;
      case "flashcard":
        flashcards.push({
          resourceKey: res.id,
          id: res.id,
          subtopic: res.subtopic_label || chapterTitle,
          sourceOrigin: "admin_cms",
          verificationStatus: res.verification_status,
          card: res.payload as FlashcardPayload,
        });
        break;
      case "comparison_table":
        comparisons.push({
          resourceKey: res.id,
          title: res.title,
          subtopic: res.subtopic_label || chapterTitle,
          sourceOrigin: "admin_cms",
          table: res.payload as ComparisonTablePayload,
        });
        break;
      case "flowchart":
        flowcharts.push({
          resourceKey: res.id,
          title: res.title,
          subtopic: res.subtopic_label || chapterTitle,
          sourceOrigin: "admin_cms",
          flowchart: res.payload as FlowchartPayload,
        });
        break;
      case "diagram":
        diagrams.push({
          resourceKey: res.id,
          title: res.title,
          subtopic: res.subtopic_label || chapterTitle,
          sourceOrigin: "admin_cms",
          diagram: res.payload as DiagramPayload,
        });
        break;
    }
  }

  // 2. Synthesize Mind Map if no explicit Admin Mind Map overrides it (or keep synthesized alongside)
  if (mindMaps.length === 0) {
    mindMaps.push({
      resourceKey: `mind_map:${chapterId}:auto`,
      title: `${chapterTitle} — Complete Chapter Mind Map`,
      summary:
        chapterNote?.summary_intro ||
        `Structured conceptual overview of ${chapterTitle}.`,
      subtopic: "Full Chapter Hierarchy",
      sourceOrigin: "synthesized",
      verificationStatus: chapterNote?.is_published ? "verified" : "draft",
      updatedAt: chapterNote?.updated_at,
      mindMap: synthesizeChapterMindMap({
        chapterId,
        chapterTitle,
        chapterNote,
        sections,
        microTopics,
      }),
    });
  }

  // 3. Collect step-by-step solved numericals per section to pair with formula cards
  const mnemonicsList = chapterNote?.one_page_revision?.mnemonics ?? [];
  const seenFormulaLatex = new Set<string>(
    formulas.map((f) => f.formula.formulaLatex.trim())
  );
  const seenFlashFront = new Set<string>(
    flashcards.map((f) => f.card.front.trim().toLowerCase())
  );

  for (const sec of sections) {
    const workedExampleBlock = sec.content_blocks.find(
      (b) => b.type === "step_by_step"
    );
    const trapBlock = sec.content_blocks.find(
      (b) => b.type === "exam_fact" && (b.category === "trap" || b.category === "confusion")
    );

    sec.content_blocks.forEach((blk, idx) => {
      const resourceKey = `smart_note:${chapterId}:${sec.id}:${idx}`;

      if (blk.type === "bullet_card") {
        conceptPostcards.push({
          resourceKey: `postcard:${chapterId}:${sec.id}:${idx}`,
          title: blk.title,
          subtopic: sec.title,
          sectionId: sec.id,
          sourceOrigin: "smart_note",
          verificationStatus: sec.is_published ? "verified" : "draft",
          updatedAt: sec.updated_at,
          card: {
            layout: inferPostcardLayout(mecSection, blk),
            definition: blk.keyTerm
              ? `${blk.keyTerm}: ${stripMarkdownBold(blk.bullets[0] ?? "")}`
              : stripMarkdownBold(blk.bullets[0] ?? ""),
            explanation: blk.bullets.slice(1, 3).join(" ") || blk.bullets[0] || "",
            keyFacts: blk.bullets.slice(0, 4),
            examTrap:
              blk.highlightNote ||
              (trapBlock && trapBlock.type === "exam_fact"
                ? trapBlock.points[0]
                : undefined),
            memoryTrick: mnemonicsList[0]
              ? `${mnemonicsList[0].hook} — ${mnemonicsList[0].meaning}`
              : undefined,
          },
        });
      } else if (blk.type === "reaction_pathway") {
        conceptPostcards.push({
          resourceKey: `postcard:${chapterId}:${sec.id}:${idx}`,
          title: blk.title,
          subtopic: sec.title,
          sectionId: sec.id,
          sourceOrigin: "smart_note",
          verificationStatus: sec.is_published ? "verified" : "draft",
          updatedAt: sec.updated_at,
          card: {
            layout: "chemistry_reaction",
            definition: blk.steps
              .map((s) => `${s.substrate} -> ${s.product} (${s.reagent})`)
              .join(" | "),
            explanation:
              blk.steps.find((s) => s.note)?.note ||
              "Pay careful attention to reagent selectivity and reaction conditions.",
            keyFacts: blk.steps.map(
              (s) =>
                `${s.substrate} + ${s.reagent}${s.condition ? ` [${s.condition}]` : ""} → ${s.product}`
            ),
            examTrap:
              trapBlock && trapBlock.type === "exam_fact"
                ? trapBlock.points[0]
                : undefined,
          },
        });
      } else if (blk.type === "formula_card") {
        const keyLatex = blk.formulaLatex.trim();
        seenFormulaLatex.add(keyLatex);
        formulas.push({
          resourceKey: `formula:${chapterId}:${sec.id}:${idx}`,
          title: blk.title,
          subtopic: sec.title,
          sectionId: sec.id,
          sourceOrigin: "smart_note",
          verificationStatus: sec.is_published ? "verified" : "draft",
          updatedAt: sec.updated_at,
          formula: {
            formulaName: blk.title,
            formulaLatex: blk.formulaLatex,
            subtopic: sec.title,
            variables: blk.variables,
            siUnit: blk.siUnit,
            dimensions: blk.dimensions,
            examApplication: blk.examTip,
            commonMistakes:
              trapBlock && trapBlock.type === "exam_fact"
                ? trapBlock.points[0]
                : undefined,
            solvedExample:
              workedExampleBlock && workedExampleBlock.type === "step_by_step"
                ? {
                    problem: workedExampleBlock.problemStatement ?? workedExampleBlock.title,
                    steps: workedExampleBlock.steps,
                    answer: workedExampleBlock.finalAnswer ?? "",
                  }
                : undefined,
          },
        });
      } else if (blk.type === "flashcard") {
        const normFront = blk.front.trim().toLowerCase();
        if (!seenFlashFront.has(normFront)) {
          seenFlashFront.add(normFront);
          flashcards.push({
            resourceKey: `flashcard:${chapterId}:${blk.id || `${sec.id}-${idx}`}`,
            id: blk.id || `${sec.id}-${idx}`,
            subtopic: sec.title,
            sourceOrigin: "smart_note",
            verificationStatus: sec.is_published ? "verified" : "draft",
            card: {
              front: blk.front,
              back: blk.back,
              hint: blk.hint,
              subtopic: sec.title,
            },
          });
        }
      } else if (blk.type === "comparison_table") {
        comparisons.push({
          resourceKey: `comparison:${chapterId}:${sec.id}:${idx}`,
          title: blk.title,
          subtopic: sec.title,
          sourceOrigin: "smart_note",
          table: {
            headers: blk.headers,
            rows: blk.rows,
            caption: blk.caption,
          },
        });
      } else if (blk.type === "flowchart") {
        flowcharts.push({
          resourceKey: `flowchart:${chapterId}:${sec.id}:${idx}`,
          title: blk.title,
          subtopic: sec.title,
          sourceOrigin: "smart_note",
          flowchart: {
            layout: blk.layout ?? "linear",
            nodes: blk.nodes,
            caption: blk.caption,
          },
        });
      } else if (blk.type === "diagram") {
        diagrams.push({
          resourceKey,
          title: blk.title,
          subtopic: sec.title,
          sourceOrigin: "smart_note",
          diagram: {
            diagramKey: blk.diagramKey,
            imageUrl: blk.imageUrl,
            caption: blk.caption,
            hotspots: blk.hotspots,
          },
        });
      }
    });
  }

  // 4. Add remaining mustKnowFormulas from chapter one-page revision
  for (let i = 0; i < (chapterNote?.one_page_revision?.mustKnowFormulas ?? []).length; i++) {
    const f = chapterNote!.one_page_revision.mustKnowFormulas[i];
    if (!seenFormulaLatex.has(f.latex.trim())) {
      seenFormulaLatex.add(f.latex.trim());
      formulas.push({
        resourceKey: `formula:${chapterId}:onepage:${i}`,
        title: f.title,
        subtopic: "Core Chapter Formulas",
        sourceOrigin: "smart_note",
        verificationStatus: chapterNote?.is_published ? "verified" : "draft",
        updatedAt: chapterNote?.updated_at,
        formula: {
          formulaName: f.title,
          formulaLatex: f.latex,
          subtopic: "Core Chapter Formulas",
          variables: [],
          siUnit: f.unit,
        },
      });
    }
  }

  // 5. Add quickTable comparison if present and not already duplicated
  if (chapterNote?.one_page_revision?.quickTable) {
    const qt = chapterNote.one_page_revision.quickTable;
    if (!comparisons.some((c) => c.title.toLowerCase() === qt.title.toLowerCase())) {
      comparisons.push({
        resourceKey: `comparison:${chapterId}:onepage`,
        title: qt.title,
        subtopic: "Quick Summary Comparison",
        sourceOrigin: "smart_note",
        table: {
          headers: qt.headers,
          rows: qt.rows,
        },
      });
    }
  }

  const hasFormulaSheet = formulas.length > 0;
  const hasDiagramsOrFlows =
    diagrams.length > 0 || flowcharts.length > 0 || comparisons.length > 0;

  return {
    chapterId,
    chapterSlug,
    chapterTitle,
    subjectId,
    mecSection,
    mindMaps,
    conceptPostcards,
    formulas,
    flashcards,
    comparisons,
    flowcharts,
    diagrams,
    interactionsByKey,
    hasFormulaSheet,
    hasDiagramsOrFlows,
  };
}
