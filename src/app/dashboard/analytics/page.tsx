import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Compass,
  Info,
  Lightbulb,
  PlayCircle,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import {
  loadStudentAnalyticsReport,
  MIN_WEAK_ASSESSMENT_QUESTIONS,
  WEAK_ACCURACY_THRESHOLD,
  type AssessmentStrength,
} from "@/lib/analytics/student";
import { LazyPerformanceCharts } from "@/components/analytics/LazyPerformanceCharts";
import { ChapterMasteryHeatmap } from "@/components/analytics/ChapterMasteryHeatmap";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";

export const metadata = {
  title: "Performance Analytics",
};

function strengthBadge(strength: AssessmentStrength) {
  switch (strength) {
    case "weak":
      return {
        label: "Needs Focus (Weak)",
        className: "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800/80",
      };
    case "strong":
      return {
        label: "Strong",
        className: "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/80",
      };
    case "developing":
      return {
        label: "Developing",
        className: "bg-blue-50 dark:bg-blue-950/50 text-[#1D4ED8] dark:text-cyan-300 border-blue-200 dark:border-blue-800/80",
      };
    default:
      return {
        label: `Too Few Attempts (<${MIN_WEAK_ASSESSMENT_QUESTIONS} Qs)`,
        className: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700",
      };
  }
}

export default async function StudentAnalyticsPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/analytics"
  );
  const report = await loadStudentAnalyticsReport(
    userId,
    profile.learning_pathway
  );
  const { overview, learningIntegration } = report;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-400">
            Student Performance &amp; Reporting
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            Performance Analytics
          </h1>
          <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-0.5 font-semibold text-[#1D4ED8] dark:text-cyan-300">
              <Compass className="h-3.5 w-3.5" />
              Pathway Scope: {report.pathway?.title ?? profile.learning_pathway}
            </span>
            <span>
              Metrics are strictly isolated to your active learning pathway.
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <ContextualAiButton
            label="Analyze my study consistency"
            mode="study_mentor"
            prompt="Analyze my MCQ performance, weak subjects/topics, and study consistency, and suggest a realistic weekly revision target."
            contextRef="analytics"
          />
          <Link
            href="/dashboard/results"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            Test History
          </Link>
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
          >
            <PlayCircle className="h-4 w-4" />
            Practice Now
          </Link>
        </div>
      </div>

      {/* Clear Empty State when no tests are completed */}
      {overview.totalTestsCompleted === 0 ? (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-8 sm:p-10 text-center space-y-4 shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-cyan-300 flex items-center justify-center">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h2 className="text-xl font-bold text-[#0B1F3A] dark:text-white">
            No Completed Examinations Yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto leading-relaxed">
            You currently have {overview.totalTestsAttempted} started{" "}
            {overview.totalTestsAttempted === 1 ? "attempt" : "attempts"} and{" "}
            0 completed examinations in{" "}
            <strong>{report.pathway?.title ?? "your pathway"}</strong>. Complete
            a practice session or mock test to populate real accuracy, weak
            chapters, and trend charts.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123058] dark:hover:bg-blue-700"
            >
              Start Your First Practice Test
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      ) : (
        <>
          {/* 1. Performance Overview Cards (all 11 metrics) */}
          <section
            aria-label="Exam performance summary"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
          >
            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Tests Attempted / Completed
              </p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {overview.totalTestsAttempted}{" "}
                <span className="text-sm font-semibold text-[#1D4ED8] dark:text-cyan-300">
                  ({overview.totalTestsCompleted} completed)
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Questions Attempted
              </p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {overview.totalQuestionsAttempted}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                {overview.correctAnswers} correct • {overview.incorrectAnswers}{" "}
                wrong • {overview.unansweredQuestions} skipped
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Overall Accuracy
              </p>
              <p className="text-2xl font-extrabold text-[#1D4ED8] dark:text-cyan-300 mt-1">
                {overview.overallAccuracyPercent}%
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Among answered questions
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Total Marks Obtained
              </p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {overview.totalMarksObtained}{" "}
                <span className="text-sm font-normal text-slate-400 dark:text-slate-500">
                  / {overview.totalMaxMarks}
                </span>
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Average Score
              </p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {overview.averageScorePercent}%
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Avg {overview.averageMarksObtained} marks / test
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Best Score</p>
              <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-400 mt-1">
                {overview.bestScorePercent}%
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Best test: {overview.bestScoreLabel}
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Avg Time / Question
              </p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {overview.averageTimePerQuestionSeconds}s
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Answer Breakdown
              </p>
              <p className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-2">
                <span className="text-emerald-700 dark:text-emerald-400">
                  {overview.correctAnswers} Correct
                </span>{" "}
                •{" "}
                <span className="text-red-700 dark:text-red-400">
                  {overview.incorrectAnswers} Wrong
                </span>{" "}
                •{" "}
                <span className="text-slate-500 dark:text-slate-400">
                  {overview.unansweredQuestions} Unanswered
                </span>
              </p>
            </div>
          </section>

          {/* 2. Chronological Performance Trends Charts */}
          <LazyPerformanceCharts
            testTrends={report.testTrends}
            subjectTrends={report.subjectTrends}
            subjectSeriesKeys={report.subjectSeriesKeys}
            subjectComparison={report.subjectAnalytics.map((s) => ({
              subject: s.subjectTitle,
              accuracyPercent: s.accuracyPercent,
              questionsAttempted: s.questionsAttempted,
            }))}
          />

          {/* 3. Subject-Wise Analytics */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Subject-Wise Analytics ({report.pathway?.short_title})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculated from your finalized examination answers in this
                pathway.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {report.subjectAnalytics.map((sub) => (
                <div
                  key={sub.subjectId}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                      {sub.subjectTitle}
                    </h3>
                    {sub.improvementDelta !== null && (
                      <span
                        className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          sub.improvementDelta >= 0
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {sub.improvementDelta >= 0 ? (
                          <TrendingUp className="h-3 w-3" />
                        ) : (
                          <TrendingDown className="h-3 w-3" />
                        )}
                        {sub.improvementDelta >= 0 ? "+" : ""}
                        {sub.improvementDelta}%
                      </span>
                    )}
                  </div>

                  <div className="text-2xl font-extrabold text-[#1D4ED8]">
                    {sub.questionsAttempted > 0 ? `${sub.accuracyPercent}%` : "—"}
                  </div>
                  <p className="text-xs text-slate-600">
                    {sub.questionsAttempted} attempted • {sub.correctCount} right
                    • {sub.incorrectCount} wrong
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Avg marks / Q: {sub.averageMarksPerQuestion}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* 3B. Chapter Mastery Heatmap */}
          <ChapterMasteryHeatmap chapters={report.chapterHeatmap} />

          {/* 4. Chapter & Topic Analytics + Weak Topic Rule */}
          <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Chapter &amp; Topic Accuracy
              </h2>
              <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 flex items-start gap-2.5 text-xs text-[#0B1F3A] dark:text-slate-200">
                <Info className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400 shrink-0 mt-0.5" />
                <p>
                  <strong>Weak-Topic Method:</strong> A chapter or topic is
                  labelled <strong>Needs Focus (Weak)</strong> only when you
                  have answered at least{" "}
                  <strong>{MIN_WEAK_ASSESSMENT_QUESTIONS} questions</strong> in
                  it and accuracy is below{" "}
                  <strong>{WEAK_ACCURACY_THRESHOLD}%</strong>. Topics with
                  fewer than {MIN_WEAK_ASSESSMENT_QUESTIONS} attempts are marked
                  as <em>Too Few Attempts</em>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chapter Table */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Chapter Performance ({report.chapterAnalytics.length})
                </h3>
                {report.chapterAnalytics.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                    No chapter-tagged questions answered yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                    {report.chapterAnalytics.map((item) => {
                      const badge = strengthBadge(item.strength);
                      return (
                        <div
                          key={item.id}
                          className="p-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-950"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                              {item.subjectTitle} • {item.correctCount}/
                              {item.questionsAttempted} correct • Last:{" "}
                              {new Date(item.lastPracticedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <p className="font-extrabold text-[#0B1F3A] dark:text-white">
                              {item.accuracyPercent}%
                            </p>
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Topic Table */}
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Topic Performance ({report.topicAnalytics.length})
                </h3>
                {report.topicAnalytics.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
                    No topic-tagged questions answered yet.
                  </p>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                    {report.topicAnalytics.map((item) => {
                      const badge = strengthBadge(item.strength);
                      return (
                        <div
                          key={item.id}
                          className="p-3 flex items-center justify-between gap-3 bg-white dark:bg-slate-950"
                        >
                          <div className="min-w-0">
                            <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                              {item.title}
                            </p>
                            <p className="text-slate-500 dark:text-slate-400">
                              {item.subjectTitle} • {item.correctCount}/
                              {item.questionsAttempted} correct • Last:{" "}
                              {new Date(item.lastPracticedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right shrink-0 space-y-1">
                            <p className="font-extrabold text-[#0B1F3A] dark:text-white">
                              {item.accuracyPercent}%
                            </p>
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Micro-Concept Accuracy Breakdown */}
            {report.microConceptAnalytics.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                    MEC Micro-Concept Mastery ({report.microConceptAnalytics.length})
                  </h3>
                  <Link
                    href="/dashboard/syllabus"
                    className="text-xs font-bold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
                  >
                    Open Full Micro-Syllabus →
                  </Link>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs max-h-80 overflow-y-auto">
                  {report.microConceptAnalytics.map((item) => {
                    const badge = strengthBadge(item.strength);
                    return (
                      <div
                        key={item.id}
                        className="p-3 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-950"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                            {item.title}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400">
                            {item.subjectTitle} • {item.correctCount}/
                            {item.questionsAttempted} correct • Last:{" "}
                            {new Date(item.lastPracticedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="text-right space-y-0.5">
                            <p className="font-extrabold text-[#0B1F3A] dark:text-white">
                              {item.accuracyPercent}%
                            </p>
                            <span
                              className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <Link
                            href={`/dashboard/practice?preset=micro_concept&microConceptId=${item.id}`}
                            className="rounded-lg bg-[#1D4ED8] hover:bg-blue-700 px-2.5 py-1.5 font-bold text-white"
                          >
                            Drill →
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {/* 5. Rule-Based Study Recommendations & Integrated Learning Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Rule-Based Study Recommendations
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Generated deterministically from your real accuracy and attempt
                counts.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {report.recommendations.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2"
              >
                <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  {rec.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {rec.message}
                </p>
                <Link
                  href={rec.actionHref}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] hover:underline"
                >
                  {rec.actionLabel}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* Integrated Learning Progress (strictly separate from Exam Accuracy) */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-400" />
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                Lesson &amp; Curriculum Progress
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Tracked separately from examination accuracy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xl font-extrabold text-[#0B1F3A] dark:text-white">
                {learningIntegration.lessonsCompleted}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Lessons Completed</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xl font-extrabold text-[#0B1F3A] dark:text-white">
                {learningIntegration.lessonsRemaining}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Lessons Remaining</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 col-span-2 sm:col-span-1">
              <p className="text-xl font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                {learningIntegration.chaptersCompleted} /{" "}
                {learningIntegration.totalPublishedChapters}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Chapters Complete</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>Pathway Lesson Completion</span>
              <span>{learningIntegration.pathwayProgressPercent}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D4ED8] dark:bg-blue-500"
                style={{
                  width: `${learningIntegration.pathwayProgressPercent}%`,
                }}
              />
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recent Learning Activity
            </h3>
            {learningIntegration.recentActivity.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No lessons accessed in this pathway yet.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                {learningIntegration.recentActivity.map((act) => (
                  <Link
                    key={act.lessonId}
                    href={`/pathways/${
                      report.pathway?.slug ?? profile.learning_pathway
                    }/lessons/${act.lessonId}`}
                    className="p-3 flex items-center justify-between gap-2 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                        {act.lessonTitle}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">{act.subjectTitle}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-cyan-300 shrink-0">
                      {act.status === "completed" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Award className="h-3.5 w-3.5" />
                      )}
                      {act.status === "completed" ? "Done" : "In Progress"}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
