"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Search,
  Trash2,
  Zap,
} from "lucide-react";
import {
  adminCreateQotdAction,
  adminDeleteQotdAction,
  adminToggleQotdPublishAction,
  adminUpdateQotdAction,
} from "@/app/dashboard/qotd/actions";
import { getNptDateString } from "@/lib/ecosystem/scoring";
import { MathText } from "@/components/math/MathText";
import type {
  DailyQuestionRecord,
  OptionLabel,
  QuestionDifficulty,
} from "@/types/database";

export interface AdminQotdRow extends DailyQuestionRecord {
  correct_label: OptionLabel;
  explanation: string;
  pathway_label: string;
  submission_count: number;
  correct_count: number;
}

export interface SourceQuestionSnippet {
  id: string;
  pathway_id: string;
  subject_id: string;
  question_text: string;
  difficulty: QuestionDifficulty;
  image_url: string | null;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctLabel: OptionLabel;
  explanation: string;
}

interface QotdManagerProps {
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
  scheduledRows: AdminQotdRow[];
  bankQuestions: SourceQuestionSnippet[];
}

export function QotdManager({
  pathways,
  subjects,
  scheduledRows,
  bankQuestions,
}: QotdManagerProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bankSearch, setBankSearch] = useState("");

  const [pathwayId, setPathwayId] = useState(pathways[0]?.id ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [sourceQuestionId, setSourceQuestionId] = useState<string | null>(null);
  const [scheduledDate, setScheduledDate] = useState(getNptDateString());
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctLabel, setCorrectLabel] = useState<OptionLabel>("A");
  const [explanation, setExplanation] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>("medium");
  const [pointsReward, setPointsReward] = useState(25);
  const [isPublished, setIsPublished] = useState(false);

  const pathwaySubjects = subjects.filter((s) => s.pathway_id === pathwayId);
  const matchingBank = bankQuestions
    .filter((q) => {
      if (pathwayId && q.pathway_id !== pathwayId) return false;
      if (
        bankSearch.trim() &&
        !q.question_text.toLowerCase().includes(bankSearch.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    })
    .slice(0, 12);

  function loadFromBank(q: SourceQuestionSnippet) {
    setEditingId(null);
    setSourceQuestionId(q.id);
    setPathwayId(q.pathway_id);
    setSubjectId(q.subject_id);
    setQuestionText(q.question_text);
    setOptionA(q.optionA);
    setOptionB(q.optionB);
    setOptionC(q.optionC);
    setOptionD(q.optionD);
    setCorrectLabel(q.correctLabel);
    setExplanation(q.explanation);
    setImageUrl(q.image_url ?? "");
    setDifficulty(q.difficulty);
    setFeedback("Loaded question into editor. Pick a schedule date (NPT) and save!");
  }

  function loadForEdit(row: AdminQotdRow) {
    if (row.is_published) {
      setFeedback("Unpublish the QOTD first before editing it.");
      return;
    }
    setEditingId(row.id);
    setSourceQuestionId(row.source_question_id);
    setPathwayId(row.pathway_id);
    setSubjectId(row.subject_id ?? "");
    setScheduledDate(row.scheduled_date);
    setQuestionText(row.question_text);
    setOptionA(row.option_a);
    setOptionB(row.option_b);
    setOptionC(row.option_c);
    setOptionD(row.option_d);
    setCorrectLabel(row.correct_label);
    setExplanation(row.explanation);
    setImageUrl(row.image_url ?? "");
    setDifficulty(row.difficulty);
    setPointsReward(row.points_reward);
    setIsPublished(row.is_published);
  }

  function resetForm() {
    setEditingId(null);
    setSourceQuestionId(null);
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setExplanation("");
    setImageUrl("");
    setIsPublished(false);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = editingId
        ? await adminUpdateQotdAction({
            id: editingId,
            pathwayId,
            scheduledDate,
            questionText,
            optionA,
            optionB,
            optionC,
            optionD,
            correctLabel,
            explanation,
            imageUrl: imageUrl || null,
            difficulty,
            pointsReward,
            isPublished,
          })
        : await adminCreateQotdAction({
            pathwayId,
            subjectId: subjectId || null,
            sourceQuestionId,
            scheduledDate,
            questionText,
            optionA,
            optionB,
            optionC,
            optionD,
            correctLabel,
            explanation,
            imageUrl: imageUrl || null,
            difficulty,
            pointsReward,
            isPublished,
          });

      if (!res.ok) {
        setFeedback(res.error ?? "Unable to save QOTD.");
      } else {
        setFeedback(editingId ? "Draft QOTD updated!" : "Daily question scheduled!");
        resetForm();
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 flex items-center gap-1.5">
            <Zap className="h-4 w-4 text-amber-300" />
            Admin QOTD Scheduler
          </p>
          <h1 className="text-2xl font-extrabold mt-1">
            Question of the Day Manager
          </h1>
          <p className="text-xs text-blue-100/90 mt-1">
            Schedule 1 daily question per pathway (opens 12:00 AM NPT, closes 11:59 PM NPT). Reuse MCQs from your verified bank or author new ones.
          </p>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              {editingId ? "Edit Draft QOTD" : "Create / Schedule Daily Question"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-semibold text-slate-500 hover:underline"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Target Pathway
              </label>
              <select
                value={pathwayId}
                onChange={(e) => {
                  setPathwayId(e.target.value);
                  setSubjectId("");
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Subject (Optional)
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="">General</option>
                {pathwaySubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Scheduled Date (NPT)
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Question Statement (supports LaTeX $...$ / $$...$$)
            </label>
            <textarea
              required
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Option A</label>
              <input
                required
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option B</label>
              <input
                required
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option C</label>
              <input
                required
                value={optionC}
                onChange={(e) => setOptionC(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Option D</label>
              <input
                required
                value={optionD}
                onChange={(e) => setOptionD(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Correct Option</label>
              <select
                value={correctLabel}
                onChange={(e) => setCorrectLabel(e.target.value as OptionLabel)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="A">Option A</option>
                <option value="B">Option B</option>
                <option value="C">Option C</option>
                <option value="D">Option D</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as QuestionDifficulty)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Reward Pts</label>
              <input
                type="number"
                min={5}
                max={200}
                value={pointsReward}
                onChange={(e) => setPointsReward(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Image URL (Opt)</label>
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Detailed Solution Explanation (Hidden until 11:59 PM NPT)
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8]"
              />
              Publish for scheduled date (students only see when opens_at arrives)
            </label>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              <Plus className="h-4 w-4" />
              {pending ? "Saving..." : editingId ? "Update Draft QOTD" : "Save QOTD"}
            </button>
          </div>
        </form>

        {/* Quick Reuse from Question Bank */}
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
          <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
            Pick From Verified Question Bank
          </h3>
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={bankSearch}
              onChange={(e) => setBankSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-8 pr-3 py-2 text-xs"
            />
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {matchingBank.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No published questions match filter.
              </p>
            ) : (
              matchingBank.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => loadFromBank(q)}
                  className="w-full text-left rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#1D4ED8] p-3 text-xs space-y-1 transition-colors"
                >
                  <p className="font-medium text-slate-800 dark:text-slate-200 line-clamp-2">
                    <MathText text={q.question_text} />
                  </p>
                  <span className="inline-block text-[10px] font-semibold uppercase text-[#1D4ED8] dark:text-blue-400">
                    Load ({q.difficulty}) →
                  </span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Scheduled List */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3 shadow-sm">
        <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
          <Calendar className="h-4 w-4 text-[#1D4ED8]" />
          Scheduled & Past QOTDs ({scheduledRows.length})
        </h2>
        <div className="space-y-2.5">
          {scheduledRows.map((row) => (
            <div
              key={row.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#0B1F3A] dark:text-white">
                    {row.scheduled_date}
                  </span>
                  <span className="rounded bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-semibold text-[#1D4ED8] dark:text-blue-300">
                    {row.pathway_label}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 font-bold ${
                      row.is_published
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
                        : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {row.is_published ? "Published" : "Draft"}
                  </span>
                  <span className="text-slate-500">
                    {row.submission_count} attempts ({row.correct_count} correct) • Ans: {row.correct_label}
                  </span>
                </div>
                <p className="text-slate-700 dark:text-slate-300 line-clamp-2">
                  <MathText text={row.question_text} />
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!row.is_published && (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() => loadForEdit(row)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </button>
                )}
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await adminToggleQotdPublishAction(
                        row.id,
                        !row.is_published
                      );
                      if (!res.ok) setFeedback(res.error ?? "Failed");
                      else router.refresh();
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  {row.is_published ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5" /> Unpublish
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5" /> Publish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      await adminDeleteQotdAction(row.id);
                      router.refresh();
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 text-red-600 px-2.5 py-1.5 font-semibold hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
