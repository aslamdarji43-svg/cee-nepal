import type {
  ChapterRecord,
  PathwayRecord,
  ProgramLevelRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

const NOW = "2026-12-17T00:00:00.000Z";

export const SAMPLE_PATHWAYS: PathwayRecord[] = [
  {
    id: "00000000-0000-0000-0001-000000000001",
    slug: "cee-mecee-bl",
    code: "PATHWAY 01",
    title: "CEE / MECEE-BL",
    short_title: "CEE / MECEE-BL",
    audience: "Bachelor-level medical entrance aspirants in Nepal",
    description:
      "Structured preparation pathway for students targeting the Common Entrance Examination (MBBS, BDS, BSc Nursing, and allied health programs) across Physics, Chemistry, Biology, and Mental Agility Test (MAT).",
    has_levels: false,
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0001-000000000002",
    slug: "neb-pcb",
    code: "PATHWAY 02",
    title: "NEB Class 11 & 12 PCB",
    short_title: "NEB 11 & 12 PCB",
    audience: "Grade 11 & 12 Science (Biology group) students",
    description:
      "Organized into Class 11 and Class 12 levels covering Physics, Chemistry, and Biology board foundations with clear topic progression.",
    has_levels: true,
    display_order: 2,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0001-000000000003",
    slug: "prc",
    code: "PATHWAY 03",
    title: "PRC (Pre-Requisite Course)",
    short_title: "PRC Bridge Track",
    audience: "Eligible diploma & PCL graduates preparing for entrance",
    description:
      "Independent bridge pathway for eligible diploma students. Subjects and chapters in PRC are configured separately from NEB and CEE.",
    has_levels: false,
    display_order: 3,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
];

export const SAMPLE_LEVELS: ProgramLevelRecord[] = [
  {
    id: "00000000-0000-0000-0002-000000000011",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    slug: "class-11",
    title: "Class 11",
    description: "Grade 11 Science (PCB) foundation subjects (sample structure).",
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0002-000000000012",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    slug: "class-12",
    title: "Class 12",
    description: "Grade 12 Science (PCB) board & bridge subjects (sample structure).",
    display_order: 2,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
];

export const SAMPLE_SUBJECTS: SubjectRecord[] = [
  // CEE / MECEE-BL
  {
    id: "00000000-0000-0000-0003-000000000001",
    pathway_id: "00000000-0000-0000-0001-000000000001",
    level_id: null,
    slug: "physics",
    title: "Physics",
    description:
      "CEE Physics sample curriculum structure (placeholder until verified syllabus is published).",
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000002",
    pathway_id: "00000000-0000-0000-0001-000000000001",
    level_id: null,
    slug: "chemistry",
    title: "Chemistry",
    description:
      "CEE Chemistry sample curriculum structure (placeholder until verified syllabus is published).",
    display_order: 2,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000003",
    pathway_id: "00000000-0000-0000-0001-000000000001",
    level_id: null,
    slug: "biology",
    title: "Biology",
    description:
      "CEE Biology (Botany & Zoology) sample curriculum structure.",
    display_order: 3,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000004",
    pathway_id: "00000000-0000-0000-0001-000000000001",
    level_id: null,
    slug: "mat",
    title: "Mental Agility Test (MAT)",
    description:
      "CEE verbal, numerical, and logical reasoning sample structure.",
    display_order: 4,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  // NEB Class 11
  {
    id: "00000000-0000-0000-0003-000000000011",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000011",
    slug: "physics",
    title: "Physics",
    description: "Class 11 NEB Physics sample structure (placeholder).",
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000012",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000011",
    slug: "chemistry",
    title: "Chemistry",
    description: "Class 11 NEB Chemistry sample structure (placeholder).",
    display_order: 2,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000013",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000011",
    slug: "biology",
    title: "Biology",
    description: "Class 11 NEB Biology sample structure (placeholder).",
    display_order: 3,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  // NEB Class 12
  {
    id: "00000000-0000-0000-0003-000000000021",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000012",
    slug: "physics",
    title: "Physics",
    description: "Class 12 NEB Physics sample structure (placeholder).",
    display_order: 4,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000022",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000012",
    slug: "chemistry",
    title: "Chemistry",
    description: "Class 12 NEB Chemistry sample structure (placeholder).",
    display_order: 5,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  {
    id: "00000000-0000-0000-0003-000000000023",
    pathway_id: "00000000-0000-0000-0001-000000000002",
    level_id: "00000000-0000-0000-0002-000000000012",
    slug: "biology",
    title: "Biology",
    description: "Class 12 NEB Biology sample structure (placeholder).",
    display_order: 6,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
  // PRC Independent
  {
    id: "00000000-0000-0000-0003-000000000031",
    pathway_id: "00000000-0000-0000-0001-000000000003",
    level_id: null,
    slug: "sample-prc-bridge-module",
    title: "Sample PRC Module: Science Bridge Foundations",
    description:
      "Independent PRC sample module configured separately from NEB and CEE. Admins can configure PRC subjects independently.",
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  },
];

export const SAMPLE_CHAPTERS: ChapterRecord[] = SAMPLE_SUBJECTS.map(
  (subject, idx) => ({
    id: `00000000-0000-0000-0004-${String(idx + 1).padStart(12, "0")}`,
    subject_id: subject.id,
    slug: `sample-chapter-${subject.slug}`,
    title: `Sample Chapter: ${subject.title} Foundations`,
    description: `Sample placeholder chapter for ${subject.title}. Official verified chapters will be managed by administrators.`,
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  })
);

export const SAMPLE_TOPICS: TopicRecord[] = SAMPLE_CHAPTERS.map(
  (chapter, idx) => ({
    id: `00000000-0000-0000-0005-${String(idx + 1).padStart(12, "0")}`,
    chapter_id: chapter.id,
    slug: `sample-topic-${idx + 1}`,
    title: `Sample Topic: Core Concepts Overview`,
    summary:
      "Sample placeholder outline demonstrating dedicated topic navigation and student progress tracking.",
    content_preview:
      "Sample preview outline only. Full verified lesson content, diagrams, and downloadable notes will be introduced in Milestone 4.",
    estimated_minutes: 20,
    has_lesson_resource: true,
    display_order: 1,
    is_published: true,
    created_at: NOW,
    updated_at: NOW,
  })
);
