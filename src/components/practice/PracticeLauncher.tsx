"use client";

import { useActionState, useState } from "react";
import {
  AlertTriangle,
  Award,
  Clock,
  Loader2,
  PlayCircle,
  SlidersHorizontal,
} from "lucide-react";
import {
  startConfiguredExamAction,
  startCustomPracticeAction,
  type PracticeStartResult,
} from "@/app/dashboard/practice/actions";
import type {
  ChapterRecord,
  ExamRecord,
  ExamType,
  PathwayRecord,
  QuestionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface PracticeLauncherProps {
  hasExamsSchema: boolean;
  defaultPathwaySlug: string;
  pathways: PathwayRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  publishedExams: ExamRecord[];
  publishedQuestionMeta: Pick<
    QuestionRecord,
    "id" | "pathway_id" | "subject_id" | "chapter_id" | "topic_id" | "difficulty"
  >[];
}

const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  topic_practice: "Topic Practice",
  chapter_test: "Chapter Test",
  subject_test: "Subject Test",
  full_mock: "Full Mock Exam",
};

const INITIAL_STATE: PracticeStartResult = {};

export function PracticeLauncher({
  hasExamsSchema,
  defaultPathwaySlug,
  pathways,
  subjects,
  chapters,
  topics,
  publishedExams,
  publishedQuestionMeta,
}: PracticeLauncherProps) {
  const defaultPathway =
    pathways.find((p) => p.slug === defaultPathwaySlug) ?? pathways[0];

  const [pathwayId, setPathwayId] = useState(defaultPathway?.id ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [questionCount, setQuestionCount] = useState("10");

  const [state, formAction, isPending] = useActionState(
    startCustomPracticeAction,
    INITIAL_STATE
  );

  const filteredSubjects = subjects.filter((s) => s.pathway_id === pathwayId);
  const filteredChapters = chapters.filter((c) => c.subject_id === subjectId);
  const filteredTopics = topics.filter((t) => t.chapter_id === chapterId);

  const matchingQuestionCount = publishedQuestionMeta.filter((q) => {
    if (pathwayId && q.pathway_id !== pathwayId) return false;
    if (subjectId && q.subject_id !== subjectId) return false;
    if (chapterId && q.chapter_id !== chapterId) return false;
    if (topicId && q.topic_id !== topicId) return false;
    if (difficulty !== "all" && q.difficulty !== difficulty) return false;
    return true;
  }).length;

  return (
    <div className="space-y-8">
      {!hasExamsSchema && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            Run{" "}
            <code className="font-mono">
              supabase/migrations/202612170004_mcq_and_exams.sql
            </code>{" "}
            in Supabase SQL Editor to activate the MCQ question bank and
            examination engine.
          </p>
        </div>
      )}

      {/* 1. Custom MCQ Practice Builder */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Custom Practice Mode
            </span>
            <h2 className="text-xl font-extrabold text-[#0B1F3A] mt-1">
              Build a Practice Session
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Randomly draws unique questions matching your pathway, subject,
              chapter, topic, and difficulty.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
            {matchingQuestionCount} Matching Questions
          </span>
        </div>

        {state.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="practice-pathway"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Learning Pathway
              </label>
              <select
                id="practice-pathway"
                name="pathwayId"
                value={pathwayId}
                onChange={(e) => {
                  setPathwayId(e.target.value);
                  setSubjectId("");
                  setChapterId("");
                  setTopicId("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-subject"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Subject
              </label>
              <select
                id="practice-subject"
                name="subjectId"
                value={subjectId}
                onChange={(e) => {
                  setSubjectId(e.target.value);
                  setChapterId("");
                  setTopicId("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="">All Subjects</option>
                {filteredSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-chapter"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Chapter
              </label>
              <select
                id="practice-chapter"
                name="chapterId"
                value={chapterId}
                disabled={!subjectId}
                onChange={(e) => {
                  setChapterId(e.target.value);
                  setTopicId("");
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-100"
              >
                <option value="">All Chapters</option>
                {filteredChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-topic"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Topic
              </label>
              <select
                id="practice-topic"
                name="topicId"
                value={topicId}
                disabled={!chapterId}
                onChange={(e) => setTopicId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm disabled:bg-slate-100"
              >
                <option value="">All Topics</option>
                {filteredTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-difficulty"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Difficulty
              </label>
              <select
                id="practice-difficulty"
                name="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-count"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5"
              >
                Number of Questions
              </label>
              <select
                id="practice-count"
                name="questionCount"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm"
              >
                <option value="5">5 Questions (5 min)</option>
                <option value="10">10 Questions (10 min)</option>
                <option value="20">20 Questions (20 min)</option>
                <option value="30">30 Questions (30 min)</option>
                <option value="50">50 Questions (50 min)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                name="negativeMarking"
                value="off"
                className="rounded border-slate-300"
              />
              Disable negative marking for relaxed practice (default is -0.25)
            </label>

            <button
              type="submit"
              disabled={isPending || !hasExamsSchema || matchingQuestionCount === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <PlayCircle className="h-4 w-4" />
              )}
              {isPending ? "Preparing Session..." : "Start Practice"}
            </button>
          </div>
        </form>
      </section>

      {/* 2. Configured Timed Examinations & Mock Tests */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-extrabold text-[#0B1F3A]">
            Published Examinations &amp; Mock Tests ({publishedExams.length})
          </h2>
          <p className="text-sm text-slate-600 mt-0.5">
            Timed chapter, subject, and mock tests with configured scoring and
            post-submission explanations.
          </p>
        </div>

        {publishedExams.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-sm text-slate-600">
            No published examinations available yet. Use Custom Practice Mode
            above or publish an exam from Admin.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {publishedExams.map((exam) => {
              const pathway = pathways.find((p) => p.id === exam.pathway_id);

              return (
                <article
                  key={exam.id}
                  className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
                        {EXAM_TYPE_LABELS[exam.exam_type]}
                      </span>
                      {pathway && (
                        <span className="text-xs font-semibold text-slate-500">
                          {pathway.short_title}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#0B1F3A]">
                      {exam.title}
                    </h3>
                    {exam.description && (
                      <p className="text-xs sm:text-sm text-slate-600">
                        {exam.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-600 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {exam.total_questions} Qs ({exam.max_marks} marks)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {exam.duration_minutes} min
                      </span>
                      <span>
                        +{exam.marks_per_correct} / -
                        {exam.negative_marks_per_wrong}
                      </span>
                    </div>
                  </div>

                  <form
                    action={startConfiguredExamAction}
                    className="pt-3 border-t border-slate-100"
                  >
                    <input type="hidden" name="examId" value={exam.id} />
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123058] transition-colors"
                    >
                      <PlayCircle className="h-4 w-4" />
                      Start / Resume Examination
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
