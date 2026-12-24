import type {
  OnePageRevisionData,
  SmartNoteBlock,
  SmartNoteSectionType,
} from "@/types/smart-notes";

export interface TopicNoteDraft {
  topicTitle: string;
  sectionType: SmartNoteSectionType;
  subtitle: string;
  shortSummary: string;
  estimatedMinutes: number;
  isOfficialMec?: boolean;
  needsAdminReview?: boolean;
  blocks: SmartNoteBlock[];
}

export interface ChapterSmartNoteSeed {
  chapterSlug: string;
  title: string;
  summaryIntro: string;
  learningObjectives: string[];
  importanceNote: string;
  estimatedReadingMinutes: number;
  isOfficialMecAligned: boolean;
  onePageRevision: OnePageRevisionData;
  topicSections: TopicNoteDraft[];
  examFactsSection: {
    title: string;
    subtitle: string;
    blocks: SmartNoteBlock[];
  };
}
