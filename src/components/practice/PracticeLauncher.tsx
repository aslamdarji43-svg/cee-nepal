"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  Clock,
  Info,
  Loader2,
  PlayCircle,
  SlidersHorizontal,
} from "lucide-react";
import {
  startConfiguredExamAction,
  startCustomPracticeAction,
  type PracticeStartResult,
} from "@/app/dashboard/practice/actions";
import { getSubjectVisualMeta } from "@/components/ui/VisualPrimitives";
import type {
  ChapterRecord,
  ExamRecord,
  ExamType,
  PathwayRecord,
  QuestionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export interface PracticeMicroConceptOption {
  id: string;
  chapter_id: string;
  title: string;
}

interface PracticeLauncherProps {
  hasExamsSchema: boolean;
  defaultPathwaySlug: string;
  pathways: PathwayRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  microConcepts?: PracticeMicroConceptOption[];
  incorrectQuestionIds?: string[];
  bookmarkedQuestionIds?: string[];
  publishedExams: ExamRecord[];
  publishedQuestionMeta: Pick<
    QuestionRecord,
    | "id"
    | "pathway_id"
    | "subject_id"
    | "chapter_id"
    | "topic_id"
    | "micro_concept_id"
    | "difficulty"
    | "question_style"
    | "source"
    | "source_year"
    | "is_verified"
  >[];
  initialPreset?: string;
  initialChapterId?: string;
  initialTopicId?: string;
  initialMicroConceptId?: string;
  initialDifficulty?: string;
  initialSourceFilter?: string;
}

const EXAM_TYPE_LABELS: Record<ExamType, string> = {
  topic_practice: "Topic Practice",
  chapter_test: "Chapter Test",
  subject_test: "Subject Test",
  full_mock: "Full Mock Exam",
};

const PRACTICE_PRESETS = [
  { id: "custom", label: "Custom Filter" },
  { id: "chapterwise", label: "Chapterwise" },
  { id: "multi_chapter", label: "Multi-Chapter" },
  { id: "topicwise", label: "Topicwise" },
  { id: "micro_concept", label: "Micro-Concept" },
  { id: "subjectwise", label: "Subjectwise" },
  { id: "combined_pcb", label: "Combined PCB" },
  { id: "mat_practice", label: "MAT Drill" },
] as const;

const INITIAL_STATE: PracticeStartResult = {};

export function PracticeLauncher({
  hasExamsSchema,
  defaultPathwaySlug,
  pathways,
  subjects,
  chapters,
  topics,
  microConcepts = [],
  incorrectQuestionIds = [],
  bookmarkedQuestionIds = [],
  publishedExams,
  publishedQuestionMeta,
  initialPreset,
  initialChapterId,
  initialTopicId,
  initialMicroConceptId,
  initialDifficulty,
  initialSourceFilter,
}: PracticeLauncherProps) {
  const preChapter = initialChapterId
    ? chapters.find((c) => c.id === initialChapterId)
    : undefined;
  const preSubject = preChapter
    ? subjects.find((s) => s.id === preChapter.subject_id)
    : undefined;
  const defaultPathway =
    (preSubject
      ? pathways.find((p) => p.id === preSubject.pathway_id)
      : pathways.find((p) => p.slug === defaultPathwaySlug)) ?? pathways[0];

  const [preset, setPreset] = useState<string>(initialPreset ?? "custom");
  const [pathwayId, setPathwayId] = useState(defaultPathway?.id ?? "");
  const [subjectId, setSubjectId] = useState(preSubject?.id ?? "");
  const [chapterId, setChapterId] = useState(preChapter?.id ?? "");
  const [selectedChapterIds, setSelectedChapterIds] = useState<string[]>(
    preChapter ? [preChapter.id] : []
  );
  const [topicId, setTopicId] = useState(initialTopicId ?? "");
  const [microConceptId, setMicroConceptId] = useState(
    initialMicroConceptId ?? ""
  );
  const [difficulty, setDifficulty] = useState(initialDifficulty ?? "all");
  const [sourceFilter, setSourceFilter] = useState(
    initialSourceFilter ?? "all"
  );
  const [sourceYear, setSourceYear] = useState("all");
  const [questionCount, setQuestionCount] = useState("20");

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const q of publishedQuestionMeta) {
      if (pathwayId && q.pathway_id !== pathwayId) continue;
      if (q.source_year) years.add(Number(q.source_year));
    }
    return Array.from(years).sort((a, b) => b - a);
  }, [publishedQuestionMeta, pathwayId]);

  const [state, formAction, isPending] = useActionState(
    startCustomPracticeAction,
    INITIAL_STATE
  );

  const incorrectSet = useMemo(
    () => new Set(incorrectQuestionIds),
    [incorrectQuestionIds]
  );
  const bookmarkSet = useMemo(
    () => new Set(bookmarkedQuestionIds),
    [bookmarkedQuestionIds]
  );

  const filteredSubjects = subjects.filter((s) => s.pathway_id === pathwayId);
  const filteredSubjectIds = new Set(filteredSubjects.map((s) => s.id));
  const filteredChapters = subjectId
    ? chapters.filter((c) => c.subject_id === subjectId)
    : chapters.filter((c) => filteredSubjectIds.has(c.subject_id));
  const filteredTopics = topics.filter((t) => t.chapter_id === chapterId);
  const filteredMicroConcepts = microConcepts.filter(
    (mc) => !chapterId || mc.chapter_id === chapterId
  );

  const pcbSubjectIds = useMemo(() => {
    return new Set(
      filteredSubjects
        .filter((s) => {
          const k = `${s.slug} ${s.title}`.toLowerCase();
          return (
            k.includes("physics") ||
            k.includes("chemistry") ||
            k.includes("biology") ||
            k.includes("botany") ||
            k.includes("zoology")
          );
        })
        .map((s) => s.id)
    );
  }, [filteredSubjects]);

  const matSubjectIds = useMemo(() => {
    return new Set(
      filteredSubjects
        .filter((s) => {
          const k = `${s.slug} ${s.title}`.toLowerCase();
          return k.includes("mat") || k.includes("mental");
        })
        .map((s) => s.id)
    );
  }, [filteredSubjects]);

  const matchingQuestionCount = publishedQuestionMeta.filter((q) => {
    if (pathwayId && q.pathway_id !== pathwayId) return false;
    if (preset === "combined_pcb") {
      if (!pcbSubjectIds.has(q.subject_id)) return false;
    } else if (preset === "mat_practice") {
      if (!matSubjectIds.has(q.subject_id)) return false;
    } else if (subjectId && q.subject_id !== subjectId) {
      return false;
    }

    if (preset === "multi_chapter" && selectedChapterIds.length > 0) {
      if (!q.chapter_id || !selectedChapterIds.includes(q.chapter_id)) {
        return false;
      }
    } else if (chapterId && q.chapter_id !== chapterId) {
      return false;
    }

    if (topicId && q.topic_id !== topicId) return false;
    if (microConceptId && q.micro_concept_id !== microConceptId) return false;
    if (difficulty !== "all" && q.difficulty !== difficulty) return false;
    if (sourceFilter === "numerical_only" && q.question_style !== "numerical") {
      return false;
    }
    if (sourceFilter === "pyq_only") {
      const src = (q.source ?? "").toLowerCase();
      const isPyq =
        q.question_style === "pyq" ||
        Boolean(q.source_year) ||
        src.includes("cee") ||
        src.includes("iom") ||
        src.includes("pahs") ||
        src.includes("bpkhis") ||
        src.includes("pyq");
      if (!isPyq) return false;
    }
    if (sourceFilter === "model_only") {
      const src = (q.source ?? "").toLowerCase();
      const isPyq =
        q.question_style === "pyq" ||
        Boolean(q.source_year) ||
        src.includes("cee") ||
        src.includes("iom") ||
        src.includes("pahs") ||
        src.includes("bpkhis") ||
        src.includes("pyq");
      if (isPyq) return false;
    }
    if (sourceYear !== "all" && String(q.source_year ?? "") !== sourceYear) {
      return false;
    }
    if (sourceFilter === "incorrect_only" && !incorrectSet.has(q.id)) {
      return false;
    }
    if (sourceFilter === "bookmarked_only" && !bookmarkSet.has(q.id)) {
      return false;
    }
    return true;
  }).length;

  function toggleMultiChapter(id: string) {
    setSelectedChapterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-8">
      {!hasExamsSchema && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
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
      <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Targeted Practice Mode
            </span>
            <h2 className="text-xl font-extrabold text-[#0F294A] dark:text-white mt-1">
              Build a Custom or Micro-Concept Practice Drill
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Flexible practice drills distinct from the strict Official 200-Q MEC Blueprint exam.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300">
              {matchingQuestionCount} Matching Questions
            </span>
          </div>
        </div>

        {/* Practice Mode Presets */}
        <div className="flex flex-wrap gap-2">
          {PRACTICE_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setPreset(item.id);
                if (item.id === "combined_pcb" || item.id === "mat_practice") {
                  setSubjectId("");
                  setChapterId("");
                  setTopicId("");
                  setMicroConceptId("");
                  setSelectedChapterIds([]);
                }
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                preset === item.id
                  ? "bg-[#1B6B52] text-white"
                  : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-[#EAE7DF] dark:hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Graphical Subject Cards Quick Picker */}
        {preset !== "combined_pcb" &&
          preset !== "mat_practice" &&
          filteredSubjects.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setSubjectId("");
                  setChapterId("");
                  setTopicId("");
                  setMicroConceptId("");
                }}
                className={`rounded-xl border p-3 text-left transition-all ${
                  subjectId === ""
                    ? "border-[#0F294A] bg-[#EEF3F9] dark:border-emerald-500 dark:bg-emerald-950/35 shadow-sm"
                    : "border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/60 hover:border-slate-300"
                }`}
              >
                <p className="text-xs font-bold text-[#0F294A] dark:text-white">
                  All Subjects
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {publishedQuestionMeta.filter((q) => !pathwayId || q.pathway_id === pathwayId).length} MCQs
                </p>
              </button>
              {filteredSubjects.map((s) => {
                const meta = getSubjectVisualMeta(s.title);
                const SubIcon = meta.icon;
                const sCount = publishedQuestionMeta.filter(
                  (q) => q.subject_id === s.id
                ).length;
                const active = subjectId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => {
                      setSubjectId(s.id);
                      setChapterId("");
                      setTopicId("");
                      setMicroConceptId("");
                    }}
                    className={`rounded-xl border border-t-[3px] ${meta.topBorderClass} p-3 text-left transition-all flex items-center gap-2.5 ${
                      active
                        ? "border-[#0F294A] bg-white dark:bg-slate-900 ring-2 ring-[#0F294A]/15 dark:ring-emerald-500/25 shadow-sm"
                        : "border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] hover:border-slate-300"
                    }`}
                  >
                    <span
                      className={`h-8 w-8 rounded-lg inline-flex items-center justify-center shrink-0 ${meta.iconBoxClass}`}
                    >
                      <SubIcon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#0F294A] dark:text-white truncate">
                        {s.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                        {sCount} MCQs
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

        <div className="rounded-lg border border-[#D4DFEA] dark:border-blue-800/80 bg-[#F3F6FA] dark:bg-blue-950/40 px-4 py-2.5 text-xs text-[#0F294A] dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2">
            <Info className="h-4 w-4 text-[#1D4E89] dark:text-blue-300 shrink-0" />
            <span>
              <strong>Practice vs Official Mock:</strong> Drills here adapt to any chapter, micro-concept, PYQ, or numerical filter. For official 32-chapter 200-Q simulation, use{" "}
              <Link href="/dashboard/simulator" className="font-bold text-[#1D4E89] dark:text-blue-300 underline">
                Official CEE Simulator
              </Link>
              .
            </span>
          </span>
        </div>

        {state.error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
          >
            {state.error}
          </div>
        )}

        <form action={formAction} className="space-y-4">
          <input type="hidden" name="preset" value={preset} />
          {preset === "multi_chapter" &&
            selectedChapterIds.map((id) => (
              <input key={id} type="hidden" name="chapterIds" value={id} />
            ))}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label
                htmlFor="practice-pathway"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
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
                  setMicroConceptId("");
                  setSelectedChapterIds([]);
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
              >
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>

            {preset !== "combined_pcb" && preset !== "mat_practice" && (
              <div>
                <label
                  htmlFor="practice-subject"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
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
                    setMicroConceptId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
                >
                  <option value="">All Subjects</option>
                  {filteredSubjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {preset !== "combined_pcb" &&
              preset !== "mat_practice" &&
              preset !== "multi_chapter" && (
                <div>
                  <label
                    htmlFor="practice-chapter"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Chapter
                  </label>
                  <select
                    id="practice-chapter"
                    name="chapterId"
                    value={chapterId}
                    onChange={(e) => {
                      setChapterId(e.target.value);
                      setTopicId("");
                      setMicroConceptId("");
                    }}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
                  >
                    <option value="">All Chapters</option>
                    {filteredChapters.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            {preset !== "combined_pcb" &&
              preset !== "mat_practice" &&
              preset !== "multi_chapter" && (
                <div>
                  <label
                    htmlFor="practice-micro-concept"
                    className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Micro-Concept
                  </label>
                  <select
                    id="practice-micro-concept"
                    name="microConceptId"
                    value={microConceptId}
                    onChange={(e) => setMicroConceptId(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
                  >
                    <option value="">All Micro-Concepts</option>
                    {filteredMicroConcepts.map((mc) => (
                      <option key={mc.id} value={mc.id}>
                        {mc.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

            {filteredTopics.length > 0 && (
              <div>
                <label
                  htmlFor="practice-topic"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Syllabus Topic
                </label>
                <select
                  id="practice-topic"
                  name="topicId"
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
                >
                  <option value="">All Topics</option>
                  {filteredTopics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="practice-source-filter"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Question Filter
              </label>
              <select
                id="practice-source-filter"
                name="sourceFilter"
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
              >
                <option value="all">All Published MCQs</option>
                <option value="pyq_only">Authentic Past-Year PYQs Only</option>
                <option value="model_only">Original Model Questions Only</option>
                <option value="numerical_only">Numerical Problems Only</option>
                <option value="incorrect_only">
                  My Unmastered Mistakes ({incorrectQuestionIds.length})
                </option>
                <option value="bookmarked_only">
                  Bookmarked MCQs ({bookmarkedQuestionIds.length})
                </option>
              </select>
            </div>

            {availableYears.length > 0 && (
              <div>
                <label
                  htmlFor="practice-source-year"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  PYQ Year
                </label>
                <select
                  id="practice-source-year"
                  name="sourceYear"
                  value={sourceYear}
                  onChange={(e) => setSourceYear(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
                >
                  <option value="all">All Years</option>
                  {availableYears.map((yr) => (
                    <option key={yr} value={String(yr)}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label
                htmlFor="practice-difficulty"
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Difficulty
              </label>
              <select
                id="practice-difficulty"
                name="difficulty"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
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
                className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5"
              >
                Number of Questions
              </label>
              <select
                id="practice-count"
                name="questionCount"
                value={questionCount}
                onChange={(e) => setQuestionCount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2.5 text-sm"
              >
                <option value="5">5 Questions (5 min)</option>
                <option value="10">10 Questions (10 min)</option>
                <option value="20">20 Questions (20 min)</option>
                <option value="30">30 Questions (30 min)</option>
                <option value="50">50 Questions (50 min)</option>
                <option value="100">100 Questions (100 min)</option>
              </select>
            </div>
          </div>

          {preset === "multi_chapter" && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Select Multiple Chapters ({selectedChapterIds.length} selected)
                </p>
                {selectedChapterIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedChapterIds([])}
                    className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
                  >
                    Clear Selection
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
                {filteredChapters.map((c) => {
                  const checked = selectedChapterIds.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs cursor-pointer ${
                        checked
                          ? "border-[#1B6B52] dark:border-emerald-500 bg-[#EDF6F2] dark:bg-emerald-950/40 text-[#0F294A] dark:text-white font-semibold"
                          : "border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleMultiChapter(c.id)}
                        className="rounded border-slate-300 dark:border-slate-600"
                      />
                      <span className="truncate">{c.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                name="negativeMarking"
                value="off"
                className="rounded border-slate-300 dark:border-slate-600"
              />
              Disable negative marking for relaxed practice (default is -0.25)
            </label>

            <button
              type="submit"
              disabled={isPending || !hasExamsSchema || matchingQuestionCount === 0}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B52] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#155742] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
          <h2 className="text-xl font-extrabold text-[#0F294A] dark:text-white">
            Published Examinations &amp; Mock Tests ({publishedExams.length})
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
            Timed chapter, subject, and mock tests with configured scoring and
            post-submission explanations.
          </p>
        </div>

        {publishedExams.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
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
                  className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-2.5 py-1 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                        {EXAM_TYPE_LABELS[exam.exam_type]}
                      </span>
                      {pathway && (
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          {pathway.short_title}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold text-[#0F294A] dark:text-white">
                      {exam.title}
                    </h3>
                    {exam.description && (
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                        {exam.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-2 text-xs text-slate-600 dark:text-slate-300 font-medium">
                      <span className="inline-flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400" />
                        {exam.total_questions} Qs ({exam.max_marks} marks)
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#1D4E89] dark:text-blue-300" />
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
                    className="pt-3 border-t border-[#EAE7DF] dark:border-slate-800"
                  >
                    <input type="hidden" name="examId" value={exam.id} />
                    <button
                      type="submit"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#173B66] transition-colors"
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
