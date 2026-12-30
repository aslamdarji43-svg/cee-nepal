"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Loader2,
  Send,
  Wifi,
  WifiOff,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { QuestionBookmarkButton } from "@/components/practice/QuestionBookmarkButton";
import { DifficultyBars } from "@/components/ui/VisualPrimitives";
import { finalizeExamAttemptAction } from "@/app/dashboard/practice/actions";
import {
  classifyQuestionSourceBadge,
  detectOmrMarkingIssues,
} from "@/lib/exams/scoring";
import type {
  ExamAttemptRecord,
  OptionLabel,
  SanitizedExamQuestion,
} from "@/types/database";

interface ExamRoomClientProps {
  attempt: ExamAttemptRecord;
  initialQuestions: SanitizedExamQuestion[];
  initialBookmarkedIds?: string[];
  serverNowIso: string;
  initialViewMode?: "cbt" | "omr";
}

function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(clamped / 3600);
  const mins = Math.floor((clamped % 3600) / 60);
  const secs = clamped % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(
      2,
      "0"
    )}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamRoomClient({
  attempt,
  initialQuestions,
  initialBookmarkedIds = [],
  serverNowIso,
  initialViewMode = "cbt",
}: ExamRoomClientProps) {
  const router = useRouter();
  const [questions, setQuestions] =
    useState<SanitizedExamQuestion[]>(initialQuestions);
  const [bookmarkedSet, setBookmarkedSet] = useState<Set<string>>(
    () => new Set(initialBookmarkedIds)
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"cbt" | "omr">(initialViewMode);
  const [strictOmrLock, setStrictOmrLock] = useState<boolean>(initialViewMode === "omr");
  const [omrWarning, setOmrWarning] = useState<string | null>(null);
  const [doubleBubbleByQId, setDoubleBubbleByQId] = useState<Record<string, number>>({});
  const [overwriteByQId, setOverwriteByQId] = useState<Record<string, number>>({});
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const expiresMs = useMemo(
    () => new Date(attempt.expires_at).getTime(),
    [attempt.expires_at]
  );
  const serverNowMs = useMemo(
    () => new Date(serverNowIso).getTime(),
    [serverNowIso]
  );

  const [secondsLeft, setSecondsLeft] = useState<number>(() =>
    Math.max(0, Math.floor((expiresMs - serverNowMs) / 1000))
  );

  const clockOffsetMsRef = useRef<number>(0);
  const submittedOnceRef = useRef(false);

  const handleFinalize = useCallback(async () => {
    if (submittedOnceRef.current) return;
    submittedOnceRef.current = true;
    setSubmitting(true);
    setSaveError(null);

    const res = await finalizeExamAttemptAction(attempt.id);
    if (res.redirectTo) {
      router.push(res.redirectTo);
      router.refresh();
      return;
    }

    submittedOnceRef.current = false;
    setSubmitting(false);
    setSaveError(res.error ?? "Could not submit examination. Please retry.");
  }, [attempt.id, router]);

  useEffect(() => {
    clockOffsetMsRef.current = serverNowMs - Date.now();
    const timer = window.setInterval(() => {
      const serverNowApprox = Date.now() + clockOffsetMsRef.current;
      const remaining = Math.max(0, Math.floor((expiresMs - serverNowApprox) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(timer);
        void handleFinalize();
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [expiresMs, serverNowMs, handleFinalize]);

  async function persistAnswerUpdate(
    questionId: string,
    payload: {
      selectedLabel?: OptionLabel | null;
      markedForReview?: boolean;
    }
  ) {
    setSaveState("saving");
    setSaveError(null);

    try {
      const response = await fetch(
        `/api/practice/attempt/${attempt.id}/answer`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ questionId, ...payload }),
        }
      );

      const data = await response.json();
      if (!response.ok) {
        if (data?.finalized) {
          router.push(`/dashboard/results/${attempt.id}`);
          return;
        }
        setSaveState("error");
        setSaveError(data?.error ?? "Autosave failed. Check your connection.");
        return;
      }

      setSaveState("saved");
    } catch {
      setSaveState("error");
      setSaveError("Network interruption — your latest selection may not be saved.");
    }
  }

  function handleBubbleForIndex(rowIndex: number, label: OptionLabel) {
    const targetQ = questions[rowIndex];
    if (!targetQ || submitting) return;

    setOmrWarning(null);
    if (
      viewMode === "omr" &&
      targetQ.selectedLabel &&
      targetQ.selectedLabel !== label
    ) {
      if (strictOmrLock) {
        setDoubleBubbleByQId((prev) => ({
          ...prev,
          [targetQ.questionId]: (prev[targetQ.questionId] ?? 0) + 1,
        }));
        setOmrWarning(
          `OMR Double-Bubble Warning on Q${rowIndex + 1}: You already darkened (${targetQ.selectedLabel}). Tap "Clear Answer" first before re-bubbling, or disable Strict Lock.`
        );
        setCurrentIndex(rowIndex);
        return;
      }
      setOverwriteByQId((prev) => ({
        ...prev,
        [targetQ.questionId]: (prev[targetQ.questionId] ?? 0) + 1,
      }));
    }

    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === rowIndex ? { ...q, selectedLabel: label } : q
      )
    );
    setCurrentIndex(rowIndex);
    void persistAnswerUpdate(targetQ.questionId, { selectedLabel: label });
  }

  function handleSelectOption(label: OptionLabel) {
    handleBubbleForIndex(currentIndex, label);
  }

  function handleClearAnswer() {
    const activeQ = questions[currentIndex];
    if (!activeQ || submitting || !activeQ.selectedLabel) return;

    setOmrWarning(null);
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === currentIndex ? { ...q, selectedLabel: null } : q
      )
    );
    void persistAnswerUpdate(activeQ.questionId, { selectedLabel: null });
  }

  function handleToggleReview() {
    const activeQ = questions[currentIndex];
    if (!activeQ || submitting) return;

    const nextFlag = !activeQ.markedForReview;
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === currentIndex ? { ...q, markedForReview: nextFlag } : q
      )
    );
    void persistAnswerUpdate(activeQ.questionId, { markedForReview: nextFlag });
  }

  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((q) => q.selectedLabel !== null).length;
  const unansweredCount = questions.length - answeredCount;
  const reviewCount = questions.filter((q) => q.markedForReview).length;

  const omrAudit = useMemo(
    () =>
      detectOmrMarkingIssues(
        questions.map((q, idx) => ({
          questionNumber: idx + 1,
          selectedLabel: q.selectedLabel,
          doubleBubbleAttempts: doubleBubbleByQId[q.questionId] ?? 0,
          overwriteCount: overwriteByQId[q.questionId] ?? 0,
        }))
      ),
    [questions, doubleBubbleByQId, overwriteByQId]
  );

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center">
        <p className="text-sm text-slate-600">
          No questions found for this examination attempt.
        </p>
      </div>
    );
  }

  const isLowTime = secondsLeft <= 60;

  return (
    <div className="space-y-5">
      {/* Focused RapidHunt-Style CBT Examination Header */}
      <header className="rounded-xl bg-[#0B1D35] border border-[#1B3A63] text-white shadow-sm overflow-hidden">
        <div className="px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 border-b border-white/10">
          <div className="space-y-0.5 min-w-0">
            <h1 className="font-display text-base sm:text-lg font-extrabold truncate">
              {attempt.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-300">
              <span>
                Marking: +{attempt.marks_per_correct} / −{attempt.negative_marks_per_wrong}
              </span>
              <span className="inline-flex items-center gap-1">
                {saveState === "error" ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-rose-300" />
                    <span className="text-rose-200">Autosave warning</span>
                  </>
                ) : saveState === "saving" ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-300" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-emerald-300" />
                    <span>{saveState === "saved" ? "Saved" : "Autosave Ready"}</span>
                  </>
                )}
              </span>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm sm:text-base font-mono font-bold tabular-nums ${
              isLowTime
                ? "bg-rose-500/20 text-rose-200 border border-rose-400/50"
                : "bg-white/10 text-emerald-300 border border-white/15"
            }`}
            aria-label="Time remaining"
          >
            <Clock className="h-4 w-4 shrink-0" />
            <span>{formatCountdown(secondsLeft)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-white/10 p-1 border border-white/15">
              <button
                type="button"
                onClick={() => setViewMode("cbt")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "cbt"
                    ? "bg-white text-[#0B1D35]"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                CBT View
              </button>
              <button
                type="button"
                onClick={() => setViewMode("omr")}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  viewMode === "omr"
                    ? "bg-[#1B6B52] text-white"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                OMR Sheet
              </button>
            </div>

            <button
              type="button"
              disabled={submitting}
              onClick={() => setShowConfirmModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-4 py-2 text-xs sm:text-sm font-bold text-white disabled:opacity-60 transition-colors"
            >
              <Send className="h-3.5 w-3.5" />
              Finish
            </button>
          </div>
        </div>

        {/* Live Exam Hall Telemetry Strip */}
        <div className="px-4 sm:px-5 py-2.5 bg-[#0F294A] flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4 tabular-nums">
            <span className="text-slate-300">
              Questions: <strong className="text-white">{questions.length}</strong>
            </span>
            <span className="text-slate-300">
              Answered: <strong className="text-emerald-300">{answeredCount}</strong>
            </span>
            <span className="text-slate-300">
              Marked: <strong className="text-amber-300">{reviewCount}</strong>
            </span>
            <span className="text-slate-300">
              Skipped: <strong className="text-slate-200">{unansweredCount}</strong>
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-300 tabular-nums">
            {questions.length > 0
              ? `${Math.round((answeredCount / questions.length) * 100)}% completed`
              : "0% completed"}
          </span>
        </div>
      </header>

      {saveError && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs sm:text-sm text-amber-950 flex items-center gap-2"
        >
          <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {omrWarning && (
        <div
          role="alert"
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-4 py-3 text-xs sm:text-sm text-rose-900 dark:text-rose-200 flex items-center justify-between gap-3"
        >
          <span className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            {omrWarning}
          </span>
          <button
            type="button"
            onClick={() => setOmrWarning(null)}
            className="text-xs font-bold underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Question Area (Right on Desktop, First on Mobile) */}
        <section className="order-1 lg:order-2 lg:col-span-8 rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 sm:p-8 shadow-sm space-y-6">
          {/* Live Practice/Exam Progress Strip */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              <span>
                Answered:{" "}
                <strong className="text-[#0F294A] dark:text-white tabular-nums">
                  {answeredCount}/{questions.length}
                </strong>{" "}
                ({questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0}%)
              </span>
              <span className="tabular-nums">
                {reviewCount} marked &bull; {unansweredCount} remaining
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#ECEAE4] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1B6B52] dark:bg-emerald-400 transition-all duration-300"
                style={{
                  width: `${
                    questions.length > 0
                      ? Math.round((answeredCount / questions.length) * 100)
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#EAE7DF] dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-[#1B6B52] dark:text-emerald-300 tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <DifficultyBars difficulty={currentQuestion.difficulty} />
              {(() => {
                const badge = classifyQuestionSourceBadge({
                  source: currentQuestion.source,
                  sourceYear: currentQuestion.sourceYear,
                  isVerified: currentQuestion.isVerified,
                  questionStyle: currentQuestion.questionStyle,
                });
                const badgeStyle =
                  badge.kind === "official_pyq"
                    ? "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-200 dark:border-indigo-800"
                    : badge.kind === "adapted_pyq"
                    ? "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-200 dark:border-purple-800"
                    : badge.kind === "verified_model"
                    ? "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700"
                    : "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800";
                return (
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
                  >
                    {badge.label}
                  </span>
                );
              })()}
            </div>

            <div className="flex items-center gap-2">
              {currentQuestion.markedForReview && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                  <Flag className="h-3 w-3 fill-current" />
                  Marked for Review
                </span>
              )}
              <QuestionBookmarkButton
                key={currentQuestion.questionId}
                questionId={currentQuestion.questionId}
                initialBookmarked={bookmarkedSet.has(currentQuestion.questionId)}
                onToggleChange={(qId, next) => {
                  setBookmarkedSet((prev) => {
                    const copy = new Set(prev);
                    if (next) copy.add(qId);
                    else copy.delete(qId);
                    return copy;
                  });
                }}
              />
            </div>
          </div>

          {/* Question Stem + Optional Diagram */}
          <div className="space-y-4">
            <div className="text-base sm:text-lg font-medium text-[#0B1F3A] dark:text-white leading-relaxed">
              <MathText text={currentQuestion.questionText} />
            </div>

            {currentQuestion.imageUrl && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={currentQuestion.imageUrl}
                  alt={`Diagram for question ${currentIndex + 1}`}
                  className="max-h-72 mx-auto rounded-lg object-contain"
                />
              </div>
            )}
          </div>

          {/* 4 Answer Options */}
          <div className="space-y-3" role="radiogroup" aria-label="Answer options">
            {currentQuestion.options.map((opt) => {
              const isSelected = currentQuestion.selectedLabel === opt.optionLabel;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSelectOption(opt.optionLabel)}
                  className={`w-full text-left rounded-2xl border p-4 flex items-start gap-3.5 transition-all active:scale-[0.995] ${
                    isSelected
                      ? "border-[#1D4ED8] bg-blue-50/75 dark:bg-blue-950/50 ring-2 ring-blue-500/20"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-blue-300 dark:hover:border-cyan-500/50 hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span
                    className={`h-7 w-7 rounded-lg text-xs font-extrabold flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? "bg-[#1D4ED8] text-white"
                        : "bg-slate-100 dark:bg-slate-800 text-[#0B1F3A] dark:text-slate-200"
                    }`}
                  >
                    {opt.optionLabel}
                  </span>
                  <span className="text-sm sm:text-base text-slate-800 dark:text-slate-100 pt-0.5">
                    <MathText text={opt.optionText} />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Bottom Controls */}
          <div className="pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleReview}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  currentQuestion.markedForReview
                    ? "border-amber-300 bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-300"
                    : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {currentQuestion.markedForReview
                  ? "Unmark Review"
                  : "Mark for Review"}
              </button>

              <button
                type="button"
                disabled={!currentQuestion.selectedLabel}
                onClick={handleClearAnswer}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Answer
              </button>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <button
                type="button"
                disabled={currentIndex === questions.length - 1}
                onClick={() =>
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                }
                className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:opacity-95 disabled:opacity-40"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Left Question Navigation Palette OR OMR Bubble Sheet (Left on Desktop, Below Question on Mobile) */}
        <aside className="order-2 lg:order-1 lg:col-span-4 lg:sticky lg:top-6 rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 shadow-sm space-y-4">
          {viewMode === "omr" ? (
            <>
              <div className="flex items-center justify-between border-b border-[#EAE7DF] dark:border-slate-800 pb-3">
                <div>
                  <h2 className="text-sm font-extrabold text-[#0F294A] dark:text-white">
                    CEE OMR Answer Sheet
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {answeredCount}/{questions.length} bubbles darkened
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={strictOmrLock}
                    onChange={(e) => setStrictOmrLock(e.target.checked)}
                    className="rounded border-slate-300 text-[#1D4ED8]"
                  />
                  Strict Lock
                </label>
              </div>

              {(omrAudit.hasAlignmentRisk ||
                omrAudit.doubleBubbleCount > 0 ||
                omrAudit.overwrittenCount > 0) && (
                <div className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-[11px] text-amber-900 dark:text-amber-200 space-y-1">
                  <p className="font-extrabold flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                    OMR Marking-Error Detector
                  </p>
                  {omrAudit.hasAlignmentRisk && (
                    <p>
                      Alignment risk: Skipped row(s){" "}
                      <strong>
                        {omrAudit.skippedBetweenAnswered
                          .slice(0, 6)
                          .map((n) => `Q${n}`)
                          .join(", ")}
                        {omrAudit.skippedBetweenAnswered.length > 6 ? "…" : ""}
                      </strong>{" "}
                      before later answers — verify row alignment!
                    </p>
                  )}
                  {(omrAudit.doubleBubbleCount > 0 || omrAudit.overwrittenCount > 0) && (
                    <p>
                      Double-bubble stops: <strong>{omrAudit.doubleBubbleCount}</strong> • Overwrites:{" "}
                      <strong>{omrAudit.overwrittenCount}</strong>
                    </p>
                  )}
                </div>
              )}

              <div className="max-h-[420px] overflow-y-auto pr-1 space-y-1.5 rounded-2xl border border-rose-200/70 dark:border-slate-700 bg-rose-50/40 dark:bg-slate-900/70 p-2.5">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isSkippedBetween = omrAudit.skippedBetweenAnswered.includes(
                    idx + 1
                  );
                  return (
                    <div
                      key={q.questionId}
                      className={`flex items-center justify-between gap-2 rounded-xl px-2.5 py-1.5 transition-colors ${
                        isCurrent
                          ? "bg-blue-100/90 dark:bg-blue-950/70 ring-1 ring-[#1D4ED8]"
                          : isSkippedBetween
                            ? "bg-amber-100/70 dark:bg-amber-950/40"
                            : "bg-white/80 dark:bg-slate-950/60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setCurrentIndex(idx)}
                        className="text-xs font-extrabold tabular-nums text-[#0B1F3A] dark:text-slate-200 w-9 text-left hover:text-[#1D4ED8]"
                      >
                        Q{String(idx + 1).padStart(2, "0")}
                      </button>

                      <div className="flex items-center gap-2">
                        {(["A", "B", "C", "D"] as const).map((lbl) => {
                          const filled = q.selectedLabel === lbl;
                          return (
                            <button
                              key={`${q.questionId}-${lbl}`}
                              type="button"
                              disabled={submitting}
                              onClick={() => handleBubbleForIndex(idx, lbl)}
                              aria-label={`Question ${idx + 1} option ${lbl}`}
                              className={`h-7 w-7 rounded-full border-2 text-[11px] font-extrabold transition-colors flex items-center justify-center ${
                                filled
                                  ? "border-[#0F294A] bg-[#0F294A] dark:border-emerald-400 dark:bg-emerald-500 dark:text-slate-950 text-white"
                                  : "border-rose-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-rose-700 dark:text-slate-300 hover:border-[#1B6B52]"
                              }`}
                            >
                              {lbl}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  Question Palette
                </h2>
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                  {answeredCount}/{questions.length} Answered
                </span>
              </div>

              <div className="grid grid-cols-5 sm:grid-cols-8 lg:grid-cols-5 gap-2 max-h-[420px] overflow-y-auto cee-scroll-thin p-0.5">
                {questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = q.selectedLabel !== null;
                  const isReview = q.markedForReview;

                  let tileClass =
                    "border-slate-300 dark:border-slate-700 bg-transparent text-slate-700 dark:text-slate-300 hover:border-[#0F294A] dark:hover:border-slate-400";
                  if (isReview && isAnswered) {
                    tileClass =
                      "border-amber-400 bg-[#1D4E89] text-white";
                  } else if (isReview) {
                    tileClass =
                      "border-amber-400 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300";
                  } else if (isAnswered) {
                    tileClass =
                      "border-emerald-500 bg-emerald-500/15 dark:bg-emerald-500/20 text-[#155742] dark:text-emerald-300";
                  }

                  return (
                    <button
                      key={q.questionId}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Jump to question ${idx + 1}${isAnswered ? ", answered" : ""}${isReview ? ", marked for review" : ""}`}
                      className={`h-9 w-9 mx-auto rounded-full border-2 text-xs font-bold tabular-nums transition-all flex items-center justify-center ${tileClass} ${
                        isCurrent
                          ? "!bg-[#0F294A] !text-white !border-[#0F294A] dark:!bg-white dark:!text-[#0B1D35] dark:!border-white ring-2 ring-offset-2 ring-[#2563EB] dark:ring-emerald-400 dark:ring-offset-[#121C2B]"
                          : ""
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-emerald-600 inline-block" />
                  Answered ({answeredCount})
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-slate-200 inline-block" />
                  Unanswered ({unansweredCount})
                </div>
                <div className="flex items-center gap-1.5 col-span-2">
                  <span className="h-3 w-3 rounded bg-amber-200 border border-amber-400 inline-block" />
                  Marked for Review ({reviewCount})
                </div>
              </div>
            </>
          )}

          <button
            type="button"
            disabled={submitting}
            onClick={() => setShowConfirmModal(true)}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" />
            Finish &amp; Submit
          </button>
        </aside>
      </div>

      {/* Submission Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-6 shadow-2xl space-y-5">
            <div>
              <h2
                id="submit-dialog-title"
                className="text-lg font-extrabold text-[#0B1F3A] dark:text-white"
              >
                Submit Examination?
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                Once submitted, your answers are locked and graded on the server.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xl font-extrabold text-[#0B1F3A] dark:text-white tabular-nums">
                  {questions.length}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total Questions</p>
              </div>
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3">
                <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums">
                  {answeredCount}
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">Answered</p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xl font-extrabold text-slate-700 dark:text-slate-200 tabular-nums">
                  {unansweredCount}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Unanswered</p>
              </div>
              <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3">
                <p className="text-xl font-extrabold text-amber-800 dark:text-amber-300 tabular-nums">
                  {reviewCount}
                </p>
                <p className="text-xs text-amber-800 dark:text-amber-300">Marked for Review</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Continue Test
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleFinalize()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1B6B52] px-5 py-2 text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Grading..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
