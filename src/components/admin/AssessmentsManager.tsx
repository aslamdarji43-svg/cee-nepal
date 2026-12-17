"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  ClipboardList,
  Eye,
  EyeOff,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import {
  deleteExamAction,
  deleteQuestionAction,
  saveExamAction,
  saveQuestionAction,
  setExamQuestionsAction,
  toggleExamPublishAction,
  toggleQuestionFlagAction,
  type AdminActionResult,
} from "@/app/admin/assessments/actions";
import type {
  ChapterRecord,
  ExamQuestionRecord,
  ExamRecord,
  OptionLabel,
  PathwayRecord,
  QuestionOptionRecord,
  QuestionRecord,
  QuestionSolutionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface AssessmentsManagerProps {
  hasExamsSchema: boolean;
  pathways: PathwayRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  questions: QuestionRecord[];
  options: QuestionOptionRecord[];
  solutions: QuestionSolutionRecord[];
  exams: ExamRecord[];
  examQuestions: ExamQuestionRecord[];
}

export function AssessmentsManager({
  hasExamsSchema,
  pathways,
  subjects,
  chapters,
  topics,
  questions,
  options,
  solutions,
  exams,
  examQuestions,
}: AssessmentsManagerProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"questions" | "exams">("questions");
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<AdminActionResult | null>(null);

  // Question editor state
  const [questionFormOpen, setQuestionFormOpen] = useState<
    QuestionRecord | "new" | null
  >(null);
  const [qPathwayId, setQPathwayId] = useState(pathways[0]?.id ?? "");
  const [qSubjectId, setQSubjectId] = useState("");
  const [qChapterId, setQChapterId] = useState("");
  const [qTopicId, setQTopicId] = useState("");
  const [previewStem, setPreviewStem] = useState("");
  const [previewExplanation, setPreviewExplanation] = useState("");

  // Exam editor state
  const [examFormOpen, setExamFormOpen] = useState<ExamRecord | "new" | null>(
    null
  );
  const [ePathwayId, setEPathwayId] = useState(pathways[0]?.id ?? "");
  const [selectedExamForAssign, setSelectedExamForAssign] =
    useState<ExamRecord | null>(exams[0] ?? null);
  const [assignedIds, setAssignedIds] = useState<string[]>(() =>
    exams[0]
      ? examQuestions
          .filter((eq) => eq.exam_id === exams[0].id)
          .map((eq) => eq.question_id)
      : []
  );

  const optionsByQ = new Map<string, QuestionOptionRecord[]>();
  for (const opt of options) {
    const arr = optionsByQ.get(opt.question_id) ?? [];
    arr.push(opt);
    optionsByQ.set(opt.question_id, arr);
  }
  const solutionByQ = new Map(solutions.map((s) => [s.question_id, s]));

  function runAction(fn: () => Promise<AdminActionResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.success) {
        onSuccess?.();
        router.refresh();
      }
    });
  }

  function openNewQuestion() {
    const pId = pathways[0]?.id ?? "";
    const firstSub = subjects.find((s) => s.pathway_id === pId)?.id ?? "";
    setQPathwayId(pId);
    setQSubjectId(firstSub);
    setQChapterId("");
    setQTopicId("");
    setPreviewStem("");
    setPreviewExplanation("");
    setQuestionFormOpen("new");
  }

  function openEditQuestion(q: QuestionRecord) {
    const sol = solutionByQ.get(q.id);
    setQPathwayId(q.pathway_id);
    setQSubjectId(q.subject_id);
    setQChapterId(q.chapter_id ?? "");
    setQTopicId(q.topic_id ?? "");
    setPreviewStem(q.question_text);
    setPreviewExplanation(sol?.explanation ?? "");
    setQuestionFormOpen(q);
  }

  function handleQuestionSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    runAction(
      () => saveQuestionAction(formData),
      () => setQuestionFormOpen(null)
    );
  }

  function handleExamSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    runAction(
      () => saveExamAction(formData),
      () => setExamFormOpen(null)
    );
  }

  const qSubjects = subjects.filter((s) => s.pathway_id === qPathwayId);
  const qChapters = chapters.filter((c) => c.subject_id === qSubjectId);
  const qTopics = topics.filter((t) => t.chapter_id === qChapterId);
  const eSubjects = subjects.filter((s) => s.pathway_id === ePathwayId);

  const editOpts =
    questionFormOpen && questionFormOpen !== "new"
      ? optionsByQ.get(questionFormOpen.id) ?? []
      : [];
  const getOptVal = (label: OptionLabel) =>
    editOpts.find((o) => o.option_label === label)?.option_text ?? "";
  const editSol =
    questionFormOpen && questionFormOpen !== "new"
      ? solutionByQ.get(questionFormOpen.id)
      : undefined;

  return (
    <div className="space-y-6">
      {!hasExamsSchema && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          Run{" "}
          <code className="font-mono">
            supabase/migrations/202612170004_mcq_and_exams.sql
          </code>{" "}
          in Supabase SQL Editor to enable Question Bank and Exam management.
        </div>
      )}

      {feedback?.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {feedback.error}
        </div>
      )}

      {feedback?.success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{feedback.success}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => setTab("questions")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "questions"
              ? "bg-[#0B1F3A] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          Question Bank ({questions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("exams")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "exams"
              ? "bg-[#0B1F3A] text-white"
              : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Examinations ({exams.length})
        </button>
      </div>

      {/* QUESTION BANK TAB */}
      {tab === "questions" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Supports KaTeX math (`$...$` / `$$...$$`) and chemical equations
              (`$\ce{"{"}H2SO4{"}"}$`).
            </p>
            <button
              type="button"
              onClick={openNewQuestion}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              New Question
            </button>
          </div>

          {questionFormOpen && (
            <form
              onSubmit={handleQuestionSubmit}
              className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0B1F3A]">
                {questionFormOpen === "new"
                  ? "Create MCQ Question"
                  : "Edit MCQ Question"}
              </h2>
              {questionFormOpen !== "new" && (
                <input type="hidden" name="id" value={questionFormOpen.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  name="pathwayId"
                  required
                  value={qPathwayId}
                  onChange={(e) => {
                    const nextP = e.target.value;
                    setQPathwayId(nextP);
                    setQSubjectId(
                      subjects.find((s) => s.pathway_id === nextP)?.id ?? ""
                    );
                    setQChapterId("");
                    setQTopicId("");
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  {pathways.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>

                <select
                  name="subjectId"
                  required
                  value={qSubjectId}
                  onChange={(e) => {
                    setQSubjectId(e.target.value);
                    setQChapterId("");
                    setQTopicId("");
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select Subject</option>
                  {qSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>

                <select
                  name="chapterId"
                  value={qChapterId}
                  onChange={(e) => {
                    setQChapterId(e.target.value);
                    setQTopicId("");
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Optional Chapter</option>
                  {qChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>

                <select
                  name="topicId"
                  value={qTopicId}
                  onChange={(e) => setQTopicId(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Optional Topic</option>
                  {qTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Question Text (supports KaTeX `$...$`)
                  </label>
                  <textarea
                    name="questionText"
                    required
                    rows={3}
                    value={previewStem}
                    onChange={(e) => setPreviewStem(e.target.value)}
                    placeholder="e.g. [Sample] Find $x$ when $\ce{H2O}$ dissociates..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-1">
                  <p className="text-[11px] font-bold uppercase text-slate-400">
                    Live Math Preview
                  </p>
                  <div className="text-sm text-[#0B1F3A]">
                    <MathText text={previewStem || "Preview appears here..."} />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  name="optionA"
                  required
                  defaultValue={getOptVal("A")}
                  placeholder="Option A"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  name="optionB"
                  required
                  defaultValue={getOptVal("B")}
                  placeholder="Option B"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  name="optionC"
                  required
                  defaultValue={getOptVal("C")}
                  placeholder="Option C"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  name="optionD"
                  required
                  defaultValue={getOptVal("D")}
                  placeholder="Option D"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Correct Option
                  </label>
                  <select
                    name="correctLabel"
                    defaultValue={editSol?.correct_label ?? "A"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Difficulty
                  </label>
                  <select
                    name="difficulty"
                    defaultValue={
                      questionFormOpen === "new"
                        ? "medium"
                        : questionFormOpen.difficulty
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Marks (+)
                  </label>
                  <input
                    name="marks"
                    type="number"
                    step="0.25"
                    min="0.25"
                    defaultValue={
                      questionFormOpen === "new" ? 1 : questionFormOpen.marks
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Negative Marks (-)
                  </label>
                  <input
                    name="negativeMarks"
                    type="number"
                    step="0.25"
                    min="0"
                    defaultValue={
                      questionFormOpen === "new"
                        ? 0.25
                        : questionFormOpen.negative_marks
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Answer Explanation (shown only after submission)
                  </label>
                  <textarea
                    name="explanation"
                    rows={3}
                    value={previewExplanation}
                    onChange={(e) => setPreviewExplanation(e.target.value)}
                    placeholder="Step-by-step explanation..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Optional Question Diagram (HTTPS URL or Image Upload)
                  </label>
                  <input
                    name="imageUrl"
                    type="url"
                    defaultValue={
                      questionFormOpen === "new"
                        ? ""
                        : questionFormOpen.image_url ?? ""
                    }
                    placeholder="https://..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                  <input
                    name="imageFile"
                    type="file"
                    accept="image/*"
                    className="block w-full text-xs text-slate-600"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={
                        questionFormOpen === "new"
                          ? true
                          : questionFormOpen.is_published
                      }
                    />
                    Published
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      name="isArchived"
                      defaultChecked={
                        questionFormOpen === "new"
                          ? false
                          : questionFormOpen.is_archived
                      }
                    />
                    Archived
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setQuestionFormOpen(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white"
                  >
                    {isPending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Save Question
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Question Cards */}
          <div className="space-y-3">
            {questions.map((q) => {
              const sub = subjects.find((s) => s.id === q.subject_id);
              const path = pathways.find((p) => p.id === q.pathway_id);
              const sol = solutionByQ.get(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-md bg-blue-50 px-2 py-0.5 font-bold text-[#1D4ED8]">
                        {path?.short_title} • {sub?.title}
                      </span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 font-semibold capitalize text-slate-700">
                        {q.difficulty}
                      </span>
                      <span className="text-slate-500">
                        +{q.marks} / -{q.negative_marks}
                      </span>
                      {sol && (
                        <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-bold text-emerald-700">
                          Key: {sol.correct_label}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          q.is_archived
                            ? "bg-amber-100 text-amber-800"
                            : q.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {q.is_archived
                          ? "Archived"
                          : q.is_published
                          ? "Published"
                          : "Draft"}
                      </span>
                    </div>
                  </div>

                  <div className="text-sm font-medium text-[#0B1F3A]">
                    <MathText text={q.question_text} />
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => openEditQuestion(q)}
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-[#1D4ED8]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() =>
                          toggleQuestionFlagAction(
                            q.id,
                            "is_published",
                            !q.is_published
                          )
                        )
                      }
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-[#1D4ED8]"
                    >
                      {q.is_published ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Publish
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        runAction(() =>
                          toggleQuestionFlagAction(
                            q.id,
                            "is_archived",
                            !q.is_archived
                          )
                        )
                      }
                      className="inline-flex items-center gap-1 text-slate-700 hover:text-amber-700"
                    >
                      <Archive className="h-3.5 w-3.5" />
                      {q.is_archived ? "Unarchive" : "Archive"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Delete this question permanently?")) {
                          runAction(() => deleteQuestionAction(q.id));
                        }
                      }}
                      className="inline-flex items-center gap-1 text-red-600 hover:text-red-800 ml-auto"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* EXAMINATIONS TAB */}
      {tab === "exams" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              Configure Topic Practice, Chapter Tests, Subject Tests, and Full
              Mock Examinations with custom scoring rules.
            </p>
            <button
              type="button"
              onClick={() => {
                setEPathwayId(pathways[0]?.id ?? "");
                setExamFormOpen("new");
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              New Examination
            </button>
          </div>

          {examFormOpen && (
            <form
              onSubmit={handleExamSubmit}
              className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0B1F3A]">
                {examFormOpen === "new"
                  ? "Create Examination"
                  : `Edit Exam: ${examFormOpen.title}`}
              </h2>
              {examFormOpen !== "new" && (
                <input type="hidden" name="id" value={examFormOpen.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  name="title"
                  required
                  defaultValue={examFormOpen === "new" ? "" : examFormOpen.title}
                  placeholder="Exam title"
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <select
                  name="examType"
                  defaultValue={
                    examFormOpen === "new"
                      ? "chapter_test"
                      : examFormOpen.exam_type
                  }
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="topic_practice">Topic-wise Practice</option>
                  <option value="chapter_test">Chapter Test</option>
                  <option value="subject_test">Subject Test</option>
                  <option value="full_mock">Full Mock Examination</option>
                </select>
              </div>

              <textarea
                name="description"
                rows={2}
                defaultValue={
                  examFormOpen === "new" ? "" : examFormOpen.description
                }
                placeholder="Examination description"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Pathway
                  </label>
                  <select
                    name="pathwayId"
                    value={ePathwayId}
                    onChange={(e) => setEPathwayId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    {pathways.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Subjects (hold Ctrl to select multiple for mocks)
                  </label>
                  <select
                    name="subjectIds"
                    multiple
                    defaultValue={
                      examFormOpen === "new"
                        ? []
                        : examFormOpen.subject_ids
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs h-24"
                  >
                    {eSubjects.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Questions
                  </label>
                  <input
                    name="totalQuestions"
                    type="number"
                    min={1}
                    defaultValue={
                      examFormOpen === "new" ? 10 : examFormOpen.total_questions
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Duration (min)
                  </label>
                  <input
                    name="durationMinutes"
                    type="number"
                    min={1}
                    defaultValue={
                      examFormOpen === "new"
                        ? 15
                        : examFormOpen.duration_minutes
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Marks / Correct
                  </label>
                  <input
                    name="marksPerCorrect"
                    type="number"
                    step="0.25"
                    min="0.25"
                    defaultValue={
                      examFormOpen === "new"
                        ? 1
                        : examFormOpen.marks_per_correct
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Negative Marking
                  </label>
                  <input
                    name="negativeMarksPerWrong"
                    type="number"
                    step="0.25"
                    min="0"
                    defaultValue={
                      examFormOpen === "new"
                        ? 0.25
                        : examFormOpen.negative_marks_per_wrong
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 mb-1">
                    Max Marks
                  </label>
                  <input
                    name="maxMarks"
                    type="number"
                    step="0.25"
                    min="0"
                    defaultValue={
                      examFormOpen === "new" ? "" : examFormOpen.max_marks
                    }
                    placeholder="Auto"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={
                        examFormOpen === "new" ? true : examFormOpen.is_published
                      }
                    />
                    Published
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      name="isPracticeMode"
                      defaultChecked={
                        examFormOpen === "new"
                          ? false
                          : examFormOpen.is_practice_mode
                      }
                    />
                    Practice Mode Flag
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setExamFormOpen(null)}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-bold text-white"
                  >
                    Save Examination
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Exams List */}
            <div className="space-y-3">
              {exams.map((exam) => {
                const pinnedCount = examQuestions.filter(
                  (eq) => eq.exam_id === exam.id
                ).length;
                const isSelected = selectedExamForAssign?.id === exam.id;

                return (
                  <div
                    key={exam.id}
                    className={`rounded-2xl border bg-white p-4 shadow-sm space-y-2.5 ${
                      isSelected ? "border-[#1D4ED8] ring-1 ring-[#1D4ED8]" : "border-slate-200"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExamForAssign(exam);
                        setAssignedIds(
                          examQuestions
                            .filter((eq) => eq.exam_id === exam.id)
                            .map((eq) => eq.question_id)
                        );
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B1F3A]">
                          {exam.title}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            exam.is_published
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {exam.is_published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1">
                        {exam.total_questions} Qs • {exam.duration_minutes} min •
                        +{exam.marks_per_correct} / -
                        {exam.negative_marks_per_wrong} • {pinnedCount} pinned
                      </p>
                    </button>

                    <div className="pt-2 border-t border-slate-100 flex items-center gap-3 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setEPathwayId(exam.pathway_id);
                          setExamFormOpen(exam);
                        }}
                        className="text-slate-700 hover:text-[#1D4ED8]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          runAction(() =>
                            toggleExamPublishAction(exam.id, !exam.is_published)
                          )
                        }
                        className="text-slate-700 hover:text-[#1D4ED8]"
                      >
                        {exam.is_published ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`Delete exam "${exam.title}"?`)) {
                            runAction(() => deleteExamAction(exam.id));
                          }
                        }}
                        className="text-red-600 hover:text-red-800 ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Assign Questions to Selected Exam */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  Assign Questions:{" "}
                  {selectedExamForAssign
                    ? selectedExamForAssign.title
                    : "Select an exam"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select questions to pin to this examination (if none are
                  pinned, questions are drawn automatically from the
                  exam&apos;s pathway/subjects).
                </p>
              </div>

              {selectedExamForAssign && (
                <>
                  <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                    {questions
                      .filter(
                        (q) =>
                          q.pathway_id === selectedExamForAssign.pathway_id &&
                          !q.is_archived
                      )
                      .map((q) => {
                        const checked = assignedIds.includes(q.id);
                        return (
                          <label
                            key={q.id}
                            className="flex items-start gap-2.5 rounded-xl border border-slate-200 p-3 text-xs cursor-pointer hover:bg-slate-50"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setAssignedIds((prev) => [...prev, q.id]);
                                } else {
                                  setAssignedIds((prev) =>
                                    prev.filter((id) => id !== q.id)
                                  );
                                }
                              }}
                              className="mt-0.5"
                            />
                            <span className="text-slate-700">
                              <MathText text={q.question_text} />
                            </span>
                          </label>
                        );
                      })}
                  </div>

                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        setExamQuestionsAction(
                          selectedExamForAssign.id,
                          assignedIds
                        )
                      )
                    }
                    className="w-full rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-60"
                  >
                    Save Assigned Questions ({assignedIds.length})
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
