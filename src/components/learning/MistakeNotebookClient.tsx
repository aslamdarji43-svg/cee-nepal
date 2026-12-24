"use client";

import { useActionState, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookMarked,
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
  sendMistakeToRevisionAction,
  startMistakePracticeAction,
  updateMistakeMetadataAction,
  type MistakeActionState,
} from "@/app/dashboard/mistakes/actions";
import { MISTAKE_CATEGORIES } from "@/lib/learning/engines";
import { MathText } from "@/components/math/MathText";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import type { HydratedMistakeEntry, MistakeNotebookPayload } from "@/lib/learning/mistakes";
import type { MistakeErrorCategory, MistakeMasteryStatus } from "@/types/database";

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
    label: "Mastered (2x Correct)",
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
  const [addedToRevision, setAddedToRevision] = useState(item.hasRevisionCard);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const statusInfo = STATUS_BADGE[item.entry.mastery_status];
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

  return (
    <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#0B1F3A] text-white px-2.5 py-0.5 text-[11px] font-bold">
            {item.subjectTitle}
          </span>
          {item.chapterTitle && (
            <span className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-0.5 text-[11px] font-semibold">
              {item.chapterTitle}
            </span>
          )}
          <span
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.classes}`}
          >
            {statusInfo.label}
            {item.entry.mastery_status === "improving" &&
              ` (${item.entry.correct_after_mistake_count}/2)`}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${catMeta.badgeClass}`}
          >
            {catMeta.label}
          </span>
        </div>

        <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-3">
          <span>
            Missed{" "}
            <strong className="text-rose-600 dark:text-rose-400">
              {item.entry.wrong_count}x
            </strong>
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

      <div className="text-sm sm:text-base font-medium text-[#0B1F3A] dark:text-slate-100 leading-relaxed">
        <MathText text={item.questionText} />
      </div>

      {item.imageUrl && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3">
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" /> Hide Options &amp; Solution
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" /> View Solution &amp; Notes
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isPending || addedToRevision}
            onClick={handleSendToRevision}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
              addedToRevision
                ? "border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300"
                : "border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50"
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            {addedToRevision ? "In Smart Revision (D1+)" : "Add to Smart Revision"}
          </button>

          <ContextualAiButton
            label="AI Concept Fix"
            mode="academic"
            prompt={`I repeatedly got this MCQ wrong (Error category: ${catMeta.label}, Wrong count: ${item.entry.wrong_count}, I picked ${item.entry.last_selected_label ?? "none"}, correct answer is ${item.correctLabel}).\n\nQuestion: ${item.questionText}\n${item.options.map((o) => `${o.optionLabel}) ${o.optionText}`).join("\n")}\n\nExplain why I fell into the trap and give me a quick memory hook so I never miss it again.`}
            contextRef={`mistake:${item.entry.question_id}`}
          />
        </div>

        {feedback && (
          <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {feedback}
          </span>
        )}
      </div>

      {expanded && (
        <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {item.options.map((opt) => {
              const isRight = opt.optionLabel === item.correctLabel;
              const isLastPicked =
                opt.optionLabel === item.entry.last_selected_label && !isRight;
              return (
                <div
                  key={opt.optionLabel}
                  className={`rounded-xl border p-2.5 text-xs sm:text-sm flex items-start gap-2 ${
                    isRight
                      ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100"
                      : isLastPicked
                      ? "border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100"
                      : "border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span className="font-extrabold shrink-0">
                    {opt.optionLabel}.
                  </span>
                  <MathText text={opt.optionText} />
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-blue-200 dark:border-blue-800/60 bg-blue-50/70 dark:bg-blue-950/30 p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200 space-y-1">
            <p className="font-bold text-[#0B1F3A] dark:text-blue-200">
              Official Explanation
            </p>
            <MathText
              text={
                item.explanation ||
                "No written explanation stored yet. Use AI Concept Fix above for a step-by-step derivation."
              }
            />
          </div>

          {/* Categorization & Personal Reflection Note */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 p-4 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-200 mb-1">
                  Why did you miss this?
                </label>
                <select
                  value={category}
                  onChange={(e) =>
                    setCategory(e.target.value as MistakeErrorCategory)
                  }
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
                >
                  {MISTAKE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label} — {c.description}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-200 mb-1">
                  Personal Fix / Memory Hook
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={1500}
                  placeholder="e.g., Remember Sign convention: f is negative for concave lens"
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveMeta}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {isPending ? "Saving..." : "Save Tag & Note"}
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
  const [statusFilter, setStatusFilter] = useState<"all" | MistakeMasteryStatus>("all");
  const [categoryFilter, setCategoryFilter] = useState<"all" | MistakeErrorCategory>("all");
  const [subjectFilter, setSubjectFilter] = useState<string>("all");

  const [practiceState, practiceAction, isStarting] = useActionState<
    MistakeActionState,
    FormData
  >(startMistakePracticeAction, {});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.entries.filter((item) => {
      if (statusFilter !== "all" && item.entry.mastery_status !== statusFilter) {
        return false;
      }
      if (categoryFilter !== "all" && item.entry.error_category !== categoryFilter) {
        return false;
      }
      if (subjectFilter !== "all" && item.entry.subject_id !== subjectFilter) {
        return false;
      }
      if (q) {
        const hay = `${item.questionText} ${item.subjectTitle} ${item.chapterTitle ?? ""} ${item.entry.student_note}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [data.entries, search, statusFilter, categoryFilter, subjectFilter]);

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-300" />
              Personal Mistake Notebook
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Turn Every Wrong MCQ into Guaranteed CEE Marks
            </h1>
            <p className="text-sm text-blue-100/90 leading-relaxed">
              Every wrong answer from your CEE mock tests, practice drills, and simulators is automatically saved here. Tag why you missed it and get 2 consecutive right answers to mark it <strong>Mastered</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 text-center">
              <p className="text-2xl font-extrabold">{data.summary.total}</p>
              <p className="text-[11px] text-blue-200">Total Logged</p>
            </div>
            <div className="rounded-xl bg-rose-500/20 border border-rose-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-rose-200">
                {data.summary.unresolved}
              </p>
              <p className="text-[11px] text-rose-100">Unresolved</p>
            </div>
            <div className="rounded-xl bg-amber-500/20 border border-amber-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-amber-200">
                {data.summary.improving}
              </p>
              <p className="text-[11px] text-amber-100">Improving</p>
            </div>
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-400/30 p-3.5 text-center">
              <p className="text-2xl font-extrabold text-emerald-200">
                {data.summary.mastered}
              </p>
              <p className="text-[11px] text-emerald-100">Mastered</p>
            </div>
          </div>
        </div>
      </section>

      {/* Practice My Mistakes Launcher */}
      <section className="rounded-2xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Flame className="h-5 w-5 text-[#1D4ED8]" />
              Practice My Mistakes Mode
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Launch a timed recovery drill strictly from your wrong MCQs. Answering a question right twice promotes it to Mastered automatically.
            </p>
          </div>
          <Link
            href="/dashboard/revision"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            <Layers className="h-4 w-4" />
            Open Smart Revision Deck →
          </Link>
        </div>

        <form
          action={practiceAction}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Target Pool
            </label>
            <select
              name="statusFilter"
              defaultValue="active"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="active">Unresolved + Improving</option>
              <option value="unresolved">Strictly Unresolved</option>
              <option value="all">All Mistake History</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Subject
            </label>
            <select
              name="subjectId"
              defaultValue=""
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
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
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Error Category
            </label>
            <select
              name="category"
              defaultValue="all"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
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
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Questions
            </label>
            <select
              name="questionCount"
              defaultValue="15"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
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
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-4 py-2.5 text-xs font-bold text-white shadow-sm disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isStarting ? "Starting Drill..." : "Start Mistake Practice"}
          </button>
        </form>

        {practiceState.error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {practiceState.error}
          </p>
        )}
      </section>

      {/* Error Category Distribution */}
      {data.summary.total > 0 && (
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1D4ED8]" />
              Error Diagnosis Breakdown
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click any category pill to filter below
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
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "border-[#1D4ED8] ring-2 ring-[#1D4ED8]/20 " + c.badgeClass
                      : "border-slate-200 dark:border-slate-700 " + c.badgeClass
                  }`}
                >
                  <span>{c.label}</span>
                  <span className="rounded-full bg-white/70 dark:bg-black/30 px-1.5 py-0.5 text-[10px]">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Search & Filter Controls */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search question, chapter, note..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-9 pr-3 py-2 text-xs text-[#0B1F3A] dark:text-slate-100"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "all" | MistakeMasteryStatus)
            }
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
          >
            <option value="all">All Mastery Statuses</option>
            <option value="unresolved">Unresolved Only</option>
            <option value="improving">Improving (1/2 Right)</option>
            <option value="mastered">Mastered (2x Right)</option>
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
          >
            <option value="all">All Subjects</option>
            {data.subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setCategoryFilter("all");
              setSubjectFilter("all");
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Filters ({filtered.length})
          </button>
        </div>
      </section>

      {/* Mistake List or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          {data.summary.total === 0 ? (
            <>
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <h3 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                Clean Slate — No Mistakes Recorded Yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                Start practicing MCQs or take a CEE Simulator mock test. Any question you answer incorrectly is automatically captured here for targeted mastery.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <Link
                  href="/dashboard/practice"
                  className="rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
                >
                  Practice Chapter MCQs
                </Link>
                <Link
                  href="/dashboard/simulator"
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Open CEE Simulator
                </Link>
              </div>
            </>
          ) : (
            <>
              <Filter className="h-8 w-8 text-slate-400 mx-auto" />
              <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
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
