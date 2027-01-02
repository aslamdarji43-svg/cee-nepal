import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  MinusCircle,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadAttemptResults } from "@/lib/exams/repository";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { classifyQuestionSourceBadge } from "@/lib/exams/scoring";
import { MathText } from "@/components/math/MathText";
import { QuestionBookmarkButton } from "@/components/practice/QuestionBookmarkButton";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import { MistakeTagQuickAction } from "@/components/learning/MistakeTagQuickAction";
import { ReportContentErrorButton } from "@/components/ui/ReportContentErrorButton";
import { OutcomeDoughnutChart } from "@/components/ui/VisualPrimitives";
import type {
  AttemptPercentileReport,
  MistakeErrorCategory,
} from "@/types/database";

export const metadata = {
  title: "Exam Result & Explanations",
};

function formatTimeTaken(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins} min ${secs} sec`;
}

export default async function AttemptResultDetailPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const [{ userId, profile }, { attemptId }] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/results"),
    params,
  ]);

  const [payload, curriculum] = await Promise.all([
    loadAttemptResults(attemptId, userId),
    loadCurriculumDataset(userId),
  ]);
  if (!payload) {
    notFound();
  }

  if (payload.attempt.status === "in_progress") {
    redirect(`/dashboard/practice/attempt/${payload.attempt.id}`);
  }

  const { attempt, questions, subjectBreakdown, chapterBreakdown } = payload;

  const pathwaySlug =
    curriculum.pathways.find((p) => p.id === attempt.pathway_id)?.slug ??
    profile.learning_pathway;
  const lessonByTopic = new Map<string, string>();
  for (const l of curriculum.lessons) {
    if (!lessonByTopic.has(l.topic_id)) {
      lessonByTopic.set(l.topic_id, l.id);
    }
  }
  const lessonHrefByChapter = new Map<string, { lessonId: string; title: string }>();
  for (const t of curriculum.topics) {
    if (lessonHrefByChapter.has(t.chapter_id)) continue;
    const lId = lessonByTopic.get(t.id);
    if (lId) {
      const lessonObj = curriculum.lessons.find((l) => l.id === lId);
      lessonHrefByChapter.set(t.chapter_id, {
        lessonId: lId,
        title: lessonObj?.title ?? "Lesson",
      });
    }
  }

  const weakChapterIds = chapterBreakdown
    .filter((c) => c.incorrectCount > 0 || c.accuracyPercent < 70)
    .map((c) => c.id);
  const firstWeakLesson =
    weakChapterIds
      .map((cId) => lessonHrefByChapter.get(cId))
      .find(Boolean) ?? null;

  const supabase = await createServerSupabaseClient();
  const qIds = questions.map((q) => q.questionId);
  const [bookmarkRes, mistakeRes, percentileRes] = supabase
    ? await Promise.all([
        qIds.length > 0
          ? supabase
              .from("question_bookmarks")
              .select("question_id")
              .eq("user_id", userId)
              .in("question_id", qIds)
          : Promise.resolve({ data: [] }),
        qIds.length > 0
          ? supabase
              .from("mistake_notebook_entries")
              .select("question_id, error_category")
              .eq("user_id", userId)
              .in("question_id", qIds)
          : Promise.resolve({ data: [] }),
        supabase.rpc("get_attempt_percentile", {
          p_attempt_id: attempt.id,
        }),
      ])
    : [{ data: [] }, { data: [] }, { data: null }];

  const bookmarkedIds = new Set(
    (bookmarkRes.data ?? []).map((b) => b.question_id as string)
  );
  const mistakeCategoryMap = new Map(
    (
      (mistakeRes.data ?? []) as Array<{
        question_id: string;
        error_category: MistakeErrorCategory;
      }>
    ).map((m) => [m.question_id, m.error_category])
  );
  const percentileReport =
    percentileRes.data && typeof percentileRes.data === "object"
      ? (percentileRes.data as AttemptPercentileReport)
      : null;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/results"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Test History
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <ContextualAiButton
            label="Analyze my mistakes"
            mode="academic"
            prompt={`Analyze my mistakes from "${attempt.title}" (${attempt.correct_count}/${attempt.total_questions} correct, ${attempt.accuracy_percent}% accuracy). Here are up to 5 questions I got wrong or skipped:\n${questions
              .filter((q) => q.isCorrect !== true)
              .slice(0, 5)
              .map(
                (q, idx) =>
                  `${idx + 1}. ${q.questionText} (My answer: ${q.selectedLabel ?? "Skipped"}, Correct: ${q.correctLabel})`
              )
              .join("\n")}\nGive me targeted concept fixes and a short revision checklist.`}
            contextRef={`attempt:${attempt.id}`}
          />
          <Link
            href="/dashboard/mistakes"
            className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50"
          >
            Mistake Notebook
          </Link>
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center rounded-xl bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white hover:bg-[#123058]"
          >
            Take Another Test
          </Link>
        </div>
      </div>

      {/* Summary Scorecard */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <Clock className="h-3.5 w-3.5" />
              {attempt.status === "expired"
                ? "Auto-Finalized on Expiry"
                : "Submitted"}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold mt-3">
              {attempt.title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 mt-1">
              Scoring rule: +{attempt.marks_per_correct} correct • -
              {attempt.negative_marks_per_wrong} wrong • 0 unanswered
            </p>
          </div>

          <div className="rounded-xl bg-white/10 border border-white/15 px-5 py-4 text-right">
            <p className="text-xs font-semibold text-emerald-200 uppercase">
              Marks Obtained
            </p>
            <p className="font-display text-3xl font-bold text-white tabular-nums">
              {attempt.marks_obtained}{" "}
              <span className="text-base font-semibold text-slate-200">
                / {attempt.max_marks}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="rounded-lg bg-white/10 p-3.5">
            <p className="text-xl font-bold tabular-nums">{attempt.total_questions}</p>
            <p className="text-xs text-slate-200">Total Questions</p>
          </div>
          <div className="rounded-lg bg-emerald-500/20 border border-emerald-400/30 p-3.5">
            <p className="text-xl font-bold text-emerald-200 tabular-nums">
              {attempt.correct_count}
            </p>
            <p className="text-xs text-emerald-100">Correct</p>
          </div>
          <div className="rounded-lg bg-red-500/20 border border-red-400/30 p-3.5">
            <p className="text-xl font-bold text-red-200 tabular-nums">
              {attempt.incorrect_count}
            </p>
            <p className="text-xs text-red-100">Incorrect</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3.5">
            <p className="text-xl font-bold tabular-nums">{attempt.unanswered_count}</p>
            <p className="text-xs text-slate-200">Unanswered</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3.5">
            <p className="text-xl font-bold tabular-nums">{attempt.accuracy_percent}%</p>
            <p className="text-xs text-slate-200">Accuracy</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3.5">
            <p className="text-base font-bold tabular-nums">
              {formatTimeTaken(attempt.time_taken_seconds)}
            </p>
            <p className="text-xs text-slate-200">Time Taken</p>
          </div>
        </div>
      </section>

      {/* Real Cohort Percentile Benchmarking */}
      {percentileReport?.available && (
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Estimated Percentile
            </p>
            <p className="text-2xl font-extrabold text-[#1D4ED8] dark:text-blue-400">
              {percentileReport.percentile ?? 100}%ile
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Cohort Rank
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
              #{percentileReport.rankPosition ?? 1}{" "}
              <span className="text-xs font-semibold text-slate-500">
                / {percentileReport.totalParticipants ?? 1}
              </span>
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Peer Average Score
            </p>
            <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
              {percentileReport.averageScorePercent ?? 0}%
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase text-slate-500 dark:text-slate-400">
              Top Platform Score
            </p>
            <p className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {percentileReport.topScorePercent ?? 0}%
            </p>
          </div>
        </section>
      )}

      {/* Visual Attempt Outcome Doughnut & Connected Workflow */}
      <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7">
            <OutcomeDoughnutChart
              correct={attempt.correct_count}
              incorrect={attempt.incorrect_count}
              unanswered={attempt.unanswered_count}
              size={112}
              centerTitle={`${attempt.accuracy_percent}%`}
              centerSubtitle="Accuracy"
            />
          </div>
          <div className="md:col-span-5 flex flex-col gap-2 text-xs">
            <p className="font-bold text-[#0F294A] dark:text-white text-sm">
              {attempt.incorrect_count > 0
                ? `${attempt.incorrect_count} Incorrect Answer${
                    attempt.incorrect_count === 1 ? "" : "s"
                  } Saved to Mistake Notebook`
                : "Clean Accuracy Sheet — Zero Incorrect Answers"}
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Average pace:{" "}
              <strong>
                {attempt.total_questions > 0
                  ? Math.round(attempt.time_taken_seconds / attempt.total_questions)
                  : 0}
                s / question
              </strong>
              . Follow the connected workflow below to revise weak lessons, schedule D1 flashcards, and retest.
            </p>
          </div>
        </div>

        {/* Connected LEARN -> PRACTICE -> ANALYSE -> REVISE -> RETEST Strip */}
        <div className="pt-4 border-t border-[#ECEAE4] dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
            <span className="rounded bg-emerald-50 dark:bg-emerald-950/50 text-[#155742] dark:text-emerald-300 px-2 py-0.5">
              1. Practice ✓
            </span>
            <span>→</span>
            <span className="rounded bg-emerald-50 dark:bg-emerald-950/50 text-[#155742] dark:text-emerald-300 px-2 py-0.5">
              2. Analyse ✓
            </span>
            <span>→</span>
            <span className="rounded bg-[#EEF3F9] dark:bg-slate-800 text-[#0F294A] dark:text-white px-2 py-0.5">
              3. Revise &amp; Retest
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {firstWeakLesson && (
              <Link
                href={`/pathways/${pathwaySlug}/lessons/${firstWeakLesson.lessonId}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-1.5 font-semibold text-[#0F294A] dark:text-white hover:border-[#1B6B52]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#1B6B52]" />
                Review Lesson
              </Link>
            )}
            <Link
              href="/dashboard/revision"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-1.5 font-semibold text-[#0F294A] dark:text-white hover:border-[#1B6B52]"
            >
              D1–D30 Revision
            </Link>
            {attempt.incorrect_count > 0 && (
              <Link
                href="/dashboard/mistakes"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-1.5 font-semibold text-white hover:opacity-95"
              >
                Fix Mistakes
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
            {weakChapterIds.length > 0 && (
              <Link
                href={`/dashboard/practice?chapterIds=${weakChapterIds.slice(0, 4).join(",")}&preset=multi_chapter`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] px-3 py-1.5 font-semibold text-white hover:bg-[#155742]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retest Weak Chapters
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Subject-wise & Chapter-wise Breakdown */}
      {(subjectBreakdown.length > 0 || chapterBreakdown.length > 0) && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {subjectBreakdown.length > 0 && (
            <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 shadow-xs space-y-3">
              <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                Subject-Wise Breakdown
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {subjectBreakdown.map((item) => (
                  <div key={item.id} className="py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-[#0B1F3A] dark:text-white">{item.title}</p>
                        <p className="text-slate-500 dark:text-slate-400">
                          {item.correctCount} right • {item.incorrectCount} wrong
                          • {item.unansweredCount} skipped
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                          {item.accuracyPercent}%
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">{item.marksSum} marks</p>
                      </div>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1B6B52] dark:bg-emerald-400"
                        style={{ width: `${Math.min(100, Math.max(0, item.accuracyPercent))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {chapterBreakdown.length > 0 && (
            <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-3">
              <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                Chapter-Wise Breakdown
              </h2>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {chapterBreakdown.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="font-bold text-[#0B1F3A] dark:text-white">{item.title}</p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {item.correctCount}/{item.totalQuestions} correct
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                        {item.accuracyPercent}%
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">{item.marksSum} marks</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Answer Key & Explanations Review */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0B1F3A] dark:text-white">
          Question Review &amp; Explanations ({questions.length})
        </h2>

        <div className="space-y-4">
          {questions.map((q, idx) => {
            const isCorrect = q.isCorrect === true;
            const isIncorrect = q.isCorrect === false;
            const sourceBadge = classifyQuestionSourceBadge({
              source: q.source,
              sourceYear: q.sourceYear,
              isVerified: q.isVerified,
              questionStyle: q.questionStyle,
            });

            return (
              <article
                key={q.questionId}
                className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                      Question {idx + 1}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                        sourceBadge.kind === "official_pyq"
                          ? "bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300"
                          : sourceBadge.kind === "adapted_pyq"
                            ? "bg-violet-50 dark:bg-violet-950/60 border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300"
                            : sourceBadge.kind === "verified_model"
                              ? "bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300"
                              : "bg-amber-50 dark:bg-amber-950/60 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      {sourceBadge.label}
                    </span>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correct (+{q.marksAwarded})
                      </span>
                    ) : isIncorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 px-2.5 py-0.5 text-xs font-bold text-red-700 dark:text-red-300">
                        <XCircle className="h-3.5 w-3.5" />
                        Incorrect ({q.marksAwarded})
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:text-slate-300">
                        <MinusCircle className="h-3.5 w-3.5" />
                        Unanswered (0)
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      Your answer:{" "}
                      <strong className="text-[#0B1F3A] dark:text-white">
                        {q.selectedLabel ?? "None"}
                      </strong>{" "}
                      • Correct answer:{" "}
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {q.correctLabel}
                      </strong>
                    </span>
                    <QuestionBookmarkButton
                      questionId={q.questionId}
                      initialBookmarked={bookmarkedIds.has(q.questionId)}
                    />
                    {isIncorrect && (
                      <MistakeTagQuickAction
                        questionId={q.questionId}
                        initialCategory={
                          mistakeCategoryMap.get(q.questionId) ?? "uncategorized"
                        }
                      />
                    )}
                    <ContextualAiButton
                      label="Explain this question"
                      mode="academic"
                      prompt={`Explain this MCQ step by step and why option ${q.correctLabel} is correct (and why my pick "${q.selectedLabel ?? "Unanswered"}" differs):\n\nQuestion: ${q.questionText}\n${q.options.map((o) => `${o.optionLabel}) ${o.optionText}`).join("\n")}`}
                      contextRef={`question:${q.questionId}`}
                    />
                    <ReportContentErrorButton
                      resourceLabel={`MCQ #${idx + 1} (${sourceBadge.label})`}
                      contextRef={`question:${q.questionId}`}
                    />
                  </div>
                </div>

                <div className="text-sm sm:text-base font-medium text-[#0B1F3A] dark:text-white leading-relaxed">
                  <MathText text={q.questionText} />
                </div>

                {q.imageUrl && (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={q.imageUrl}
                      alt={`Diagram for question ${idx + 1}`}
                      className="max-h-60 mx-auto object-contain"
                    />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isRightOpt = opt.optionLabel === q.correctLabel;
                    const isPickedWrong =
                      opt.optionLabel === q.selectedLabel && !isRightOpt;
                    const perOptWhy = q.optionExplanations?.[opt.optionLabel]?.trim();

                    return (
                      <div
                        key={opt.id}
                        className={`rounded-xl border p-3 text-sm space-y-1.5 ${
                          isRightOpt
                            ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100"
                            : isPickedWrong
                            ? "border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-950 dark:text-red-100"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <span className="font-extrabold shrink-0">
                            {opt.optionLabel}.
                          </span>
                          <MathText text={opt.optionText} />
                        </div>
                        {perOptWhy && (
                          <p className="pl-5 text-xs opacity-90 leading-relaxed">
                            <strong>
                              {isRightOpt ? "Why correct: " : "Why ruled out: "}
                            </strong>
                            <MathText text={perOptWhy} />
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white">
                      <HelpCircle className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-400" />
                      <span>Explanation &amp; Option Analysis</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {q.matchedNoteHref && (
                        <Link
                          href={q.matchedNoteHref}
                          className={`rounded-lg px-2.5 py-1 text-[11px] font-bold hover:underline border ${
                            isIncorrect
                              ? "border-[#1D4ED8] bg-[#1D4ED8] text-white"
                              : "border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-[#1D4ED8] dark:text-blue-300"
                          }`}
                        >
                          Read Note: {q.matchedNoteTitle ?? "Matching Section"} →
                        </Link>
                      )}
                      {q.chapterId && lessonHrefByChapter.get(q.chapterId) && (
                        <Link
                          href={`/pathways/${pathwaySlug}/lessons/${lessonHrefByChapter.get(q.chapterId)!.lessonId}`}
                          className="rounded-lg border border-emerald-200 dark:border-emerald-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-[#155742] dark:text-emerald-300 hover:underline"
                        >
                          Revise Lesson →
                        </Link>
                      )}
                      {q.chapterSlug && (
                        <>
                          <Link
                            href={`/dashboard/notes/${q.chapterSlug}`}
                            className="rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-[#0F294A] dark:text-cyan-300 hover:underline"
                          >
                            Smart Notes →
                          </Link>
                          <Link
                            href={`/dashboard/notes/${q.chapterSlug}?tab=mind_map`}
                            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-[#155742] dark:text-emerald-300 hover:underline"
                          >
                            Mind Map &amp; Diagrams →
                          </Link>
                          <Link
                            href={`/dashboard/notes/${q.chapterSlug}?tab=formula_sheet`}
                            className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
                          >
                            Formula Sheet →
                          </Link>
                        </>
                      )}
                      {q.chapterId && (
                        <Link
                          href={`/dashboard/practice?chapterId=${q.chapterId}`}
                          className="rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-2.5 py-1 text-[11px] font-bold text-white hover:opacity-90"
                        >
                          Practice Similar Qs →
                        </Link>
                      )}
                    </div>
                  </div>
                  {isIncorrect && q.selectedLabel && (
                    <p className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                      Distractor Note: You picked option <strong>{q.selectedLabel}</strong>, which is ruled out below in favor of option <strong>{q.correctLabel}</strong>.
                    </p>
                  )}
                  <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    <MathText
                      text={
                        q.explanation ||
                        "No detailed explanation provided for this question."
                      }
                    />
                  </div>
                  {(sourceBadge.kind === "official_pyq" ||
                    sourceBadge.kind === "adapted_pyq") && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                      Key Transparency: Recall-based entrance compilation from {sourceBadge.label}; report any key discrepancy via the error flag above.
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
