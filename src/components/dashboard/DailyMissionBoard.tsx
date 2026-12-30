"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  Circle,
  Clock,
  FileQuestion,
  Layers,
  Target,
} from "lucide-react";
import { togglePlanTaskCompleteAction } from "@/app/dashboard/planner/actions";
import type { StudyPlanTaskRecord, StudyPlanTaskType } from "@/types/database";

const MISSION_META: Record<
  StudyPlanTaskType,
  { label: string; href: string; cta: string; chipClass: string }
> = {
  spaced_revision: {
    label: "Spaced Revision",
    href: "/dashboard/revision",
    cta: "Start Revision",
    chipClass: "bg-emerald-50 text-[#155742] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800",
  },
  mistake_review: {
    label: "Mistake Review",
    href: "/dashboard/mistakes",
    cta: "Fix Mistakes",
    chipClass: "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  weak_topic_drill: {
    label: "MCQ Drill",
    href: "/dashboard/adaptive",
    cta: "Start Drill",
    chipClass: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800",
  },
  syllabus_lesson: {
    label: "Lesson",
    href: "/dashboard/learning",
    cta: "Open Lesson",
    chipClass: "bg-[#EEF3F9] text-[#0F294A] border-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  },
  mock_simulator: {
    label: "Timed Mock",
    href: "/dashboard/simulator",
    cta: "Open Mock",
    chipClass: "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
  },
  pyq_practice: {
    label: "PYQ Practice",
    href: "/dashboard/practice?sourceFilter=pyq_only",
    cta: "Solve PYQs",
    chipClass: "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800",
  },
};

export interface DailyMissionBoardProps {
  todayNpt: string;
  pathwaySlug: string;
  targetExamName: string;
  daysUntilExam: number | null;
  initialTasks: StudyPlanTaskRecord[];
  pendingLessonsCount: number;
  todayMcqsAttempted: number;
  dailyMcqTarget: number;
  pendingPyqsCount: number;
  dueRevisionsCount: number;
  weeklyMinutes: number;
  weeklyTargetHours: number;
  continueLearningHref: string;
}

export function DailyMissionBoard(props: DailyMissionBoardProps) {
  const router = useRouter();
  const [tasks, setTasks] = useState<StudyPlanTaskRecord[]>(props.initialTasks);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const completedCount = tasks.filter((t) => t.is_completed).length;
  const totalCount = tasks.length;
  const completionPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const mcqPercent = Math.min(
    100,
    Math.round(
      (props.todayMcqsAttempted / Math.max(1, props.dailyMcqTarget)) * 100
    )
  );
  const weeklyTargetMinutes = Math.max(60, Math.round(props.weeklyTargetHours * 60));
  const weeklyPercent = Math.min(
    100,
    Math.round((props.weeklyMinutes / weeklyTargetMinutes) * 100)
  );

  function handleToggle(task: StudyPlanTaskRecord) {
    const nextDone = !task.is_completed;
    setStatusMessage(null);
    setTasks((prev) =>
      prev.map((item) =>
        item.id === task.id ? { ...item, is_completed: nextDone } : item
      )
    );

    startTransition(async () => {
      const res = await togglePlanTaskCompleteAction(
        task.id,
        nextDone,
        task.estimated_minutes,
        task.subject_id,
        task.title
      );
      if (res.error) {
        setTasks((prev) =>
          prev.map((item) =>
            item.id === task.id ? { ...item, is_completed: !nextDone } : item
          )
        );
        setStatusMessage(res.error);
      } else {
        setStatusMessage(res.success ?? null);
        router.refresh();
      }
    });
  }

  return (
    <section
      aria-label="Today's Mission and Daily Study Queue"
      className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-5"
    >
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#ECEAE4] dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-300">
              <Target className="h-3.5 w-3.5" />
              Today&apos;s Mission &bull; {props.todayNpt} NPT
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Target: <strong className="text-[#0F294A] dark:text-slate-200">{props.targetExamName}</strong>
              {props.daysUntilExam !== null ? ` (${props.daysUntilExam}d left)` : ""}
            </span>
          </div>
          <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white">
            Your Focused Daily Study Plan
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-xs font-bold text-[#0F294A] dark:text-white tabular-nums">
              {completedCount} / {totalCount} Completed ({completionPercent}%)
            </p>
            <div className="w-36 h-2 rounded-full bg-[#F3F1EC] dark:bg-slate-800 overflow-hidden mt-1">
              <div
                className="h-full rounded-full bg-[#1B6B52] transition-all duration-300"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <Link
            href="/dashboard/planner"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            <CalendarClock className="h-3.5 w-3.5 text-[#1B6B52]" />
            Edit Plan
          </Link>
        </div>
      </div>

      {/* Daily Preparation Telemetry Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          href={props.continueLearningHref}
          className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-3.5 hover:border-[#1B6B52] transition-colors"
        >
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <BookOpen className="h-3.5 w-3.5 text-[#0F294A] dark:text-slate-300" />
            Pending Lessons
          </p>
          <p className="text-lg font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
            {props.pendingLessonsCount} left
          </p>
          <p className="text-[11px] font-medium text-[#155742] dark:text-emerald-400 mt-0.5">
            Resume next chapter →
          </p>
        </Link>

        <Link
          href="/dashboard/practice"
          className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-3.5 hover:border-[#1B6B52] transition-colors"
        >
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5 text-[#1B6B52]" />
            Daily MCQ Target
          </p>
          <p className="text-lg font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
            {props.todayMcqsAttempted} / {props.dailyMcqTarget}
          </p>
          <div className="w-full h-1.5 rounded-full bg-[#E5E2DA] dark:bg-slate-800 mt-1.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B6B52]"
              style={{ width: `${mcqPercent}%` }}
            />
          </div>
        </Link>

        <Link
          href="/dashboard/practice?sourceFilter=pyq_only"
          className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-3.5 hover:border-[#1B6B52] transition-colors"
        >
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <FileQuestion className="h-3.5 w-3.5 text-sky-700 dark:text-sky-400" />
            Pending PYQ Practice
          </p>
          <p className="text-lg font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
            {props.pendingPyqsCount} PYQs
          </p>
          <p className="text-[11px] font-medium text-[#155742] dark:text-emerald-400 mt-0.5">
            Solve past papers →
          </p>
        </Link>

        <Link
          href="/dashboard/weekly-report"
          className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-3.5 hover:border-[#1B6B52] transition-colors"
        >
          <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            Weekly Target &bull; Due ({props.dueRevisionsCount})
          </p>
          <p className="text-lg font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
            {Math.round((props.weeklyMinutes / 60) * 10) / 10}h / {props.weeklyTargetHours}h
          </p>
          <div className="w-full h-1.5 rounded-full bg-[#E5E2DA] dark:bg-slate-800 mt-1.5 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0F294A] dark:bg-emerald-500"
              style={{ width: `${weeklyPercent}%` }}
            />
          </div>
        </Link>
      </div>

      {/* Interactive Mission Checklist */}
      {tasks.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#E5E2DA] dark:border-slate-700 p-6 text-center space-y-2 text-xs text-slate-600 dark:text-slate-300">
          <p className="font-semibold text-[#0F294A] dark:text-white">
            No mission tasks scheduled for today yet.
          </p>
          <Link
            href="/dashboard/planner"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 font-semibold text-white"
          >
            Generate Personalized Plan
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-[#ECEAE4] dark:divide-slate-800 border border-[#ECEAE4] dark:border-slate-800 rounded-xl overflow-hidden">
          {tasks.map((task, idx) => {
            const meta =
              MISSION_META[task.task_type] ?? MISSION_META.syllabus_lesson;
            const actionHref =
              task.task_type === "syllabus_lesson" && task.chapter_id
                ? `/pathways/${props.pathwaySlug}/chapters/${task.chapter_id}`
                : meta.href;

            return (
              <div
                key={task.id}
                className={`p-3.5 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  task.is_completed
                    ? "bg-emerald-50/40 dark:bg-emerald-950/15"
                    : "bg-white dark:bg-[#121C2B]"
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleToggle(task)}
                    aria-label={
                      task.is_completed
                        ? `Mark "${task.title}" incomplete`
                        : `Complete "${task.title}"`
                    }
                    className="mt-0.5 text-[#1B6B52] dark:text-emerald-400 hover:scale-105 transition-transform shrink-0 disabled:opacity-60"
                  >
                    {task.is_completed ? (
                      <CheckCircle2 className="h-5 w-5 text-[#1B6B52] dark:text-emerald-400" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                    )}
                  </button>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                        {idx + 1}.
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${meta.chipClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Clock className="h-3 w-3" />
                        {task.estimated_minutes}m
                      </span>
                      {task.was_rescheduled && (
                        <span className="rounded bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-200">
                          Carried over
                        </span>
                      )}
                    </div>
                    <p
                      className={`text-sm font-semibold ${
                        task.is_completed
                          ? "line-through text-slate-400 dark:text-slate-500"
                          : "text-[#0F294A] dark:text-white"
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                        {task.description}
                      </p>
                    )}
                  </div>
                </div>

                <Link
                  href={actionHref}
                  className="self-end sm:self-center inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#1B6B52] shrink-0"
                >
                  {meta.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      )}

      {statusMessage && (
        <p className="text-xs font-medium text-[#155742] dark:text-emerald-400">
          {statusMessage}
        </p>
      )}
    </section>
  );
}
