import type {
  AchievementCategory,
  AchievementRarity,
  AiChatMode,
  LeaderboardScope,
  StudyRoomCategory,
} from "@/types/database";

export const NPT_TIMEZONE = "Asia/Kathmandu";
const NPT_OFFSET_MS = (5 * 60 + 45) * 60 * 1000;

export const LEADERBOARD_SCOPES: {
  id: LeaderboardScope;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    id: "cee-mecee-bl",
    label: "CEE / MECEE-BL",
    shortLabel: "CEE / MECEE-BL",
    description: "Medical entrance aspirants across Physics, Chemistry, Biology & MAT.",
  },
  {
    id: "neb-11",
    label: "NEB Class 11",
    shortLabel: "NEB Class 11",
    description: "Grade 11 PCB students competing on chapter mastery & consistency.",
  },
  {
    id: "neb-12",
    label: "NEB Class 12",
    shortLabel: "NEB Class 12",
    description: "Grade 12 PCB students preparing for NEB boards & entrance transition.",
  },
  {
    id: "prc",
    label: "PRC",
    shortLabel: "PRC",
    description: "Pre-Requisite Course diploma students on the independent PRC track.",
  },
];

export const STUDY_ROOM_CATEGORIES: {
  id: StudyRoomCategory;
  label: string;
  shortLabel: string;
  isSilentDefault?: boolean;
  defaultTarget: string;
}[] = [
  {
    id: "cee_prep",
    label: "CEE Preparation Room",
    shortLabel: "CEE Prep",
    defaultTarget: "Finish 50 CEE MCQs with post-test review",
  },
  {
    id: "neb_11",
    label: "NEB Class 11 Room",
    shortLabel: "NEB 11",
    defaultTarget: "Revise 1 Class 11 chapter + formula notes",
  },
  {
    id: "neb_12",
    label: "NEB Class 12 Room",
    shortLabel: "NEB 12",
    defaultTarget: "Complete 1 Class 12 topic + 30 MCQs",
  },
  {
    id: "prc_prep",
    label: "PRC Preparation Room",
    shortLabel: "PRC Prep",
    defaultTarget: "Complete 2 PRC module exercises",
  },
  {
    id: "physics",
    label: "Physics Study Room",
    shortLabel: "Physics",
    defaultTarget: "Solve 20 Physics numericals cleanly",
  },
  {
    id: "chemistry",
    label: "Chemistry Study Room",
    shortLabel: "Chemistry",
    defaultTarget: "Review 2 mechanisms & 25 Chemistry MCQs",
  },
  {
    id: "biology",
    label: "Biology Study Room",
    shortLabel: "Biology",
    defaultTarget: "Master 1 Biology unit & high-yield terms",
  },
  {
    id: "math_mat",
    label: "Mathematics and MAT Room",
    shortLabel: "Math & MAT",
    defaultTarget: "Solve 25 MAT / Maths problems under time",
  },
  {
    id: "silent",
    label: "Silent Study Room",
    shortLabel: "Silent Room",
    isSilentDefault: true,
    defaultTarget: "50 minutes uninterrupted deep focus",
  },
  {
    id: "general",
    label: "General Discussion Room",
    shortLabel: "General",
    defaultTarget: "Set and complete today's study goal",
  },
];

export const RARITY_STYLES: Record<
  AchievementRarity,
  { label: string; badgeClass: string; borderClass: string }
> = {
  common: {
    label: "Common",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    borderClass: "border-slate-200 dark:border-slate-800",
  },
  uncommon: {
    label: "Uncommon",
    badgeClass:
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    borderClass: "border-emerald-200 dark:border-emerald-900/70",
  },
  rare: {
    label: "Rare",
    badgeClass:
      "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    borderClass: "border-blue-200 dark:border-blue-900/70",
  },
  epic: {
    label: "Epic",
    badgeClass:
      "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    borderClass: "border-indigo-300 dark:border-indigo-800",
  },
  legendary: {
    label: "Legendary",
    badgeClass:
      "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700",
    borderClass: "border-amber-300 dark:border-amber-700/80",
  },
};

export const ACHIEVEMENT_CATEGORY_LABELS: Record<AchievementCategory, string> = {
  consistency: "Study Consistency",
  mcq: "MCQ Milestones",
  study_time: "Focused Study Time",
  academic: "Academic Excellence",
  community: "Community & Peer Help",
};

export const AI_MODES: {
  id: AiChatMode;
  label: string;
  description: string;
  prompts: string[];
}[] = [
  {
    id: "academic",
    label: "Academic Doubt Solver",
    description:
      "Physics, Chemistry, Biology, Maths & MAT concepts, numericals, hints-first, English / Nepali / Hinglish.",
    prompts: [
      "Give me a step-by-step hint (not full answer yet) for calculating equivalent focal length of two thin lenses in contact.",
      "Explain mitosis vs meiosis for CEE Nepal in simple Hinglish/English with high-yield exceptions.",
      "Why is the first ionization enthalpy of Nitrogen higher than Oxygen? Explain all options style.",
      "Generate 3 medium-difficulty CEE Physics MCQs on Rotational Motion with answers at the end.",
    ],
  },
  {
    id: "study_mentor",
    label: "Personal Study Mentor",
    description:
      "Uses your verified scores, weak subjects & consistency streaks (when enabled) to plan realistic daily & weekly schedules.",
    prompts: [
      "Analyze my recent study consistency and suggest a balanced 7-day plan.",
      "Which subject needs my immediate revision based on my mock & MCQ performance?",
      "Build a realistic 4-hour evening schedule balancing Physics numericals and Biology NCERT/NEB revision.",
    ],
  },
  {
    id: "support_motivation",
    label: "Stress & Motivation Support",
    description:
      "Calm, empathetic encouragement for exam burnout, consistency slumps, and fear of failure.",
    prompts: [
      "I scored poorly in a mock test today and feel like giving up. Help me reset calmly.",
      "I keep breaking my study streak after 3 days. How do I build a tiny sustainable routine?",
      "I feel overwhelmed by the full CEE syllabus and short time left.",
    ],
  },
  {
    id: "tech_support",
    label: "Platform & Tech Help",
    description:
      "Help with login, password reset, MCQ engine, Study Tracker, Leaderboard, or filing a support ticket.",
    prompts: [
      "How does the National Student Leaderboard score calculation work?",
      "Why isn't my Question of the Day answer showing correct/incorrect right away?",
      "My exam timer submitted automatically or I lost connection—what happened to my answers?",
    ],
  },
];

/** Returns current YYYY-MM-DD in Asia/Kathmandu without relying on host timezone. */
export function getNptDateString(now: Date = new Date()): string {
  const shifted = new Date(now.getTime() + NPT_OFFSET_MS);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Returns countdown info to next Monday 00:00:00 Asia/Kathmandu. */
export function getNextMondayNptReset(now: Date = new Date()): {
  nextResetNptLabel: string;
  countdownLabel: string;
  msRemaining: number;
} {
  const nptMs = now.getTime() + NPT_OFFSET_MS;
  const nptDate = new Date(nptMs);
  // getUTCDay(): 0 = Sun, 1 = Mon, ... 6 = Sat
  const day = nptDate.getUTCDay();
  const daysUntilNextMon = day === 0 ? 1 : 8 - day;
  const nextMonNpt = Date.UTC(
    nptDate.getUTCFullYear(),
    nptDate.getUTCMonth(),
    nptDate.getUTCDate() + daysUntilNextMon,
    0,
    0,
    0
  );
  const nextMonUtcMs = nextMonNpt - NPT_OFFSET_MS;
  const diffMs = Math.max(0, nextMonUtcMs - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (24 * 60));
  const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
  const mins = totalMinutes % 60;

  const targetNpt = new Date(nextMonNpt);
  const y = targetNpt.getUTCFullYear();
  const m = String(targetNpt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(targetNpt.getUTCDate()).padStart(2, "0");

  return {
    nextResetNptLabel: `Mon ${y}-${m}-${d} 12:00 AM NPT`,
    countdownLabel: `${days}d ${hours}h ${mins}m`,
    msRemaining: diffMs,
  };
}

export function getDefaultLeaderboardScope(
  learningPathway: string,
  nebLevel?: "class-11" | "class-12" | null
): LeaderboardScope {
  if (learningPathway === "neb-pcb") {
    return nebLevel === "class-12" ? "neb-12" : "neb-11";
  }
  if (learningPathway === "prc") return "prc";
  return "cee-mecee-bl";
}

export interface NormalizedLeaderboardInputs {
  weightedMcqCorrect: number;
  weightedMcqTotal: number;
  mcqAttempted: number;
  weightedMockAvgPercent: number;
  weightedMockTestsCount: number;
  activeDays: number;
  dayTarget: number;
  completedGoals: number;
  achievementPoints: number;
  achievementTarget: number;
}

/**
 * Mirrors `get_pathway_leaderboard` SQL scoring formula cleanly in TypeScript
 * so formula previews and automated unit tests stay exact.
 */
export function calculateNormalizedLeaderboardScore(
  input: NormalizedLeaderboardInputs
): {
  mcqScore: number;
  mockScore: number;
  consistencyScore: number;
  achievementScore: number;
  totalPoints: number;
} {
  const accuracyRatio =
    input.weightedMcqTotal > 0
      ? Math.min(1, Math.max(0, input.weightedMcqCorrect / input.weightedMcqTotal))
      : 0;
  const attemptConfidence =
    1 - Math.exp(-Math.max(0, input.mcqAttempted) / 40);
  const volumeCurve = Math.min(
    1,
    Math.log(1 + Math.max(0, input.weightedMcqCorrect)) / Math.log(1 + 250)
  );
  const mcqScore = Number(
    (350 * (0.7 * accuracyRatio * attemptConfidence + 0.3 * volumeCurve)).toFixed(2)
  );

  const mockConfidence =
    1 - Math.exp(-Math.max(0, input.weightedMockTestsCount) / 3);
  const mockScore = Number(
    (
      350 *
      (Math.min(100, Math.max(0, input.weightedMockAvgPercent)) / 100) *
      mockConfidence
    ).toFixed(2)
  );

  const daysRatio = Math.min(
    1,
    Math.max(0, input.activeDays) / Math.max(1, input.dayTarget)
  );
  const goalsRatio = Math.min(1, Math.max(0, input.completedGoals) / 5);
  const consistencyScore = Number(
    (200 * Math.min(1, 0.8 * daysRatio + 0.2 * goalsRatio)).toFixed(2)
  );

  const achievementScore = Number(
    (
      100 *
      Math.min(
        1,
        Math.max(0, input.achievementPoints) / Math.max(1, input.achievementTarget)
      )
    ).toFixed(2)
  );

  const totalPoints = Number(
    (mcqScore + mockScore + consistencyScore + achievementScore).toFixed(2)
  );

  return {
    mcqScore,
    mockScore,
    consistencyScore,
    achievementScore,
    totalPoints,
  };
}

export function validatePublicUsername(raw: string): {
  valid: boolean;
  cleaned: string | null;
  error?: string;
} {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: true, cleaned: null };
  }
  if (trimmed.length < 3 || trimmed.length > 24) {
    return {
      valid: false,
      cleaned: null,
      error: "Username must be between 3 and 24 characters.",
    };
  }
  if (!/^[a-zA-Z0-9_.-]+$/.test(trimmed)) {
    return {
      valid: false,
      cleaned: null,
      error:
        "Username can only contain letters, numbers, underscores (_), dots (.), or hyphens (-).",
    };
  }
  return { valid: true, cleaned: trimmed };
}

export const AI_MAX_IMAGE_BYTES = 4 * 1024 * 1024;
export const AI_ALLOWED_IMAGE_MIMES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

export function validateAiImageInput(
  mimeType: string,
  byteLength: number
): string | null {
  if (
    !(AI_ALLOWED_IMAGE_MIMES as readonly string[]).includes(mimeType.toLowerCase())
  ) {
    return "Only PNG, JPEG, or WebP images are supported.";
  }
  if (byteLength <= 0 || byteLength > AI_MAX_IMAGE_BYTES) {
    return "Uploaded question image must be under 4 MB.";
  }
  return null;
}

export function detectSelfHarmSignal(text: string): boolean {
  const normalized = text.toLowerCase();
  const patterns = [
    /\bkill myself\b/,
    /\bsuicide\b/,
    /\bend my life\b/,
    /\bhurt myself\b/,
    /\bself[- ]?harm\b/,
    /\bdon'?t want to live\b/,
    /\bno reason to live\b/,
  ];
  return patterns.some((re) => re.test(normalized));
}
