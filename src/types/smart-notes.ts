export type MecSection =
  | "zoology"
  | "botany"
  | "chemistry"
  | "physics"
  | "mat";

export type SmartNoteSectionType =
  | "overview"
  | "concept"
  | "visual"
  | "exam_facts"
  | "revision"
  | "numerical"
  | "reasoning";

export type SmartNoteReviewStatus = "draft" | "reviewed" | "published";

export type SyllabusCoverageStatus =
  | "not_started"
  | "content_drafted"
  | "diagram_completed"
  | "explanation_reviewed"
  | "mcqs_completed"
  | "verified"
  | "published";

export type SvgDiagramKey =
  | "projectile_motion"
  | "pv_isothermal_adiabatic"
  | "young_double_slit"
  | "ray_optics_lens"
  | "wheatstone_bridge"
  | "capacitor_dielectric"
  | "bohr_hydrogen_spectrum"
  | "pn_junction_diode"
  | "shm_energy_graph"
  | "kirchhoff_lrc_resonance"
  | "logic_gates_truth"
  | "atomic_orbitals_shapes"
  | "electrochemical_cell"
  | "sn1_vs_sn2_mechanism"
  | "qualitative_flame_cation"
  | "chemical_equilibrium_catalyst"
  | "mitochondria_atp"
  | "chloroplast_photosynthesis"
  | "flower_floral_parts"
  | "monocot_vs_dicot_stem"
  | "dna_replication_fork"
  | "bryophyte_life_cycle"
  | "lac_operon_model"
  | "human_heart_chambers"
  | "nephron_ultrafiltration"
  | "neuron_synapse_impulse"
  | "plasmodium_life_cycle"
  | "earthworm_nephridia"
  | "homogeneous_vs_analogous"
  | "epithelial_tissues"
  | "antibody_igg_structure"
  | "pcr_thermal_cycle"
  | "mat_cube_net_spatial"
  | "mat_venn_syllogism"
  | "doppler_standing_wave"
  | "periodic_trends_blocks"
  | "polymer_monomer_map"
  | "enzyme_lock_key"
  | "ecological_pyramids_cycles"
  | "pedigree_karyotype_chart"
  | "c3_vs_c4_transpiration"
  | "coelom_symmetry_phylogeny"
  | "diagnostic_imaging_ec_mri"
  | "biodiversity_conservation_pyramid"
  | "mat_direction_blood_tree"
  | "mat_di_pie_ratio"
  | "plant_cell_structure"
  | "animal_cell_structure"
  | "prokaryotic_cell_structure"
  | "fluid_mosaic_membrane"
  | "er_golgi_endomembrane"
  | "mitosis_vs_meiosis"
  | "physics_mechanics_cheat_sheet"
  | "motion_graphs_poster";

export interface BulletCardBlock {
  type: "bullet_card";
  title: string;
  keyTerm?: string;
  bullets: string[];
  highlightNote?: string;
}

export interface StepByStepBlock {
  type: "step_by_step";
  title: string;
  problemStatement?: string;
  steps: string[];
  finalAnswer?: string;
}

export interface FormulaCardBlock {
  type: "formula_card";
  title: string;
  formulaLatex: string;
  variables: { symbol: string; meaning: string; unit?: string }[];
  siUnit?: string;
  dimensions?: string;
  examTip?: string;
}

export interface ComparisonTableBlock {
  type: "comparison_table";
  title: string;
  headers: string[];
  rows: string[][];
  caption?: string;
}

export interface FlowchartBlock {
  type: "flowchart";
  title: string;
  layout?: "linear" | "cycle" | "branch";
  nodes: {
    label: string;
    detail?: string;
    condition?: string;
  }[];
  caption?: string;
}

export interface DiagramHotspot {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  description: string;
}

export interface DiagramBlock {
  type: "diagram";
  title: string;
  diagramKey?: SvgDiagramKey;
  imageUrl?: string;
  caption: string;
  hotspots?: DiagramHotspot[];
}

export interface ChartSeriesItem {
  key: string;
  label: string;
  color: string;
}

export interface ChartBlock {
  type: "chart";
  title: string;
  chartType: "line" | "bar";
  xKey: string;
  xLabel: string;
  yLabel: string;
  series: ChartSeriesItem[];
  data: Record<string, string | number>[];
  caption?: string;
}

export interface ReactionPathwayBlock {
  type: "reaction_pathway";
  title: string;
  steps: {
    substrate: string;
    reagent: string;
    condition?: string;
    product: string;
    note?: string;
  }[];
}

export interface ExamFactBlock {
  type: "exam_fact";
  category: "fact" | "trap" | "value" | "confusion";
  title: string;
  points: string[];
}

export interface MnemonicBlock {
  type: "mnemonic";
  title: string;
  mnemonic: string;
  expansion: string;
}

export interface FlashcardBlock {
  type: "flashcard";
  id: string;
  front: string;
  back: string;
  hint?: string;
}

export interface KnowledgeCheckBlock {
  type: "knowledge_check";
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface TimelineEventItem {
  eraOrYear: string;
  title: string;
  detail: string;
}

export interface TimelineBlock {
  type: "timeline";
  title: string;
  events: TimelineEventItem[];
  caption?: string;
}

export type SmartNoteBlock =
  | BulletCardBlock
  | StepByStepBlock
  | FormulaCardBlock
  | ComparisonTableBlock
  | FlowchartBlock
  | DiagramBlock
  | ChartBlock
  | ReactionPathwayBlock
  | ExamFactBlock
  | MnemonicBlock
  | FlashcardBlock
  | KnowledgeCheckBlock
  | TimelineBlock;

export interface OnePageRevisionData {
  summaryBullets: string[];
  mustKnowFormulas: { title: string; latex: string; unit?: string }[];
  mnemonics: { title: string; hook: string; meaning: string }[];
  quickTable?: {
    title: string;
    headers: string[];
    rows: string[][];
  };
}

export interface ChapterSmartNoteRecord {
  id: string;
  chapter_id: string;
  pathway_id: string;
  subject_id: string;
  mec_section: string | null;
  title: string;
  summary_intro: string;
  learning_objectives: string[];
  importance_note: string;
  estimated_reading_minutes: number;
  one_page_revision: OnePageRevisionData;
  is_official_mec_aligned: boolean;
  review_status: SmartNoteReviewStatus;
  coverage_status?: SyllabusCoverageStatus;
  is_published: boolean;
  created_by: string | null;
  updated_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SmartNoteSectionRecord {
  id: string;
  chapter_note_id: string;
  chapter_id: string;
  micro_node_id: string | null;
  section_type: SmartNoteSectionType;
  title: string;
  subtitle: string;
  short_summary: string;
  content_blocks: SmartNoteBlock[];
  is_official_mec: boolean;
  needs_admin_review: boolean;
  estimated_minutes: number;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SmartNoteProgressRecord {
  id: string;
  user_id: string;
  chapter_id: string;
  last_section_id: string | null;
  completed_section_ids: string[];
  completed_check_ids: string[];
  weak_check_ids?: string[];
  highlighted_block_keys?: string[];
  chapter_personal_note?: string;
  percent_complete: number;
  font_size_pref: "sm" | "md" | "lg";
  last_read_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SmartNoteBookmarkRecord {
  id: string;
  user_id: string;
  chapter_id: string;
  section_id: string;
  personal_note: string;
  created_at: string;
  updated_at: string;
}
