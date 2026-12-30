"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import {
  AlertCircle,
  BellRing,
  BookOpen,
  Brain,
  CheckCircle2,
  Eye,
  Flame,
  Focus,
  Layers,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  createRevisionCardAction,
  deleteRevisionCardAction,
  generateAiFlashcardsAction,
  importCompletedLessonsToRevisionAction,
  importMistakesToRevisionAction,
  reviewRevisionCardAction,
  type RevisionActionState,
} from "@/app/dashboard/revision/actions";
import { MathText } from "@/components/math/MathText";
import type {
  HydratedRevisionCard,
  RevisionWorkspacePayload,
} from "@/lib/learning/revision";
import type { RevisionIntervalStage, RevisionRecallRating } from "@/types/database";

const STAGES: RevisionIntervalStage[] = [
  "D1",
  "D3",
  "D7",
  "D14",
  "D30",
  "MASTERED",
];

type LibraryTab =
  | "due"
  | "overdue"
  | "upcoming"
  | "completed"
  | "forgotten"
  | "all"
  | RevisionIntervalStage;

export function SmartRevisionClient({
  data,
}: {
  data: RevisionWorkspacePayload;
}) {
  const [activeTab, setActiveTab] = useState<LibraryTab>("due");
  const [sessionActive, setSessionActive] = useState(data.summary.dueToday > 0);
  const [focusedMode, setFocusedMode] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [sessionRecalled, setSessionRecalled] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selfTypedRecall, setSelfTypedRecall] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [aiSubjectId, setAiSubjectId] = useState(data.subjects[0]?.id ?? "");
  const [aiTopic, setAiTopic] = useState("");

  const [createState, createAction, isCreating] = useActionState<
    RevisionActionState,
    FormData
  >(createRevisionCardAction, {});

  const dueQueue = useMemo(
    () => data.cards.filter((c) => c.isDueToday),
    [data.cards]
  );
  const currentCard: HydratedRevisionCard | null = dueQueue[0] ?? null;

  const filteredLibrary = useMemo(() => {
    if (activeTab === "due") return data.cards.filter((c) => c.isDueToday);
    if (activeTab === "overdue") return data.cards.filter((c) => c.isOverdue);
    if (activeTab === "upcoming") return data.cards.filter((c) => c.isUpcoming);
    if (activeTab === "completed") return data.cards.filter((c) => c.isCompleted);
    if (activeTab === "forgotten") {
      return data.cards.filter(
        (c) => c.card.is_forgotten_flag || c.card.lapse_count > 0
      );
    }
    if (activeTab === "all") return data.cards;
    return data.cards.filter((c) => c.card.interval_stage === activeTab);
  }, [data.cards, activeTab]);

  function handleRate(rating: RevisionRecallRating) {
    if (!currentCard) return;
    setActionMsg(null);
    const wasRecalled = rating !== "forgot";
    startTransition(async () => {
      const res = await reviewRevisionCardAction(
        currentCard.card.id,
        rating,
        wasRecalled
      );
      setRevealed(false);
      setShowHint(false);
      setSelfTypedRecall("");
      if (!res.error) {
        setSessionReviewed((n) => n + 1);
        if (wasRecalled) setSessionRecalled((n) => n + 1);
      } else {
        setActionMsg(res.error);
      }
    });
  }

  function handleImportMistakes() {
    setActionMsg(null);
    startTransition(async () => {
      const res = await importMistakesToRevisionAction();
      setActionMsg(res.error ?? res.success ?? null);
    });
  }

  function handleImportLessons() {
    setActionMsg(null);
    startTransition(async () => {
      const res = await importCompletedLessonsToRevisionAction();
      setActionMsg(res.error ?? res.success ?? null);
    });
  }

  function handleGenerateAi() {
    setActionMsg(null);
    const subjTitle =
      data.subjects.find((s) => s.id === aiSubjectId)?.title ?? "CEE Science";
    startTransition(async () => {
      const res = await generateAiFlashcardsAction(aiSubjectId, subjTitle, aiTopic);
      if (!res.error) setAiTopic("");
      setActionMsg(res.error ?? res.success ?? null);
    });
  }

  function handleDelete(cardId: string) {
    setActionMsg(null);
    startTransition(async () => {
      const res = await deleteRevisionCardAction(cardId);
      setActionMsg(res.error ?? res.success ?? null);
    });
  }

  const sessionRecallPct =
    sessionReviewed > 0
      ? Math.round((sessionRecalled / sessionReviewed) * 100)
      : null;

  return (
    <div className="space-y-8">
      {/* Header & Due Reminders */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <BellRing className="h-3.5 w-3.5 text-amber-300" />
              Smart Spaced Repetition (D1 • D3 • D7 • D14 • D30)
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Active Recall &amp; Long-Term Memory Engine
            </h1>
            <p className="text-sm text-slate-200">
              Concepts from studied lessons and missed questions adapt automatically to your recall performance. Zero duplicate scheduling.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-lg bg-amber-950/60 border border-amber-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold text-amber-200 tabular-nums">
                {dueQueue.length}
              </p>
              <p className="text-[11px] text-amber-100">
                Due Today ({data.summary.overdueCount} overdue)
              </p>
            </div>
            <div className="rounded-lg bg-[#163760] border border-[#244D80] p-3.5 text-center">
              <p className="text-2xl font-bold text-slate-100 tabular-nums">
                {data.upcomingCount}
              </p>
              <p className="text-[11px] text-slate-300">Upcoming Scheduled</p>
            </div>
            <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold text-emerald-200 tabular-nums">
                {data.summary.masteredCount}
              </p>
              <p className="text-[11px] text-emerald-100">Completed / Mastered</p>
            </div>
            <div className="rounded-lg bg-[#163760] border border-[#244D80] p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums">
                {data.recallAccuracyPercent !== null
                  ? `${data.recallAccuracyPercent}%`
                  : "—"}
              </p>
              <p className="text-[11px] text-slate-300">
                Recall Accuracy ({data.totalReviewsLogged})
              </p>
            </div>
          </div>
        </div>

        {/* Interval Pipeline Strip */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-2">
          {STAGES.map((stage) => (
            <button
              key={stage}
              type="button"
              onClick={() => setActiveTab(stage)}
              className={`rounded-lg border px-3 py-2 text-left transition-colors ${
                activeTab === stage
                  ? "bg-[#1B6B52] border-emerald-300 text-white"
                  : "bg-[#163760] border-[#244D80] text-slate-200 hover:bg-[#1E467A]"
              }`}
            >
              <p className="text-[11px] font-bold uppercase opacity-80">{stage}</p>
              <p className="text-lg font-bold tabular-nums">
                {data.summary.stageCounts[stage] ?? 0}
              </p>
            </button>
          ))}
        </div>
      </section>

      {actionMsg && (
        <div className="rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-4 py-3 text-xs sm:text-sm font-semibold text-[#155742] dark:text-emerald-200">
          {actionMsg}
        </div>
      )}

      {/* Active Recall Focused Session Player */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#1B6B52]" />
              Focused Revision Session
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {dueQueue.length > 0
                ? `${dueQueue.length} card(s) due or overdue today (${data.todayNpt} NPT). Focus on one concept at a time.`
                : "You are completely caught up on today's due revisions!"}
              {sessionReviewed > 0 &&
                ` • This session: ${sessionReviewed} reviewed (${sessionRecallPct}% recalled)`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {dueQueue.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setFocusedMode((v) => !v);
                    setSessionActive(true);
                  }}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    focusedMode
                      ? "bg-[#0F294A] text-white border-[#0F294A]"
                      : "border-[#E5E2DA] dark:border-slate-700 text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6]"
                  }`}
                >
                  <Focus className="h-3.5 w-3.5" />
                  {focusedMode ? "Exit Focus View" : "Distraction-Free Focus"}
                </button>
                {!focusedMode && (
                  <button
                    type="button"
                    onClick={() => setSessionActive((v) => !v)}
                    className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                  >
                    {sessionActive ? "Collapse Player" : "Resume Session"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {sessionActive && currentCard ? (
          <div className="rounded-xl border border-[#C7E2D6] dark:border-emerald-900 bg-[#FAF9F6] dark:bg-slate-950 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#0F294A] text-white px-2.5 py-0.5 font-bold">
                  {currentCard.subjectTitle}
                </span>
                {currentCard.chapterTitle && (
                  <span className="rounded-md bg-white dark:bg-slate-900 border border-[#E5E2DA] dark:border-slate-700 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 font-semibold">
                    {currentCard.chapterTitle}
                  </span>
                )}
                <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 px-2.5 py-0.5 font-bold">
                  Stage: {currentCard.card.interval_stage}
                </span>
                {currentCard.isOverdue && (
                  <span className="rounded-md bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2.5 py-0.5 font-bold">
                    Overdue ({currentCard.card.due_npt_date})
                  </span>
                )}
                {currentCard.card.is_forgotten_flag && (
                  <span className="rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 font-bold">
                    Previously Forgotten ({currentCard.card.lapse_count}x)
                  </span>
                )}
              </div>
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                Queue remaining: {dueQueue.length}
              </span>
            </div>

            <div className="rounded-lg bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Recall Prompt
              </p>
              <div className="text-base sm:text-lg font-bold text-[#0F294A] dark:text-white leading-relaxed">
                <MathText text={currentCard.card.front_prompt} />
              </div>

              {currentCard.card.formula_hint && (
                <div>
                  {showHint ? (
                    <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg px-3 py-2 border border-amber-200 dark:border-amber-800">
                      Hint: <MathText text={currentCard.card.formula_hint} />
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="text-xs font-bold text-[#155742] dark:text-emerald-400 hover:underline"
                    >
                      Show Formula / Memory Hint
                    </button>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Active Recall Check (type what you recall before revealing)
                </label>
                <input
                  type="text"
                  value={selfTypedRecall}
                  onChange={(e) => setSelfTypedRecall(e.target.value)}
                  placeholder="Write key formula, reaction condition, or biological fact..."
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                />
              </div>
            </div>

            {!revealed ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-6 py-3 text-sm font-bold text-white"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer &amp; Grade Recall
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-lg bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800/60 p-5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-300">
                    Answer &amp; Concept Note
                  </p>
                  <div className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-line leading-relaxed">
                    <MathText text={currentCard.card.back_answer} />
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRate("forgot")}
                    className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                      Forgot
                    </p>
                    <p className="text-[11px] text-rose-600/80 dark:text-rose-400">
                      Reset to D1
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRate("hard")}
                    className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-bold text-amber-700 dark:text-amber-300">
                      Hard
                    </p>
                    <p className="text-[11px] text-amber-600/80 dark:text-amber-400">
                      Repeat {currentCard.card.interval_stage}
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRate("good")}
                    className="rounded-lg border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-bold text-[#0F294A] dark:text-blue-300">
                      Good
                    </p>
                    <p className="text-[11px] text-slate-600 dark:text-blue-400">
                      Next Interval
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRate("easy")}
                    className="rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-bold text-[#155742] dark:text-emerald-300">
                      Easy
                    </p>
                    <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400">
                      Fast-Track
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-[#E5E2DA] dark:border-slate-700 p-6 text-center space-y-3">
            <CheckCircle2 className="h-8 w-8 text-[#1B6B52] mx-auto" />
            <p className="text-sm font-bold text-[#0F294A] dark:text-white">
              {data.cards.length === 0
                ? "Create your first flashcard or import studied lessons & mistakes below."
                : "Today's due revision queue is complete!"}
            </p>
            <div className="flex flex-wrap justify-center gap-2.5">
              {data.importableMistakesCount > 0 && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleImportMistakes}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white"
                >
                  <Flame className="h-3.5 w-3.5" />
                  Import {data.importableMistakesCount} Mistake(s)
                </button>
              )}
              {data.importableLessonsCount > 0 && (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleImportLessons}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-4 py-2 text-xs font-bold text-[#155742] dark:text-emerald-300"
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Sync {data.importableLessonsCount} Studied Lesson(s)
                </button>
              )}
            </div>
          </div>
        )}
      </section>

      {!focusedMode && (
        <>
          {/* Card Creators: Manual + AI + Mistake/Lesson Sync */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
              <h3 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
                <Plus className="h-4 w-4 text-[#1B6B52]" />
                Create Digital Flashcard
              </h3>
              <form action={createAction} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Subject
                    </label>
                    <select
                      name="subjectId"
                      className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
                    >
                      <option value="">General / Mixed</option>
                      {data.subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Formula / Memory Hint (Optional)
                    </label>
                    <input
                      type="text"
                      name="formulaHint"
                      placeholder="e.g. PV = nRT"
                      className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Front Prompt / Question (KaTeX $...$ supported)
                  </label>
                  <textarea
                    name="frontPrompt"
                    rows={2}
                    required
                    placeholder="State Hardy-Weinberg equilibrium equation and 5 factors disturbing it..."
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Back Answer &amp; Explanation
                  </label>
                  <textarea
                    name="backAnswer"
                    rows={3}
                    required
                    placeholder="$p^2 + 2pq + q^2 = 1$. Disturbed by gene migration, genetic drift, mutation, recombination, natural selection."
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                  />
                </div>

                {createState.error && (
                  <p className="text-xs font-semibold text-rose-600">
                    {createState.error}
                  </p>
                )}
                {createState.success && (
                  <p className="text-xs font-semibold text-[#155742]">
                    {createState.success}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
                >
                  {isCreating ? "Adding Card..." : "Add to D1 Revision"}
                </button>
              </form>
            </div>

            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-4">
                <h3 className="text-base font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#1B6B52]" />
                  Generate High-Yield Flashcards with Gemini AI
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Enter any high-yield CEE/NEB/PRC topic and Gemini will generate 4 active-recall flashcards scheduled for Day 1.
                </p>
                <div className="space-y-3">
                  <select
                    value={aiSubjectId}
                    onChange={(e) => setAiSubjectId(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
                  >
                    {data.subjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    placeholder="e.g., Cranial nerves, Electrochemistry Nernst equation, Rotational inertia"
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                  />
                  <button
                    type="button"
                    disabled={isPending || aiTopic.trim().length < 3}
                    onClick={handleGenerateAi}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {isPending ? "Generating..." : "Generate 4 Flashcards"}
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#ECEAE4] dark:border-slate-800">
                <div className="rounded-lg border border-[#ECEAE4] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/50 p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Missed MCQs ready to import ({data.importableMistakesCount})
                  </span>
                  <button
                    type="button"
                    disabled={isPending || data.importableMistakesCount === 0}
                    onClick={handleImportMistakes}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-[#0F294A] dark:text-emerald-300 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Import Mistakes
                  </button>
                </div>

                <div className="rounded-lg border border-[#ECEAE4] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/50 p-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Completed lessons ready to sync ({data.importableLessonsCount})
                  </span>
                  <button
                    type="button"
                    disabled={isPending || data.importableLessonsCount === 0}
                    onClick={handleImportLessons}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-[#155742] dark:text-emerald-300 disabled:opacity-50"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Sync Lessons
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* Deck Library with Due / Overdue / Upcoming / Completed / Stage Tabs */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#1B6B52]" />
                Revision Schedule &amp; Library ({filteredLibrary.length})
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: "due", label: `Due Today (${dueQueue.length})` },
                    { id: "overdue", label: `Overdue (${data.summary.overdueCount})` },
                    { id: "upcoming", label: `Upcoming (${data.upcomingCount})` },
                    { id: "completed", label: `Completed (${data.summary.masteredCount})` },
                    { id: "forgotten", label: `Forgotten (${data.summary.forgottenCount})` },
                    { id: "all", label: `All (${data.summary.totalCards})` },
                    ...STAGES.map((st) => ({
                      id: st,
                      label: `${st} (${data.summary.stageCounts[st] ?? 0})`,
                    })),
                  ] as Array<{ id: LibraryTab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                      activeTab === tab.id
                        ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                        : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredLibrary.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-8 text-center text-xs text-slate-500 dark:text-slate-400">
                <BookOpen className="h-7 w-7 mx-auto mb-2 opacity-50" />
                No flashcards in this filter yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredLibrary.map((item) => (
                  <article
                    key={item.card.id}
                    className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-[#0F294A] text-white px-2 py-0.5 font-bold">
                          {item.subjectTitle}
                        </span>
                        <span className="rounded bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 px-2 py-0.5 font-bold">
                          {item.card.interval_stage}
                        </span>
                        {item.isOverdue && (
                          <span className="rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-2 py-0.5 font-bold">
                            Overdue
                          </span>
                        )}
                        {item.card.is_forgotten_flag && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 px-2 py-0.5 font-bold">
                            <AlertCircle className="h-3 w-3" /> Forgotten
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 dark:text-slate-400">
                          Due: {item.card.due_npt_date}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.card.id)}
                          aria-label="Delete flashcard"
                          className="text-slate-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="text-sm font-bold text-[#0F294A] dark:text-white line-clamp-3">
                      <MathText text={item.card.front_prompt} />
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-300 border-t border-[#ECEAE4] dark:border-slate-800 pt-2 line-clamp-3">
                      <MathText text={item.card.back_answer} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
