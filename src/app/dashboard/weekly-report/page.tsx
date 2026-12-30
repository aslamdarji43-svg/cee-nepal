import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Layers,
  Target,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadWeeklyPerformanceReport } from "@/lib/analytics/weekly-report";

export const metadata = {
  title: "Weekly Performance Report",
};

export default async function WeeklyReportPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const [{ userId, profile }, resolved] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/weekly-report"),
    searchParams,
  ]);

  const parsedOffset = Number(resolved.week ?? 0);
  const weekOffset = Number.isInteger(parsedOffset)
    ? Math.max(-8, Math.min(0, parsedOffset))
    : 0;

  const report = await loadWeeklyPerformanceReport(
    userId,
    profile.learning_pathway,
    weekOffset
  );

  const studyHours = Math.round((report.studyMinutes / 60) * 10) / 10;
  const targetHours = Math.round((report.targetWeeklyMinutes / 60) * 10) / 10;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 text-xs font-semibold text-emerald-200">
              <CalendarClock className="h-3.5 w-3.5" />
              Weekly Preparation Review &bull; {report.pathwayTitle}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Weekly Performance Report
            </h1>
            <p className="text-xs sm:text-sm text-slate-200">
              Reporting period (Asia/Kathmandu):{" "}
              <strong className="text-white">
                {report.weekStartNpt} to {report.weekEndNpt}
              </strong>
              {weekOffset === 0 ? " (Current Week)" : " (Archived Week)"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {weekOffset > -8 && (
              <Link
                href={`/dashboard/weekly-report?week=${weekOffset - 1}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#163760] border border-[#244D80] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1E467A]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous Week
              </Link>
            )}
            {weekOffset < 0 && (
              <Link
                href={`/dashboard/weekly-report?week=${weekOffset + 1}`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#155742]"
              >
                Next Week
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            <Link
              href="/dashboard/analytics"
              className="rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-[#0F294A] hover:bg-slate-100"
            >
              Deep Analytics
            </Link>
          </div>
        </div>

        {/* Honest Summary */}
        <div className="rounded-lg bg-[#163760] border border-[#244D80] p-4 text-xs sm:text-sm text-slate-100 leading-relaxed">
          <strong className="text-amber-300">Honest Weekly Review: </strong>
          {report.honestSummary}
        </div>
      </section>

      {/* Targets vs Actual Achievements */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Study Time Target vs Actual
            </span>
            <span className="text-xs font-bold text-[#155742] dark:text-emerald-300 tabular-nums">
              {report.studyTargetPercent}% achieved
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white tabular-nums">
            {studyHours} hrs{" "}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              / {targetHours} hrs target ({report.studyMinutes} mins logged)
            </span>
          </p>
          <div className="h-2.5 w-full rounded-full bg-[#F3F1EC] dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#1B6B52]"
              style={{ width: `${report.studyTargetPercent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Weekly MCQ Target vs Attempted
            </span>
            <span className="text-xs font-bold text-[#0F294A] dark:text-emerald-300 tabular-nums">
              {report.mcqTargetPercent}% achieved
            </span>
          </div>
          <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white tabular-nums">
            {report.mcqsAttempted} MCQs{" "}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              / {report.targetWeeklyMcqs} target ({report.pyqsAttempted} PYQs)
            </span>
          </p>
          <div className="h-2.5 w-full rounded-full bg-[#F3F1EC] dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0F294A] dark:bg-emerald-500"
              style={{ width: `${report.mcqTargetPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* Core Weekly Metrics */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <BookOpen className="h-4 w-4 text-[#1B6B52]" />
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-2 tabular-nums">
            {report.lessonsCompletedCount}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Lessons Completed
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <CheckCircle2 className="h-4 w-4 text-[#1B6B52]" />
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-2 tabular-nums">
            {report.chaptersCompletedThisWeekCount}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Chapters Finished
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <Target className="h-4 w-4 text-[#0F294A] dark:text-slate-300" />
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-2 tabular-nums">
            {report.practiceAccuracyPercent}%
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Practice Accuracy
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <ClipboardCheck className="h-4 w-4 text-[#0F294A] dark:text-slate-300" />
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-2 tabular-nums">
            {report.mockAveragePercent !== null
              ? `${report.mockAveragePercent}%`
              : "—"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Mock Avg ({report.mockTestsCompleted})
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <Layers className="h-4 w-4 text-[#1B6B52]" />
          <p className="text-xl font-bold text-[#0F294A] dark:text-white mt-2 tabular-nums">
            {report.revisionsCompleted}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Revisions (
            {report.revisionRecallAccuracyPercent !== null
              ? `${report.revisionRecallAccuracyPercent}% recall`
              : "none yet"}
            )
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4">
          <AlertTriangle className="h-4 w-4 text-rose-600" />
          <p className="text-xl font-bold text-rose-700 dark:text-rose-400 mt-2 tabular-nums">
            &minus;{report.negativeMarksLost}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Negative Marks Lost
          </p>
        </div>
      </section>

      {/* Strongest Subjects, Weakest Chapters, Next Week Priorities */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-[#1B6B52]" />
            Strongest Subjects This Week
          </h2>
          {report.strongestSubjects.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Attempt at least 3 MCQs in a subject during this week to rank subject strength.
            </p>
          ) : (
            <ul className="divide-y divide-[#ECEAE4] dark:divide-slate-800 text-xs">
              {report.strongestSubjects.map((sub) => (
                <li
                  key={sub.subjectId}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-[#0F294A] dark:text-white">
                      {sub.subjectTitle}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      {sub.correctCount}/{sub.mcqsAttempted} correct
                    </p>
                  </div>
                  <span className="rounded bg-[#EDF6F2] dark:bg-[#0E2B22] px-2 py-0.5 font-bold text-[#155742] dark:text-emerald-300 tabular-nums">
                    {sub.accuracyPercent}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Weakest Chapters to Repair
          </h2>
          {report.weakestChapters.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No chapters scored below 75% (with &ge;2 Qs) this week.
            </p>
          ) : (
            <ul className="divide-y divide-[#ECEAE4] dark:divide-slate-800 text-xs">
              {report.weakestChapters.map((ch) => (
                <li
                  key={ch.chapterId}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/dashboard/notes/${ch.chapterSlug}`}
                      className="font-bold text-[#0F294A] dark:text-white hover:underline block truncate"
                    >
                      {ch.chapterTitle}
                    </Link>
                    <p className="text-slate-500 dark:text-slate-400">
                      {ch.subjectTitle} &bull; {ch.mcqsAttempted} MCQs
                    </p>
                  </div>
                  <span className="rounded bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2 py-0.5 font-bold text-rose-700 dark:text-rose-300 tabular-nums shrink-0">
                    {ch.accuracyPercent}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#0F294A] dark:text-white">
            Recommended Priorities for Next Week
          </h2>
          {report.nextWeekPriorities.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Keep following your daily planner and schedule one full-length timed mock test.
            </p>
          ) : (
            <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-200 list-decimal pl-4">
              {report.nextWeekPriorities.map((p, i) => (
                <li key={i} className="leading-relaxed">
                  {p}
                </li>
              ))}
            </ol>
          )}
          <div className="pt-2">
            <Link
              href="/dashboard/planner"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              Update Next Week&apos;s Plan
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
