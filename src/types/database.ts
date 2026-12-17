export type LearningPathwayId = "cee-mecee-bl" | "neb-pcb" | "prc";

export type UserRole = "student" | "admin";

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  learning_pathway: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface LearningPathwayInfo {
  id: LearningPathwayId;
  slug: LearningPathwayId;
  code: string;
  title: string;
  shortTitle: string;
  audience: string;
  summary: string;
  highlights: string[];
  sampleSubjectsNotice: string;
  sampleTopics: string[];
}

export interface PathwayRecord {
  id: string;
  slug: string;
  code: string;
  title: string;
  short_title: string;
  audience: string;
  description: string;
  has_levels: boolean;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProgramLevelRecord {
  id: string;
  pathway_id: string;
  slug: string;
  title: string;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SubjectRecord {
  id: string;
  pathway_id: string;
  level_id: string | null;
  slug: string;
  title: string;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface ChapterRecord {
  id: string;
  subject_id: string;
  slug: string;
  title: string;
  description: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface TopicRecord {
  id: string;
  chapter_id: string;
  slug: string;
  title: string;
  summary: string;
  content_preview: string;
  estimated_minutes: number;
  has_lesson_resource: boolean;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type TopicProgressStatus = "in_progress" | "completed";

export interface StudentTopicProgressRecord {
  id: string;
  user_id: string;
  pathway_id: string;
  subject_id: string;
  chapter_id: string;
  topic_id: string;
  status: TopicProgressStatus;
  last_viewed_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}
