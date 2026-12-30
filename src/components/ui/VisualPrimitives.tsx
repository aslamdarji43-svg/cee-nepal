import Link from "next/link";
import {
  Atom,
  BookOpen,
  Brain,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  FlaskConical,
  HeartPulse,
  Layers,
  Leaf,
  Microscope,
  Repeat,
  Target,
  Timer,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type SubjectVisualKey =
  | "physics"
  | "chemistry"
  | "botany"
  | "zoology"
  | "mat"
  | "biology"
  | "general";

export interface SubjectVisualMeta {
  key: SubjectVisualKey;
  icon: LucideIcon;
  accentHex: string;
  barClass: string;
  badgeClass: string;
  iconBoxClass: string;
  topBorderClass: string;
  softPanelClass: string;
}

const SUBJECT_VISUAL_MAP: Record<SubjectVisualKey, SubjectVisualMeta> = {
  physics: {
    key: "physics",
    icon: Atom,
    accentHex: "#0F294A",
    barClass: "bg-[#0F294A] dark:bg-sky-400",
    badgeClass:
      "bg-slate-100 text-[#0F294A] border-slate-200 dark:bg-slate-800 dark:text-sky-300 dark:border-slate-700",
    iconBoxClass:
      "bg-[#EEF3F9] text-[#0F294A] dark:bg-sky-950/60 dark:text-sky-300",
    topBorderClass: "border-t-[#0F294A] dark:border-t-sky-400",
    softPanelClass: "bg-[#F4F7FB] dark:bg-sky-950/20",
  },
  chemistry: {
    key: "chemistry",
    icon: FlaskConical,
    accentHex: "#1D4E89",
    barClass: "bg-[#1D4E89] dark:bg-indigo-400",
    badgeClass:
      "bg-indigo-50 text-[#1D4E89] border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800",
    iconBoxClass:
      "bg-indigo-50 text-[#1D4E89] dark:bg-indigo-950/60 dark:text-indigo-300",
    topBorderClass: "border-t-[#1D4E89] dark:border-t-indigo-400",
    softPanelClass: "bg-indigo-50/50 dark:bg-indigo-950/20",
  },
  botany: {
    key: "botany",
    icon: Leaf,
    accentHex: "#1B6B52",
    barClass: "bg-[#1B6B52] dark:bg-emerald-400",
    badgeClass:
      "bg-[#EDF6F2] text-[#155742] border-[#C7E2D6] dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    iconBoxClass:
      "bg-[#EDF6F2] text-[#155742] dark:bg-emerald-950/60 dark:text-emerald-300",
    topBorderClass: "border-t-[#1B6B52] dark:border-t-emerald-400",
    softPanelClass: "bg-[#F2FAF6] dark:bg-emerald-950/20",
  },
  zoology: {
    key: "zoology",
    icon: HeartPulse,
    accentHex: "#9F2D3A",
    barClass: "bg-[#9F2D3A] dark:bg-rose-400",
    badgeClass:
      "bg-rose-50 text-[#8B2430] border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800",
    iconBoxClass:
      "bg-rose-50 text-[#8B2430] dark:bg-rose-950/60 dark:text-rose-300",
    topBorderClass: "border-t-[#9F2D3A] dark:border-t-rose-400",
    softPanelClass: "bg-rose-50/50 dark:bg-rose-950/20",
  },
  mat: {
    key: "mat",
    icon: Brain,
    accentHex: "#9A6314",
    barClass: "bg-[#9A6314] dark:bg-amber-400",
    badgeClass:
      "bg-amber-50 text-[#8A5A19] border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    iconBoxClass:
      "bg-amber-50 text-[#8A5A19] dark:bg-amber-950/60 dark:text-amber-300",
    topBorderClass: "border-t-[#9A6314] dark:border-t-amber-400",
    softPanelClass: "bg-amber-50/50 dark:bg-amber-950/20",
  },
  biology: {
    key: "biology",
    icon: Microscope,
    accentHex: "#155742",
    barClass: "bg-[#155742] dark:bg-teal-400",
    badgeClass:
      "bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800",
    iconBoxClass:
      "bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300",
    topBorderClass: "border-t-[#155742] dark:border-t-teal-400",
    softPanelClass: "bg-teal-50/50 dark:bg-teal-950/20",
  },
  general: {
    key: "general",
    icon: BookOpen,
    accentHex: "#1E3A5F",
    barClass: "bg-[#1E3A5F] dark:bg-blue-400",
    badgeClass:
      "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    iconBoxClass:
      "bg-slate-100 text-[#0F294A] dark:bg-slate-800 dark:text-slate-200",
    topBorderClass: "border-t-[#1E3A5F] dark:border-t-blue-400",
    softPanelClass: "bg-slate-50 dark:bg-slate-900/40",
  },
};

/** Maps any subject title/slug into a unified visual theme key. */
export function resolveSubjectVisualKey(nameOrSlug: string): SubjectVisualKey {
  const s = nameOrSlug.toLowerCase();
  if (s.includes("physic")) return "physics";
  if (s.includes("chem")) return "chemistry";
  if (s.includes("botany")) return "botany";
  if (s.includes("zoology")) return "zoology";
  if (s.includes("mat") || s.includes("mental") || s.includes("agility")) {
    return "mat";
  }
  if (s.includes("bio")) return "biology";
  return "general";
}

export function getSubjectVisualMeta(nameOrSlug: string): SubjectVisualMeta {
  return SUBJECT_VISUAL_MAP[resolveSubjectVisualKey(nameOrSlug)];
}

/** 3-bar visual difficulty indicator (Easy=1, Medium=2, Hard=3). */
export function DifficultyBars({
  difficulty,
}: {
  difficulty: "easy" | "medium" | "hard" | string;
}) {
  const norm = difficulty.toLowerCase();
  const level = norm === "hard" ? 3 : norm === "medium" ? 2 : 1;
  const tone =
    level === 3
      ? "bg-rose-500 text-rose-700 dark:text-rose-300"
      : level === 2
      ? "bg-amber-500 text-amber-800 dark:text-amber-300"
      : "bg-emerald-500 text-emerald-700 dark:text-emerald-300";
  const barTone =
    level === 3
      ? "bg-rose-500"
      : level === 2
      ? "bg-amber-500"
      : "bg-emerald-500";
  const textTone = tone.split(" ").slice(1).join(" ");

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 px-2 py-0.5 text-[11px] font-semibold capitalize"
      aria-label={`Difficulty: ${difficulty}`}
    >
      <span className="inline-flex items-end gap-0.5 h-3" aria-hidden="true">
        {[1, 2, 3].map((idx) => (
          <span
            key={idx}
            className={`w-1 rounded-sm ${
              idx === 1 ? "h-1.5" : idx === 2 ? "h-2.5" : "h-3"
            } ${
              idx <= level ? barTone : "bg-slate-200 dark:bg-slate-700"
            }`}
          />
        ))}
      </span>
      <span className={textTone}>{difficulty}</span>
    </span>
  );
}

/** Accessible lightweight SVG doughnut summary (Correct / Incorrect / Unanswered). */
export function OutcomeDoughnutChart({
  correct,
  incorrect,
  unanswered,
  size = 112,
  centerTitle,
  centerSubtitle,
}: {
  correct: number;
  incorrect: number;
  unanswered: number;
  size?: number;
  centerTitle?: string;
  centerSubtitle?: string;
}) {
  const total = Math.max(1, correct + incorrect + unanswered);
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { label: "Correct", value: correct, color: "#10B981" },
    { label: "Incorrect", value: incorrect, color: "#EF4444" },
    { label: "Unanswered", value: unanswered, color: "#94A3B8" },
  ];

  let accumulatedOffset = 0;
  const accuracy =
    correct + incorrect > 0
      ? Math.round((correct / (correct + incorrect)) * 100)
      : 0;

  return (
    <div className="flex flex-wrap items-center gap-5">
      <div
        className="relative inline-flex items-center justify-center shrink-0"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          role="img"
          aria-label={`Correct ${correct}, Incorrect ${incorrect}, Unanswered ${unanswered}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-100 dark:text-slate-800"
          />
          {correct + incorrect + unanswered > 0 &&
            segments.map((seg) => {
              if (seg.value <= 0) return null;
              const segLen = (seg.value / total) * circumference;
              const dashArray = `${segLen} ${circumference}`;
              const dashOffset = -accumulatedOffset;
              accumulatedOffset += segLen;
              return (
                <circle
                  key={seg.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight pointer-events-none">
          <span className="text-base font-extrabold text-[#0F294A] dark:text-white tabular-nums">
            {centerTitle ?? `${accuracy}%`}
          </span>
          <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
            {centerSubtitle ?? "Accuracy"}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 text-xs min-w-[140px]">
        {segments.map((seg) => (
          <div
            key={seg.label}
            className="flex items-center justify-between gap-4"
          >
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
              <span
                className="h-2.5 w-2.5 rounded-full shrink-0"
                style={{ backgroundColor: seg.color }}
              />
              {seg.label}
            </span>
            <span className="font-bold text-[#0F294A] dark:text-white tabular-nums">
              {seg.value.toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export interface DailyActivityCell {
  date: string; // YYYY-MM-DD (NPT)
  minutes: number;
  mcqs: number;
}

/** GitHub-style 12-week study consistency heatmap built strictly from real student activity logs. */
export function StudyConsistencyHeatmap({
  cells,
  title = "84-Day Study Consistency (NPT)",
}: {
  cells: DailyActivityCell[];
  title?: string;
}) {
  const totalMinutes = cells.reduce((s, c) => s + c.minutes, 0);
  const totalMcqs = cells.reduce((s, c) => s + c.mcqs, 0);
  const activeDays = cells.filter((c) => c.minutes > 0 || c.mcqs > 0).length;

  function intensityClass(cell: DailyActivityCell): string {
    const score = cell.minutes + cell.mcqs * 2;
    if (score <= 0) return "bg-slate-100 dark:bg-slate-800/80 border-slate-200/70 dark:border-slate-700/70";
    if (score < 30) return "bg-emerald-200 dark:bg-emerald-900/70 border-emerald-300/60 dark:border-emerald-800";
    if (score < 75) return "bg-emerald-400 dark:bg-emerald-700 border-emerald-500/50 dark:border-emerald-600";
    return "bg-[#155742] dark:bg-emerald-400 border-[#0E3F30] dark:border-emerald-300";
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-amber-600 dark:text-amber-400" />
          <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
            {title}
          </h3>
        </div>
        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
          {activeDays}/84 active days &bull; {totalMinutes}m logged &bull;{" "}
          {totalMcqs} MCQs
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div
          className="grid grid-flow-col grid-rows-7 gap-1 min-w-max"
          role="grid"
          aria-label="Daily study consistency heatmap"
        >
          {cells.map((cell) => (
            <div
              key={cell.date}
              role="gridcell"
              tabIndex={0}
              title={`${cell.date}: ${cell.minutes} min study, ${cell.mcqs} MCQs`}
              aria-label={`${cell.date}: ${cell.minutes} minutes, ${cell.mcqs} questions`}
              className={`h-3.5 w-3.5 rounded-[3px] border transition-transform hover:scale-125 focus:outline-none focus:ring-2 focus:ring-[#1B6B52] ${intensityClass(
                cell
              )}`}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>Past 12 weeks</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-200 dark:bg-emerald-900/70" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-emerald-400 dark:bg-emerald-700" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#155742] dark:bg-emerald-400" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}

/** 7-day vertical bar visual built from real weekly activity cells. */
export function WeeklyActivityBars({
  days,
}: {
  days: Array<{ label: string; date: string; minutes: number; mcqs: number }>;
}) {
  const maxVal = Math.max(
    1,
    ...days.map((d) => Math.max(d.minutes, d.mcqs * 2))
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs">
        <span className="font-bold text-[#0F294A] dark:text-white">
          Last 7 Days Activity
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Minutes &amp; MCQs (NPT)
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-28 pt-3">
        {days.map((day) => {
          const score = Math.max(day.minutes, day.mcqs * 2);
          const heightPct =
            score > 0 ? Math.max(14, Math.round((score / maxVal) * 100)) : 6;
          return (
            <div
              key={day.date}
              title={`${day.date}: ${day.minutes}m, ${day.mcqs} MCQs`}
              className="flex flex-col items-center gap-1.5 h-full justify-end"
            >
              <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                {day.minutes > 0 ? `${day.minutes}m` : day.mcqs > 0 ? `${day.mcqs}q` : ""}
              </span>
              <div className="w-full max-w-[26px] h-16 flex items-end rounded-t-md bg-slate-100/70 dark:bg-slate-800/50 overflow-hidden">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-md transition-all ${
                    score > 0
                      ? "bg-[#1B6B52] dark:bg-emerald-400"
                      : "bg-slate-200 dark:bg-slate-700"
                  }`}
                />
              </div>
              <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {day.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const LEARNING_STAGES = [
  {
    step: 1,
    key: "learn",
    title: "Learn",
    caption: "MEC syllabus lessons",
    href: "/pathways/cee-mecee-bl",
    icon: BookOpen,
  },
  {
    step: 2,
    key: "understand",
    title: "Understand",
    caption: "Interactive diagrams",
    href: "/dashboard/diagrams",
    icon: Microscope,
  },
  {
    step: 3,
    key: "practice",
    title: "Practice",
    caption: "Chapter & PYQ drills",
    href: "/dashboard/practice",
    icon: ClipboardCheck,
  },
  {
    step: 4,
    key: "revise",
    title: "Revise",
    caption: "Smart Notes & D1–D30",
    href: "/dashboard/notes",
    icon: Repeat,
  },
  {
    step: 5,
    key: "mock",
    title: "Mock Test",
    caption: "200-Q CBT & OMR",
    href: "/dashboard/simulator",
    icon: Timer,
  },
  {
    step: 6,
    key: "improve",
    title: "Analyse",
    caption: "Mastery & weak topics",
    href: "/dashboard/analytics",
    icon: TrendingUp,
  },
] as const;

export function LearningJourneyPipeline({
  activeStage,
  compact = false,
}: {
  activeStage?: (typeof LEARNING_STAGES)[number]["key"];
  compact?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 ${
        compact ? "" : "p-1"
      }`}
    >
      {LEARNING_STAGES.map((stage) => {
        const Icon = stage.icon;
        const isCurrent = activeStage === stage.key;
        return (
          <Link
            key={stage.key}
            href={stage.href}
            className={`group rounded-xl border p-3 sm:p-3.5 transition-all flex items-start gap-2.5 ${
              isCurrent
                ? "border-[#1B6B52] bg-[#EDF6F2] dark:bg-emerald-950/40 dark:border-emerald-600 shadow-sm"
                : "border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] hover:border-[#0F294A]/40 dark:hover:border-slate-600"
            }`}
          >
            <div
              className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                isCurrent
                  ? "bg-[#1B6B52] text-white"
                  : "bg-[#EEF3F9] dark:bg-slate-800 text-[#0F294A] dark:text-emerald-300 group-hover:bg-[#0F294A] group-hover:text-white transition-colors"
              }`}
            >
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold text-slate-400 tabular-nums">
                  0{stage.step}
                </span>
                <span className="text-xs sm:text-sm font-bold text-[#0F294A] dark:text-white leading-tight">
                  {stage.title}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug mt-0.5">
                {stage.caption}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

/** Visual chapter/target milestone strip for lessons, smart notes, and study goals. */
export function GoalCompletionIndicator({
  completed,
  total,
  label,
}: {
  completed: number;
  total: number;
  label: string;
}) {
  const pct = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 text-xs">
      {pct >= 100 && total > 0 ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
      ) : (
        <Target className="h-4 w-4 text-[#1D4E89] dark:text-cyan-400 shrink-0" />
      )}
      <span className="font-semibold text-[#0F294A] dark:text-white">
        {label}:
      </span>
      <span className="tabular-nums font-bold text-[#1B6B52] dark:text-emerald-300">
        {completed}/{total} ({pct}%)
      </span>
    </div>
  );
}

/** Visual icon badge for MEC chapter weights or study modes. */
export function ChapterBadgeIcon({
  subjectName,
}: {
  subjectName: string;
}) {
  const meta = getSubjectVisualMeta(subjectName);
  const Icon = meta.icon;
  return (
    <span
      className={`h-8 w-8 rounded-lg inline-flex items-center justify-center shrink-0 ${meta.iconBoxClass}`}
      aria-hidden="true"
    >
      <Icon className="h-4 w-4" />
    </span>
  );
}

export { Layers };
