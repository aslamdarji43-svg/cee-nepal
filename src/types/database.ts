export type LearningPathwayId = "cee-mecee-bl" | "neb-pcb" | "prc";

export type CeeProgramGroup =
  | "group_1_mbbs"
  | "group_2_allied"
  | "group_3_bph"
  | "group_4_bns";

export type UserRole = "student" | "admin";

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  phone_number?: string | null;
  email_verified_at?: string | null;
  phone_verified_at?: string | null;
  avatar_url: string | null;
  learning_pathway: string;
  cee_program_group?: CeeProgramGroup | null;
  username?: string | null;
  neb_level?: "class-11" | "class-12" | null;
  show_on_leaderboard?: boolean;
  showcased_badge_slugs?: string[];
  gemini_consent?: boolean;
  total_achievement_points?: number;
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
  mec_section?: string | null;
  mec_question_weight?: number | null;
  is_official_mec?: boolean;
  official_source_ref?: string;
  display_order: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type SyllabusNodeLevel = "topic" | "subtopic" | "concept" | "micro_concept";

export type SyllabusCoverageStatus =
  | "not_started"
  | "content_drafted"
  | "diagram_completed"
  | "explanation_reviewed"
  | "mcqs_completed"
  | "verified"
  | "published";

export interface SyllabusMicroNodeRecord {
  id: string;
  pathway_id: string;
  subject_id: string;
  chapter_id: string;
  topic_id: string | null;
  parent_id: string | null;
  node_level: SyllabusNodeLevel;
  slug: string;
  title: string;
  description: string;
  is_official_mec: boolean;
  needs_admin_review: boolean;
  coverage_status?: SyllabusCoverageStatus;
  official_source_ref: string;
  audit_note: string;
  keywords: string[];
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

import type {
  OnePageRevisionData,
  SmartNoteSectionRecord,
} from "./smart-notes";

export interface StructuredLessonSection {
  id: string;
  section_type: SmartNoteSectionRecord["section_type"];
  title: string;
  subtitle?: string | null;
  short_summary?: string | null;
  estimated_minutes?: number | null;
  display_order: number;
  is_official_mec?: boolean;
  content_blocks: SmartNoteSectionRecord["content_blocks"];
}

export interface StructuredLessonContent {
  title?: string;
  summary_intro?: string;
  learning_objectives?: string[];
  importance_note?: string | null;
  estimated_reading_minutes?: number | null;
  one_page_revision?: OnePageRevisionData;
  sections: StructuredLessonSection[];
}

export interface LessonRecord {
  id: string;
  topic_id: string;
  slug: string;
  title: string;
  description: string;
  written_content: string;
  structured_content?: StructuredLessonContent | null;
  mini_exam_id?: string | null;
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
export type CognitiveLevel = "recall" | "understanding" | "application";
export type QuestionStyle =
  | "conceptual"
  | "application"
  | "numerical"
  | "assertion_reason"
  | "diagram"
  | "pyq"
  | "ai_practice";

export interface QuestionRecord {
  id: string;
  pathway_id: string;
  level_id?: string | null;
  subject_id: string;
  chapter_id: string | null;
  topic_id: string | null;
  micro_concept_id?: string | null;
  question_text: string;
  image_url: string | null;
  difficulty: QuestionDifficulty;
  question_type: QuestionType;
  cognitive_level?: CognitiveLevel;
  question_style?: QuestionStyle;
  is_official_mec_eligible?: boolean;
  content_hash?: string | null;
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
  option_explanations?: Partial<Record<OptionLabel, string>> | null;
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

export type AttemptMode =
  | "custom_practice"
  | "configured_exam"
  | "mistake_practice"
  | "adaptive_practice"
  | "cee_simulator";
export type SimulatorTier = "full_200" | "half_100" | "sectional_50";
export type AttemptStatus = "in_progress" | "submitted" | "expired";

export interface ExamAttemptRecord {
  id: string;
  user_id: string;
  exam_id: string | null;
  attempt_mode: AttemptMode;
  simulator_tier?: SimulatorTier | null;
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
  source?: string | null;
  sourceYear?: number | null;
  isVerified?: boolean;
  questionStyle?: string | null;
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

// ============================================================================
// ECOSYSTEM UPGRADE TYPES (LEADERBOARD, ACHIEVEMENTS, QOTD, ROOMS, GEMINI AI)
// ============================================================================

export type LeaderboardScope = "cee-mecee-bl" | "neb-11" | "neb-12" | "prc";
export type LeaderboardPeriod = "weekly" | "monthly" | "all_time";

export interface LeaderboardEntry {
  rank: number;
  user_id: string;
  display_handle: string;
  avatar_url: string | null;
  learning_pathway: string;
  neb_level: "class-11" | "class-12" | null;
  showcased_badge_slugs: string[];
  total_points: number;
  mcq_score: number;
  mock_score: number;
  consistency_score: number;
  achievement_score: number;
  mcq_accuracy: number;
  mcq_attempted: number;
  mock_average: number;
  consistency_days: number;
  completed_goals: number;
  achievement_points: number;
  achievements_count: number;
  is_current_user: boolean;
  is_hidden_opt_out: boolean;
}

export type AchievementCategory =
  | "consistency"
  | "mcq"
  | "study_time"
  | "academic"
  | "community";

export type AchievementRarity =
  | "common"
  | "uncommon"
  | "rare"
  | "epic"
  | "legendary";

export interface AchievementDefinition {
  slug: string;
  category: AchievementCategory;
  title: string;
  description: string;
  unlock_condition: string;
  icon_name: string;
  rarity: AchievementRarity;
  points: number;
  threshold_value: number;
  display_order: number;
}

export interface StudentAchievementRecord {
  id: string;
  user_id: string;
  achievement_slug: string;
  points_awarded: number;
  unlocked_at: string;
}

export type StudySessionType = "self_study" | "pomodoro" | "practice" | "lesson";

export interface StudySessionRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  subject_id: string | null;
  topic_id: string | null;
  room_id: string | null;
  session_type: StudySessionType;
  duration_minutes: number;
  notes: string;
  completed_at: string;
  npt_date: string;
  created_at: string;
}

export interface StudyGoalRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  title: string;
  period: "daily" | "weekly";
  target_minutes: number;
  is_completed: boolean;
  completed_at: string | null;
  npt_date: string;
  created_at: string;
  updated_at: string;
}

export type CommunityThreadCategory =
  | "chapter_doubt"
  | "subject_discussion"
  | "study_partner"
  | "daily_question";

export interface CommunityThreadRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  subject_id: string | null;
  chapter_id: string | null;
  thread_category: CommunityThreadCategory;
  title: string;
  body: string;
  accepted_reply_id: string | null;
  is_closed: boolean;
  created_at: string;
  updated_at: string;
}

export interface CommunityReplyRecord {
  id: string;
  thread_id: string;
  user_id: string;
  body: string;
  helpful_count: number;
  is_accepted: boolean;
  created_at: string;
  updated_at: string;
}

export interface DailyQuestionRecord {
  id: string;
  pathway_id: string;
  subject_id: string | null;
  chapter_id: string | null;
  source_question_id: string | null;
  scheduled_date: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  image_url: string | null;
  difficulty: QuestionDifficulty;
  points_reward: number;
  opens_at: string;
  closes_at: string;
  is_published: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface DailyQuestionSolutionRecord {
  daily_question_id: string;
  correct_label: OptionLabel;
  explanation: string;
}

export interface QotdPublicStats {
  closed: boolean;
  totalSubmissions: number;
  eligibleStudents: number;
  participationPercent: number;
  correctCount: number | null;
  incorrectCount: number | null;
  fastestCorrect: {
    display_handle: string;
    avatar_url: string | null;
    response_seconds: number;
    points_awarded: number;
  }[];
}

export interface QotdWeeklyRankingRow {
  rank: number;
  user_id: string;
  display_handle: string;
  avatar_url: string | null;
  total_points: number;
  correct_answers: number;
  attempts: number;
  avg_response_seconds: number;
}

export type StudyRoomCategory =
  | "cee_prep"
  | "neb_11"
  | "neb_12"
  | "prc_prep"
  | "physics"
  | "chemistry"
  | "biology"
  | "math_mat"
  | "silent"
  | "general";

export interface StudyRoomRecord {
  id: string;
  title: string;
  description: string;
  category: StudyRoomCategory;
  pathway_id: string | null;
  is_private: boolean;
  is_silent: boolean;
  invite_code: string | null;
  created_by: string | null;
  shared_target: string;
  timer_mode: "pomodoro" | "custom";
  timer_duration_minutes: number;
  timer_started_at: string | null;
  timer_ends_at: string | null;
  timer_started_by: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudyRoomMemberRecord {
  id: string;
  room_id: string;
  user_id: string;
  role: "moderator" | "member";
  personal_target: string;
  personal_progress_percent: number;
  completed_sessions: number;
  is_muted: boolean;
  joined_at: string;
  last_seen_at: string;
}

export interface StudyRoomMessageRecord {
  id: string;
  room_id: string;
  user_id: string;
  message: string;
  is_deleted: boolean;
  created_at: string;
}

export type AiChatMode =
  | "academic"
  | "support_motivation"
  | "tech_support"
  | "study_mentor";

export interface AiConversationRecord {
  id: string;
  user_id: string;
  title: string;
  mode: AiChatMode;
  pathway_slug: string | null;
  context_ref: string | null;
  created_at: string;
  updated_at: string;
}

export interface AiMessageRecord {
  id: string;
  conversation_id: string;
  user_id: string;
  role: "user" | "assistant";
  content: string;
  has_image: boolean;
  model_used: string | null;
  tokens_used: number;
  created_at: string;
}

export interface SupportTicketRecord {
  id: string;
  user_id: string;
  category:
    | "login"
    | "exam"
    | "content"
    | "study_tracker"
    | "community"
    | "technical"
    | "other";
  subject: string;
  description: string;
  status: "open" | "in_review" | "resolved";
  created_at: string;
  updated_at: string;
}

export type MistakeErrorCategory =
  | "uncategorized"
  | "conceptual"
  | "calculation"
  | "silly"
  | "forgotten_formula"
  | "misreading";

export type MistakeMasteryStatus = "unresolved" | "improving" | "mastered";

export interface MistakeNotebookEntry {
  id: string;
  user_id: string;
  question_id: string;
  pathway_id: string;
  subject_id: string | null;
  chapter_id: string | null;
  topic_id: string | null;
  last_attempt_id: string | null;
  last_selected_label: OptionLabel | null;
  error_category: MistakeErrorCategory;
  student_note: string;
  wrong_count: number;
  correct_after_mistake_count: number;
  mastery_status: MistakeMasteryStatus;
  last_wrong_at: string;
  last_practiced_correct_at: string | null;
  created_at: string;
  updated_at: string;
}

export type RevisionIntervalStage = "D1" | "D3" | "D7" | "D14" | "D30" | "MASTERED";
export type RevisionRecallRating = "forgot" | "hard" | "good" | "easy";

export interface RevisionCardRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  subject_id: string | null;
  chapter_id: string | null;
  topic_id: string | null;
  source_question_id: string | null;
  source_lesson_id: string | null;
  front_prompt: string;
  back_answer: string;
  formula_hint: string;
  interval_stage: RevisionIntervalStage;
  interval_days: number;
  ease_factor: number;
  review_count: number;
  lapse_count: number;
  last_rating: RevisionRecallRating | null;
  due_npt_date: string;
  due_at: string;
  last_reviewed_at: string | null;
  is_forgotten_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdaptiveLearningPlanRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  recommended_difficulty: QuestionDifficulty;
  weak_subject_names: string[];
  weak_chapter_ids: string[];
  plan_markdown: string;
  model_used: string | null;
  npt_date: string;
  created_at: string;
}

export type StudyPlanFocus =
  | "balanced"
  | "weak_first"
  | "mock_intensive"
  | "revision_heavy";

export type StudyPlanTaskType =
  | "weak_topic_drill"
  | "spaced_revision"
  | "syllabus_lesson"
  | "mock_simulator"
  | "mistake_review"
  | "pyq_practice";

export type SubjectPriorityLevel = "high" | "medium" | "low";

export interface StudyPlanSettingsRecord {
  user_id: string;
  pathway_id: string | null;
  target_exam_name: string;
  target_exam_date: string | null;
  daily_study_hours: number;
  daily_mcq_target: number;
  weekly_study_hours: number;
  study_days: number[];
  subject_priorities: Record<string, SubjectPriorityLevel>;
  preferred_focus: StudyPlanFocus;
  include_spaced_revisions: boolean;
  updated_at: string;
}

export interface StudyPlanTaskRecord {
  id: string;
  user_id: string;
  pathway_id: string | null;
  subject_id: string | null;
  chapter_id: string | null;
  scheduled_npt_date: string;
  task_type: StudyPlanTaskType;
  title: string;
  description: string;
  estimated_minutes: number;
  priority_score: number;
  is_completed: boolean;
  completed_at: string | null;
  was_rescheduled: boolean;
  rescheduled_from_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface AttemptPercentileReport {
  available: boolean;
  totalParticipants?: number;
  rankPosition?: number;
  percentile?: number;
  averageScorePercent?: number;
  topScorePercent?: number;
}

export type TestimonialStatus = "pending" | "approved" | "rejected";

export interface StudentTestimonialRecord {
  id: string;
  user_id: string;
  display_name: string;
  pathway: LearningPathwayId;
  target_batch: string;
  quote: string;
  rating: number;
  status: TestimonialStatus;
  is_featured: boolean;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}


