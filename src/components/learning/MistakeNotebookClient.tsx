"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  Flame,
  Layers,
  Play,
  RotateCcw,
  Save,
  Search,
  Sparkles,
} from "lucide-react";
import {
  markMistakeUnderstoodAction,
  sendMistakeToRevisionAction,
  startMistakePracticeAction,
  startUnansweredPracticeAction,
  updateMistakeMetadataAction,
  type MistakeActionState,
} from "@/app/dashboard/mistakes/actions";
import { MISTAKE_CATEGORIES } from "@/lib/learning/engines";
import { MathText } from "@/components/math/MathText";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import { QuestionBookmarkButton } from "@/components/practice/QuestionBookmarkButton";
import type {
  HydratedMistakeEntry,
  MistakeNotebookPayload,
} from "@/lib/learning/mistakes";
import type {
  MistakeErrorCategory,
  MistakeMasteryStatus,
  QuestionDifficulty,
} from "@/types/database";

const STATUS_BADGE: Record<
  MistakeMasteryStatus,
  { label: string; classes: string }
> = {
  unresolved: {
    label: "Unresolved",
    classes:
      "bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-800/60",
  },
  improving: {
    label: "Improving",
    classes:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800/60",
  },
  mastered: {
    label: "Mastered (Understood)",
    classes:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-200 dark:border-emerald-800/60",
  },
};

function MistakeCard({ item }: { item: HydratedMistakeEntry }) {
  const [expanded, setExpanded] = useState(false);
  const [category, setCategory] = useState<MistakeErrorCategory>(
    item.entry.error_category
  );
  const [note, setNote] = useState(item.entry.student_note);
  const [status, setStatus] = useState<MistakeMasteryStatus>(
    item.entry.mastery_status
  );
  const [addedToRevision, setAddedToRevision] = useState(item.hasRevisionCard);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const statusInfo = STATUS_BADGE[status];
  const catMeta =
    MISTAKE_CATEGORIES.find((c) => c.value === category) ??
    MISTAKE_CATEGORIES[MISTAKE_CATEGORIES.length - 1];

  function handleSaveMeta() {
    setFeedback(null);
    startTransition(async () => {
      const res = await updateMistakeMetadataAction(item.entry.id, category, note);
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  function handleSendToRevision() {
    setFeedback(null);
    startTransition(async () => {
      const res = await sendMistakeToRevisionAction(item.entry.id);
      if (!res.error) {
        setAddedToRevision(true);
      }
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  function handleMarkUnderstood() {
    setFeedback(null);
    startTransition(async () => {
      const res = await markMistakeUnderstoodAction(item.entry.id);
      if (!res.error) {
        setStatus("mastered");
      }
      setFeedback(res.error ?? res.success ?? null);
    });
  }

  return (
    <article
      className={`rounded-xl border bg-white dark:bg-[#121C2B] p-5 space-y-4 ${
        item.entry.wrong_count >= 2 && status !== "mastered"
          ? "border-rose-300 dark:border-rose-800"
          : "border-[#E5E2DA] dark:border-slate-800"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#ECEAE4] dark:border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[#0F294A] text-white px-2.5 py-0.5 text-[11px] font-bold">
            {item.subjectTitle}
          </span>
          {item.chapterTitle && (
            <span className="rounded-md bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-semibold">
              {item.chapterTitle}
              {item.topicTitle ? ` • ${item.topicTitle}` : ""}
            </span>
          )}
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 text-[10px] font-bold uppercase">
            {item.difficulty}
          </span>
          <span className="rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 text-[10px] font-semibold">
            {item.isPyq
              ? item.sourceYear
                ? `PYQ ${item.sourceYear}`
                : "Verified PYQ"
              : "Practice MCQ"}
          </span>
          <span
            className={`rounded-md border px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.classes}`}
          >
            {statusInfo.label}
            {status === "improving" &&
              ` (${item.entry.correct_after_mistake_count}/2)`}
          </span>
          <span
            className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold ${catMeta.badgeClass}`}
          >
            {catMeta.label}
          </span>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3">
          <span>
            Missed{" "}
            <strong className="text-rose-600 dark:text-rose-400">
              {item.entry.wrong_count}x
            </strong>
          </span>
          <span>
            {new Date(item.entry.last_wrong_at).toLocaleDateString()}
          </span>
          <span>
            Picked:{" "}
            <strong className="text-rose-600 dark:text-rose-400">
              {item.entry.last_selected_label ?? "—"}
            </strong>{" "}
            • Right:{" "}
            <strong className="text-emerald-600 dark:text-emerald-400">
              {item.correctLabel}
            </strong>
          </span>
        </div>
      </div>

      <div className="text-sm sm:text-base font-medium text-[#0F294A] dark:text-slate-100 leading-relaxed">
        <MathText text={item.questionText} />
      </div>

      {item.imageUrl && (
        <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.imageUrl}
            alt="Question diagram"
            className="max-h-56 mx-auto object-contain"
          />
        </div>
      )}

      {/* Quick actions & expand solution */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" /> Hide Solution
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> View Solution &amp; Notes
              </>
            )}
          </button>

          <QuestionBookmarkButton
            questionId={item.entry.question_id}
            initialBookmarked={item.isBookmarked}
          />

          <button
            type="button"
            disabled={isPending || addedToRevision}
            onClick={handleSendToRevision}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              addedToRevision
                ? "border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                : "border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] text-[#155742] dark:text-emerald-300 hover:opacity-90"
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            {addedToRevision ? "In D1 Revision" : "Add to D1 Revision"}
          </button>

          {status !== "mastered" && (
            <button
              type="button"
              disabled={isPending}
              onClick={handleMarkUnderstood}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Mark Understood
            </button>
          )}

          {item.matchedNoteHref && (
            <Link
              href={item.matchedNoteHref}
              className="inline-flex items-center gap-1 rounded-lg border border-[#1D4ED8]/30 bg-blue-50/70 dark:bg-blue-950/30 px-2.5 py-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:underline"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Note: {item.matchedNoteTitle ?? "Matching Section"}
            </Link>
          )}

          {item.lessonHref && (
            <Link
              href={item.lessonHref}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#1B6B52]"
            >
              <BookOpen className="h-3.5 w-3.5 text-[#1B6B52]" />
              Review Lesson
            </Link>
          )}

          {item.chapterSlug && (
            <>
              <Link
                href={`/dashboard/notes/${item.chapterSlug}?tab=concept_cards`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#1B6B52]"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                Concept Cards
              </Link>
              {(item.subjectTitle.toLowerCase().includes("phys") ||
                item.subjectTitle.toLowerCase().includes("chem")) && (
                <Link
                  href={`/dashboard/notes/${item.chapterSlug}?tab=formula_sheet`}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 dark:border-indigo-800 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
                >
                  <Layers className="h-3.5 w-3.5" />
                  Formula Sheet
                </Link>
              )}
              <Link
                href={`/dashboard/notes/${item.chapterSlug}?tab=mind_map`}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300 hover:border-[#1B6B52]"
              >
                Mind Map &amp; Diagrams
              </Link>
            </>
          )}

          <ContextualAiButton
            label="AI Concept Fix"
            mode="academic"
            prompt={`I repeatedly got this MCQ wrong (Error category: ${catMeta.label}, Wrong count: ${item.entry.wrong_count}, I picked ${item.entry.last_selected_label ?? "none"}, correct answer is ${item.correctLabel}).\n\nQuestion: ${item.questionText}\n${item.options.map((o) => `${o.optionLabel}) ${o.optionText}`).join("\n")}\n\nExplain why I fell into the trap and give me a quick memory hook so I never miss it again.`}
            contextRef={`mistake:${item.entry.question_id}`}
          />
        </div>

        {feedback && (
          <span className="text-xs font-semibold text-[#155742] dark:text-emerald-400">
            {feedback}
          </span>
        )}
      </div>

      {expanded && (
        <div className="space-y-4 pt-3 border-t border-[#ECEAE4] dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {item.options.map((opt) => {
              const isRight = opt.optionLabel === item.correctLabel;
              const isLastPicked =
                opt.optionLabel === item.entry.last_selected_label && !isRight;
              return (
                <div
                  key={opt.optionLabel}
                  className={`rounded-lg border p-2.5 text-xs sm:text-sm flex items-start gap-2 ${
                    isRight
                      ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100"
                      : isLastPicked
                      ? "border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100"
                      : "border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="font-bold shrink-0">
                    {opt.optionLabel}.
                  </span>
                  <MathText text={opt.optionText} />
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 space-y-1">
            <p className="font-bold text-[#0F294A] dark:text-white">
              Official Explanation
            </p>
            <MathText
              text={
                item.explanation ||
                "No written explanation stored yet. Use AI Concept Fix above for a step-by-step derivation."
              }
            />
          </div>

          {/* Categorization & Personal Explanation */}
          <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/50 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-200 mb-1">
                  Why did you miss this?
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as MistakeErrorCategory)
                  }
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
                >
                  {MISTAKE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label} — {c.description}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-200 mb-1">
                  Personal explanation / memory rule
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1500}
                  placeholder="Write formula, unit warning, or key takeaway..."
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveMeta}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {isPending ? "Saving..." : "Save Explanation"}
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}

export function MistakeNotebookClient({
  data,
}: {
  data: MistakeNotebookPayload;
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "repeated" | "unanswered" | MistakeMasteryStatus
  >("all");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | MistakeErrorCategory
  >("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");
  const [chapterFilter, setChapterFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<
    "all" | QuestionDifficulty
  >("all");
  const [sourceFilter, setSourceFilter] = useState<"all" | "pyq" | "model">(
    "all"
  );
  const [sortBy, setSortBy] = useState<"recent" | "most_repeated">("recent");
  const [unansweredError, setUnansweredError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [practiceState, practiceAction, isStarting] = useActionState<
    MistakeActionState,
    FormData
  >(startMistakePracticeAction, {});

  const availableChapters = useMemo(() => {
    if (subjectFilter === "all") return data.chapters;
    return data.chapters.filter((c) => c.subjectId === subjectFilter);
  }, [data.chapters, subjectFilter]);

  const filtered = useMemo(() => {
    if (statusFilter === "unanswered") return [];
    const q = search.trim().toLowerCase();
    const rows = data.entries.filter((item) => {
      if (statusFilter === "repeated") {
        if (item.entry.wrong_count < 2) return false;
      } else if (
        statusFilter !== "all" &&
        item.entry.mastery_status !== statusFilter
      ) {
        return false;
      }
      if (categoryFilter !== "all" && item.entry.error_category !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== "all" && item.entry.subject_id !== subjectFilter) {
        return false;
      }
      if (chapterFilter !== "all" && item.entry.chapter_id !== chapterFilter) {
        return false;
      }
      if (difficultyFilter !== "all" && item.difficulty !== difficultyFilter) {
        return false;
      }
      if (sourceFilter === "pyq" && !item.isPyq) return false;
      if (sourceFilter === "model" && item.isPyq) return false;
      if (q) {
        const hay = `${item.questionText} ${item.subjectTitle} ${
          item.chapterTitle ?? ""
        } ${item.topicTitle ?? ""} ${item.entry.student_note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "most_repeated") {
      return [...rows].sort((a, b) => b.entry.wrong_count - a.entry.wrong_count);
    }
    return rows;
  }, [
    data.entries,
    search,
    statusFilter,
    categoryFilter,
    subjectFilter,
    chapterFilter,
    difficultyFilter,
    sourceFilter,
    sortBy,
  ]);

  const repeatedHighlights = useMemo(
    () =>
      data.entries
        .filter((e) => e.entry.wrong_count >= 2 && e.entry.mastery_status !== "mastered")
        .sort((a, b) => b.entry.wrong_count - a.entry.wrong_count)
        .slice(0, 3),
    [data.entries]
  );

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 text-xs font-semibold text-slate-200">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
              Personal Error Management &amp; Mistake Notebook
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              Turn Every Wrong or Skipped MCQ into CEE Marks
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Every missed MCQ from practice sets and mock tests is organized here by subject, chapter, source, difficulty, and repeat frequency. Answer it right twice or mark it understood to clear your queue.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-lg bg-[#163760] border border-[#244D80] p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums">{data.summary.total}</p>
              <p className="text-[11px] text-slate-300">Total Mistakes</p>
            </div>
            <div className="rounded-lg bg-rose-950/60 border border-rose-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-rose-200">
                {data.repeatedMistakesCount}
              </p>
              <p className="text-[11px] text-rose-100">Repeated (2x+)</p>
            </div>
            <div className="rounded-lg bg-amber-950/60 border border-amber-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-amber-200">
                {data.unansweredQuestions.length}
              </p>
              <p className="text-[11px] text-amber-100">Unanswered Qs</p>
            </div>
            <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-3.5 text-center">
              <p className="text-2xl font-bold tabular-nums text-emerald-200">
                {data.summary.mastered}
              </p>
              <p className="text-[11px] text-emerald-100">Understood / Mastered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Prominent Frequently Repeated Mistakes Spotlight */}
      {repeatedHighlights.length > 0 && (
        <section className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/20 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200 flex items-center gap-2">
              <Flame className="h-4 w-4 text-rose-600" />
              Frequently Repeated Mistakes (High Priority)
            </h2>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("repeated");
                setSortBy("most_repeated");
              }}
              className="text-xs font-bold text-rose-700 dark:text-rose-300 hover:underline"
            >
              Show All {data.repeatedMistakesCount} Repeated →
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {repeatedHighlights.map((item) => (
              <div
                key={item.entry.id}
                className="rounded-lg border border-rose-200 dark:border-rose-800/60 bg-white dark:bg-[#121C2B] p-3.5 space-y-1.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#0F294A] dark:text-white truncate">
                    {item.subjectTitle}
                    {item.chapterTitle ? ` • ${item.chapterTitle}` : ""}
                  </span>
                  <span className="rounded bg-rose-100 dark:bg-rose-950 px-1.5 py-0.5 font-bold text-rose-700 dark:text-rose-300 shrink-0">
                    Missed {item.entry.wrong_count}x
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-300 line-clamp-2">
                  <MathText text={item.questionText} />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Practice My Mistakes Launcher */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#1B6B52]" />
              Reattempt Incorrect &amp; Unanswered Questions
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Practice your mistake pool under timed exam rules or reattempt questions you skipped earlier.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {data.unansweredQuestions.length > 0 && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setUnansweredError(null);
                  startTransition(async () => {
                    const res = await startUnansweredPracticeAction();
                    if (res?.error) setUnansweredError(res.error);
                  });
                }}
                className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#1B6B52]"
              >
                Reattempt {data.unansweredQuestions.length} Unanswered Qs
              </button>
            )}
            <Link
              href="/dashboard/revision"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#155742] dark:text-emerald-400 hover:underline"
            >
              <Layers className="h-4 w-4" />
              Open Smart Revision Deck →
            </Link>
          </div>
        </div>

        <form
          action={practiceAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
              Target Pool
            </label>
            <select
              name="statusFilter"
              defaultValue="active"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
            >
              <option value="active">Unresolved + Improving</option>
              <option value="unresolved">Strictly Unresolved</option>
              <option value="all">All Mistake History</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
              Subject
            </label>
            <select
              name="subjectId"
              defaultValue=""
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
            >
              <option value="">All Subjects</option>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
              Error Category
            </label>
            <select
              name="category"
              defaultValue="all"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
            >
              <option value="all">All Categories</option>
              {MISTAKE_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0F294A] dark:text-slate-300 mb-1">
              Questions
            </label>
            <select
              name="questionCount"
              defaultValue="15"
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
              <option value="25">25 Questions</option>
              <option value="40">40 Questions</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isStarting || data.summary.total === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] hover:bg-[#183B66] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isStarting ? "Starting Drill..." : "Start Mistake Practice"}
          </button>
        </form>

        {(practiceState.error || unansweredError) && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {practiceState.error ?? unansweredError}
          </p>
        )}
      </section>

      {/* Error Category Distribution */}
      {data.summary.total > 0 && (
        <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1B6B52]" />
              Error Diagnosis Breakdown
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any category to filter below
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {MISTAKE_CATEGORIES.map((c) => {
              const count = data.summary.byCategory[c.value] ?? 0;
              const active = categoryFilter === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() =>
                    setCategoryFilter((prev) => (prev === c.value ? "all" : c.value))
                  }
                  className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? "border-[#0F294A] ring-2 ring-[#0F294A]/20 " + c.badgeClass
                      : "border-[#E5E2DA] dark:border-slate-700 " + c.badgeClass
                  }`}
                >
                  <span>{c.label}</span>
                  <span className="rounded bg-white/70 dark:bg-black/30 px-1.5 py-0.5 text-[10px]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Multi-Facet Search & Filter Controls */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, chapter, topic..."
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-[#0F294A] dark:text-slate-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as
                  | "all"
                  | "repeated"
                  | "unanswered"
                  | MistakeMasteryStatus
              )
            }
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="all">All Wrong Questions ({data.summary.total})</option>
            <option value="unresolved">Unresolved ({data.summary.unresolved})</option>
            <option value="repeated">Repeated Mistakes 2x+ ({data.repeatedMistakesCount})</option>
            <option value="improving">Improving ({data.summary.improving})</option>
            <option value="mastered">Understood / Mastered ({data.summary.mastered})</option>
            <option value="unanswered">
              Unanswered in Tests ({data.unansweredQuestions.length})
            </option>
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => {
              setSubjectFilter(e.target.value);
              setChapterFilter("all");
            }}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="all">All Subjects</option>
            {data.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value)}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="all">All Chapters</option>
            {availableChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <select
            value={difficultyFilter}
            onChange={(e) =>
              setDifficultyFilter(e.target.value as "all" | QuestionDifficulty)
            }
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="all">All Difficulties</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) =>
              setSourceFilter(e.target.value as "all" | "pyq" | "model")
            }
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="all">All Question Sources</option>
            <option value="pyq">Verified Past Year Questions (PYQs)</option>
            <option value="model">Model / Practice MCQs</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as "recent" | "most_repeated")
            }
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100"
          >
            <option value="recent">Sort: Most Recent Attempt</option>
            <option value="most_repeated">Sort: Most Frequently Repeated</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setCategoryFilter("all");
              setSubjectFilter("all");
              setChapterFilter("all");
              setDifficultyFilter("all");
              setSourceFilter("all");
              setSortBy("recent");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters ({statusFilter === "unanswered" ? data.unansweredQuestions.length : filtered.length})
          </button>
        </div>
      </section>

      {/* Unanswered Questions View */}
      {statusFilter === "unanswered" ? (
        data.unansweredQuestions.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-10 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#1B6B52] mx-auto" />
            <p className="text-sm font-bold text-[#0F294A] dark:text-white">
              No unanswered questions recorded from submitted tests.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {data.unansweredQuestions.map((uq) => (
              <article
                key={uq.questionId}
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0F294A] text-white px-2 py-0.5 font-bold">
                      {uq.subjectTitle}
                    </span>
                    {uq.chapterTitle && (
                      <span className="rounded-md bg-[#FAF9F6] dark:bg-slate-800 px-2 py-0.5 font-semibold text-slate-600 dark:text-slate-300">
                        {uq.chapterTitle}
                      </span>
                    )}
                    <span className="rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 px-2 py-0.5 font-semibold text-amber-800 dark:text-amber-200">
                      Skipped in {uq.attemptTitle}
                    </span>
                  </div>
                  <span className="text-slate-500">
                    Right Answer:{" "}
                    <strong className="text-[#155742] dark:text-emerald-300">
                      {uq.correctLabel}
                    </strong>
                  </span>
                </div>
                <div className="text-sm font-medium text-[#0F294A] dark:text-white">
                  <MathText text={uq.questionText} />
                </div>
                {uq.explanation && (
                  <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-900 border border-[#ECEAE4] dark:border-slate-800 p-3 text-xs text-slate-600 dark:text-slate-300">
                    <MathText text={uq.explanation} />
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] p-10 text-center space-y-3">
          {data.summary.total === 0 ? (
            <>
              <CheckCircle2 className="h-10 w-10 text-[#1B6B52] mx-auto" />
              <h3 className="text-lg font-bold text-[#0F294A] dark:text-white">
                Clean Slate — No Mistakes Recorded Yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Start practicing MCQs or take a CEE Simulator mock test. Any question you answer incorrectly is automatically captured here for targeted mastery.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/practice"
                  className="rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-bold text-white"
                >
                  Practice Chapter MCQs
                </Link>
                <Link
                  href="/dashboard/simulator"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-4 py-2 text-xs font-bold text-[#0F294A] dark:text-white"
                >
                  Open CEE Simulator
                </Link>
              </div>
            </>
          ) : (
            <>
              <Filter className="h-8 w-8 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-[#0F294A] dark:text-white">
                No mistakes match the selected filters
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try clearing your filters to view all {data.summary.total} logged questions.
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <MistakeCard key={item.entry.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
