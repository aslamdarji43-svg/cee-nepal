export type LearningPathwayId = "cee-mecee-bl" | "neb-pcb" | "prc";

export type UserRole = "student" | "admin";

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  learning_pathway: LearningPathwayId;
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
