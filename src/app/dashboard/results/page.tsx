import Link from "next/link";
import { ArrowRight, Award, CheckCircle2, Clock, PlayCircle } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadStudentTestHistory } from "@/lib/exams/repository";

export const metadata = {
  title: "Test Results",
};

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
}

export default async function TestResultsPage() {
  const { userId } = await requireAuthenticatedProfile("/dashboard/results");
  const history = await loadStudentTestHistory(userId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300">
            Test Results
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-1">
            Test History &amp; Explanations ({history.length})
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Review your server-graded scores, accuracy, negative marking impact,
            and detailed answer explanations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/dashboard/analytics"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-4 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            Performance Analytics
          </Link>
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <PlayCircle className="h-4 w-4" />
            New Practice / Mock Test
          </Link>
        </div>
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-8 text-center max-w-2xl space-y-4 shadow-xs">
          <div className="mx-auto h-12 w-12 rounded-xl bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#1B6B52] dark:text-emerald-300 flex items-center justify-center">
            <Award className="h-6 w-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
            No Test Results Yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Start a custom MCQ practice session or a timed mock examination to
            see your score breakdown and answer explanations here.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
            >
              Go to Practice Center
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((attempt) => {
            const isActive = attempt.status === "in_progress";

            return (
              <article
                key={attempt.id}
                className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-0.5 text-[11px] font-bold ${
                        attempt.status === "submitted"
                          ? "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300"
                          : attempt.status === "expired"
                          ? "bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300"
                          : "bg-[#EEF3F9] dark:bg-slate-800 text-[#0F294A] dark:text-slate-200"
                      }`}
                    >
                      {attempt.status === "submitted" ? (
                        <CheckCircle2 className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {attempt.status === "submitted"
                        ? "Submitted"
                        : attempt.status === "expired"
                        ? "Time Expired"
                        : "In Progress"}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(attempt.created_at).toLocaleString()}
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
                    {attempt.title}
                  </h2>

                  {!isActive ? (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      Score:{" "}
                      <strong className="text-[#0F294A] dark:text-white tabular-nums">
                        {attempt.marks_obtained} / {attempt.max_marks}
                      </strong>{" "}
                      • Accuracy: <strong className="tabular-nums">{attempt.accuracy_percent}%</strong> •{" "}
                      Correct: {attempt.correct_count} • Wrong:{" "}
                      {attempt.incorrect_count} • Unanswered:{" "}
                      {attempt.unanswered_count} • Time:{" "}
                      {formatDuration(attempt.time_taken_seconds)}
                    </p>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {attempt.total_questions} Questions • Resume before timer
                      expires
                    </p>
                  )}
                </div>

                <Link
                  href={
                    isActive
                      ? `/dashboard/practice/attempt/${attempt.id}`
                      : `/dashboard/results/${attempt.id}`
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 shrink-0"
                >
                  {isActive ? "Resume Exam" : "View Detailed Result"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
