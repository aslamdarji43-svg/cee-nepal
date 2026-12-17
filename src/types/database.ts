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

export interface LessonRecord {
  id: string;
  topic_id: string;
  slug: string;
  title: string;
  description: string;
  written_content: string;
  video_url: string | null;
  duration_minutes: number | null;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type LessonResourceType =
  | "pdf_notes"
  | "chapter_summary"
  | "formula_sheet"
  | "revision_material"
  | "other";

export interface LessonResourceRecord {
  id: string;
  lesson_id: string;
  title: string;
  resource_type: LessonResourceType;
  storage_path: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string;
  is_published: boolean;
  display_order: number;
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

export interface StudentLessonProgressRecord {
  id: string;
  user_id: string;
  pathway_id: string;
  subject_id: string;
  chapter_id: string;
  topic_id: string;
  lesson_id: string;
  status: TopicProgressStatus;
  last_accessed_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface LessonBookmarkRecord {
  id: string;
  user_id: string;
  lesson_id: string;
  created_at: string;
}
