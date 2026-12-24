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

type LibraryTab = "due" | "forgotten" | "all" | RevisionIntervalStage;

export function SmartRevisionClient({
  data,
}: {
  data: RevisionWorkspacePayload;
}) {
  const [activeTab, setActiveTab] = useState<LibraryTab>("due");
  const [sessionActive, setSessionActive] = useState(data.summary.dueToday > 0);
  const [revealed, setRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selfTypedRecall, setSelfTypedRecall] = useState("");
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // AI generator controls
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
    startTransition(async () => {
      const res = await reviewRevisionCardAction(
        currentCard.card.id,
        rating,
        rating !== "forgot"
      );
      setRevealed(false);
      setShowHint(false);
      setSelfTypedRecall("");
      if (res.error) setActionMsg(res.error);
    });
  }

  function handleImportMistakes() {
    setActionMsg(null);
    startTransition(async () => {
      const res = await importMistakesToRevisionAction();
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

  return (
    <div className="space-y-8">
      {/* Header & Due Reminders */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
              <BellRing className="h-3.5 w-3.5 text-amber-300" />
              Smart Spaced Repetition (D1 • D3 • D7 • D14 • D30)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Active Recall &amp; Long-Term Memory Engine
            </h1>
            <p className="text-sm text-blue-100/90">
              Concepts adapt automatically to your memory. Rate a card as <strong>Forgot</strong> to reset to Day 1, or advance cleanly through D3, D7, D14, D30, and Mastered.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-xl bg-amber-500/20 border border-amber-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-amber-200">
                {data.summary.dueToday}
              </p>
              <p className="text-[11px] text-amber-100">
                Due Today ({data.summary.overdueCount} overdue)
              </p>
            </div>
            <div className="rounded-xl bg-rose-500/20 border border-rose-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-rose-200">
                {data.summary.forgottenCount}
              </p>
              <p className="text-[11px] text-rose-100">Forgotten Tracker</p>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-emerald-200">
                {data.summary.masteredCount}
              </p>
              <p className="text-[11px] text-emerald-100">Mastered Cards</p>
            </div>
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 text-center">
              <p className="text-2xl font-extrabold">{data.recentReviewCount7d}</p>
              <p className="text-[11px] text-blue-200">7-Day Reviews</p>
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
              className={`rounded-xl border px-3 py-2 text-left transition-colors ${
                activeTab === stage
                  ? "bg-[#1D4ED8] border-blue-300 text-white"
                  : "bg-white/10 border-white/15 text-blue-100 hover:bg-white/15"
              }`}
            >
              <p className="text-[11px] font-bold uppercase opacity-80">{stage}</p>
              <p className="text-lg font-extrabold">
                {data.summary.stageCounts[stage] ?? 0}
              </p>
            </button>
          ))}
        </div>
      </section>

      {actionMsg && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-blue-100">
          {actionMsg}
        </div>
      )}

      {/* Active Recall Session Player */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#1D4ED8]" />
              Active Recall Test Queue
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {dueQueue.length > 0
                ? `${dueQueue.length} card(s) scheduled for revision today (${data.todayNpt} NPT).`
                : "You are completely caught up for today!"}
            </p>
          </div>
          {dueQueue.length > 0 && (
            <button
              type="button"
              onClick={() => setSessionActive((v) => !v)}
              className="rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              {sessionActive ? "Collapse Player" : "Resume Active Recall"}
            </button>
          )}
        </div>

        {sessionActive && currentCard ? (
          <div className="rounded-2xl border-2 border-blue-200 dark:border-blue-900 bg-slate-50/70 dark:bg-slate-950 p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#0B1F3A] text-white px-2.5 py-0.5 font-bold">
                  {currentCard.subjectTitle}
                </span>
                <span className="rounded-full bg-blue-100 dark:bg-blue-950 text-[#1D4ED8] dark:text-blue-300 px-2.5 py-0.5 font-bold">
                  Stage: {currentCard.card.interval_stage}
                </span>
                {currentCard.card.is_forgotten_flag && (
                  <span className="rounded-full bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 font-bold">
                    Previously Forgotten ({currentCard.card.lapse_count}x)
                  </span>
                )}
              </div>
              <span className="font-semibold text-slate-500 dark:text-slate-400">
                Remaining in queue: {dueQueue.length}
              </span>
            </div>

            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Recall Prompt
              </p>
              <div className="text-base sm:text-lg font-bold text-[#0B1F3A] dark:text-white leading-relaxed">
                <MathText text={currentCard.card.front_prompt} />
              </div>

              {currentCard.card.formula_hint && (
                <div>
                  {showHint ? (
                    <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg px-3 py-2 border border-amber-200 dark:border-amber-800">
                      Hint: <MathText text={currentCard.card.formula_hint} />
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                    >
                      Show Formula / Memory Hint
                    </button>
                  )}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Active Recall Check (optional — type what you remember before flipping)
                </label>
                <input
                  type="text"
                  value={selfTypedRecall}
                  onChange={(e) => setSelfTypedRecall(e.target.value)}
                  placeholder="Write key answer, formula, or value from memory..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
                />
              </div>
            </div>

            {!revealed ? (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-6 py-3 text-sm font-bold text-white shadow-sm"
                >
                  <Eye className="h-4 w-4" />
                  Reveal Answer &amp; Grade Recall
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 p-5 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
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
                    className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-extrabold text-rose-700 dark:text-rose-300">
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
                    className="rounded-xl border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-extrabold text-amber-700 dark:text-amber-300">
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
                    className="rounded-xl border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-extrabold text-[#1D4ED8] dark:text-blue-300">
                      Good
                    </p>
                    <p className="text-[11px] text-blue-600/80 dark:text-blue-400">
                      Next Interval
                    </p>
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleRate("easy")}
                    className="rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 px-3 py-3 text-center transition-colors disabled:opacity-50"
                  >
                    <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                      Easy
                    </p>
                    <p className="text-[11px] text-emerald-600/80 dark:text-emerald-400">
                      Fast-Track
                    </p>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 p-6 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-emerald-500 mx-auto" />
            <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {data.cards.length === 0
                ? "Create your first flashcard or import unresolved mistakes below."
                : "Today's D1–D30 active recall queue is empty!"}
            </p>
            {data.importableMistakesCount > 0 && (
              <button
                type="button"
                disabled={isPending}
                onClick={handleImportMistakes}
                className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white"
              >
                <Flame className="h-3.5 w-3.5" />
                Import {data.importableMistakesCount} Unresolved Mistakes to D1
              </button>
            )}
          </div>
        )}
      </section>

      {/* Card Creators: Manual + AI + Mistake Sync */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#1D4ED8]" />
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
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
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
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
              />
            </div>

            {createState.error && (
              <p className="text-xs font-semibold text-rose-600">
                {createState.error}
              </p>
            )}
            {createState.success && (
              <p className="text-xs font-semibold text-emerald-600">
                {createState.success}
              </p>
            )}

            <button
              type="submit"
              disabled={isCreating}
              className="rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
            >
              {isCreating ? "Adding Card..." : "Add to D1 Revision"}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
              Generate High-Yield Flashcards with Gemini AI
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Enter any high-yield CEE/NEB/PRC topic and Gemini will generate 4 active-recall flashcards scheduled immediately for Day 1.
            </p>
            <div className="space-y-3">
              <select
                value={aiSubjectId}
                onChange={(e) => setAiSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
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
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
              />
              <button
                type="button"
                disabled={isPending || aiTopic.trim().length < 3}
                onClick={handleGenerateAi}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {isPending ? "Generating..." : "Generate 4 Flashcards"}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              Sync wrong MCQs from Mistake Notebook ({data.importableMistakesCount} ready)
            </span>
            <button
              type="button"
              disabled={isPending || data.importableMistakesCount === 0}
              onClick={handleImportMistakes}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Import Batch
            </button>
          </div>
        </div>
      </section>

      {/* Deck Library */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Layers className="h-5 w-5 text-[#1D4ED8]" />
            Revision Deck ({filteredLibrary.length})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "due", label: `Due (${data.summary.dueToday})` },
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
                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                  activeTab === tab.id
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredLibrary.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            <BookOpen className="h-7 w-7 mx-auto mb-2 opacity-50" />
            No flashcards in this filter yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredLibrary.map((item) => (
              <article
                key={item.card.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-full bg-[#0B1F3A] text-white px-2 py-0.5 font-bold">
                      {item.subjectTitle}
                    </span>
                    <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-blue-300 px-2 py-0.5 font-bold">
                      {item.card.interval_stage}
                    </span>
                    {item.card.is_forgotten_flag && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 px-2 py-0.5 font-bold">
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
                <div className="text-sm font-bold text-[#0B1F3A] dark:text-white line-clamp-3">
                  <MathText text={item.card.front_prompt} />
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 border-t border-slate-100 dark:border-slate-800 pt-2 line-clamp-3">
                  <MathText text={item.card.back_answer} />
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
