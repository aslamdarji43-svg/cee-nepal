"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  Clock,
  Flame,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from "lucide-react";
import {
  createStudyGoalAction,
  deleteStudyGoalAction,
  deleteStudySessionAction,
  logStudySessionAction,
  toggleStudyGoalAction,
} from "@/app/dashboard/ecosystem/actions";
import { triggerCeeAiAssistant } from "@/lib/ai/trigger";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import type {
  StudyGoalRecord,
  StudySessionRecord,
  StudySessionType,
} from "@/types/database";

interface StudyTrackerClientProps {
  defaultPathwayId: string | null;
  sessions: StudySessionRecord[];
  goals: StudyGoalRecord[];
  streaks: {
    current_streak: number;
    longest_streak: number;
    total_active_days: number;
  };
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
}

export function StudyTrackerClient({
  defaultPathwayId,
  sessions,
  goals,
  streaks,
  pathways,
  subjects,
}: StudyTrackerClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);

  // Session form
  const [pathwayId, setPathwayId] = useState(defaultPathwayId ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [sessionType, setSessionType] = useState<StudySessionType>("self_study");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [notes, setNotes] = useState("");

  // Goal form
  const [goalTitle, setGoalTitle] = useState("");
  const [goalPeriod, setGoalPeriod] = useState<"daily" | "weekly">("daily");
  const [goalMinutes, setGoalMinutes] = useState(60);

  const todayNpt = getNptDateString();
  const todayMinutes = sessions
    .filter((s) => s.npt_date === todayNpt)
    .reduce((sum, s) => sum + Number(s.duration_minutes ?? 0), 0);
  const totalHours = (
    sessions.reduce((sum, s) => sum + Number(s.duration_minutes ?? 0), 0) / 60
  ).toFixed(1);
  const completedGoalsCount = goals.filter((g) => g.is_completed).length;

  const filteredSubjects = pathwayId
    ? subjects.filter((s) => s.pathway_id === pathwayId)
    : subjects;

  function handleLogSession(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await logStudySessionAction({
        pathwayId: pathwayId || null,
        subjectId: subjectId || null,
        sessionType,
        durationMinutes,
        notes,
      });
      if (!res.ok) {
        setFeedback(res.error ?? "Failed to log study session.");
      } else {
        setNotes("");
        setFeedback("Study session logged and NPT consistency updated!");
        router.refresh();
      }
    });
  }

  function handleCreateGoal(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createStudyGoalAction({
        pathwayId: pathwayId || null,
        title: goalTitle,
        period: goalPeriod,
        targetMinutes: goalMinutes,
      });
      if (!res.ok) {
        setFeedback(res.error ?? "Failed to create study goal.");
      } else {
        setGoalTitle("");
        setFeedback("Study goal created!");
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 flex items-center gap-1.5">
            <Flame className="h-4 w-4 text-amber-300" />
            Study Tracker & NPT Consistency
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Daily Focus, Goals & Streaks
          </h1>
          <p className="text-sm text-blue-100/90 mt-1">
            Every tracked study block counts toward your 20% Consistency leaderboard score and Study Time badges (Asia/Kathmandu day boundary).
          </p>
        </div>

        <button
          type="button"
          onClick={() =>
            triggerCeeAiAssistant({
              mode: "study_mentor",
              prompt:
                "Analyze my study consistency and recent study hours, and give me a practical plan to protect my streak.",
              contextRef: "study-tracker",
            })
          }
          className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] px-4 py-2.5 text-xs font-bold shadow-sm hover:bg-blue-50 shrink-0"
        >
          <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
          Analyze my study consistency
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Current NPT Streak</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1 flex items-center gap-1.5">
            <Flame className="h-5 w-5 text-orange-500" />
            {streaks.current_streak} days
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Best: {streaks.longest_streak} days</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Studied Today ({todayNpt})</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {todayMinutes} mins
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Active days total: {streaks.total_active_days}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Logged Study Hours</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {totalHours} hrs
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{sessions.length} recent blocks shown</p>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Completed Goals</p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {completedGoalsCount} / {goals.length}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Boosts Consistency rank</p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Forms + Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Log Session */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#1D4ED8]" />
            Log Completed Study Session
          </h2>
          <form onSubmit={handleLogSession} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pathway
                </label>
                <select
                  value={pathwayId}
                  onChange={(e) => {
                    setPathwayId(e.target.value);
                    setSubjectId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="">General</option>
                  {pathways.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.short_title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Subject
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="">Any Subject</option>
                  {filteredSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Session Type
                </label>
                <select
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value as StudySessionType)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="self_study">Focused Self Study</option>
                  <option value="pomodoro">Pomodoro Block</option>
                  <option value="practice">MCQ Revision</option>
                  <option value="lesson">Notes & Lesson Study</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Duration (Minutes)
                </label>
                <input
                  type="number"
                  min={1}
                  max={360}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                What did you cover? (Optional)
              </label>
              <input
                type="text"
                maxLength={250}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Solved 30 Electrostatics MCQs + reviewed formulas"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              {pending ? "Saving..." : "Log Study Session"}
            </button>
          </form>

          {/* Recent Sessions */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 max-h-72 overflow-y-auto">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Recent Sessions
            </p>
            {sessions.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No sessions logged yet.</p>
            ) : (
              sessions.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-100">
                      {s.duration_minutes} mins •{" "}
                      <span className="capitalize">{s.session_type.replace("_", " ")}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {s.npt_date} {s.notes ? `— ${s.notes}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteStudySessionAction(s.id);
                        router.refresh();
                      })
                    }
                    className="text-slate-400 hover:text-red-600 p-1"
                    title="Delete session"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Goals */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Target className="h-4 w-4 text-[#1D4ED8]" />
            Daily & Weekly Learning Goals
          </h2>
          <form onSubmit={handleCreateGoal} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Goal Target
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={160}
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g. Finish Human Physiology & 40 MCQs"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Cadence
                </label>
                <select
                  value={goalPeriod}
                  onChange={(e) => setGoalPeriod(e.target.value as "daily" | "weekly")}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="daily">Daily Goal</option>
                  <option value="weekly">Weekly Target</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Minutes
                </label>
                <input
                  type="number"
                  min={5}
                  max={3000}
                  value={goalMinutes}
                  onChange={(e) => setGoalMinutes(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Goal
            </button>
          </form>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 max-h-80 overflow-y-auto">
            <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
              Your Goals
            </p>
            {goals.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                Set a daily or weekly study target above.
              </p>
            ) : (
              goals.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2.5 text-xs"
                >
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await toggleStudyGoalAction(g.id, !g.is_completed);
                        router.refresh();
                      })
                    }
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    {g.is_completed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400 shrink-0" />
                    )}
                    <span
                      className={`truncate font-medium ${
                        g.is_completed
                          ? "line-through text-slate-400"
                          : "text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {g.title}
                    </span>
                    <span className="rounded bg-blue-50 dark:bg-blue-950/60 px-1.5 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:text-blue-300 shrink-0">
                      {g.period} • {g.target_minutes}m
                    </span>
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await deleteStudyGoalAction(g.id);
                        router.refresh();
                      })
                    }
                    className="text-slate-400 hover:text-red-600 p-1"
                    title="Delete goal"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
