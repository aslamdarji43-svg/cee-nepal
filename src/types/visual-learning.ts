import type {
  DiagramHotspot,
  MecSection,
  SvgDiagramKey,
} from "./smart-notes";

export type VisualResourceType =
  | "mind_map"
  | "concept_postcard"
  | "formula_sheet"
  | "flashcard"
  | "comparison_table"
  | "flowchart"
  | "diagram"
  | "revision_note";

export type VisualVerificationStatus = "draft" | "reviewed" | "verified";

export type MindMapNodeType =
  | "chapter"
  | "topic"
  | "definition"
  | "example"
  | "mechanism"
  | "exam_fact"
  | "formula";

export interface MindMapNode {
  id: string;
  label: string;
  nodeType: MindMapNodeType;
  detail?: string;
  targetSectionId?: string;
  targetTab?: string;
  lessonHref?: string;
  children?: MindMapNode[];
}

export interface MindMapPayload {
  centralTopic: string;
  summary?: string;
  branches: MindMapNode[];
}

export type ConceptPostcardLayout =
  | "concept"
  | "scientist"
  | "terminology"
  | "physics_law"
  | "chemistry_reaction"
  | "comparison";

export interface ConceptPostcardPayload {
  layout: ConceptPostcardLayout;
  definition: string;
  explanation: string;
  keyFacts: string[];
  formulaLatex?: string;
  diagramKey?: SvgDiagramKey;
  imageUrl?: string;
  sanitizedSvg?: string;
  examTrap?: string;
  memoryTrick?: string;
  relatedMcqHint?: string;
}

export interface FormulaVariableItem {
  symbol: string;
  meaning: string;
  unit?: string;
}

export interface FormulaSheetPayload {
  formulaName: string;
  formulaLatex: string;
  subtopic: string;
  variables: FormulaVariableItem[];
  siUnit?: string;
  dimensions?: string;
  applicableConditions?: string;
  relatedVariations?: string[];
  solvedExample?: {
    problem: string;
    steps: string[];
    answer: string;
  };
  commonMistakes?: string;
  examApplication?: string;
}

export interface FlashcardPayload {
  front: string;
  back: string;
  hint?: string;
  examLinkNote?: string;
  subtopic?: string;
}

export interface ComparisonTablePayload {
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface FlowchartPayload {
  layout: "linear" | "cycle" | "branch";
  nodes: {
    label: string;
    detail?: string;
    condition?: string;
  }[];
  caption?: string;
}

export interface DiagramPayload {
  diagramKey?: SvgDiagramKey;
  imageUrl?: string;
  sanitizedSvg?: string;
  caption: string;
  hotspots?: DiagramHotspot[];
}

export interface RevisionNotePayload {
  category?: "fact" | "trap" | "value" | "confusion" | "mnemonic" | "definition";
  points: string[];
  mnemonicHook?: string;
}

export type VisualResourcePayload =
  | MindMapPayload
  | ConceptPostcardPayload
  | FormulaSheetPayload
  | FlashcardPayload
  | ComparisonTablePayload
  | FlowchartPayload
  | DiagramPayload
  | RevisionNotePayload;

export interface ChapterVisualResourceRecord {
  id: string;
  chapter_id: string;
  topic_id: string | null;
  lesson_id: string | null;
  subject_id: string;
  pathway_id: string;
  mec_section: MecSection | null;
  subtopic_label: string;
  resource_type: VisualResourceType;
  title: string;
  summary: string;
  payload: VisualResourcePayload;
  source_reference: string;
  author_name: string;
  verification_status: VisualVerificationStatus;
  is_published: boolean;
  display_order: number;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface StudentVisualInteractionRecord {
  id: string;
  user_id: string;
  chapter_id: string;
  subject_id: string | null;
  resource_key: string;
  resource_type: VisualResourceType;
  resource_title: string;
  resource_href: string;
  is_bookmarked: boolean;
  is_completed: boolean;
  confidence_rating: "easy" | "medium" | "hard" | null;
  last_viewed_at: string;
  created_at: string;
  updated_at: string;
}

export interface NormalizedMindMapItem {
  resourceKey: string;
  title: string;
  summary: string;
  subtopic: string;
  sourceOrigin: "admin_cms" | "synthesized";
  verificationStatus: VisualVerificationStatus;
  sourceReference?: string;
  authorName?: string;
  updatedAt?: string;
  mindMap: MindMapPayload;
}

export interface NormalizedConceptPostcardItem {
  resourceKey: string;
  title: string;
  subtopic: string;
  sectionId?: string;
  sourceOrigin: "admin_cms" | "smart_note";
  verificationStatus: VisualVerificationStatus;
  sourceReference?: string;
  updatedAt?: string;
  card: ConceptPostcardPayload;
}

export interface NormalizedFormulaItem {
  resourceKey: string;
  title: string;
  subtopic: string;
  sectionId?: string;
  sourceOrigin: "admin_cms" | "smart_note";
  verificationStatus: VisualVerificationStatus;
  sourceReference?: string;
  updatedAt?: string;
  formula: FormulaSheetPayload;
}

export interface NormalizedFlashcardItem {
  resourceKey: string;
  id: string;
  subtopic: string;
  sourceOrigin: "admin_cms" | "smart_note";
  verificationStatus: VisualVerificationStatus;
  card: FlashcardPayload;
}

export interface NormalizedComparisonItem {
  resourceKey: string;
  title: string;
  subtopic: string;
  sourceOrigin: "admin_cms" | "smart_note";
  table: ComparisonTablePayload;
}

export interface NormalizedFlowchartItem {
  resourceKey: string;
  title: string;
  subtopic: string;
  sourceOrigin: "admin_cms" | "smart_note";
  flowchart: FlowchartPayload;
}

export interface NormalizedDiagramItem {
  resourceKey: string;
  title: string;
  subtopic: string;
  sourceOrigin: "admin_cms" | "smart_note";
  diagram: DiagramPayload;
}

export interface UnifiedChapterVisualToolkit {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  mecSection: MecSection | null;
  mindMaps: NormalizedMindMapItem[];
  conceptPostcards: NormalizedConceptPostcardItem[];
  formulas: NormalizedFormulaItem[];
  flashcards: NormalizedFlashcardItem[];
  comparisons: NormalizedComparisonItem[];
  flowcharts: NormalizedFlowchartItem[];
  diagrams: NormalizedDiagramItem[];
  interactionsByKey: Record<string, StudentVisualInteractionRecord>;
  hasFormulaSheet: boolean;
  hasDiagramsOrFlows: boolean;
}
