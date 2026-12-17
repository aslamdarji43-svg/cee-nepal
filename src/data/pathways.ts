import type { LearningPathwayId, LearningPathwayInfo } from "@/types/database";

export const LEARNING_PATHWAYS: LearningPathwayInfo[] = [
  {
    id: "cee-mecee-bl",
    slug: "cee-mecee-bl",
    code: "PATHWAY 01",
    title: "CEE / MECEE-BL",
    shortTitle: "CEE / MECEE-BL",
    audience: "Bachelor-level medical entrance aspirants in Nepal",
    summary:
      "Structured preparation framework for students targeting the Common Entrance Examination (MBBS, BDS, BSc Nursing, and allied health programs).",
    highlights: [
      "Integrated Physics, Chemistry, Zoology, Botany & MAT structure",
      "Chapter-wise concept notes and active recall checkpoints",
      "Timed MCQ drills with post-submission explanations",
    ],
    sampleSubjectsNotice:
      "Sample preview structure only — official MEC syllabus mapping will be added after verification.",
    sampleTopics: [
      "Sample: Cell Biology & Biomolecules",
      "Sample: Organic Reaction Mechanisms",
      "Sample: Mechanics & Modern Physics",
      "Sample: Mental Agility Test (MAT) Foundations",
    ],
  },
  {
    id: "neb-pcb",
    slug: "neb-pcb",
    code: "PATHWAY 02",
    title: "NEB Class 11 & 12 PCB",
    shortTitle: "NEB 11 & 12 PCB",
    audience: "Grade 11 & 12 Science (Biology group) students",
    summary:
      "Build rock-solid board exam fundamentals across Physics, Chemistry, and Biology while bridging directly into future entrance readiness.",
    highlights: [
      "Aligned for Class 11 and Class 12 board fundamentals",
      "Clear diagrams, definitions, and formula summaries",
      "Concept-check quizzes before moving to advanced MCQs",
    ],
    sampleSubjectsNotice:
      "Sample preview structure only — official NEB curriculum units will be added after verification.",
    sampleTopics: [
      "Sample: Plant Physiology & Taxonomy",
      "Sample: Chemical Bonding & Equilibrium",
      "Sample: Electrostatics & Current Electricity",
      "Sample: Human Anatomy Basics",
    ],
  },
  {
    id: "prc",
    slug: "prc",
    code: "PATHWAY 03",
    title: "PRC (Pre-Requisite Course)",
    shortTitle: "PRC Bridge Track",
    audience: "Eligible diploma & PCL graduates preparing for entrance",
    summary:
      "Focused bridge pathway helping eligible diploma holders strengthen core Physics, Chemistry, and Biology foundations needed for entrance exams.",
    highlights: [
      "Designed around foundational science transition needs",
      "Step-by-step concept refreshers without assuming prior +2 depth",
      "Guided diagnostic practice and steady progress tracking",
    ],
    sampleSubjectsNotice:
      "Sample preview structure only — official PRC module outlines will be added after verification.",
    sampleTopics: [
      "Sample: Core Stoichiometry & Solutions",
      "Sample: Optics & Thermodynamics Essentials",
      "Sample: Genetics & Microbiology Bridge",
      "Sample: Quantitative Reasoning Refresher",
    ],
  },
];

export const PATHWAY_MAP: Record<LearningPathwayId, LearningPathwayInfo> = {
  "cee-mecee-bl": LEARNING_PATHWAYS[0],
  "neb-pcb": LEARNING_PATHWAYS[1],
  prc: LEARNING_PATHWAYS[2],
};

export function isValidPathway(value: unknown): value is LearningPathwayId {
  return value === "cee-mecee-bl" || value === "neb-pcb" || value === "prc";
}

export function getPathwayInfo(id: LearningPathwayId | string | null | undefined): LearningPathwayInfo {
  if (id && isValidPathway(id)) {
    return PATHWAY_MAP[id];
  }
  return PATHWAY_MAP["cee-mecee-bl"];
}
