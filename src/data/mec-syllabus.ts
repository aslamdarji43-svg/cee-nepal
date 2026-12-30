import type { CeeProgramGroup, SyllabusNodeLevel } from "@/types/database";

export type MecExamSectionKey =
  | "Zoology"
  | "Botany"
  | "Chemistry"
  | "Physics"
  | "Mental Agility Test (MAT)";

export interface MecProgramSectionRow {
  label: string;
  questions: number;
  pct: number;
  color: string;
  bankStatus: "live" | "specialty_pending";
}

export interface MecProgramGroupSpec {
  id: CeeProgramGroup;
  code: string;
  shortLabel: string;
  programsLabel: string;
  totalQuestions: number;
  durationMinutes: number;
  marksPerCorrect: number;
  negativeMarksPerWrong: number;
  passCriterion: string;
  isDefault: boolean;
  fullBankSupported: boolean;
  liveScoredQuestions: number;
  readinessNote: string;
  sectionWeights: {
    zoology: number;
    botany: number;
    chemistry: number;
    physics: number;
    mat: number;
    specialtyPending: number;
  };
  nursingSubdivisions?: Array<{
    area: string;
    detail: string;
    bankStatus: "live" | "specialty_pending";
  }>;
  distribution: MecProgramSectionRow[];
}

/**
 * Official MEC Bachelor Level Common Entrance Examination (2020, Revised 2026)
 * program-specific blueprints for Groups I–IV.
 */
export const MEC_PROGRAM_GROUPS: MecProgramGroupSpec[] = [
  {
    id: "group_1_mbbs",
    code: "Group I",
    shortLabel: "MBBS / BDS / B.Sc. Nursing / Midwifery / BASLP",
    programsLabel:
      "MBBS, BDS, B.Sc. Nursing, B.Sc. Midwifery, BASLP & B. Perfusion Technology",
    totalQuestions: 200,
    durationMinutes: 180,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
    passCriterion: "50th percentile",
    isDefault: true,
    fullBankSupported: true,
    liveScoredQuestions: 200,
    readinessNote: "Full 200-Q chapterwise mock bank live across all 32 MEC chapters.",
    sectionWeights: {
      zoology: 40,
      botany: 40,
      chemistry: 50,
      physics: 50,
      mat: 20,
      specialtyPending: 0,
    },
    distribution: [
      { label: "Physics", questions: 50, pct: 25, color: "bg-[#0F294A]", bankStatus: "live" },
      { label: "Chemistry", questions: 50, pct: 25, color: "bg-[#1D4E89]", bankStatus: "live" },
      { label: "Botany", questions: 40, pct: 20, color: "bg-[#1B6B52]", bankStatus: "live" },
      { label: "Zoology", questions: 40, pct: 20, color: "bg-[#8B3A3A]", bankStatus: "live" },
      { label: "Mental Ability (MAT)", questions: 20, pct: 10, color: "bg-[#8A5A19]", bankStatus: "live" },
    ],
  },
  {
    id: "group_2_allied",
    code: "Group II",
    shortLabel: "BAMS / MLT / MIT / B.Sc. Radiotherapy Technology / BPT / B.Pharm / Optometry",
    programsLabel:
      "BAMS, B.Sc. MLT, B.Sc. MIT, B.Sc. Radiotherapy Technology, BPT, B. Pharmacy & B. Optometry",
    totalQuestions: 200,
    durationMinutes: 180,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
    passCriterion: "50th percentile",
    isDefault: false,
    fullBankSupported: false,
    liveScoredQuestions: 180,
    readinessNote:
      "Science & MAT sections (180 Qs: Zoology 40, Botany 40, Chemistry 40, Physics 40, MAT 20) are live; the 20-Q program-specific PCL component awaits dedicated verified PCL MCQs.",
    sectionWeights: {
      zoology: 40,
      botany: 40,
      chemistry: 40,
      physics: 40,
      mat: 20,
      specialtyPending: 20,
    },
    distribution: [
      { label: "Zoology", questions: 40, pct: 20, color: "bg-[#8B3A3A]", bankStatus: "live" },
      { label: "Botany", questions: 40, pct: 20, color: "bg-[#1B6B52]", bankStatus: "live" },
      { label: "Chemistry", questions: 40, pct: 20, color: "bg-[#1D4E89]", bankStatus: "live" },
      { label: "Physics", questions: 40, pct: 20, color: "bg-[#0F294A]", bankStatus: "live" },
      { label: "Program-Specific PCL Content", questions: 20, pct: 10, color: "bg-slate-500", bankStatus: "specialty_pending" },
      { label: "Mental Ability (MAT)", questions: 20, pct: 10, color: "bg-[#8A5A19]", bankStatus: "live" },
    ],
  },
  {
    id: "group_3_bph",
    code: "Group III",
    shortLabel: "BPH (Bachelor in Public Health)",
    programsLabel: "BPH (Bachelor in Public Health)",
    totalQuestions: 200,
    durationMinutes: 180,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
    passCriterion: "50th percentile",
    isDefault: false,
    fullBankSupported: false,
    liveScoredQuestions: 180,
    readinessNote:
      "Science & MAT sections (180 Qs: Zoology 40, Botany 40, Chemistry 40, Physics 40, MAT 20) are live; the 20-Q Pre-requisite Health Knowledge module awaits dedicated verified MCQs.",
    sectionWeights: {
      zoology: 40,
      botany: 40,
      chemistry: 40,
      physics: 40,
      mat: 20,
      specialtyPending: 20,
    },
    distribution: [
      { label: "Zoology", questions: 40, pct: 20, color: "bg-[#8B3A3A]", bankStatus: "live" },
      { label: "Botany", questions: 40, pct: 20, color: "bg-[#1B6B52]", bankStatus: "live" },
      { label: "Chemistry", questions: 40, pct: 20, color: "bg-[#1D4E89]", bankStatus: "live" },
      { label: "Physics", questions: 40, pct: 20, color: "bg-[#0F294A]", bankStatus: "live" },
      { label: "Pre-requisite Health Knowledge", questions: 20, pct: 10, color: "bg-slate-500", bankStatus: "specialty_pending" },
      { label: "Mental Ability (MAT)", questions: 20, pct: 10, color: "bg-[#8A5A19]", bankStatus: "live" },
    ],
  },
  {
    id: "group_4_bns",
    code: "Group IV",
    shortLabel: "BNS / BMS (Post-PCL Nursing & Midwifery)",
    programsLabel: "BNS (Bachelor in Nursing Science) & BMS (Midwifery Science)",
    totalQuestions: 200,
    durationMinutes: 180,
    marksPerCorrect: 1,
    negativeMarksPerWrong: 0.25,
    passCriterion: "50th percentile",
    isDefault: false,
    fullBankSupported: false,
    liveScoredQuestions: 20,
    readinessNote:
      "MAT (20 Qs) is live for timed practice; Core Nursing Subjects (150 Qs) and Basic & Integrated Health Science applied to Nursing (30 Qs) follow the official PCL Nursing syllabus and are kept strictly separate from general PCB MCQs.",
    sectionWeights: {
      zoology: 0,
      botany: 0,
      chemistry: 0,
      physics: 0,
      mat: 20,
      specialtyPending: 180,
    },
    nursingSubdivisions: [
      {
        area: "Core Nursing Subjects (150 Qs)",
        detail:
          "Medical-Surgical Nursing, Obstetric & Gynaecological / Midwifery Nursing, Child Health Nursing, Community Health Nursing, Fundamentals of Nursing, Psychiatric Nursing & Leadership/Management.",
        bankStatus: "specialty_pending",
      },
      {
        area: "Basic & Integrated Health Science Applied to Nursing (30 Qs)",
        detail:
          "Applied Anatomy & Physiology, Microbiology & Infection Control, Clinical Pharmacology, Nutrition & Biochemistry for Nursing Practice.",
        bankStatus: "specialty_pending",
      },
      {
        area: "Mental Agility Test — MAT (20 Qs)",
        detail:
          "Verbal reasoning, numerical & logical deduction, spatial patterns, and timed analytical aptitude.",
        bankStatus: "live",
      },
    ],
    distribution: [
      { label: "Core Nursing Subjects", questions: 150, pct: 75, color: "bg-[#1B6B52]", bankStatus: "specialty_pending" },
      { label: "Basic & Integrated Health Science", questions: 30, pct: 15, color: "bg-[#1D4E89]", bankStatus: "specialty_pending" },
      { label: "Mental Ability (MAT)", questions: 20, pct: 10, color: "bg-[#8A5A19]", bankStatus: "live" },
    ],
  },
];

export function getMecProgramGroupSpec(
  groupId?: string | null
): MecProgramGroupSpec {
  return (
    MEC_PROGRAM_GROUPS.find((g) => g.id === groupId) ?? MEC_PROGRAM_GROUPS[0]
  );
}

export interface MecBlueprintChapterSpec {
  section: MecExamSectionKey;
  dbSubjectSlug: "biology" | "chemistry" | "physics" | "mat";
  chapterSlug: string;
  chapterTitle: string;
  questionWeight: number;
  topics: MecNodeSpec[];
}

export interface MecNodeSpec {
  title: string;
  children?: (string | MecNodeSpec)[];
  isOfficialMec?: boolean;
  needsAdminReview?: boolean;
  auditNote?: string;
}

export interface FlattenedMecMicroNode {
  chapterSlug: string;
  section: MecExamSectionKey;
  dbSubjectSlug: "biology" | "chemistry" | "physics" | "mat";
  nodeLevel: SyllabusNodeLevel;
  slug: string;
  parentSlug: string | null;
  title: string;
  isOfficialMec: boolean;
  needsAdminReview: boolean;
  officialSourceRef: string;
  auditNote: string;
  keywords: string[];
  displayOrder: number;
}

export const MEC_OFFICIAL_SOURCE_REF =
  "MEC Bachelor Level CEE Syllabus (2020, 3rd rev. Apr 28, 2026)";

export const MEC_EXAM_RULES = {
  totalQuestions: 200,
  durationMinutes: 180,
  marksPerCorrect: 1,
  negativeMarksPerWrong: 0.25,
  passCriterion: "50th percentile",
  cognitiveDistribution: { recall: 50, understanding: 30, application: 20 },
  sectionTotals: {
    Zoology: 40,
    Botany: 40,
    Chemistry: 50,
    Physics: 50,
    "Mental Agility Test (MAT)": 20,
  } satisfies Record<MecExamSectionKey, number>,
};

function slugifyNode(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

const STOP_WORDS = new Set([
  "and",
  "the",
  "for",
  "of",
  "in",
  "to",
  "with",
  "its",
  "by",
  "on",
  "from",
  "types",
  "general",
  "concept",
  "concepts",
  "structure",
  "functions",
  "function",
  "properties",
  "preparation",
  "applications",
  "introduction",
  "characteristics",
  "study",
  "system",
  "systems",
  "disorders",
  "reaction",
  "reactions",
]);

function extractKeywords(text: string): string[] {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
    )
  ).slice(0, 12);
}

function n(
  title: string,
  children?: (string | MecNodeSpec)[],
  opts?: { isOfficialMec?: boolean; needsAdminReview?: boolean; auditNote?: string }
): MecNodeSpec {
  return {
    title,
    children,
    isOfficialMec: opts?.isOfficialMec,
    needsAdminReview: opts?.needsAdminReview,
    auditNote: opts?.auditNote,
  };
}

/**
 * Official MEC MECEE-BL Chapter Blueprint + Complete Micro-Syllabus Hierarchy.
 * Preserves every official topic & subtopic from `CEE_SYLLABUS.pdf` (Apr 28, 2026)
 * without substituting out-of-syllabus NEET items.
 */
export const MEC_SYLLABUS_BLUEPRINT: MecBlueprintChapterSpec[] = [
  // ============================================================================
  // PART A: ZOOLOGY — 40 QUESTIONS
  // ============================================================================
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-evolutionary-biology",
    chapterTitle: "Evolutionary Biology",
    questionWeight: 3,
    topics: [
      n("Origin of Life", [
        n("Abiogenesis and Chemical Evolution", [
          "Oparin-Haldane theory",
          "Miller-Urey experiment",
        ]),
      ]),
      n("Evidences of Evolution", [
        n("Comparative Evidences", [
          "Morphological evidence",
          "Anatomical evidence (homologous and analogous organs)",
          "Paleontological evidence",
          "Embryological evidence",
          "Biochemical evidence",
        ]),
      ]),
      n("Theories of Evolution", [
        n("Classical and Modern Evolutionary Theories", [
          "Lamarckism",
          "Darwinism (natural selection)",
          "Neo-Darwinism",
        ]),
      ]),
      n("Human Evolution", [
        n("Primate and Hominid Lineage", [
          "Evolutionary sequence from Ramapithecus to modern man",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-animal-diversity",
    chapterTitle: "Animal Diversity and Classification",
    questionWeight: 4,
    topics: [
      n("General Characteristics and Classification of Animals", [
        n("Principles of Animal Classification", [
          "Symmetry, coelom, germ layers, and segmentation",
          "Diagnostic characteristics and distinguishing features of animal groups",
        ]),
      ]),
      n("Non-Chordate Phyla", [
        n("Lower Invertebrates", [
          "Protozoa",
          "Porifera",
          "Coelenterata / Cnidaria",
          "Platyhelminthes",
          "Nemathelminthes (Aschelminthes)",
        ]),
        n("Higher Invertebrates", [
          "Annelida",
          "Arthropoda",
          "Mollusca",
          "Echinodermata",
          "Hemichordata",
        ]),
      ]),
      n("Phylum Chordata", [
        n("Protochordata and Vertebrata", [
          "Diagnostic chordate features and classes of Vertebrata",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-animal-tissues",
    chapterTitle: "Animal Tissues and Histology",
    questionWeight: 4,
    topics: [
      n("Four Primary Animal Tissues", [
        n("Epithelial Tissue", [
          "Epithelial tissue: structure, location and functions",
        ]),
        n("Connective Tissue", [
          "Connective tissue: structure, location and functions",
        ]),
        n("Muscular Tissue", [
          "Muscular tissue: structure, location and functions",
        ]),
        n("Nervous Tissue", [
          "Nervous tissue: structure, location and functions",
        ]),
      ]),
      n("Comparative Histology", [
        n("Tissue Differentiation", [
          "Histological identification and comparison of tissues",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-selected-animals",
    chapterTitle: "Study of Selected Animals",
    questionWeight: 6,
    topics: [
      n("Plasmodium", [
        n("Biology and Pathology of Plasmodium", [
          "Habitat of Plasmodium",
          "Structure of Plasmodium",
          "Life cycle (human liver, RBC and mosquito stages)",
          "Types of malaria",
        ]),
      ]),
      n("Earthworm (Pheretima)", [
        n("External Morphology and Systems of Pheretima", [
          "Earthworm morphology",
          "Earthworm digestive system",
          "Earthworm respiratory system",
          "Earthworm circulatory system",
          "Earthworm excretory system (nephridia)",
          "Earthworm nervous system",
          "Earthworm reproductive system",
          "Physiology of body systems in Pheretima",
          "Economic importance of earthworm",
        ]),
      ]),
      n("Frog (Rana)", [
        n("Morphology and Organ Systems of Rana", [
          "Frog morphology",
          "Frog digestive system",
          "Frog respiratory system",
          "Frog circulatory system",
          "Frog excretory system",
          "Frog nervous system",
          "Frog reproductive system",
          "Physiology of body systems in Rana",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Human Biology and Physiology",
    questionWeight: 15,
    topics: [
      n("Digestive System", [
        n("Anatomy and Physiology of Digestion", [
          "Alimentary canal",
          "Digestive glands",
          "Digestion of carbohydrates",
          "Digestion of proteins",
          "Digestion of fats",
          "Digestive enzymes",
          "Absorption of nutrients",
          "Physiology of digestion",
        ]),
      ]),
      n("Respiratory System", [
        n("Breathing and Gas Transport", [
          "Respiratory organs",
          "Mechanism of breathing",
          "Gas exchange",
          "Transport of respiratory gases",
          "Regulation of respiration",
          "Respiratory disorders",
        ]),
      ]),
      n("Circulatory System", [
        n("Heart, Blood and Vascular System", [
          "Structure of human heart",
          "Cardiac cycle",
          "Cardiac output",
          "Heartbeat",
          "Arterial system",
          "Venous system",
          "Blood composition",
          "Blood groups",
          "Blood pressure",
          "Cardiovascular disorders",
        ]),
      ]),
      n("Excretory System", [
        n("Renal Physiology", [
          "Excretory organs",
          "Structure and function of nephron",
          "Urine formation",
          "Renal disorders",
        ]),
      ]),
      n("Nervous System", [
        n("Neural Organization and Conduction", [
          "Central nervous system",
          "Peripheral nervous system",
          "Autonomic nervous system",
          "Neuron structure",
          "Nerve impulse conduction",
        ]),
      ]),
      n("Sense Organs", [
        n("Special Senses", [
          "Human eye (structure and functions)",
          "Human ear (structure and functions)",
        ]),
      ]),
      n("Endocrinology", [
        n("Endocrine Glands and Regulation", [
          "Endocrine glands",
          "Hormones and classification",
          "Functions of hormones",
          "Hormonal disorders",
        ]),
      ]),
      n("Reproductive System", [
        n("Human Reproduction and Cycles", [
          "Male reproductive system",
          "Female reproductive system",
          "Gametogenesis (spermatogenesis and oogenesis)",
          "Ovarian cycle",
          "Menstrual cycle",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-microbial-diseases",
    chapterTitle: "Microbial Diseases and Immunology",
    questionWeight: 4,
    topics: [
      n("Microbial Diseases", [
        n("Bacterial, Viral and Fungal Infections", [
          "Typhoid (causative organism, transmission, symptoms, prevention, diagnosis)",
          "Tuberculosis (causative organism, transmission, symptoms, prevention, diagnosis)",
          "HIV/AIDS (causative organism, transmission, symptoms, prevention, diagnosis)",
          "Cholera (causative organism, transmission, symptoms, prevention, diagnosis)",
          "Influenza (causative organism, transmission, symptoms, prevention, diagnosis)",
          "Hepatitis (causative organism, transmission, symptoms, prevention, diagnosis)",
          "Candidiasis (causative organism, transmission, symptoms, prevention, diagnosis)",
        ]),
      ]),
      n("Immunology", [
        n("Immune Mechanisms", [
          "Innate immunity",
          "Acquired immunity",
          "Antigens",
          "Antibodies (immunoglobulins)",
        ]),
      ]),
      n("Vaccines", [
        n("Immunization Types", [
          "Live attenuated vaccines",
          "Inactivated vaccines",
          "Toxoid vaccines",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-medical-technology",
    chapterTitle: "Medical Technology and Applied Biology",
    questionWeight: 2,
    topics: [
      n("Medical Technology", [
        n("Transplantation and Reproductive Tech", [
          "Tissue transplantation",
          "Organ transplantation",
          "In-vitro fertilization (IVF)",
          "Amniocentesis",
          "Transgenic animals",
        ]),
      ]),
      n("Applied Microbiology", [
        n("Industrial and Environmental Microbiology", [
          "Microorganisms used in dairy production",
          "Beverage microbes",
          "Sewage treatment",
          "Drinking water treatment",
          "Biocontrol agents",
        ]),
      ]),
    ],
  },
  {
    section: "Zoology",
    dbSubjectSlug: "biology",
    chapterSlug: "zoology-biota-conservation",
    chapterTitle: "Biota, Environment and Conservation",
    questionWeight: 2,
    topics: [
      n("Animal Behaviour", [
        n("Innate and Directional Responses", [
          "Reflex actions",
          "Taxis",
          "Migration",
        ]),
      ]),
      n("Environmental Pollution", [
        n("Pollutants and Control", [
          "Air pollution",
          "Water pollution",
          "Soil pollution",
          "Pesticides",
        ]),
      ]),
      n("Adaptations", [
        n("Habitat Adaptations", [
          "Aquatic adaptations",
          "Terrestrial adaptations",
          "Volant adaptations",
        ]),
      ]),
      n("Conservation Biology", [
        n("Biodiversity and Protection in Nepal", [
          "Biodiversity conservation",
          "Protected areas of Nepal",
          "Biodiversity hotspots",
          "Ramsar sites",
          "IUCN categories",
          "Endangered species of Nepal",
        ]),
      ]),
    ],
  },

  // ============================================================================
  // PART B: BOTANY — 40 QUESTIONS
  // ============================================================================
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-basic-components",
    chapterTitle: "Basic Components of Life",
    questionWeight: 2,
    topics: [
      n("Biomolecules and Minerals", [
        n("Macromolecules and Inorganic Nutrients", [
          "Carbohydrates: structure, types and biological role",
          "Lipids: structure, types and biological role",
          "Minerals and biological roles",
          "Proteins: structure, types and biological role",
          "Enzymes and their biological roles",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-biodiversity",
    chapterTitle: "Biodiversity",
    questionWeight: 9,
    topics: [
      n("Classification Systems", [
        n("Taxonomy and Systematics", [
          "Biological classification concepts",
          "Two-kingdom classification",
          "Taxonomic hierarchy",
          "Binomial nomenclature",
          "Five-kingdom classification",
          "Three-domain classification",
        ]),
      ]),
      n("Monera and Viruses", [
        n("Bacteria and Cyanobacteria", [
          "Bacterial cell structure",
          "Types of bacteria",
          "Modes of bacterial nutrition",
          "Bacterial growth",
          "Cyanobacteria (blue-green algae)",
        ]),
        n("Viruses", [
          "Virus characteristics",
          "Virus structure",
          "Chemical composition of viruses",
          "Types of viruses",
        ]),
      ]),
      n("Fungi and Lichens", [
        n("Fungal Classes and Representative Genera", [
          "Phycomycetes",
          "Ascomycetes",
          "Basidiomycetes",
          "Deuteromycetes",
          "Yeast: structure and reproduction",
          "Mucor: structure and reproduction",
          "Lichens and types of lichens",
        ]),
      ]),
      n("Algae", [
        n("Algal Classes and Spirogyra", [
          "Chlorophyceae",
          "Rhodophyceae",
          "Phaeophyceae",
          "Spirogyra: structure and reproduction",
        ]),
      ]),
      n("Bryophytes", [
        n("Bryophyte Groups and Marchantia", [
          "Hepaticopsida (Liverworts)",
          "Anthocerotopsida (Hornworts)",
          "Bryopsida (Mosses)",
          "Marchantia morphology",
          "Marchantia reproduction",
        ]),
      ]),
      n("Pteridophytes", [
        n("Vascular Cryptogams and Dryopteris", [
          "General characteristics of pteridophytes",
          "Dryopteris morphology",
          "Dryopteris reproduction",
        ]),
      ]),
      n("Gymnosperms", [
        n("Naked-Seed Plants and Pinus", [
          "General characteristics of gymnosperms",
          "Pinus morphology",
          "Pinus reproduction",
        ]),
      ]),
      n("Angiosperms and Plant Families", [
        n("Angiosperm Morphology", [
          "Root morphology",
          "Stem morphology",
          "Leaf morphology",
          "Inflorescence",
          "Flower structure",
          "Fruit types",
        ]),
        n("Important Plant Families", [
          "Brassicaceae (diagnostic characters, floral formula, floral diagram)",
          "Solanaceae (diagnostic characters, floral formula, floral diagram)",
          "Fabaceae (diagnostic characters, floral formula, floral diagram)",
          "Liliaceae (diagnostic characters, floral formula, floral diagram)",
        ]),
      ]),
      n("Economic Importance and Medicinal Plants of Nepal", [
        n("Economic Botany Across Plant Groups", [
          "Economic importance of viruses, bacteria, cyanobacteria and fungi",
          "Economic importance of algae, bryophytes, pteridophytes, gymnosperms and angiosperms of Nepal",
        ]),
        n("Medicinal Plants of Nepal", [
          "Azadirachta indica (Neem)",
          "Rauwolfia serpentina (Sarpagandha)",
          "Ophiocordyceps sinensis (Yarsagumba)",
          "Ocimum sanctum (Tulasi)",
          "Zingiber officinale (Ginger)",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-ecology-vegetation",
    chapterTitle: "Ecology and Vegetation",
    questionWeight: 4,
    topics: [
      n("Ecosystem Ecology", [
        n("Structure, Function and Interactions", [
          "Pond ecosystem: structural and functional aspects",
          "Forest ecosystem: structural and functional aspects",
          "Biotic interactions",
        ]),
      ]),
      n("Biogeochemical Cycles and Ecological Imbalances", [
        n("Nutrient Cycles", [
          "Carbon cycle",
          "Nitrogen cycle",
        ]),
        n("Global Environmental Changes", [
          "Greenhouse effect",
          "Acid rain",
          "Ozone layer depletion",
          "Climate change",
        ]),
      ]),
      n("Vegetation and Adaptation", [
        n("Succession and Nepal Vegetation", [
          "Forest types of Nepal",
          "Biological invasion",
          "Ecological succession",
          "Ecological adaptation",
          "Hydrosere",
          "Xerosere",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-cell-biology",
    chapterTitle: "Cell Biology",
    questionWeight: 5,
    topics: [
      n("Cell Fundamentals", [
        n("Cell Organization", [
          "Prokaryotic cells",
          "Eukaryotic cells",
          "Cell theory",
        ]),
      ]),
      n("Cell Organelles", [
        n("Boundary and Cytoplasmic Organelles", [
          "Cell wall",
          "Cell membrane",
          "Mitochondria",
          "Chloroplasts",
          "Endoplasmic reticulum (ER)",
          "Golgi body",
          "Lysosome",
          "Ribosome",
          "Nucleus",
          "Chromosomes",
          "Cilia",
          "Flagella",
          "Cell inclusions",
        ]),
      ]),
      n("Cell Division", [
        n("Cell Cycle and Nuclear Division", [
          "Cell cycle",
          "Amitosis",
          "Mitosis",
          "Meiosis",
          "Significance of cell division",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-genetics",
    chapterTitle: "Genetics",
    questionWeight: 6,
    topics: [
      n("Genetic Material", [
        n("Nucleic Acids and Expression", [
          "Introduction to genetic material",
          "DNA composition, structure and functions",
          "RNA composition, structure and functions",
          "DNA replication",
          "Central dogma",
          "Genetic code",
        ]),
      ]),
      n("Mendelian Genetics", [
        n("Mendel's Laws and Extensions", [
          "Genetic terminology",
          "Laws of inheritance",
          "Incomplete dominance",
          "Codominance",
        ]),
      ]),
      n("Linkage and Crossing Over", [
        n("Recombination", [
          "Concept of linkage",
          "Complete and incomplete linkage",
          "Crossing over and its significance",
        ]),
      ]),
      n("Sex-Linked Inheritance", [
        n("X-Linked Patterns", [
          "Concept and patterns of sex-linked inheritance",
          "Colour blindness in humans",
          "Eye colour in Drosophila melanogaster",
        ]),
      ]),
      n("Mutation and Polyploidy", [
        n("Variations in Genes and Chromosomes", [
          "Gene mutations",
          "Chromosomal mutations",
          "Importance of mutation",
          "Origin, types and significance of polyploidy",
        ]),
      ]),
      n("Genetic Disorders", [
        n("Chromosomal and Mendelian Disorders", [
          "Down's syndrome",
          "Turner's syndrome",
          "Edward's syndrome",
          "Klinefelter's syndrome",
          "Albinism",
          "Haemophilia",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-plant-anatomy",
    chapterTitle: "Plant Anatomy",
    questionWeight: 3,
    topics: [
      n("Plant Tissues and Vascular Bundles", [
        n("Meristematic and Permanent Tissues", [
          "Concept, characteristics and classification of plant tissues",
          "Structure and functions of plant tissues",
          "Types of vascular bundles",
        ]),
      ]),
      n("Internal Anatomy of Organs", [
        n("Sections and Primary Plant Organs", [
          "Transverse section (T.S.) and Longitudinal section (L.S.)",
          "Monocot root and Dicot root",
          "Monocot stem and Dicot stem",
          "Monocot leaf and Dicot leaf",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-plant-physiology",
    chapterTitle: "Plant Physiology",
    questionWeight: 6,
    topics: [
      n("Water Relations", [
        n("Cellular Water Potential and Transport", [
          "Diffusion, diffusion pressure and diffusion pressure deficit (DPD)",
          "Osmosis and its types",
          "Plasmolysis",
          "Osmotic pressure and osmotic potential",
          "Water potential and wall potential",
          "Turgor pressure and wall pressure",
          "Transpiration, guttation and wilting",
          "Ascent of sap, water absorption and imbibition",
        ]),
      ]),
      n("Photosynthesis", [
        n("Light and Carbon Reactions", [
          "Introduction, significance and photosynthetic pigments",
          "Photosystem I and Photosystem II",
          "Light-dependent reactions",
          "Calvin-Benson cycle (C3 cycle)",
          "Hatch-Slack pathway (C4 cycle)",
          "Photorespiration",
          "Factors affecting photosynthesis",
          "Bacterial photosynthesis",
        ]),
      ]),
      n("Respiration", [
        n("Aerobic and Anaerobic Pathways", [
          "Aerobic respiration and Anaerobic respiration",
          "Glycolysis",
          "Oxidative decarboxylation and Krebs (TCA) cycle",
          "Electron transport system and oxidative phosphorylation",
          "Factors affecting respiration",
        ]),
      ]),
      n("Plant Growth", [
        n("Growth Regulators and Germination", [
          "Auxins: physiological roles and applications",
          "Gibberellins: physiological roles and applications",
          "Cytokinins: physiological roles and applications",
          "Seed germination, types of germination and seed dormancy",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-developmental-botany",
    chapterTitle: "Developmental Botany",
    questionWeight: 2,
    topics: [
      n("Reproduction and Embryology of Angiosperms", [
        n("Sporogenesis to Fertilization", [
          "Asexual reproduction",
          "Sporogenesis in angiosperms",
          "Gametogenesis in angiosperms",
          "Pollination and types of pollination",
          "Fertilization (double fertilization)",
        ]),
        n("Embryo and Endosperm", [
          "Monocot embryo",
          "Dicot embryo",
          "Types and functions of endosperms",
        ]),
      ]),
    ],
  },
  {
    section: "Botany",
    dbSubjectSlug: "biology",
    chapterSlug: "botany-applied-botany",
    chapterTitle: "Applied Botany",
    questionWeight: 3,
    topics: [
      n("Plant Biotechnology and Agriculture", [
        n("Tissue Culture and Genetic Engineering", [
          "Plant tissue culture: concept, types and applications",
          "Genetic engineering: concept and applications",
          "Bio-engineering",
        ]),
        n("Crop Improvement and Sustainability", [
          "Biofertilizers and green manures",
          "Plant breeding",
          "Food safety and food security",
        ]),
      ]),
    ],
  },

  // ============================================================================
  // PART C: CHEMISTRY — 50 QUESTIONS
  // ============================================================================
  {
    section: "Chemistry",
    dbSubjectSlug: "chemistry",
    chapterSlug: "physical-chemistry",
    chapterTitle: "Physical Chemistry",
    questionWeight: 17,
    topics: [
      n("Basic Concepts and Stoichiometry", [
        n("Basic Concepts in Chemistry", [
          "Atoms, molecules, valency, radicals and atomic mass unit",
          "Relative atomic mass, relative molecular mass and percentage composition",
          "Empirical formula, molecular formula and chemical equations",
        ]),
        n("Stoichiometry", [
          "Dalton's atomic theory and laws of stoichiometry",
          "Avogadro's law, mole concept and limiting reactants",
          "Percentage yield and stoichiometric numerical problems",
        ]),
      ]),
      n("Atomic Structure and Periodicity", [
        n("Atomic Structure", [
          "Rutherford model, Bohr model and hydrogen spectrum",
          "de Broglie equation and Heisenberg uncertainty principle",
          "Orbitals, quantum numbers, Aufbau, Pauli exclusion and Hund's rule",
          "Electronic configuration",
        ]),
        n("Periodic Classification", [
          "Modern periodic law, periodic table and s, p, d, f blocks",
          "Isoelectronic species, atomic size and ionic size",
          "Ionization potential, electronegativity, electron affinity and metallic character",
        ]),
      ]),
      n("Chemical Bonding and Redox Reactions", [
        n("Chemical Bonding and Shape of Molecules", [
          "Electronic theory, ionic bond, covalent bond and coordinate bond",
          "Lewis structures, VSEPR theory and molecular geometry",
          "Valence Bond Theory, sigma and pi bonds and hybridization",
          "Dipole moment, ionic character, bond length, hydrogen bonding, metallic bond and Van der Waals forces",
        ]),
        n("Redox Reactions", [
          "Classical and electronic oxidation and reduction, oxidation number",
          "Balancing by oxidation number method and ion-electron method",
        ]),
      ]),
      n("States of Matter", [
        n("Gaseous State", [
          "Kinetic theory of gases, gas laws, ideal and combined gas equation",
          "Deviation of real gases from ideality",
        ]),
        n("Liquid State", [
          "Vapour pressure, boiling point, surface tension, viscosity and liquid crystals",
          "Solutions, solubility and solubility curves",
        ]),
        n("Solid State", [
          "Crystalline vs amorphous solids, efflorescence, deliquescence and hygroscopic solids",
          "Crystallization, water of crystallization and crystal growth",
          "Unit cell, seven crystal systems, fourteen Bravais lattices and bond-based solids",
        ]),
      ]),
      n("Chemical and Ionic Equilibrium", [
        n("Chemical Equilibrium", [
          "Physical and chemical equilibrium, law of mass action",
          "Equilibrium constants, reaction quotient, Kp and Kc relationship",
          "Le Chatelier's principle and applications",
        ]),
        n("Volumetric Analysis", [
          "Equivalent weights and concentration units (%, g/L, N, M, m, F, ppm, ppb, mole fraction)",
          "Primary/secondary standards, law of equivalence, normality equation and numericals",
        ]),
        n("Ionic Equilibrium", [
          "Arrhenius, Bronsted-Lowry and Lewis acid-base theories",
          "Ostwald dilution law, ionic product of water, pKa, pKb, pH and pOH",
          "Common ion effect, solubility product, acidic/basic buffers, salt hydrolysis and numericals",
        ]),
      ]),
      n("Chemical Kinetics, Electrochemistry, Thermodynamics & Nuclear", [
        n("Chemical Kinetics", [
          "Reaction rates, rate constant, order and molecularity",
          "Zero-order and first-order integrated rate laws and half-life",
          "Collision theory, activation energy, threshold energy, activated complex and catalysis",
        ]),
        n("Electrochemistry", [
          "Electrolytic cell, electrolysis, electrode potential, SHE and calomel electrode",
          "Electrochemical series, Galvanic cell, standard EMF, primary/secondary & H2-O2 fuel cells",
        ]),
        n("Chemical Thermodynamics", [
          "Systems (open/closed/isolated), state functions, internal energy, extensive/intensive properties",
          "First law, enthalpy of reaction/solution/formation/combustion/neutralization/fusion/vaporization",
          "Laplace law, Hess's law, spontaneity, entropy, second law, Gibbs free energy and K relation",
        ]),
        n("Nuclear Chemistry", [
          "Radioactivity, nuclear reactions, radioisotopes and radiocarbon dating",
        ]),
      ]),
    ],
  },
  {
    section: "Chemistry",
    dbSubjectSlug: "chemistry",
    chapterSlug: "inorganic-chemistry",
    chapterTitle: "Inorganic Chemistry",
    questionWeight: 10,
    topics: [
      n("Chemistry of Non-Metals", [
        n("Hydrogen, Oxygen and Nitrogen Groups", [
          "Atomic, molecular & nascent hydrogen, hydrogen isotopes and heavy water",
          "Types of oxides; Ozone preparation, structure, tests and ozone depletion",
          "Ammonia, phosphine and nitric acid",
        ]),
        n("Halogens, Carbon and Sulphur", [
          "Chlorine, bromine, iodine and halogen acids (HCl, HBr, HI)",
          "Carbon allotropes and carbon monoxide",
          "Hydrogen sulphide, sulphur dioxide and sulphuric acid",
        ]),
      ]),
      n("Chemistry of Metals", [
        n("Metallurgical Principles", [
          "Hydrometallurgy, pyrometallurgy, electrometallurgy; ores, gangue, flux and slag",
          "Concentration, calcination, roasting, smelting, bessemerization and aluminothermite process",
          "Electrochemical reduction, poling, electro-refinement and zone refining",
        ]),
        n("s-Block and 3d Transition Metals", [
          "Alkali metals, alkaline earth metals and sodium compounds (Na, NaOH, Na2CO3)",
          "3d transition metals, complex ion shapes and crystal field theory of octahedral complexes",
          "Copper, zinc, mercury, silver and iron extraction and properties",
          "Blue vitriol, white vitriol, calomel, corrosive sublimate, steel manufacturing and iron corrosion",
        ]),
      ]),
      n("Bio-Inorganic Chemistry", [
        n("Biological Metals and Toxicity", [
          "Micronutrients, macronutrients and roles of Na, K, Mg, Zn, Cu, Co, Ni, Fe, Cr, Ca",
          "Sodium-potassium pump and sodium-glucose pump",
          "Toxicity of iron, arsenic, mercury, lead and cadmium",
        ]),
      ]),
    ],
  },
  {
    section: "Chemistry",
    dbSubjectSlug: "chemistry",
    chapterSlug: "organic-chemistry",
    chapterTitle: "Organic Chemistry",
    questionWeight: 17,
    topics: [
      n("General Organic Chemistry", [
        n("Structure, Nomenclature and Reaction Intermediates", [
          "Tetracovalency, catenation, classification, alkyl/aryl groups, functional groups & homologous series",
          "IUPAC nomenclature and isomerism",
          "Homolytic vs heterolytic bond fission, electrophiles, nucleophiles, carbocations, carbanions, free radicals",
          "Inductive effect and resonance effect",
        ]),
      ]),
      n("Hydrocarbons and Aromatic Hydrocarbons", [
        n("Aliphatic Hydrocarbons and Fuel Chemistry", [
          "Cracking, pyrolysis, reforming, gasoline quality, octane number, cetane number & additives",
          "Preparation of alkanes, alkenes, alkynes; ethane reactions; alkene/alkyne addition & alkyne acidity",
        ]),
        n("Aromatic Hydrocarbons", [
          "Aromaticity, resonance, preparation and chemical properties of benzene",
        ]),
      ]),
      n("Haloalkanes, Oxygen-Containing & Nitrogen-Containing Functions", [
        n("Haloalkanes and Haloarenes", [
          "Nomenclature, isomerism, monohaloalkane preparation & properties, SN1 and SN2 mechanisms",
          "Chloroform and chlorobenzene preparation and reactions",
        ]),
        n("Alcohols, Phenols and Ethers", [
          "Monohydric alcohols, oxo-process, hydroboration-oxidation and fermentation",
          "Absolute/power/methylated/rectified spirit; phenol preparation & properties",
          "Ethers, Williamson synthesis and diethyl ether properties",
        ]),
        n("Aldehydes, Ketones, Carboxylic Acids and Derivatives", [
          "Aliphatic carbonyl compounds and benzaldehyde",
          "Monocarboxylic acids and relative reactivity of acid halides, anhydrides, amides and esters",
        ]),
        n("Nitro-Compounds, Amines and Organometallics", [
          "Nitroalkanes and nitrobenzene",
          "Primary amines, basicity, Hoffmann separation method and aniline",
          "Organolithium, organocopper, organocadmium compounds & Grignard reagent preparation/reactions",
        ]),
      ]),
    ],
  },
  {
    section: "Chemistry",
    dbSubjectSlug: "chemistry",
    chapterSlug: "applied-chemistry",
    chapterTitle: "Applied Chemistry",
    questionWeight: 3,
    topics: [
      n("Chemical Industry and Industrial Manufacturing", [
        n("Industrial Operations and Major Processes", [
          "Production stages, plant management, continuous vs batch processing, pollution control, cement, paper & pulp",
          "Ostwald process, Haber process, Contact process, Diaphragm cell, Solvay process, Ammonium carbamate process",
        ]),
      ]),
      n("Applications of Chemicals and Chemistry in Service to Mankind", [
        n("Inorganic & Organic Industrial Chemicals", [
          "Applications of H2/D2O/O3/H2O2, N/S/halogen compounds, Na/Ca/Cu (including black and red oxide of copper)/Zn/Hg/Fe/Ag salts",
          "Applications of organic classes, formalin, chloropicrin, chloretone and Grignard reagent",
        ]),
        n("Materials and Health Chemistry", [
          "Polymers, dyes, drugs, pesticides, fertilizers, colloids, osmotic pressure, buffers & radioisotopes",
        ]),
      ]),
    ],
  },
  {
    section: "Chemistry",
    dbSubjectSlug: "chemistry",
    chapterSlug: "analytical-chemistry",
    chapterTitle: "Analytical Chemistry",
    questionWeight: 3,
    topics: [
      n("Chemical Tests", [
        n("Qualitative Inorganic, Organic and Biomolecule Tests", [
          "Acidic radical tests and basic radical tests",
          "Unsaturation, functional group, distinction and Lassaigne's hetero-element tests",
          "Biomolecule tests (fat, protein and carbohydrate)",
        ]),
      ]),
      n("Separation Techniques", [
        n("Purification and Fractionation", [
          "Filtration, sublimation, evaporation, precipitation, simple & fractional crystallization",
          "Simple, fractional & vacuum distillation, paper chromatography and atmolysis",
        ]),
      ]),
      n("Titration", [
        n("Volumetric Titration Methods", [
          "Acid-base titration and indicator selection",
          "Redox (permanganometric, iodometric, iodimetric) and complexometric titration",
        ]),
      ]),
    ],
  },

  // ============================================================================
  // PART D: PHYSICS — 50 QUESTIONS
  // ============================================================================
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "mechanics",
    chapterTitle: "Mechanics",
    questionWeight: 10,
    topics: [
      n("Physical Quantities and Kinematics", [
        n("Physical Quantities and Vectors", [
          "Precision, accuracy, significant figures and dimensional analysis",
          "Scalars, vectors, vector laws and vector calculations",
        ]),
        n("Kinematics", [
          "Linear motion, projectile motion (with/without resistive force), motion graphs & equations",
        ]),
      ]),
      n("Dynamics and Rotational Dynamics", [
        n("Dynamics", [
          "Newton's laws, equilibrium, force, impulse, momentum, torque, work, energy, power, collisions & solid friction",
        ]),
        n("Rotational Dynamics", [
          "Moment of inertia of uniform rigid rod, radius of gyration, rotational torque, work, energy & power",
        ]),
      ]),
      n("Fluids, Circular/Periodic Motion, Gravitation & Elasticity", [
        n("Fluid Statics and Dynamics", [
          "Pressure, surface tension, surface energy and capillary action",
          "Newton's law of viscosity, Stokes' law, Poiseuille's law and Bernoulli's principle",
        ]),
        n("Circular and Periodic Motion", [
          "Horizontal & vertical circular motion and centripetal force",
          "SHM (period, frequency, amplitude, restoring force, energy, graphs) & forced oscillations",
        ]),
        n("Gravitation and Elasticity", [
          "Gravitational force, field strength, acceleration due to gravity, potential & energy",
          "Stress, strain, moduli of elasticity, Poisson's ratio and energy density",
        ]),
      ]),
    ],
  },
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "heat-and-thermodynamics",
    chapterTitle: "Heat and Thermodynamics",
    questionWeight: 7,
    topics: [
      n("Thermometry, Heat Transfer and Expansion", [
        n("Thermal Energy, Temperature and Expansion", [
          "Thermal energy, heat, temperature, zeroth law, Stefan-Boltzmann law & heat transfer",
          "Liquid-in-glass, resistance and radiation thermometers",
          "Linear, superficial, cubical, real and apparent thermal expansion",
        ]),
        n("Quantity of Heat and Ideal Gas", [
          "Heat capacity, specific heat, latent heat and triple point",
          "Ideal gas molecular properties, pressure, volume, temperature, RMS speed and energy",
        ]),
      ]),
      n("Laws of Thermodynamics", [
        n("First and Second Laws", [
          "Thermodynamic systems and adiabatic, isothermal, isochoric, isobaric processes",
          "Second law, internal combustion engines, refrigerators and entropy",
        ]),
      ]),
    ],
  },
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "waves-and-optics",
    chapterTitle: "Waves and Optics",
    questionWeight: 8,
    topics: [
      n("Waves and Acoustics", [
        n("Wave Motion, Stationary Waves & Acoustics", [
          "Progressive waves and velocity of sound in solids, liquids and gases",
          "Stationary waves, harmonics and overtones in pipes and strings",
          "Pressure amplitude, intensity, loudness, quality, pitch and Doppler effect",
        ]),
      ]),
      n("Geometrical and Wave Optics", [
        n("Reflection, Refraction and Dispersion", [
          "Curved mirrors, plane surfaces, lenses, dispersion, chromatic aberration & achromatism",
        ]),
        n("Interference, Diffraction and Polarization", [
          "Interference conditions and Young's double-slit experiment",
          "Single-slit diffraction, diffraction grating, resolving power, polarization & Brewster's law",
        ]),
      ]),
    ],
  },
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "current-electricity-and-magnetism",
    chapterTitle: "Current Electricity and Magnetism",
    questionWeight: 9,
    topics: [
      n("DC Circuits, Thermoelectricity & AC", [
        n("Electrical Quantities and Circuits", [
          "Resistance, EMF, potential difference, energy, power, Ohm's law & Joule's law",
          "Series/parallel resistors, Kirchhoff's laws, Wheatstone/meter bridge, potentiometer, ammeter/voltmeter",
        ]),
        n("Thermoelectric Effects and Alternating Current", [
          "Seebeck effect, Peltier effect and thermocouple",
          "Peak/RMS values, impedance, power, Q-factor, LRC phase & diode bridge rectification",
        ]),
      ]),
      n("Magnetism and Electromagnetic Induction", [
        n("Magnetic Materials and Magnetic Fields", [
          "Domains, relative permeability, susceptibility, hysteresis; dia-, para- & ferromagnetism",
          "B-field around straight conductor, circular coil, solenoid; Lorentz force & Hall effect",
        ]),
        n("Electromagnetic Induction", [
          "Faraday's law, Lenz's law, AC generator, transformer, eddy currents, self/mutual inductance & inductor energy",
        ]),
      ]),
    ],
  },
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "electrostatics-and-capacitors",
    chapterTitle: "Electrostatics and Capacitors",
    questionWeight: 4,
    topics: [
      n("Electric Field, Potential and Capacitors", [
        n("Electrostatics", [
          "Electric charge, electrostatic induction, Coulomb's law & point-charge field",
          "Electric field strength, potential, potential energy & Gauss's law",
        ]),
        n("Capacitors", [
          "Parallel-plate capacitor, series/parallel combinations, energy density & dielectrics",
        ]),
      ]),
    ],
  },
  {
    section: "Physics",
    dbSubjectSlug: "physics",
    chapterSlug: "modern-physics",
    chapterTitle: "Modern Physics",
    questionWeight: 12,
    topics: [
      n("Nuclear Physics and Electron", [
        n("Nuclear Structure and Reactions", [
          "Nucleus charge, size, mass, density, mass defect, binding energy per nucleon, $E=mc^2$, fusion & fission",
        ]),
        n("Electron and Photoelectric Effect", [
          "Electron in E/B fields, Millikan oil-drop experiment and J.J. Thomson experiment",
          "Photons, photon laws and photoelectric effect",
        ]),
      ]),
      n("Atomic Physics, Radioactivity, Electronics & Particle Physics", [
        n("Wave-Particle Duality and X-Rays", [
          "Bohr hydrogen model, spectral series, energy levels, de Broglie wavelength & uncertainty principle",
          "X-ray production, properties, medical/technical uses and Bragg's law",
        ]),
        n("Radioactivity", [
          "Laws/units of radioactivity, alpha/beta/gamma rays, half-life, mean life, carbon dating & medical hazards",
        ]),
        n("Solid State and Semiconductor Devices", [
          "Energy bands (conductors/semiconductors/insulators), intrinsic/extrinsic semiconductors, p-n junction & rectification",
          "Digital logic gates (AND, OR, NOT, NOR, NAND)",
        ]),
        n("Particle Physics and Recent Trends", [
          "Particles, antiparticles, leptons, quarks, Higgs boson, nanotechnology, Big Bang theory & Hubble law",
        ]),
      ]),
    ],
  },

  // ============================================================================
  // PART E: MENTAL ABILITY TEST (MAT) — 20 QUESTIONS
  // Note: Official MEC PDF specifies category totals (5+5+5+5=20) & sample prompts only.
  // Organizational subtopics below are explicitly flagged for admin confirmation.
  // ============================================================================
  {
    section: "Mental Agility Test (MAT)",
    dbSubjectSlug: "mat",
    chapterSlug: "mat-verbal-reasoning",
    chapterTitle: "Verbal Reasoning",
    questionWeight: 5,
    topics: [
      n("Verbal Reasoning (Official Category — 5 Qs)", [
        n(
          "Configurable Verbal Reasoning Drills",
          [
            "Analogies and word relationships",
            "Classification and odd-one-out",
            "Coding-decoding and directional sense",
          ],
          {
            isOfficialMec: false,
            needsAdminReview: true,
            auditNote:
              "Organizational subtopic breakdown; official MEC PDF specifies category weight (5 Qs) without fixed micro-topics.",
          }
        ),
      ]),
    ],
  },
  {
    section: "Mental Agility Test (MAT)",
    dbSubjectSlug: "mat",
    chapterSlug: "mat-numerical-reasoning",
    chapterTitle: "Numerical Reasoning",
    questionWeight: 5,
    topics: [
      n("Numerical Reasoning (Official Category — 5 Qs)", [
        n(
          "Configurable Numerical Reasoning Drills",
          [
            "Percentages, ratios and proportions",
            "Time, work, speed and distance aptitude",
            "Quantitative data interpretation",
          ],
          {
            isOfficialMec: false,
            needsAdminReview: true,
            auditNote:
              "Organizational subtopic breakdown; official MEC PDF specifies category weight (5 Qs) without fixed micro-topics.",
          }
        ),
      ]),
    ],
  },
  {
    section: "Mental Agility Test (MAT)",
    dbSubjectSlug: "mat",
    chapterSlug: "mat-logical-sequencing",
    chapterTitle: "Logical Sequencing",
    questionWeight: 5,
    topics: [
      n("Logical Sequencing (Official Category — 5 Qs)", [
        n(
          "Configurable Logical Sequencing Drills",
          [
            "Number and letter progression series",
            "Logical deduction and pattern ordering",
          ],
          {
            isOfficialMec: false,
            needsAdminReview: true,
            auditNote:
              "Organizational subtopic breakdown; official MEC PDF specifies category weight (5 Qs) without fixed micro-topics.",
          }
        ),
      ]),
    ],
  },
  {
    section: "Mental Agility Test (MAT)",
    dbSubjectSlug: "mat",
    chapterSlug: "mat-spatial-abstract-reasoning",
    chapterTitle: "Spatial Relation / Abstract Reasoning",
    questionWeight: 5,
    topics: [
      n("Spatial Relation / Abstract Reasoning (Official Category — 5 Qs)", [
        n(
          "Configurable Spatial & Abstract Drills",
          [
            "2D-to-3D cube folding and nets",
            "Figure matrices, mirror & water images",
          ],
          {
            isOfficialMec: false,
            needsAdminReview: true,
            auditNote:
              "Organizational subtopic breakdown; official MEC PDF specifies category weight (5 Qs) without fixed micro-topics.",
          }
        ),
      ]),
    ],
  },
];

/**
 * Flattens the complete MEC micro-syllabus tree into relational `syllabus_micro_nodes` rows.
 */
export function flattenMecMicroSyllabus(): FlattenedMecMicroNode[] {
  const rows: FlattenedMecMicroNode[] = [];
  const usedSlugsPerChapter = new Map<string, Set<string>>();

  function nextUniqueSlug(chapterSlug: string, title: string, levelPrefix: string): string {
    const used = usedSlugsPerChapter.get(chapterSlug) ?? new Set<string>();
    usedSlugsPerChapter.set(chapterSlug, used);
    const base = `${levelPrefix}-${slugifyNode(title) || "item"}`;
    let candidate = base;
    let counter = 2;
    while (used.has(candidate)) {
      candidate = `${base.slice(0, 58)}-${counter}`;
      counter += 1;
    }
    used.add(candidate);
    return candidate;
  }

  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    let order = 1;

    function walk(
      item: string | MecNodeSpec,
      level: SyllabusNodeLevel,
      parentSlug: string | null,
      inheritedOfficial: boolean,
      inheritedReview: boolean,
      inheritedNote: string
    ) {
      const title = typeof item === "string" ? item : item.title;
      const isOfficial =
        typeof item === "string"
          ? inheritedOfficial
          : item.isOfficialMec ?? inheritedOfficial;
      const needsReview =
        typeof item === "string"
          ? inheritedReview
          : item.needsAdminReview ?? inheritedReview;
      const auditNote =
        typeof item === "string"
          ? inheritedNote
          : item.auditNote ?? inheritedNote;

      const prefix =
        level === "topic"
          ? "tp"
          : level === "subtopic"
          ? "st"
          : level === "concept"
          ? "cn"
          : "mc";
      const slug = nextUniqueSlug(ch.chapterSlug, title, prefix);

      rows.push({
        chapterSlug: ch.chapterSlug,
        section: ch.section,
        dbSubjectSlug: ch.dbSubjectSlug,
        nodeLevel: level,
        slug,
        parentSlug,
        title,
        isOfficialMec: isOfficial,
        needsAdminReview: needsReview,
        officialSourceRef: isOfficial ? MEC_OFFICIAL_SOURCE_REF : "Organizational breakdown",
        auditNote,
        keywords: extractKeywords(title),
        displayOrder: order++,
      });

      if (typeof item !== "string" && item.children?.length) {
        const childLevel: SyllabusNodeLevel =
          level === "topic"
            ? "subtopic"
            : level === "subtopic"
            ? "micro_concept"
            : "micro_concept";

        // Allow 4-level Concept -> Micro-concept when child has its own children
        for (const child of item.children) {
          const effectiveLevel: SyllabusNodeLevel =
            typeof child !== "string" && child.children?.length && level === "subtopic"
              ? "concept"
              : childLevel;
          walk(child, effectiveLevel, slug, isOfficial, needsReview, auditNote);
        }
      }
    }

    for (const tp of ch.topics) {
      walk(tp, "topic", null, true, false, "");
    }
  }

  return rows;
}

export interface CanonicalMecStats {
  totalChapters: number;
  totalMockQuestions: number;
  totalTopics: number;
  totalSubtopics: number;
  totalMicroConcepts: number;
  sectionChapterCounts: Record<MecExamSectionKey, number>;
  sectionQuestionWeights: Record<MecExamSectionKey, number>;
}

let cachedCanonicalMecStats: CanonicalMecStats | null = null;

/**
 * Single source of truth for MEC chapter, weightage, topic, subtopic, and
 * micro-concept counts used across homepage, Smart Notes, Micro-Syllabus, and Analytics.
 */
export function getCanonicalMecStats(): CanonicalMecStats {
  if (cachedCanonicalMecStats) return cachedCanonicalMecStats;

  const flat = flattenMecMicroSyllabus();
  const sectionChapterCounts: Record<MecExamSectionKey, number> = {
    Zoology: 0,
    Botany: 0,
    Chemistry: 0,
    Physics: 0,
    "Mental Agility Test (MAT)": 0,
  };
  const sectionQuestionWeights: Record<MecExamSectionKey, number> = {
    Zoology: 0,
    Botany: 0,
    Chemistry: 0,
    Physics: 0,
    "Mental Agility Test (MAT)": 0,
  };

  for (const ch of MEC_SYLLABUS_BLUEPRINT) {
    sectionChapterCounts[ch.section] += 1;
    sectionQuestionWeights[ch.section] += ch.questionWeight;
  }

  cachedCanonicalMecStats = {
    totalChapters: MEC_SYLLABUS_BLUEPRINT.length,
    totalMockQuestions: MEC_SYLLABUS_BLUEPRINT.reduce(
      (sum, c) => sum + c.questionWeight,
      0
    ),
    totalTopics: flat.filter((n) => n.nodeLevel === "topic").length,
    totalSubtopics: flat.filter((n) => n.nodeLevel === "subtopic").length,
    totalMicroConcepts: flat.filter((n) => n.nodeLevel === "micro_concept").length,
    sectionChapterCounts,
    sectionQuestionWeights,
  };

  return cachedCanonicalMecStats;
}
