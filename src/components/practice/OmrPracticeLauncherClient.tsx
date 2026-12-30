"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Loader2,
  PlayCircle,
  ShieldCheck,
} from "lucide-react";
import { startCustomPracticeAction } from "@/app/dashboard/practice/actions";

export interface OmrSubjectOption {
  id: string;
  title: string;
}

export interface OmrChapterOption {
  id: string;
  subjectId: string;
  title: string;
  questionCount: number;
}

export function OmrPracticeLauncherClient({
  pathwayId,
  pathwayTitle,
  programGroupNote,
  subjects,
  chapters,
  totalPublishedQuestions,
  totalPyqQuestions,
}: {
  pathwayId: string | null;
  pathwayTitle: string;
  programGroupNote?: string;
  subjects: OmrSubjectOption[];
  chapters: OmrChapterOption[];
  totalPublishedQuestions: number;
  totalPyqQuestions: number;
}) {
  const [state, formAction, pending] = useActionState(
    startCustomPracticeAction,
    {}
  );
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "pyq_only" | "numerical_only">("all");
  const [questionCount, setQuestionCount] = useState("50");
  const [negativeMarking, setNegativeMarking] = useState<"on" | "off">("on");

  const filteredChapters = useMemo(() => {
    if (!subjectId) return chapters;
    return chapters.filter((c) => c.subjectId === subjectId);
  }, [chapters, subjectId]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <CheckSquare className="h-3.5 w-3.5" />
              Realistic Paper-Exam OMR Practice Mode
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Bubble-Sheet OMR Practice with Marking-Error Detection
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Practice bubbling circular A/B/C/D OMR rows side-by-side with questions. Catch
              double-bubble smudges and skipped-row alignment drifts before real exam day. Every
              incorrect answer automatically logs to your Mistake Notebook.
            </p>
            {programGroupNote && (
              <p className="text-[11px] text-emerald-200/90 leading-snug">
                Active Blueprint: {programGroupNote}
              </p>
            )}
          </div>
          <Link
            href="/dashboard/simulator"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-semibold text-white shrink-0 w-fit"
          >
            <ShieldCheck className="h-4 w-4 text-emerald-300" />
            Full 200-Q MEC Simulator
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="rounded-lg bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-medium text-slate-200">Active Pathway</p>
            <p className="text-base font-bold truncate">{pathwayTitle}</p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-medium text-slate-200">Verified Pool</p>
            <p className="text-base font-bold tabular-nums">{totalPublishedQuestions} MCQs</p>
          </div>
          <div className="rounded-lg bg-white/10 border border-white/15 p-3 col-span-2 sm:col-span-1">
            <p className="text-[11px] font-medium text-slate-200">Past-Year (PYQs)</p>
            <p className="text-base font-bold tabular-nums">{totalPyqQuestions} PYQs</p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          action={formAction}
          className="lg:col-span-7 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs space-y-5"
        >
          <input type="hidden" name="pathwayId" value={pathwayId ?? ""} />
          <input type="hidden" name="viewMode" value="omr" />
          <input type="hidden" name="preset" value="custom" />
          <input type="hidden" name="difficulty" value="all" />
          <input type="hidden" name="negativeMarking" value={negativeMarking} />

          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
            Configure OMR Sheet Session
          </h2>

          {state.error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-800 dark:text-rose-200 flex items-center gap-2"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{state.error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Subject Filter
              </label>
              <select
                name="subjectId"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setChapterId("");
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
              >
                <option value="">All Subjects Combined</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Chapter Focus
              </label>
              <select
                name="chapterId"
                value={chapterId}
                onChange={(e) => setChapterId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
              >
                <option value="">All Chapters</option>
                {filteredChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.questionCount} Qs)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Question Source
              </label>
              <select
                name="sourceFilter"
                value={sourceFilter}
                onChange={(e) =>
                  setSourceFilter(
                    e.target.value as "all" | "pyq_only" | "numerical_only"
                  )
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
              >
                <option value="all">All Published Questions</option>
                <option value="pyq_only">Past-Year PYQs Only</option>
                <option value="numerical_only">Physics &amp; Chemistry Numericals</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                OMR Bubble Count
              </label>
              <select
                name="questionCount"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
              >
                <option value="20">20 Bubbles (20 min sprint)</option>
                <option value="50">50 Bubbles (50 min section)</option>
                <option value="100">100 Bubbles (100 min half-mock)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
              <span>MEC Negative Marking (-0.25):</span>
              <button
                type="button"
                onClick={() =>
                  setNegativeMarking((v) => (v === "on" ? "off" : "on"))
                }
                className={`rounded-lg px-3 py-1 font-bold ${
                  negativeMarking === "on"
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {negativeMarking === "on" ? "Enabled (+1 / -0.25)" : "Off (+1 / 0)"}
              </button>
            </div>

            <button
              type="submit"
              disabled={pending || !pathwayId}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] hover:opacity-95 disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white"
            >
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="h-4 w-4" />
              )}
              Open OMR Sheet
            </button>
          </div>
        </form>

        <aside className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
            What OMR Mode Trains
          </h3>
          <ul className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Double-Bubble Lock:</strong> Prevents accidental second darkening on already-answered rows unless explicitly cleared.
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Skipped-Row Drift Detector:</strong> Highlights skipped question numbers before subsequent filled rows so you never shift 50 bubbles off by 1 row!
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Server Autosave &amp; Ecosystem Sync:</strong> Bubbles autosave every click and wrong answers auto-populate Mistake Notebook + Analytics.
              </span>
            </li>
          </ul>
        </aside>
      </div>
    </div>
  );
}
