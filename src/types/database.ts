export type LearningPathwayId = "cee-mecee-bl" | "neb-pcb" | "prc";

export type UserRole = "student" | "admin";

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  learning_pathway: string;
  role: UserRole;
  is_suspended?: boolean;
  suspended_at?: string | null;
  suspension_reason?: string | null;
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
  lesson_id: string | null;
  pathway_id?: string | null;
  level_id?: string | null;
  subject_id?: string | null;
  chapter_id?: string | null;
  topic_id?: string | null;
  title: string;
  description?: string;
  source?: string;
  author?: string;
  uploaded_by?: string | null;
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

export type QuestionDifficulty = "easy" | "medium" | "hard";
export type OptionLabel = "A" | "B" | "C" | "D";
export type QuestionType = "single_choice";

export interface QuestionRecord {
  id: string;
  pathway_id: string;
  level_id?: string | null;
  subject_id: string;
  chapter_id: string | null;
  topic_id: string | null;
  question_text: string;
  image_url: string | null;
  difficulty: QuestionDifficulty;
  question_type: QuestionType;
  marks: number;
  negative_marks: number;
  source?: string;
  source_year?: number | null;
  is_verified?: boolean;
  verified_at?: string | null;
  verified_by?: string | null;
  is_published: boolean;
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface QuestionBookmarkRecord {
  id: string;
  user_id: string;
  question_id: string;
  created_at: string;
}

export interface QuestionOptionRecord {
  id: string;
  question_id: string;
  option_label: OptionLabel;
  option_text: string;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface QuestionSolutionRecord {
  question_id: string;
  correct_label: OptionLabel;
  explanation: string;
  created_at: string;
  updated_at: string;
}

export type ExamType =
  | "topic_practice"
  | "chapter_test"
  | "subject_test"
  | "full_mock";

export interface ExamRecord {
  id: string;
  title: string;
  description: string;
  exam_type: ExamType;
  pathway_id: string;
  subject_id: string | null;
  subject_ids: string[];
  chapter_id: string | null;
  topic_id: string | null;
  total_questions: number;
  duration_minutes: number;
  marks_per_correct: number;
  negative_marks_per_wrong: number;
  max_marks: number;
  is_practice_mode: boolean;
  is_published: boolean;
  version?: number;
  available_from: string | null;
  available_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface ExamQuestionRecord {
  id: string;
  exam_id: string;
  question_id: string;
  display_order: number;
  created_at: string;
}

export type AttemptMode = "custom_practice" | "configured_exam";
export type AttemptStatus = "in_progress" | "submitted" | "expired";

export interface ExamAttemptRecord {
  id: string;
  user_id: string;
  exam_id: string | null;
  attempt_mode: AttemptMode;
  title: string;
  pathway_id: string;
  subject_id: string | null;
  chapter_id: string | null;
  topic_id: string | null;
  status: AttemptStatus;
  total_questions: number;
  duration_minutes: number;
  marks_per_correct: number;
  negative_marks_per_wrong: number;
  max_marks: number;
  marks_obtained: number;
  correct_count: number;
  incorrect_count: number;
  unanswered_count: number;
  accuracy_percent: number;
  started_at: string;
  expires_at: string;
  submitted_at: string | null;
  time_taken_seconds: number;
  created_at: string;
  updated_at: string;
}

export interface AttemptAnswerRecord {
  id: string;
  attempt_id: string;
  question_id: string;
  display_order: number;
  selected_label: OptionLabel | null;
  marked_for_review: boolean;
  is_correct: boolean | null;
  marks_awarded: number;
  created_at: string;
  updated_at: string;
}

/** Public-safe question shape sent to client during an active exam (NO answer key or explanation) */
export interface SanitizedExamQuestion {
  answerId: string;
  questionId: string;
  displayOrder: number;
  questionText: string;
  imageUrl: string | null;
  difficulty: QuestionDifficulty;
  options: {
    id: string;
    optionLabel: OptionLabel;
    optionText: string;
  }[];
  selectedLabel: OptionLabel | null;
  markedForReview: boolean;
}

export interface AdminActivityLogRecord {
  id: string;
  admin_id: string;
  action: string;
  resource_type: string;
  resource_id: string | null;
  summary: string;
  created_at: string;
}

