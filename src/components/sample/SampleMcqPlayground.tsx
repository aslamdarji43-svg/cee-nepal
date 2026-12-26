"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Flag,
  HelpCircle,
  Loader2,
  Lock,
  XCircle,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { classifyQuestionSourceBadge } from "@/lib/exams/scoring";
import type { PublicSampleMcqItem } from "@/lib/curriculum/public-cee";

interface CheckedResult {
  questionId: string;
  isCorrect: boolean;
  correctLabel: string;
  explanation: string;
  optionExplanations: Record<string, string>;
}

interface SampleMcqPlaygroundProps {
  questions: PublicSampleMcqItem[];
  totalVerifiedCeeMcqs?: number;
}

export function SampleMcqPlayground({
  questions,
  totalVerifiedCeeMcqs = 0,
}: SampleMcqPlaygroundProps) {
  const [selectedByQ, setSelectedByQ] = useState<Record<string, string>>({});
  const [resultsByQ, setResultsByQ] = useState<Record<string, CheckedResult>>(
    {}
  );
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [errorByQ, setErrorByQ] = useState<Record<string, string>>({});

  async function handleCheckOption(questionId: string, label: string) {
    if (resultsByQ[questionId]) return;

    setSelectedByQ((prev) => ({ ...prev, [questionId]: label }));
    setErrorByQ((prev) => {
      const next = { ...prev };
      delete next[questionId];
      return next;
    });
    setCheckingId(questionId);

    try {
      const res = await fetch("/api/public/sample-mcq/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId, selectedLabel: label }),
      });

      const data = (await res.json()) as CheckedResult & { error?: string };
      if (!res.ok || !data.correctLabel) {
        setErrorByQ((prev) => ({
          ...prev,
          [questionId]: data.error ?? "Unable to check answer right now.",
        }));
        return;
      }

      setResultsByQ((prev) => ({ ...prev, [questionId]: data }));
    } catch {
      setErrorByQ((prev) => ({
        ...prev,
        [questionId]: "Network error while checking this sample question.",
      }));
    } finally {
      setCheckingId(null);
    }
  }

  const solvedCount = Object.keys(resultsByQ).length;
  const correctCount = Object.values(resultsByQ).filter(
    (r) => r.isCorrect
  ).length;

  return (
    <section id="sample-mcqs" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E2DA] dark:border-slate-800 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300">
            <ClipboardCheck className="h-3.5 w-3.5" />
            Free Sample Practice · No Login Required
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white mt-2">
            Try Sample CEE MCQs with Option-Wise Reasoning
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
            Click any option below to check your answer. Answer keys stay protected until you choose an option — matching our examination engine.
          </p>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] px-4 py-2 text-xs font-bold text-[#0F294A] dark:text-white shrink-0">
          Score:{" "}
          <span className="text-[#1B6B52] dark:text-emerald-300">
            {correctCount} / {solvedCount}
          </span>{" "}
          attempted ({questions.length} sample Qs)
        </div>
      </div>

      {questions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D192B] p-8 text-center text-sm text-slate-500">
          Sample MCQs are temporarily unavailable. Please try again shortly.
        </div>
      ) : (
        <div className="space-y-5">
          {questions.map((q, idx) => {
            const selected = selectedByQ[q.id];
            const result = resultsByQ[q.id];
            const err = errorByQ[q.id];
            const sourceBadge = classifyQuestionSourceBadge({
              source: q.source,
              sourceYear: q.source_year,
              isVerified: true,
              questionStyle: q.source_year || q.source.toLowerCase().includes("pyq") ? "pyq" : "conceptual",
            });

            return (
              <article
                key={q.id}
                id={`q-${q.id}`}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#0B1F3A] dark:bg-blue-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                      Q{idx + 1}
                    </span>
                    <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {q.subject_title || q.mec_section}
                      {q.chapter_title ? ` · ${q.chapter_title}` : ""}
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                        q.difficulty === "easy"
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                          : q.difficulty === "hard"
                          ? "bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300"
                          : "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300"
                      }`}
                    >
                      {q.difficulty}
                    </span>
                    <span
                      className={`rounded-md px-2.5 py-0.5 text-[11px] font-semibold ${
                        sourceBadge.kind === "official_pyq"
                          ? "bg-indigo-50 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                          : sourceBadge.kind === "adapted_pyq"
                            ? "bg-purple-50 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300"
                            : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                      }`}
                    >
                      {sourceBadge.label}
                    </span>
                  </div>

                  <Link
                    href={`/feedback?page=${encodeURIComponent(`/sample#q-${q.id}`)}`}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                  >
                    <Flag className="h-3 w-3" />
                    Report Error
                  </Link>
                </div>

                <div className="text-sm sm:text-base font-semibold text-[#0B1F3A] dark:text-white leading-relaxed">
                  <MathText text={q.question_text} />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isPicked = selected === opt.option_label;
                    const isCorrectOpt =
                      result?.correctLabel === opt.option_label;
                    const isWrongPicked =
                      Boolean(result) && isPicked && !result.isCorrect;

                    let cardClass =
                      "border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 text-slate-800 dark:text-slate-200 hover:border-[#1D4ED8] hover:bg-blue-50/40 dark:hover:bg-blue-950/30";
                    if (isCorrectOpt) {
                      cardClass =
                        "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100";
                    } else if (isWrongPicked) {
                      cardClass =
                        "border-rose-400 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100";
                    }

                    return (
                      <button
                        key={opt.option_label}
                        type="button"
                        disabled={Boolean(result) || checkingId === q.id}
                        onClick={() =>
                          handleCheckOption(q.id, opt.option_label)
                        }
                        className={`text-left rounded-xl border p-3.5 text-xs sm:text-sm transition-all flex items-start gap-2.5 disabled:cursor-default ${cardClass}`}
                      >
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-bold text-[#0B1F3A] dark:text-white">
                          {opt.option_label}
                        </span>
                        <span className="flex-1 pt-0.5 leading-snug">
                          <MathText text={opt.option_text} />
                        </span>
                        {checkingId === q.id && isPicked && (
                          <Loader2 className="h-4 w-4 animate-spin shrink-0 mt-1 text-[#1D4ED8]" />
                        )}
                        {isCorrectOpt && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-1" />
                        )}
                        {isWrongPicked && (
                          <XCircle className="h-4 w-4 text-rose-600 shrink-0 mt-1" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {err && (
                  <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{err}</span>
                  </div>
                )}

                {result && (
                  <div className="rounded-2xl border border-blue-200 dark:border-blue-900/70 bg-blue-50/50 dark:bg-blue-950/25 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                          result.isCorrect
                            ? "text-emerald-700 dark:text-emerald-300"
                            : "text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {result.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        {result.isCorrect
                          ? `Correct! Answer: ${result.correctLabel}`
                          : `Incorrect (You chose ${selected}) — Correct Answer: ${result.correctLabel}`}
                      </span>
                    </div>

                    {result.explanation && (
                      <div className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                        <strong className="text-[#0B1F3A] dark:text-white inline-flex items-center gap-1 mr-1">
                          <HelpCircle className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
                          Key Concept:
                        </strong>
                        <MathText text={result.explanation} />
                      </div>
                    )}

                    {Object.keys(result.optionExplanations).length > 0 && (
                      <div className="pt-2 border-t border-blue-200/70 dark:border-blue-900/60 space-y-1.5">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                          Option-Wise Reasoning
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {(["A", "B", "C", "D"] as const).map((lbl) => {
                            const text = result.optionExplanations[lbl];
                            if (!text) return null;
                            const isAns = result.correctLabel === lbl;
                            return (
                              <div
                                key={lbl}
                                className={`rounded-xl px-3 py-2 text-xs leading-relaxed border ${
                                  isAns
                                    ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900 text-emerald-950 dark:text-emerald-100"
                                    : "bg-white/80 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                <span className="font-extrabold mr-1">
                                  {lbl}:
                                </span>
                                <MathText text={text} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Gate Banner to full authenticated bank */}
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 border border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 uppercase tracking-wider">
            <Lock className="h-3.5 w-3.5" />
            Full Entrance Preparation Inside
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold">
            Want to practice all{" "}
            {totalVerifiedCeeMcqs > 0
              ? `${totalVerifiedCeeMcqs.toLocaleString()} verified MCQs`
              : "verified CEE MCQs"}
            , timed 200-Q CBT Mock Tests, and Mistake Notebook?
          </h3>
          <p className="text-xs sm:text-sm text-slate-300">
            Create your free verified student account using Gmail OTP or optional Mobile SMS OTP to unlock every MEC chapter, personalized analytics, and spaced revision flashcards.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/register?pathway=cee-mecee-bl"
            className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] hover:bg-blue-500 px-5 py-3 text-xs sm:text-sm font-bold text-white transition-colors"
          >
            Create Free Student Account
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl border border-white/25 hover:bg-white/10 px-4 py-3 text-xs sm:text-sm font-bold text-white transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
