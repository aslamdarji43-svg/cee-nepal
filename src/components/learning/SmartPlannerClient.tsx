"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import {
  addCustomPlanTaskAction,
  deletePlanTaskAction,
  saveStudyPlanSettingsAndGenerateAction,
  togglePlanTaskCompleteAction,
  type PlannerActionState,
} from "@/app/dashboard/planner/actions";
import type { SmartPlannerPayload } from "@/lib/learning/planner";
import type { StudyPlanTaskRecord, StudyPlanTaskType } from "@/types/database";

const TASK_ACTION_MAP: Record<
  StudyPlanTaskType,
  { label: string; href: string; badgeClass: string }
> = {
  weak_topic_drill: {
    label: "Adaptive Drill",
    href: "/dashboard/adaptive",
    badgeClass: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200",
  },
  spaced_revision: {
    label: "Smart Revision",
    href: "/dashboard/revision",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200",
  },
  mistake_review: {
    label: "Mistake Notebook",
    href: "/dashboard/mistakes",
    badgeClass: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-200",
  },
  mock_simulator: {
    label: "CEE Simulator",
    href: "/dashboard/simulator",
    badgeClass: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200",
  },
  syllabus_lesson: {
    label: "Open Syllabus",
    href: "/dashboard/learning",
    badgeClass: "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200",
  },
};

export function SmartPlannerClient({ data }: { data: SmartPlannerPayload }) {
  const [selectedDate, setSelectedDate] = useState(data.todayNpt);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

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

  function handleDelete(taskId: string) {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePlanTaskAction(taskId);
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 text-xs font-semibold text-slate-200">
              <CalendarClock className="h-3.5 w-3.5 text-amber-300" />
              Smart Study Planner &amp; Missed-Target Auto-Rollover
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Your Adaptive Daily &amp; Weekly CEE Roadmap
            </h1>
            <p className="text-sm text-slate-200">
              Automatically integrates your weak subjects, syllabus progress ({data.syllabusCompletionPercent}%), {data.dueRevisionsCount} due D1–D30 revisions, and Study Tracker sessions. Checking off any task logs minutes directly to your Study Streak!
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
              <p className="text-2xl font-bold tabular-nums">{data.todayStudiedMinutes}m</p>
              <p className="text-[11px] text-slate-300">
                of {dailyTargetMinutes}m Today ({todayProgressPct}%)
              </p>
            </div>
            <div className="rounded-lg bg-amber-950/60 border border-amber-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-amber-200">
                {data.dueRevisionsCount}
              </p>
              <p className="text-[11px] text-amber-100">Due Revisions</p>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-emerald-200">
                {data.syllabusCompletionPercent}%
              </p>
              <p className="text-[11px] text-emerald-100">Syllabus Done</p>
            </div>
          </div>
        </div>

        {data.rolledOverCount > 0 && (
          <div className="rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2.5 text-xs font-semibold text-amber-100 flex items-center gap-2">
            <RefreshCw className="h-4 w-4 shrink-0" />
            <span>
              Automatically rescheduled{" "}
              <strong>{data.rolledOverCount}</strong> missed past task(s) into today ({data.todayNpt}) so nothing slips through the cracks.
            </span>
          </div>
        )}
      </section>

      {/* Schedule Generator Settings */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#1D4ED8]" />
            Configure &amp; Generate 7-Day Schedule
          </h2>
          <Link
            href="/dashboard/study-tracker"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            <Flame className="h-3.5 w-3.5" /> Open Study Tracker
          </Link>
        </div>

        <form
          action={genAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Target Exam Date
            </label>
            <input
              type="date"
              name="targetExamDate"
              defaultValue={data.settings.target_exam_date ?? ""}
              min={data.todayNpt}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Daily Study Hours
            </label>
            <input
              type="number"
              name="dailyHours"
              step="0.5"
              min="1"
              max="16"
              defaultValue={data.settings.daily_study_hours}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Priority Strategy
            </label>
            <select
              name="preferredFocus"
              defaultValue={data.settings.preferred_focus}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="balanced">Balanced (Weak + Revision + Syllabus)</option>
              <option value="weak_first">Weak Subjects First</option>
              <option value="mock_intensive">Mock Exam Intensive</option>
              <option value="revision_heavy">Heavy Spaced Repetition</option>
            </select>
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              name="includeSpacedRevisions"
              defaultChecked={data.settings.include_spaced_revisions}
              className="rounded border-slate-300"
            />
            Sync D1–D30 Revisions
          </label>

          <button
            type="submit"
            disabled={isGenerating}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {isGenerating ? "Building Plan..." : "Save & Generate Plan"}
          </button>
        </form>

        {(genState.error || genState.success || feedback) && (
          <p
            className={`text-xs font-semibold ${
              genState.error
                ? "text-rose-600 dark:text-rose-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {genState.error ?? genState.success ?? feedback}
          </p>
        )}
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
                className={`shrink-0 rounded-xl border px-3.5 py-2 text-left transition-colors ${
                  active
                    ? "bg-[#0B1F3A] border-[#0B1F3A] text-white"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <p className="text-xs font-extrabold">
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
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              No study tasks scheduled for {selectedDate} yet.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Click <strong>Save &amp; Generate Plan</strong> above to populate a personalized 7-day agenda or add a custom task below.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeDayTasks.map((task) => {
              const meta =
                TASK_ACTION_MAP[task.task_type] ?? TASK_ACTION_MAP.syllabus_lesson;
              return (
                <article
                  key={task.id}
                  className={`rounded-2xl border p-4 sm:p-5 shadow-sm transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    task.is_completed
                      ? "border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggle(task)}
                      aria-label={
                        task.is_completed ? "Reopen task" : "Mark task complete"
                      }
                      className="mt-0.5 text-[#1D4ED8] dark:text-blue-400 hover:scale-105 transition-transform shrink-0"
                    >
                      {task.is_completed ? (
                        <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="h-6 w-6" />
                      )}
                    </button>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          <Clock className="h-3 w-3" /> {task.estimated_minutes} min
                        </span>
                        {task.was_rescheduled && (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 px-2 py-0.5 text-[10px] font-bold">
                            Carried over from {task.rescheduled_from_date}
                          </span>
                        )}
                      </div>
                      <h3
                        className={`text-sm font-extrabold ${
                          task.is_completed
                            ? "line-through text-slate-500 dark:text-slate-400"
                            : "text-[#0B1F3A] dark:text-white"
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
                      href={meta.href}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      Launch <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(task.id)}
                      aria-label="Delete study task"
                      className="rounded-xl p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Add Custom Task */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
        <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#1D4ED8]" />
          Add Custom Study Target
        </h3>
        <form
          action={customAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
            />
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
            />
          </div>

          <button
            type="submit"
            disabled={isAddingCustom}
            className="rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
          >
            {isAddingCustom ? "Adding..." : "Add Target"}
          </button>
        </form>
        {customState.error && (
          <p className="text-xs font-semibold text-rose-600">{customState.error}</p>
        )}
      </section>
    </div>
  );
}
