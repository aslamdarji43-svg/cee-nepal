"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  HelpCircle,
  Lock,
  Sparkles,
  Trophy,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import {
  recordQotdViewAction,
  submitQotdAnswerAction,
} from "@/app/dashboard/qotd/actions";
import { triggerCeeAiAssistant } from "@/lib/ai/trigger";
import type {
  DailyQuestionRecord,
  DailyQuestionSolutionRecord,
  OptionLabel,
  QotdPublicStats,
  QotdWeeklyRankingRow,
} from "@/types/database";

export interface QotdSubmissionLite {
  daily_question_id: string;
  selected_label: OptionLabel;
  is_correct: boolean;
  points_awarded: number;
  response_seconds: number;
  submitted_at: string;
}

export interface PastQotdItem {
  question: DailyQuestionRecord;
  solution: DailyQuestionSolutionRecord | null;
  submission: QotdSubmissionLite | null;
  subjectName: string | null;
  stats: QotdPublicStats | null;
}

interface QotdClientProps {
  pathways: { id: string; slug: string; short_title: string }[];
  selectedPathwayId: string;
  serverNowIso: string;
  todayQuestion: DailyQuestionRecord | null;
  todaySubjectName: string | null;
  todaySubmission: QotdSubmissionLite | null;
  todaySolution: DailyQuestionSolutionRecord | null;
  todayStats: QotdPublicStats | null;
  weeklyRankings: QotdWeeklyRankingRow[];
  pastItems: PastQotdItem[];
}

export function QotdClient({
  pathways,
  selectedPathwayId,
  serverNowIso,
  todayQuestion,
  todaySubjectName,
  todaySubmission,
  todaySolution,
  todayStats,
  weeklyRankings,
  pastItems,
}: QotdClientProps) {
  const router = useRouter();
  const [pickedLabel, setPickedLabel] = useState<OptionLabel | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const draftLabel = todaySubmission?.selected_label ?? pickedLabel;

  useEffect(() => {
    if (todayQuestion?.id && !todaySubmission) {
      void recordQotdViewAction(todayQuestion.id);
    }
  }, [todayQuestion?.id, todaySubmission]);

  const isClosed = Boolean(
    todayQuestion &&
      Date.parse(todayQuestion.closes_at) <= Date.parse(serverNowIso)
  );

  function handleSubmit() {
    if (!todayQuestion || !draftLabel) {
      setFeedback("Please select one option (A, B, C, or D) first.");
      return;
    }
    setFeedback(null);
    startTransition(async () => {
      const res = await submitQotdAnswerAction(todayQuestion.id, draftLabel);
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to submit answer.");
      } else {
        setFeedback(
          "Answer locked in! Your correctness and detailed solution will automatically unlock after 11:59 PM NPT."
        );
        router.refresh();
      }
    });
  }

  const options: { label: OptionLabel; text: string }[] = todayQuestion
    ? [
        { label: "A", text: todayQuestion.option_a },
        { label: "B", text: todayQuestion.option_b },
        { label: "C", text: todayQuestion.option_c },
        { label: "D", text: todayQuestion.option_d },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200 flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-300" />
            Daily Challenge • Asia/Kathmandu Schedule
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Question of the Day
          </h1>
          <p className="text-sm text-slate-200 mt-1 max-w-2xl">
            One syllabus-matched challenge published daily at 12:00 AM NPT per pathway. Submit once before 11:59 PM NPT; official answers & fastest solvers reveal immediately on close.
          </p>
        </div>

        {/* Pathway Selector */}
        <div className="flex flex-wrap gap-1.5 shrink-0">
          {pathways.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => router.push(`/dashboard/qotd?pathway=${p.slug}`)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                p.id === selectedPathwayId
                  ? "bg-white text-[#0B1F3A] shadow-sm"
                  : "bg-white/10 text-blue-100 hover:bg-white/20"
              }`}
            >
              {p.short_title}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Question Card */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-5">
            {!todayQuestion ? (
              <div className="py-10 text-center space-y-2">
                <HelpCircle className="h-9 w-9 text-slate-400 mx-auto" />
                <p className="font-bold text-slate-800 dark:text-white">
                  No daily question published yet for today
                </p>
                <p className="text-xs text-slate-500">
                  Check the past solved archive below or switch pathways.
                </p>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0B1F3A] text-white px-2.5 py-1 font-bold">
                      <Calendar className="h-3 w-3" />
                      {todayQuestion.scheduled_date} (NPT)
                    </span>
                    {todaySubjectName && (
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 px-2.5 py-1 font-semibold">
                        {todaySubjectName}
                      </span>
                    )}
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-semibold capitalize text-slate-700 dark:text-slate-300">
                      {todayQuestion.difficulty}
                    </span>
                    <span className="rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 px-2.5 py-1 font-bold">
                      +{todayQuestion.points_reward} pts
                    </span>
                  </div>

                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {isClosed ? "Closed" : "Closes 11:59 PM NPT"}
                  </span>
                </div>

                <div className="text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                  <MathText text={todayQuestion.question_text} />
                </div>

                {todayQuestion.image_url && (
                  <img
                    src={todayQuestion.image_url}
                    alt="Question diagram"
                    className="max-h-72 rounded-xl border border-slate-200 dark:border-slate-700 object-contain"
                  />
                )}

                <div className="space-y-2.5">
                  {options.map((opt) => {
                    const isSelected = draftLabel === opt.label;
                    const isLocked = Boolean(todaySubmission) || isClosed;
                    const showCorrectState = isClosed && todaySolution;
                    const isCorrectOption =
                      showCorrectState && todaySolution?.correct_label === opt.label;
                    const isWrongPick =
                      showCorrectState &&
                      todaySubmission?.selected_label === opt.label &&
                      todaySolution?.correct_label !== opt.label;

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={isLocked || pending}
                        onClick={() => setPickedLabel(opt.label)}
                        className={`w-full text-left rounded-xl border px-4 py-3 text-sm transition-all flex items-start gap-3 ${
                          isCorrectOption
                            ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
                            : isWrongPick
                            ? "border-red-400 bg-red-50 dark:bg-red-950/40"
                            : isSelected
                            ? "border-[#1D4ED8] bg-blue-50/70 dark:bg-blue-950/50 ring-2 ring-blue-500/20"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                        } ${isLocked ? "cursor-default" : "cursor-pointer"}`}
                      >
                        <span
                          className={`h-6 w-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            isCorrectOption
                              ? "bg-emerald-600 text-white"
                              : isWrongPick
                              ? "bg-red-600 text-white"
                              : isSelected
                              ? "bg-[#1D4ED8] text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span className="flex-1 text-slate-800 dark:text-slate-100">
                          <MathText text={opt.text} />
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Action / Answer Protection Box */}
                {!todaySubmission && !isClosed && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      You can switch options before submitting. Once submitted, your choice is final.
                    </p>
                    <button
                      type="button"
                      disabled={pending || !draftLabel}
                      onClick={handleSubmit}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {pending ? "Submitting..." : "Submit Final Answer"}
                    </button>
                  </div>
                )}

                {todaySubmission && !isClosed && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
                    <Lock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold">
                        Option {todaySubmission.selected_label} submitted in{" "}
                        {todaySubmission.response_seconds}s
                      </p>
                      <p className="mt-0.5">
                        To keep today&rsquo;s daily competition fair, the official answer key and explanation stay hidden until the question closes at 11:59 PM NPT.
                      </p>
                    </div>
                  </div>
                )}

                {isClosed && todaySolution && (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 space-y-2 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Official Correct Answer: Option {todaySolution.correct_label}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          href="/dashboard/community?category=daily_question"
                          className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300"
                        >
                          Discuss in Community →
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            triggerCeeAiAssistant({
                              mode: "academic",
                              prompt: `Explain this Question of the Day and why option ${todaySolution.correct_label} is right:\n\n${todayQuestion.question_text}\nA) ${todayQuestion.option_a}\nB) ${todayQuestion.option_b}\nC) ${todayQuestion.option_c}\nD) ${todayQuestion.option_d}`,
                              contextRef: `qotd:${todayQuestion.id}`,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-800 px-2.5 py-1 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Explain this question
                        </button>
                      </div>
                    </div>
                    {todaySolution.explanation && (
                      <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <MathText text={todaySolution.explanation} />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          {/* Past Questions Archive (Always Closed & Safe to Review) */}
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
              Past Daily Questions & Explanations
            </h2>
            {pastItems.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-xs text-slate-500">
                Closed daily questions from previous days will appear here automatically once their 11:59 PM NPT window closes.
              </div>
            ) : (
              pastItems.map(({ question, solution, submission, subjectName, stats }) => (
                <div
                  key={question.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-[#0B1F3A] dark:text-white">
                        {question.scheduled_date}
                      </span>
                      {subjectName && (
                        <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-slate-600 dark:text-slate-300">
                          {subjectName}
                        </span>
                      )}
                    </div>
                    {submission ? (
                      <span
                        className={`inline-flex items-center gap-1 font-bold ${
                          submission.is_correct ? "text-emerald-600" : "text-red-600"
                        }`}
                      >
                        {submission.is_correct ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Your pick: {submission.selected_label} ({submission.response_seconds}s)
                      </span>
                    ) : (
                      <span className="text-slate-400">Missed</span>
                    )}
                  </div>

                  <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    <MathText text={question.question_text} />
                  </div>

                  {solution && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 text-xs space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-700 dark:text-emerald-300">
                          Correct Answer: {solution.correct_label}
                        </span>
                        {stats && (
                          <span className="text-slate-500 dark:text-slate-400">
                            {stats.correctCount ?? 0}/{stats.totalSubmissions} solved correctly
                          </span>
                        )}
                      </div>
                      {solution.explanation && (
                        <div className="text-slate-600 dark:text-slate-300">
                          <MathText text={solution.explanation} />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Live Stats + Fastest Correct + Weekly QOTD Leaderboard */}
        <div className="space-y-5">
          {todayStats && todayQuestion && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1D4ED8]" />
                Today&rsquo;s Participation
              </h3>
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Submissions</p>
                  <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                    {todayStats.totalSubmissions}
                  </p>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800 p-3">
                  <p className="text-xs text-slate-500 dark:text-slate-400">Participation</p>
                  <p className="text-lg font-extrabold text-[#1D4ED8] dark:text-blue-400">
                    {todayStats.participationPercent}%
                  </p>
                </div>
              </div>

              {todayStats.closed ? (
                <>
                  <div className="grid grid-cols-2 gap-3 text-center text-xs pt-1">
                    <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 p-2.5 text-emerald-800 dark:text-emerald-300 font-bold">
                      Correct: {todayStats.correctCount ?? 0}
                    </div>
                    <div className="rounded-xl bg-red-50 dark:bg-red-950/40 p-2.5 text-red-800 dark:text-red-300 font-bold">
                      Incorrect: {todayStats.incorrectCount ?? 0}
                    </div>
                  </div>
                  {todayStats.fastestCorrect.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-400">
                        Fastest Correct Solvers
                      </p>
                      {todayStats.fastestCorrect.map((f, idx) => (
                        <div
                          key={`${f.display_handle}-${idx}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {idx + 1}. {f.display_handle}
                          </span>
                          <span className="font-bold text-[#1D4ED8] dark:text-blue-400">
                            {f.response_seconds}s
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Correct/incorrect breakdown & fastest solvers appear once today&rsquo;s QOTD closes at 11:59 PM NPT.
                </p>
              )}
            </div>
          )}

          {/* Weekly QOTD Rankings */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              Weekly QOTD Rankings
            </h3>
            {weeklyRankings.length === 0 ? (
              <p className="text-xs text-slate-500">
                Solve daily questions this week to claim a spot here.
              </p>
            ) : (
              <div className="space-y-2">
                {weeklyRankings.slice(0, 10).map((row) => (
                  <div
                    key={row.user_id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-extrabold text-[#0B1F3A] dark:text-white w-5">
                        #{row.rank}
                      </span>
                      <AvatarBadge
                        fullName={row.display_handle}
                        avatarUrl={row.avatar_url}
                        size="sm"
                      />
                      <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {row.display_handle}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-[#1D4ED8] dark:text-blue-400">
                        {row.total_points} pts
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {row.attempts}d • ~{row.avg_response_seconds}s
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
