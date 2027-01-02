"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import { MEC_PROGRAM_GROUPS, getMecProgramGroupSpec } from "@/data/mec-syllabus";
import type {
  CeePublicHomepageData,
  PublicSampleMcqItem,
} from "@/lib/curriculum/public-cee";
import type { CeeProgramGroup } from "@/types/database";

const OFFICIAL_SUBJECT_QS: Record<
  CeePublicHomepageData["subjects"][number]["key"],
  number
> = {
  physics: 50,
  chemistry: 50,
  botany: 40,
  zoology: 40,
  mat: 20,
};

interface CheckedAnswer {
  questionId: string;
  isCorrect: boolean;
  correctLabel: string;
  explanation: string;
}

const FALLBACK_HERO_QUESTION: PublicSampleMcqItem = {
  id: "1b405766-19de-4183-8dbd-4c8f4fdd8269",
  question_text:
    "Who modified the classical Cell Theory in 1855 with the statement 'Omnis cellula-e cellula' (all cells arise from pre-existing cells)?",
  difficulty: "easy",
  source: "Original CEE Nepal Botany Lesson Practice",
  source_year: null,
  cognitive_level: "recall",
  subject_title: "Botany",
  chapter_title: "Cell Biology",
  mec_section: "Botany",
  options: [
    { option_label: "A", option_text: "Rudolf Virchow" },
    { option_label: "B", option_text: "Robert Hooke" },
    { option_label: "C", option_text: "Matthias Schleiden" },
    { option_label: "D", option_text: "Antonie van Leeuwenhoek" },
  ],
};

export function HeroOmrQuestionCard({
  question,
}: {
  question: PublicSampleMcqItem | null;
}) {
  const item = question ?? FALLBACK_HERO_QUESTION;
  const [selected, setSelected] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<CheckedAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectBubble(label: string) {
    if (checking) return;
    setSelected(label);
    setError(null);
    setChecking(true);

    try {
      const res = await fetch("/api/public/sample-mcq/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questionId: item.id, selectedLabel: label }),
      });
      const data = (await res.json()) as CheckedAnswer & { error?: string };
      if (!res.ok || !data.correctLabel) {
        setError(data.error ?? "Unable to check your answer right now.");
        return;
      }
      setResult(data);
    } catch {
      setError("Network error while checking this answer.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="border border-slate-300 dark:border-slate-700 bg-[#FFFFFF] dark:bg-[#111C2E]">
      {/* Exam Sheet Header Strip */}
      <div className="border-b border-slate-200 dark:border-slate-700 px-5 py-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100">
          <span className="inline-block h-2 w-2 rounded-full bg-[#C2416B]" />
          <span>OMR Practice Check</span>
          <span className="text-slate-400">·</span>
          <span className="text-slate-600 dark:text-slate-300">
            {item.subject_title}
            {item.chapter_title ? ` (${item.chapter_title})` : ""}
          </span>
        </div>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums">
          +1 / −0.25 mark
        </span>
      </div>

      {/* Question Stem & OMR Bubbles */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="font-display text-base sm:text-lg font-semibold text-[#0B1F3A] dark:text-white leading-snug">
          <MathText text={item.question_text} />
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {item.options.map((opt) => {
            const isPicked = selected === opt.option_label;
            const isCorrectOpt = result?.correctLabel === opt.option_label;
            const isWrongPicked =
              Boolean(result) && isPicked && !result?.isCorrect;

            let bubbleStyle =
              "border-[#C2416B] text-[#C2416B] bg-[#FFFFFF] dark:bg-slate-950";
            let rowStyle =
              "hover:bg-slate-50 dark:hover:bg-slate-800/60 text-[#0B1F3A] dark:text-slate-100";

            if (isCorrectOpt) {
              bubbleStyle =
                "border-[#15803D] bg-[#15803D] text-white";
              rowStyle =
                "bg-emerald-50/70 dark:bg-emerald-950/30 text-[#0B1F3A] dark:text-white";
            } else if (isWrongPicked) {
              bubbleStyle =
                "border-[#B91C1C] bg-[#B91C1C] text-white";
              rowStyle =
                "bg-red-50/70 dark:bg-red-950/30 text-[#0B1F3A] dark:text-white";
            } else if (isPicked) {
              bubbleStyle =
                "border-[#0B1F3A] bg-[#0B1F3A] text-white dark:border-[#1D4ED8] dark:bg-[#1D4ED8]";
            }

            return (
              <button
                key={opt.option_label}
                type="button"
                disabled={checking}
                onClick={() => handleSelectBubble(opt.option_label)}
                className={`w-full text-left py-2.5 px-2 flex items-center gap-3 transition-colors ${rowStyle}`}
              >
                <span
                  aria-hidden="true"
                  className={`h-7 w-7 rounded-full border-2 text-xs font-bold flex items-center justify-center shrink-0 tabular-nums transition-colors ${bubbleStyle}`}
                >
                  {opt.option_label}
                </span>
                <span className="flex-1 text-sm leading-snug">
                  <MathText text={opt.option_text} />
                </span>
                {checking && isPicked && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1D4ED8] shrink-0" />
                )}
                {isCorrectOpt && (
                  <CheckCircle2 className="h-4 w-4 text-[#15803D] dark:text-emerald-400 shrink-0" />
                )}
                {isWrongPicked && (
                  <XCircle className="h-4 w-4 text-[#B91C1C] dark:text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {error && (
          <div className="border-l-2 border-[#B91C1C] bg-red-50 dark:bg-red-950/30 px-3 py-2 text-xs text-[#B91C1C] dark:text-red-300 flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result ? (
          <div
            className={`border-l-2 pl-3.5 py-1 space-y-1.5 text-xs sm:text-sm ${
              result.isCorrect
                ? "border-[#15803D]"
                : "border-[#B91C1C]"
            }`}
          >
            <p
              className={`font-semibold ${
                result.isCorrect
                  ? "text-[#15803D] dark:text-emerald-400"
                  : "text-[#B91C1C] dark:text-red-400"
              }`}
            >
              {result.isCorrect
                ? `Correct. Answer is ${result.correctLabel}.`
                : `Not quite. You selected ${selected}; correct answer is ${result.correctLabel}.`}
            </p>
            {result.explanation && (
              <div className="text-slate-700 dark:text-slate-300 leading-relaxed">
                <MathText text={result.explanation} />
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Select an OMR bubble to check the answer and view its explanation.
          </p>
        )}

        <div className="pt-2 flex items-center justify-between gap-2 text-xs border-t border-slate-200 dark:border-slate-800">
          <span className="text-slate-500 dark:text-slate-400">
            {item.source_year
              ? `${item.source} (${item.source_year})`
              : item.source}
          </span>
          <Link
            href="/sample#sample-mcqs"
            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            Try more sample questions
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CeeSubjectsWeightageTable({
  data,
  totalTopics,
}: {
  data: CeePublicHomepageData;
  totalTopics: number;
}) {
  const [selectedGroup, setSelectedGroup] =
    useState<CeeProgramGroup>("group_1_mbbs");
  const activeGroupSpec = getMecProgramGroupSpec(selectedGroup);

  return (
    <div className="space-y-6">
      {/* Group Selector + Single Summary Line */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex flex-wrap border border-slate-300 dark:border-slate-700 divide-x divide-slate-300 dark:divide-slate-700"
          role="tablist"
          aria-label="Exam program group"
        >
          {MEC_PROGRAM_GROUPS.map((grp) => (
            <button
              key={grp.id}
              type="button"
              role="tab"
              aria-selected={selectedGroup === grp.id}
              onClick={() => setSelectedGroup(grp.id)}
              className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                selectedGroup === grp.id
                  ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                  : "bg-[#FFFFFF] dark:bg-[#111C2E] text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {grp.code}
            </button>
          ))}
        </div>

        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          {data.totalCeeChapters} chapters · {totalTopics} curriculum topics · 180 minutes · +1 / −0.25
        </p>
      </div>

      {/* Group Breakdown Strip when switching Groups I–IV */}
      {selectedGroup !== "group_1_mbbs" && (
        <div className="border-l-2 border-[#1D4ED8] pl-4 py-1 text-xs sm:text-sm text-slate-700 dark:text-slate-300 space-y-1">
          <p className="font-semibold text-[#0B1F3A] dark:text-white">
            {activeGroupSpec.code}: {activeGroupSpec.shortLabel}
          </p>
          <p>
            {activeGroupSpec.distribution
              .map((d) => `${d.label}: ${d.questions} Qs`)
              .join(" · ")}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {activeGroupSpec.readinessNote}
          </p>
        </div>
      )}

      {/* Ruled Question-Paper Subject Weightage Table */}
      <div className="border border-slate-300 dark:border-slate-700 bg-[#FFFFFF] dark:bg-[#111C2E] overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-[#0B1F3A] text-white text-xs">
              <th className="py-3 px-4 font-semibold">Subject</th>
              <th className="py-3 px-4 font-semibold">Exam Questions</th>
              <th className="py-3 px-4 font-semibold">Chapters</th>
              <th className="py-3 px-4 font-semibold">Practice Bank</th>
              <th className="py-3 px-4 font-semibold text-right">Study</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
            {data.subjects.map((subj) => (
              <tr
                key={subj.key}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <td className="py-3.5 px-4">
                  <Link
                    href={subj.href}
                    className="font-display font-semibold text-[#0B1F3A] dark:text-white hover:text-[#1D4ED8] dark:hover:text-blue-400"
                  >
                    {subj.title}
                  </Link>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 max-w-md">
                    {subj.description}
                  </p>
                </td>
                <td className="py-3.5 px-4 font-semibold text-[#0B1F3A] dark:text-slate-100 tabular-nums whitespace-nowrap">
                  {OFFICIAL_SUBJECT_QS[subj.key]} Qs
                </td>
                <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                  {subj.chaptersCount}
                </td>
                <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300 tabular-nums whitespace-nowrap">
                  {subj.mcqCount.toLocaleString()} MCQs
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <Link
                    href={subj.href}
                    className="text-xs font-semibold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                  >
                    Open
                  </Link>
                  <span className="mx-2 text-slate-300 dark:text-slate-600">|</span>
                  <Link
                    href="/dashboard/notes"
                    className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white hover:underline"
                  >
                    Notes
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
              <td className="py-2.5 px-4">Full Paper Total</td>
              <td className="py-2.5 px-4 tabular-nums">200 Qs</td>
              <td className="py-2.5 px-4 tabular-nums">{data.totalCeeChapters}</td>
              <td className="py-2.5 px-4 tabular-nums">
                {data.totalPublishedMcqs.toLocaleString()} MCQs
              </td>
              <td className="py-2.5 px-4 text-right">
                <Link
                  href="/pathways/cee-mecee-bl"
                  className="text-[#1D4ED8] dark:text-blue-400 hover:underline"
                >
                  All Chapters →
                </Link>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
