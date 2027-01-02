"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Pencil,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import {
  addCustomPlanTaskAction,
  deletePlanTaskAction,
  editPlanTaskAction,
  saveStudyPlanSettingsAndGenerateAction,
  togglePlanTaskCompleteAction,
  type PlannerActionState,
} from "@/app/dashboard/planner/actions";
import { computeExamDatePacingSummary } from "@/lib/learning/engines";
import type { SmartPlannerPayload } from "@/lib/learning/planner";
import type {
  StudyPlanTaskRecord,
  StudyPlanTaskType,
  SubjectPriorityLevel,
} from "@/types/database";

const TASK_ACTION_MAP: Record<
  StudyPlanTaskType,
  { label: string; href: string; badgeClass: string }
> = {
  weak_topic_drill: {
    label: "Adaptive Drill",
    href: "/dashboard/adaptive",
    badgeClass:
      "bg-rose-50 text-rose-800 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800",
  },
  spaced_revision: {
    label: "Smart Revision",
    href: "/dashboard/revision",
    badgeClass:
      "bg-amber-50 text-amber-800 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800",
  },
  mistake_review: {
    label: "Mistake Notebook",
    href: "/dashboard/mistakes",
    badgeClass:
      "bg-purple-50 text-purple-800 border border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800",
  },
  mock_simulator: {
    label: "CEE Simulator",
    href: "/dashboard/simulator",
    badgeClass:
      "bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800",
  },
  syllabus_lesson: {
    label: "Syllabus Lesson",
    href: "/dashboard/learning",
    badgeClass:
      "bg-[#EEF3F9] text-[#0F294A] border border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  },
  pyq_practice: {
    label: "PYQ Practice",
    href: "/dashboard/practice?sourceFilter=pyq_only",
    badgeClass:
      "bg-sky-50 text-sky-800 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-200 dark:border-sky-800",
  },
};

const WEEKDAY_OPTIONS = [
  { idx: 0, short: "Sun" },
  { idx: 1, short: "Mon" },
  { idx: 2, short: "Tue" },
  { idx: 3, short: "Wed" },
  { idx: 4, short: "Thu" },
  { idx: 5, short: "Fri" },
  { idx: 6, short: "Sat" },
];

const EXAM_OPTIONS = [
  "MECEE-BL MBBS/BDS",
  "BSc Nursing / Allied Health CEE",
  "NEB Class 11 Science",
  "NEB Class 12 Science",
  "PRC Diploma Entrance",
];

export function SmartPlannerClient({ data }: { data: SmartPlannerPayload }) {
  const [selectedDate, setSelectedDate] = useState(data.todayNpt);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [activeStudyDays, setActiveStudyDays] = useState<number[]>(
    data.settings.study_days
  );
  const [subjectPriorities, setSubjectPriorities] = useState<
    Record<string, SubjectPriorityLevel>
  >(data.settings.subject_priorities ?? {});
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editMinutes, setEditMinutes] = useState(30);
  const [editType, setEditType] = useState<StudyPlanTaskType>("syllabus_lesson");
  const [showChapterChecklist, setShowChapterChecklist] = useState(false);

  const [genState, genAction, isGenerating] = useActionState<
    PlannerActionState,
    FormData
  >(saveStudyPlanSettingsAndGenerateAction, {});

  const [customState, customAction, isAddingCustom] = useActionState<
    PlannerActionState,
    FormData
  >(addCustomPlanTaskAction, {});

  const groupedDates = useMemo(() => {
    const map = new Map<string, StudyPlanTaskRecord[]>();
    for (const task of data.tasks) {
      const list = map.get(task.scheduled_npt_date) ?? [];
      list.push(task);
      map.set(task.scheduled_npt_date, list);
    }
    if (!map.has(data.todayNpt)) {
      map.set(data.todayNpt, []);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [data.tasks, data.todayNpt]);

  const activeDayTasks = useMemo(
    () =>
      groupedDates.find(([d]) => d === selectedDate)?.[1] ??
      groupedDates[0]?.[1] ??
      [],
    [groupedDates, selectedDate]
  );

  const dailyTargetMinutes = Math.round(data.settings.daily_study_hours * 60);
  const todayProgressPct = Math.min(
    100,
    Math.round((data.todayStudiedMinutes / Math.max(1, dailyTargetMinutes)) * 100)
  );
  const weeklyTargetMinutes = Math.max(
    60,
    Math.round(data.settings.weekly_study_hours * 60)
  );
  const weeklyProgressPct = Math.min(
    100,
    Math.round((data.weeklyStudiedMinutes / weeklyTargetMinutes) * 100)
  );

  function toggleStudyDay(dayIdx: number) {
    setActiveStudyDays((prev) => {
      if (prev.includes(dayIdx)) {
        if (prev.length === 1) return prev;
        return prev.filter((d) => d !== dayIdx);
      }
      return [...prev, dayIdx].sort();
    });
  }

  function handleToggle(task: StudyPlanTaskRecord) {
    setFeedback(null);
    startTransition(async () => {
      const res = await togglePlanTaskCompleteAction(
        task.id,
        !task.is_completed,
        task.estimated_minutes,
        task.subject_id,
        task.title
      );
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  function startEditTask(task: StudyPlanTaskRecord) {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDate(task.scheduled_npt_date);
    setEditMinutes(task.estimated_minutes);
    setEditType(task.task_type);
  }

  function handleSaveEdit(taskId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await editPlanTaskAction({
        taskId,
        title: editTitle,
        scheduledDate: editDate,
        estimatedMinutes: editMinutes,
        taskType: editType,
      });
      setFeedback(res.error ?? res.success ?? null);
      if (!res.error) setEditingTaskId(null);
    });
  }

  function handleDelete(taskId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePlanTaskAction(taskId);
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  const completedChaptersCount = data.chapterCompletionList.filter(
    (c) => c.totalLessons > 0 && c.completedLessons >= c.totalLessons
  ).length;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 text-xs font-semibold text-slate-200">
              <CalendarClock className="h-3.5 w-3.5 text-amber-300" />
              Smart Study Planner &bull; {data.settings.target_exam_name}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Your Realistic Daily &amp; Weekly Study Roadmap
            </h1>
            <p className="text-sm text-slate-200">
              Balances remaining chapters ({data.chapterCompletionList.length - completedChaptersCount} left), MEC exam weights, {data.dueRevisionsCount} due D1–D30 revisions, your selected study days, and daily MCQ target ({data.settings.daily_mcq_target}/day).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-lg bg-[#163760] border border-[#244D80] p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums">
                {data.daysUntilExam !== null ? `${data.daysUntilExam}d` : "Set Date"}
              </p>
              <p className="text-[11px] text-slate-300">To Target Exam</p>
            </div>
            <div className="rounded-lg bg-[#163760] border border-[#244D80] p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums">
                {Math.round((data.weeklyStudiedMinutes / 60) * 10) / 10}h
              </p>
              <p className="text-[11px] text-slate-300">
                of {data.settings.weekly_study_hours}h Week ({weeklyProgressPct}%)
              </p>
            </div>
            <div className="rounded-lg bg-amber-950/60 border border-amber-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-amber-200">
                {data.todayMcqsAttempted}/{data.settings.daily_mcq_target}
              </p>
              <p className="text-[11px] text-amber-100">Daily MCQs ({todayProgressPct}% hrs)</p>
            </div>
            <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-emerald-200">
                {completedChaptersCount}/{data.chapterCompletionList.length}
              </p>
              <p className="text-[11px] text-emerald-100">Chapters Done</p>
            </div>
          </div>
        </div>

        {data.rolledOverCount > 0 && (
          <div className="rounded-lg border border-amber-400/40 bg-amber-950/40 px-4 py-2.5 text-xs font-semibold text-amber-100 flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>
              Automatically carried over <strong>{data.rolledOverCount}</strong>{" "}
              missed task(s) into today ({data.todayNpt}) so nothing slips.
            </span>
          </div>
        )}
      </section>

      {/* Schedule Generator Settings */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1B6B52]" />
            Configure Study Targets, Days &amp; Subject Priorities
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/weekly-report"
              className="text-xs font-semibold text-[#155742] dark:text-emerald-400 hover:underline"
            >
              Weekly Report →
            </Link>
            <Link
              href="/dashboard/study-tracker"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:underline"
            >
              <Flame className="h-3.5 w-3.5 text-amber-500" /> Study Tracker
            </Link>
          </div>
        </div>

        <form action={genAction} className="space-y-5">
          {activeStudyDays.map((dayIdx) => (
            <input key={dayIdx} type="hidden" name="studyDays" value={dayIdx} />
          ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
                Target Examination
              </label>
              <select
                name="targetExamName"
                defaultValue={data.settings.target_exam_name}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
              >
                {EXAM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
                Exam Date
              </label>
              <input
                type="date"
                name="targetExamDate"
                defaultValue={data.settings.target_exam_date ?? ""}
                min={data.todayNpt}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
                Daily Hours
              </label>
              <input
                type="number"
                name="dailyHours"
                step="0.5"
                min="0.5"
                max="16"
                defaultValue={data.settings.daily_study_hours}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
                Weekly Hours Target
              </label>
              <input
                type="number"
                name="weeklyStudyHours"
                step="1"
                min="1"
                max="112"
                defaultValue={data.settings.weekly_study_hours}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
                Daily MCQ Target
              </label>
              <input
                type="number"
                name="dailyMcqTarget"
                step="5"
                min="5"
                max="300"
                defaultValue={data.settings.daily_mcq_target}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start pt-2 border-t border-[#ECEAE4] dark:border-slate-800">
            <div className="lg:col-span-5 space-y-2">
              <p className="text-xs font-bold text-[#0F294A] dark:text-slate-300">
                Active Study Days ({activeStudyDays.length}/7 days)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAY_OPTIONS.map((d) => {
                  const selected = activeStudyDays.includes(d.idx);
                  return (
                    <button
                      key={d.idx}
                      type="button"
                      onClick={() => toggleStudyDay(d.idx)}
                      aria-pressed={selected}
                      className={`rounded-md px-2.5 py-1.5 text-xs font-semibold border transition-colors ${
                        selected
                          ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white border-[#0F294A] dark:border-[#1B6B52]"
                          : "bg-[#FAF9F6] dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-[#E5E2DA] dark:border-slate-700"
                      }`}
                    >
                      {d.short}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <p className="text-xs font-bold text-[#0F294A] dark:text-slate-300">
                Priority Strategy &amp; Revision Sync
              </p>
              <div className="flex flex-wrap gap-2">
                <select
                  name="preferredFocus"
                  defaultValue={data.settings.preferred_focus}
                  className="flex-1 min-w-[180px] rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
                >
                  <option value="balanced">Balanced (Weak + Revision + Syllabus)</option>
                  <option value="weak_first">Weak Subjects First</option>
                  <option value="mock_intensive">Mock Exam Intensive</option>
                  <option value="revision_heavy">Heavy Spaced Repetition</option>
                </select>
                <label className="flex items-center gap-2 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    name="includeSpacedRevisions"
                    defaultChecked={data.settings.include_spaced_revisions}
                    className="rounded border-slate-300"
                  />
                  D1–D30 Sync
                </label>
              </div>
            </div>

            <div className="lg:col-span-3 flex items-end justify-end h-full">
              <button
                type="submit"
                disabled={isGenerating}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] dark:hover:bg-[#155742] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {isGenerating ? "Building Plan..." : "Save & Generate Plan"}
              </button>
            </div>
          </div>

          {/* Subject-wise Study Priorities */}
          {data.subjectCatalog.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#ECEAE4] dark:border-slate-800">
              <p className="text-xs font-bold text-[#0F294A] dark:text-slate-300">
                Subject-Wise Study Priorities
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {data.subjectCatalog.map((sub) => {
                  const currentPrio = subjectPriorities[sub.id] ?? "medium";
                  return (
                    <div
                      key={sub.id}
                      className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-2.5 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#0F294A] dark:text-white truncate">
                          {sub.title}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {sub.completedChapters}/{sub.totalChapters} ch
                        </span>
                      </div>
                      <select
                        name={`priority_${sub.id}`}
                        value={currentPrio}
                        onChange={(e) =>
                          setSubjectPriorities((prev) => ({
                            ...prev,
                            [sub.id]: e.target.value as SubjectPriorityLevel,
                          }))
                        }
                        className="w-full rounded border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-2 py-1 text-[11px] font-semibold text-[#0F294A] dark:text-slate-200"
                      >
                        <option value="high">High Priority</option>
                        <option value="medium">Balanced</option>
                        <option value="low">Maintenance</option>
                      </select>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </form>

        {(genState.error || genState.success || feedback) && (
          <p
            className={`text-xs font-semibold ${
              genState.error
                ? "text-rose-600 dark:text-rose-400"
                : "text-[#155742] dark:text-emerald-400"
            }`}
          >
            {genState.error ?? genState.success ?? feedback}
          </p>
        )}

        {(() => {
          const incompleteCount = Math.max(
            0,
            data.chapterCompletionList.length - completedChaptersCount
          );
          const pacing = computeExamDatePacingSummary({
            daysUntilExam: data.daysUntilExam,
            incompleteChaptersCount: incompleteCount,
          });
          if (!pacing) return null;

          return (
            <div className="border-t border-slate-200 dark:border-slate-800 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="border-l-2 border-[#0B1F3A] dark:border-blue-400 pl-3">
                <p className="text-slate-500 dark:text-slate-400">Exam Countdown</p>
                <p className="font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                  {pacing.daysUntilExam} days left ({data.settings.target_exam_date})
                </p>
              </div>
              <div className="border-l-2 border-[#1D4ED8] pl-3">
                <p className="text-slate-500 dark:text-slate-400">
                  {pacing.inFinalRevisionWindow
                    ? "Final 14-Day Mock Window"
                    : "Syllabus Completion Window"}
                </p>
                <p className="font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                  {pacing.inFinalRevisionWindow
                    ? `Active now (${pacing.mockWindowDays}d mocks + revision)`
                    : `${pacing.contentDaysRemaining} content days (last 14d reserved for mocks)`}
                </p>
              </div>
              <div className="border-l-2 border-[#15803D] pl-3">
                <p className="text-slate-500 dark:text-slate-400">Required Pace</p>
                <p className="font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                  {pacing.incompleteChaptersCount === 0
                    ? "All chapters completed"
                    : `${pacing.recommendedChaptersPerWeek} chapters/week (${pacing.incompleteChaptersCount} remaining)`}
                </p>
              </div>
            </div>
          );
        })()}
      </section>

      {/* Date Selector & Daily Agenda */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {groupedDates.map(([dateStr, items]) => {
            const done = items.filter((i) => i.is_completed).length;
            const active = dateStr === selectedDate;
            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => setSelectedDate(dateStr)}
                className={`shrink-0 rounded-lg border px-3.5 py-2 text-left transition-colors ${
                  active
                    ? "bg-[#0F294A] border-[#0F294A] text-white"
                    : "bg-white dark:bg-[#121C2B] border-[#E5E2DA] dark:border-slate-800 text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                }`}
              >
                <p className="text-xs font-bold">
                  {dateStr === data.todayNpt ? `Today (${dateStr})` : dateStr}
                </p>
                <p className="text-[11px] opacity-80">
                  {done}/{items.length} completed
                </p>
              </button>
            );
          })}
        </div>

        {activeDayTasks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#0F294A] dark:text-white">
              No study tasks scheduled for {selectedDate} (or scheduled rest day).
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Adjust your active days above or add a custom study block below.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeDayTasks.map((task) => {
              const meta =
                TASK_ACTION_MAP[task.task_type] ?? TASK_ACTION_MAP.syllabus_lesson;
              const isEditing = editingTaskId === task.id;
              const launchHref =
                task.task_type === "syllabus_lesson" && task.chapter_id
                  ? `/pathways/${data.pathwaySlug}/chapters/${task.chapter_id}`
                  : meta.href;

              return (
                <article
                  key={task.id}
                  className={`rounded-xl border p-4 sm:p-5 transition-colors space-y-3 ${
                    task.is_completed
                      ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20"
                      : "border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B]"
                  }`}
                >
                  {isEditing ? (
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-1.5 text-xs text-[#0F294A] dark:text-white"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          Date
                        </label>
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-2.5 py-1.5 text-xs text-[#0F294A] dark:text-white"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          Mins
                        </label>
                        <input
                          type="number"
                          min="5"
                          max="360"
                          value={editMinutes}
                          onChange={(e) => setEditMinutes(Number(e.target.value))}
                          className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-2.5 py-1.5 text-xs text-[#0F294A] dark:text-white"
                        />
                      </div>
                      <div className="sm:col-span-2 flex gap-1.5 justify-end">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleSaveEdit(task.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1B6B52] px-3 py-1.5 text-xs font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" /> Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTaskId(null)}
                          className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2 py-1.5 text-xs"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleToggle(task)}
                          aria-label={
                            task.is_completed ? "Reopen task" : "Mark task complete"
                          }
                          className="mt-0.5 text-[#1B6B52] dark:text-emerald-400 hover:scale-105 transition-transform shrink-0"
                        >
                          {task.is_completed ? (
                            <CheckCircle2 className="h-6 w-6 text-[#1B6B52] dark:text-emerald-400" />
                          ) : (
                            <Circle className="h-6 w-6 text-slate-400" />
                          )}
                        </button>

                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              <Clock className="h-3 w-3" /> {task.estimated_minutes} min
                            </span>
                            {task.was_rescheduled && (
                              <span className="rounded-md bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-2 py-0.5 text-[10px] font-bold">
                                Carried over from {task.rescheduled_from_date}
                              </span>
                            )}
                          </div>
                          <h3
                            className={`text-sm font-bold ${
                              task.is_completed
                                ? "line-through text-slate-500 dark:text-slate-400"
                                : "text-[#0F294A] dark:text-white"
                            }`}
                          >
                            {task.title}
                          </h3>
                          {task.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-400">
                              {task.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <Link
                          href={launchHref}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                        >
                          Launch <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditTask(task)}
                          aria-label="Edit study task"
                          className="rounded-lg p-1.5 text-slate-400 hover:text-[#0F294A] dark:hover:text-white"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleDelete(task.id)}
                          aria-label="Delete study task"
                          className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Custom Task */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#1B6B52]" />
          Add Custom Study Target
        </h3>
        <form
          action={customAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Task Title
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g., Revise Organic Name Reactions & Solve 30 MCQs"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Type
            </label>
            <select
              name="taskType"
              defaultValue="syllabus_lesson"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
            >
              <option value="syllabus_lesson">Syllabus Lesson</option>
              <option value="weak_topic_drill">MCQ Drill</option>
              <option value="pyq_practice">PYQ Practice</option>
              <option value="spaced_revision">Spaced Revision</option>
              <option value="mistake_review">Mistake Review</option>
              <option value="mock_simulator">Mock Exam</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Date
            </label>
            <input
              type="date"
              name="scheduledDate"
              defaultValue={selectedDate}
              min={data.todayNpt}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
              Minutes
            </label>
            <input
              type="number"
              name="estimatedMinutes"
              min="5"
              max="360"
              defaultValue="45"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isAddingCustom}
            className="rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            {isAddingCustom ? "Adding..." : "Add Target"}
          </button>
        </form>
        {customState.error && (
          <p className="text-xs font-semibold text-rose-600">{customState.error}</p>
        )}
      </section>

      {/* Chapter Completion Checklist */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#1B6B52]" />
              Syllabus Chapter Completion Tracker ({completedChaptersCount}/
              {data.chapterCompletionList.length})
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Automatically synced from completed lessons &amp; chapter MCQ accuracy.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowChapterChecklist((v) => !v)}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            {showChapterChecklist ? "Hide Chapter List" : "View All Chapters"}
          </button>
        </div>

        {showChapterChecklist && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.chapterCompletionList.map((chap) => {
              const isDone =
                chap.totalLessons > 0 && chap.completedLessons >= chap.totalLessons;
              return (
                <Link
                  key={chap.chapterId}
                  href={`/pathways/${data.pathwaySlug}/chapters/${chap.chapterId}`}
                  className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-3 hover:border-[#1B6B52] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        {chap.subjectTitle}
                        {chap.mecWeight > 0 ? ` • ${chap.mecWeight} Qs` : ""}
                      </p>
                      <p className="text-xs font-bold text-[#0F294A] dark:text-white truncate">
                        {chap.chapterTitle}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                        isDone
                          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {chap.completionPercent}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Lessons: {chap.completedLessons}/{chap.totalLessons}
                    </span>
                    {chap.accuracyPercent !== null && (
                      <span>MCQ Acc: {chap.accuracyPercent}%</span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
