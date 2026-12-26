"use client";

import { useMemo, useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  HelpCircle,
  Loader2,
  Pencil,
  Plus,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import {
  CSV_TEMPLATE_CONTENT,
  validateCsvRowObjects,
  validateQuestionCsv,
  type CsvEditableRowInput,
  type CsvRowValidationResult,
  type ParsedCsvQuestionRow,
} from "@/lib/exams/csv";
import {
  deleteExamAction,
  deleteQuestionAction,
  importCsvQuestionsAction,
  saveExamAction,
  saveQuestionAction,
  setExamQuestionsAction,
  toggleExamPublishAction,
  toggleQuestionFlagAction,
  toggleQuestionVerificationAction,
  type AdminActionResult,
} from "@/app/admin/assessments/actions";
import type {
  ChapterRecord,
  ExamAttemptRecord,
  ExamQuestionRecord,
  ExamRecord,
  OptionLabel,
  PathwayRecord,
  ProgramLevelRecord,
  QuestionOptionRecord,
  QuestionRecord,
  QuestionSolutionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface AssessmentsManagerProps {
  hasExamsSchema: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  questions: QuestionRecord[];
  options: QuestionOptionRecord[];
  solutions: QuestionSolutionRecord[];
  exams: ExamRecord[];
  examQuestions: ExamQuestionRecord[];
  attempts: ExamAttemptRecord[];
}

const PAGE_SIZE = 10;

export function AssessmentsManager({
  hasExamsSchema,
  pathways,
  levels,
  subjects,
  chapters,
  topics,
  questions,
  options,
  solutions,
  exams,
  examQuestions,
  attempts,
}: AssessmentsManagerProps) {
  const router = useRouter();
  const [tab, setTab] = useState<"questions" | "import" | "exams" | "audit">(
    "questions"
  );
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<AdminActionResult | null>(null);

  // Question Bank filters, search, sort & pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPathway, setFilterPathway] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterChapter, setFilterChapter] = useState("");
  const [filterTopic, setFilterTopic] = useState("");
  const [filterDifficulty, setFilterDifficulty] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft" | "archived"
  >("all");
  const [filterVerification, setFilterVerification] = useState<
    "all" | "verified" | "unverified"
  >("all");
  const [filterYear, setFilterYear] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "difficulty" | "marks">(
    "newest"
  );
  const [page, setPage] = useState(1);

  // Question editor state + student preview
  const [questionFormOpen, setQuestionFormOpen] = useState<
    QuestionRecord | "new" | null
  >(null);
  const [qPathwayId, setQPathwayId] = useState(pathways[0]?.id ?? "");
  const [qLevelId, setQLevelId] = useState("");
  const [qSubjectId, setQSubjectId] = useState("");
  const [qChapterId, setQChapterId] = useState("");
  const [qTopicId, setQTopicId] = useState("");
  const [qIsVerified, setQIsVerified] = useState(false);
  const [qIsPublished, setQIsPublished] = useState(false);
  const [previewStem, setPreviewStem] = useState("");
  const [previewImageUrl, setPreviewImageUrl] = useState("");
  const [previewOptA, setPreviewOptA] = useState("");
  const [previewOptB, setPreviewOptB] = useState("");
  const [previewOptC, setPreviewOptC] = useState("");
  const [previewOptD, setPreviewOptD] = useState("");
  const [previewCorrect, setPreviewCorrect] = useState<OptionLabel>("A");
  const [previewExplanation, setPreviewExplanation] = useState("");
  const [previewOptExpA, setPreviewOptExpA] = useState("");
  const [previewOptExpB, setPreviewOptExpB] = useState("");
  const [previewOptExpC, setPreviewOptExpC] = useState("");
  const [previewOptExpD, setPreviewOptExpD] = useState("");

  // CSV Bulk Import state
  const [csvHeaderError, setCsvHeaderError] = useState<string | null>(null);
  const [csvValidationRows, setCsvValidationRows] = useState<
    CsvRowValidationResult[] | null
  >(null);
  const [csvViewFilter, setCsvViewFilter] = useState<
    "all" | "issues" | "valid"
  >("all");
  const [editingCsvRowNumber, setEditingCsvRowNumber] = useState<number | null>(
    null
  );

  // Exam editor & assignment state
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
          .sort((a, b) => a.display_order - b.display_order)
          .map((eq) => eq.question_id)
      : []
  );

  const optionsByQ = useMemo(() => {
    const map = new Map<string, QuestionOptionRecord[]>();
    for (const opt of options) {
      const arr = map.get(opt.question_id) ?? [];
      arr.push(opt);
      map.set(opt.question_id, arr);
    }
    return map;
  }, [options]);

  const solutionByQ = useMemo(
    () => new Map(solutions.map((s) => [s.question_id, s])),
    [solutions]
  );

  const qualityAudit = useMemo(() => {
    const active = questions.filter((q) => !q.is_archived);
    const byHash = new Map<string, QuestionRecord[]>();
    const missingOptions: QuestionRecord[] = [];
    const missingExplanation: QuestionRecord[] = [];
    let withPerOptionCount = 0;

    for (const q of active) {
      if (q.content_hash) {
        const arr = byHash.get(q.content_hash) ?? [];
        arr.push(q);
        byHash.set(q.content_hash, arr);
      }
      const qOpts = optionsByQ.get(q.id) ?? [];
      if (qOpts.length < 4 || qOpts.some((o) => !o.option_text.trim())) {
        missingOptions.push(q);
      }
      const sol = solutionByQ.get(q.id);
      if (!sol || sol.explanation.trim().length < 10) {
        missingExplanation.push(q);
      }
      const oe = sol?.option_explanations ?? {};
      if (oe.A || oe.B || oe.C || oe.D) {
        withPerOptionCount += 1;
      }
    }

    const duplicateGroups = Array.from(byHash.entries())
      .filter(([, rows]) => rows.length > 1)
      .map(([hash, rows]) => ({ hash, rows }));

    return {
      totalActive: active.length,
      duplicateGroups,
      missingOptions,
      missingExplanation,
      withPerOptionCount,
    };
  }, [questions, optionsByQ, solutionByQ]);

  const availableYears = useMemo(() => {
    const years = new Set<number>();
    for (const q of questions) {
      if (typeof q.source_year === "number") {
        years.add(q.source_year);
      }
    }
    return Array.from(years).sort((a, b) => a - b);
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    const diffOrder: Record<string, number> = { easy: 1, medium: 2, hard: 3 };

    const matching = questions.filter((q) => {
      if (needle) {
        const matchesText = q.question_text.toLowerCase().includes(needle);
        const matchesSource = (q.source ?? "").toLowerCase().includes(needle);
        const matchesYear =
          q.source_year !== null && String(q.source_year).includes(needle);
        if (!matchesText && !matchesSource && !matchesYear) return false;
      }
      if (filterPathway && q.pathway_id !== filterPathway) return false;
      if (filterSubject && q.subject_id !== filterSubject) return false;
      if (filterChapter && q.chapter_id !== filterChapter) return false;
      if (filterTopic && q.topic_id !== filterTopic) return false;
      if (filterDifficulty && q.difficulty !== filterDifficulty) return false;
      if (filterYear && String(q.source_year ?? "") !== filterYear) {
        return false;
      }
      if (filterStatus === "published" && (!q.is_published || q.is_archived)) {
        return false;
      }
      if (filterStatus === "draft" && (q.is_published || q.is_archived)) {
        return false;
      }
      if (filterStatus === "archived" && !q.is_archived) return false;
      if (filterVerification === "verified" && !q.is_verified) return false;
      if (filterVerification === "unverified" && q.is_verified) return false;
      return true;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === "oldest") {
        return (
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        );
      }
      if (sortBy === "difficulty") {
        return (diffOrder[a.difficulty] ?? 0) - (diffOrder[b.difficulty] ?? 0);
      }
      if (sortBy === "marks") {
        return Number(b.marks) - Number(a.marks);
      }
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    });
  }, [
    questions,
    searchTerm,
    filterPathway,
    filterSubject,
    filterChapter,
    filterTopic,
    filterDifficulty,
    filterYear,
    filterStatus,
    filterVerification,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredQuestions.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedQuestions = filteredQuestions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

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
    setQLevelId("");
    setQSubjectId(firstSub);
    setQChapterId("");
    setQTopicId("");
    setQIsVerified(false);
    setQIsPublished(false);
    setPreviewStem("");
    setPreviewImageUrl("");
    setPreviewOptA("");
    setPreviewOptB("");
    setPreviewOptC("");
    setPreviewOptD("");
    setPreviewCorrect("A");
    setPreviewExplanation("");
    setPreviewOptExpA("");
    setPreviewOptExpB("");
    setPreviewOptExpC("");
    setPreviewOptExpD("");
    setQuestionFormOpen("new");
  }

  function openEditQuestion(q: QuestionRecord) {
    const sol = solutionByQ.get(q.id);
    const opts = optionsByQ.get(q.id) ?? [];
    const optVal = (l: OptionLabel) =>
      opts.find((o) => o.option_label === l)?.option_text ?? "";

    setQPathwayId(q.pathway_id);
    setQLevelId(q.level_id ?? "");
    setQSubjectId(q.subject_id);
    setQChapterId(q.chapter_id ?? "");
    setQTopicId(q.topic_id ?? "");
    setQIsVerified(Boolean(q.is_verified));
    setQIsPublished(Boolean(q.is_published));
    setPreviewStem(q.question_text);
    setPreviewImageUrl(q.image_url ?? "");
    setPreviewOptA(optVal("A"));
    setPreviewOptB(optVal("B"));
    setPreviewOptC(optVal("C"));
    setPreviewOptD(optVal("D"));
    setPreviewCorrect(sol?.correct_label ?? "A");
    setPreviewExplanation(sol?.explanation ?? "");
    setPreviewOptExpA(sol?.option_explanations?.A ?? "");
    setPreviewOptExpB(sol?.option_explanations?.B ?? "");
    setPreviewOptExpC(sol?.option_explanations?.C ?? "");
    setPreviewOptExpD(sol?.option_explanations?.D ?? "");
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

  function handleDownloadCsvTemplate() {
    const blob = new Blob([CSV_TEMPLATE_CONTENT], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "cee-nepal-questions-template.csv";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async function handleCsvFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFeedback(null);
    setCsvHeaderError(null);
    setCsvValidationRows(null);
    setEditingCsvRowNumber(null);
    if (!file) return;

    const text = await file.text();
    const validation = validateQuestionCsv(text, {
      pathways,
      levels,
      subjects,
      chapters,
      topics,
      existingQuestions: questions,
    });

    if (validation.headerError) {
      setCsvHeaderError(validation.headerError);
      return;
    }

    setCsvValidationRows(validation.rows);
  }

  function updateCsvRowField(
    rowNumber: number,
    patch: Partial<CsvEditableRowInput>
  ) {
    if (!csvValidationRows) return;
    const updatedRaw = csvValidationRows.map((row) =>
      row.rowNumber === rowNumber ? { ...row.raw, ...patch } : row.raw
    );
    const revalidated = validateCsvRowObjects(updatedRaw, {
      pathways,
      levels,
      subjects,
      chapters,
      topics,
      existingQuestions: questions,
    });
    setCsvValidationRows(revalidated);
  }

  function moveAssignedQuestion(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= assignedIds.length) return;
    setAssignedIds((prev) => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  const filterSubjects = filterPathway
    ? subjects.filter((s) => s.pathway_id === filterPathway)
    : subjects;
  const filterChapters = filterSubject
    ? chapters.filter((c) => c.subject_id === filterSubject)
    : [];
  const filterTopics = filterChapter
    ? topics.filter((t) => t.chapter_id === filterChapter)
    : [];

  const qPathway = pathways.find((p) => p.id === qPathwayId);
  const qLevels = levels.filter((l) => l.pathway_id === qPathwayId);
  const qSubjects = subjects.filter((s) => {
    if (s.pathway_id !== qPathwayId) return false;
    if (qPathway?.has_levels && qLevelId) return s.level_id === qLevelId;
    return true;
  });
  const qChapters = chapters.filter((c) => c.subject_id === qSubjectId);
  const qTopics = topics.filter((t) => t.chapter_id === qChapterId);
  const eSubjects = subjects.filter((s) => s.pathway_id === ePathwayId);

  const validCsvRows = (csvValidationRows ?? [])
    .map((r) => r.parsed)
    .filter((p): p is ParsedCsvQuestionRow => Boolean(p));
  const invalidCsvRows = (csvValidationRows ?? []).filter(
    (r) => r.status === "invalid"
  );
  const duplicateCsvRows = (csvValidationRows ?? []).filter(
    (r) => r.status === "duplicate"
  );

  // Selected Exam attempts & statistics
  const selectedExamAttempts = selectedExamForAssign
    ? attempts.filter((a) => a.exam_id === selectedExamForAssign.id)
    : [];
  const finalizedExamAttempts = selectedExamAttempts.filter(
    (a) => a.status !== "in_progress"
  );
  const avgMarks =
    finalizedExamAttempts.length > 0
      ? (
          finalizedExamAttempts.reduce(
            (sum, a) => sum + Number(a.marks_obtained),
            0
          ) / finalizedExamAttempts.length
        ).toFixed(2)
      : "—";
  const avgAccuracy =
    finalizedExamAttempts.length > 0
      ? (
          finalizedExamAttempts.reduce(
            (sum, a) => sum + Number(a.accuracy_percent),
            0
          ) / finalizedExamAttempts.length
        ).toFixed(1)
      : "—";

  return (
    <div className="space-y-6">
      {!hasExamsSchema && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-950 dark:text-amber-200">
          Run{" "}
          <code className="font-mono">
            supabase/migrations/202612170004_mcq_and_exams.sql
          </code>{" "}
          and{" "}
          <code className="font-mono">
            202612170005_admin_logs_suspension_exam_integrity.sql
          </code>{" "}
          in Supabase SQL Editor to enable all assessment &amp; audit features.
        </div>
      )}

      {feedback?.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          {feedback.error}
        </div>
      )}

      {feedback?.success && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>{feedback.success}</span>
        </div>
      )}

      {feedback?.failedRows && feedback.failedRows.length > 0 && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 space-y-1.5 text-xs text-red-900 dark:text-red-200">
          <p className="font-bold">
            Failed Rows During CSV Import ({feedback.failedRows.length}):
          </p>
          {feedback.failedRows.map((fr) => (
            <p key={fr.rowNumber}>
              Row {fr.rowNumber}: {fr.reason} ({fr.questionPreview})
            </p>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setTab("questions")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "questions"
              ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
              : "bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          }`}
        >
          <HelpCircle className="h-4 w-4" />
          Question Bank ({questions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("import")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "import"
              ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
              : "bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          CSV Bulk Import
        </button>
        <button
          type="button"
          onClick={() => setTab("exams")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "exams"
              ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
              : "bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Examinations ({exams.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("audit")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition-colors ${
            tab === "audit"
              ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
              : "bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
          }`}
        >
          <ShieldAlert className="h-4 w-4 text-amber-500" />
          Quality &amp; Duplicates ({qualityAudit.duplicateGroups.length})
        </button>
      </div>

      {/* TAB 1: ADVANCED QUESTION BANK */}
      {tab === "questions" && (
        <div className="space-y-5">
          {/* Search & Filters Bar */}
          <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search questions by text, source, or year..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 pl-9 pr-3 py-2 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={openNewQuestion}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800"
              >
                <Plus className="h-4 w-4" />
                New Question
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2.5">
              <select
                value={filterPathway}
                onChange={(e) => {
                  setFilterPathway(e.target.value);
                  setFilterSubject("");
                  setFilterChapter("");
                  setFilterTopic("");
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="">All Pathways</option>
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_title}
                  </option>
                ))}
              </select>

              <select
                value={filterSubject}
                onChange={(e) => {
                  setFilterSubject(e.target.value);
                  setFilterChapter("");
                  setFilterTopic("");
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="">All Subjects</option>
                {filterSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title}
                  </option>
                ))}
              </select>

              <select
                value={filterChapter}
                disabled={!filterSubject}
                onChange={(e) => {
                  setFilterChapter(e.target.value);
                  setFilterTopic("");
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              >
                <option value="">All Chapters</option>
                {filterChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>

              <select
                value={filterTopic}
                disabled={!filterChapter}
                onChange={(e) => {
                  setFilterTopic(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              >
                <option value="">All Topics</option>
                {filterTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>

              <select
                value={filterDifficulty}
                onChange={(e) => {
                  setFilterDifficulty(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="">All Difficulty</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(
                    e.target.value as "all" | "published" | "draft" | "archived"
                  );
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>

              <select
                value={filterVerification}
                onChange={(e) => {
                  setFilterVerification(
                    e.target.value as "all" | "verified" | "unverified"
                  );
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="all">All Verification</option>
                <option value="verified">Verified</option>
                <option value="unverified">Unverified</option>
              </select>

              <select
                value={filterYear}
                onChange={(e) => {
                  setFilterYear(e.target.value);
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="">All Years</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={String(yr)}>
                    {yr}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as "newest" | "oldest" | "difficulty" | "marks"
                  )
                }
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
              >
                <option value="newest">Sort: Newest</option>
                <option value="oldest">Sort: Oldest</option>
                <option value="difficulty">Sort: Difficulty</option>
                <option value="marks">Sort: Marks</option>
              </select>
            </div>
          </div>

          {/* Question Editor with Side-by-Side Student Preview */}
          {questionFormOpen && (
            <form
              key={questionFormOpen === "new" ? "new-question" : questionFormOpen.id}
              onSubmit={handleQuestionSubmit}
              className="rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-5 sm:p-6 space-y-5"
            >
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                {questionFormOpen === "new"
                  ? "Create MCQ Question"
                  : "Edit MCQ Question"}
              </h2>
              {questionFormOpen !== "new" && (
                <input type="hidden" name="id" value={questionFormOpen.id} />
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Editor Inputs */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <select
                      name="pathwayId"
                      required
                      value={qPathwayId}
                      onChange={(e) => {
                        const nextP = e.target.value;
                        setQPathwayId(nextP);
                        setQLevelId("");
                        setQSubjectId(
                          subjects.find((s) => s.pathway_id === nextP)?.id ?? ""
                        );
                        setQChapterId("");
                        setQTopicId("");
                      }}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    >
                      {pathways.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title}
                        </option>
                      ))}
                    </select>

                    {qPathway?.has_levels && qLevels.length > 0 && (
                      <select
                        name="levelId"
                        value={qLevelId}
                        onChange={(e) => {
                          const nextLvl = e.target.value;
                          setQLevelId(nextLvl);
                          setQSubjectId(
                            subjects.find(
                              (s) =>
                                s.pathway_id === qPathwayId &&
                                (!nextLvl || s.level_id === nextLvl)
                            )?.id ?? ""
                          );
                          setQChapterId("");
                          setQTopicId("");
                        }}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                      >
                        <option value="">All Classes</option>
                        {qLevels.map((lv) => (
                          <option key={lv.id} value={lv.id}>
                            {lv.title}
                          </option>
                        ))}
                      </select>
                    )}

                    <select
                      name="subjectId"
                      required
                      value={qSubjectId}
                      onChange={(e) => {
                        setQSubjectId(e.target.value);
                        setQChapterId("");
                        setQTopicId("");
                      }}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    >
                      <option value="">Select Subject</option>
                      {qSubjects.map((s) => {
                        const lv = s.level_id
                          ? levels.find((l) => l.id === s.level_id)
                          : null;
                        return (
                          <option key={s.id} value={s.id}>
                            {lv ? `${lv.title} — ` : ""}
                            {s.title}
                          </option>
                        );
                      })}
                    </select>

                    <select
                      name="chapterId"
                      value={qChapterId}
                      onChange={(e) => {
                        setQChapterId(e.target.value);
                        setQTopicId("");
                      }}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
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
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    >
                      <option value="">Optional Topic</option>
                      {qTopics.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    name="questionText"
                    required
                    rows={3}
                    value={previewStem}
                    onChange={(e) => setPreviewStem(e.target.value)}
                    placeholder="Question text (supports KaTeX $...$ and chemistry $\ce{H2SO4}$)"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      name="optionA"
                      required
                      value={previewOptA}
                      onChange={(e) => setPreviewOptA(e.target.value)}
                      placeholder="Option A"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                    />
                    <input
                      name="optionB"
                      required
                      value={previewOptB}
                      onChange={(e) => setPreviewOptB(e.target.value)}
                      placeholder="Option B"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                    />
                    <input
                      name="optionC"
                      required
                      value={previewOptC}
                      onChange={(e) => setPreviewOptC(e.target.value)}
                      placeholder="Option C"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                    />
                    <input
                      name="optionD"
                      required
                      value={previewOptD}
                      onChange={(e) => setPreviewOptD(e.target.value)}
                      placeholder="Option D"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <select
                      name="correctLabel"
                      value={previewCorrect}
                      onChange={(e) =>
                        setPreviewCorrect(e.target.value as OptionLabel)
                      }
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    >
                      <option value="A">Key: A</option>
                      <option value="B">Key: B</option>
                      <option value="C">Key: C</option>
                      <option value="D">Key: D</option>
                    </select>

                    <select
                      name="difficulty"
                      defaultValue={
                        questionFormOpen === "new"
                          ? "medium"
                          : questionFormOpen.difficulty
                      }
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>

                    <input
                      name="marks"
                      type="number"
                      step="0.25"
                      min="0.25"
                      defaultValue={
                        questionFormOpen === "new" ? 1 : questionFormOpen.marks
                      }
                      title="Marks for correct answer"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    />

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
                      title="Negative marks for wrong answer"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                    />
                  </div>

                  <textarea
                    name="explanation"
                    rows={3}
                    value={previewExplanation}
                    onChange={(e) => setPreviewExplanation(e.target.value)}
                    placeholder="Overall explanation (released after submission)"
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                  />

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-3 space-y-2">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                      Option-by-Option Rationale (Optional — shown on Results Review)
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        name="optionExpA"
                        value={previewOptExpA}
                        onChange={(e) => setPreviewOptExpA(e.target.value)}
                        placeholder="Why Option A is right/wrong..."
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="optionExpB"
                        value={previewOptExpB}
                        onChange={(e) => setPreviewOptExpB(e.target.value)}
                        placeholder="Why Option B is right/wrong..."
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="optionExpC"
                        value={previewOptExpC}
                        onChange={(e) => setPreviewOptExpC(e.target.value)}
                        placeholder="Why Option C is right/wrong..."
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                      />
                      <input
                        name="optionExpD"
                        value={previewOptExpD}
                        onChange={(e) => setPreviewOptExpD(e.target.value)}
                        placeholder="Why Option D is right/wrong..."
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      name="source"
                      defaultValue={
                        questionFormOpen === "new"
                          ? ""
                          : questionFormOpen.source ?? ""
                      }
                      placeholder="Source (e.g., Original Sample / Faculty Note)"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-xs sm:text-sm"
                    />
                    <input
                      name="sourceYear"
                      type="number"
                      min="1980"
                      max="2100"
                      defaultValue={
                        questionFormOpen === "new"
                          ? ""
                          : questionFormOpen.source_year ?? ""
                      }
                      placeholder="Year (optional, e.g. 2026)"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      name="imageUrl"
                      type="url"
                      value={previewImageUrl}
                      onChange={(e) => setPreviewImageUrl(e.target.value)}
                      placeholder="Optional image URL (https://...)"
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-xs"
                    />
                    <input
                      name="imageFile"
                      type="file"
                      accept="image/*"
                      className="block w-full text-xs text-slate-600 dark:text-slate-300"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          name="isVerified"
                          checked={qIsVerified}
                          onChange={(e) => {
                            const nextV = e.target.checked;
                            setQIsVerified(nextV);
                            if (!nextV) setQIsPublished(false);
                          }}
                        />
                        Verified
                      </label>
                      <label
                        className={`inline-flex items-center gap-1.5 ${
                          qIsVerified
                            ? "cursor-pointer"
                            : "opacity-50 cursor-not-allowed"
                        }`}
                        title={
                          qIsVerified
                            ? "Publish for students"
                            : "Verify question first before publishing"
                        }
                      >
                        <input
                          type="checkbox"
                          name="isPublished"
                          disabled={!qIsVerified}
                          checked={qIsVerified && qIsPublished}
                          onChange={(e) => setQIsPublished(e.target.checked)}
                        />
                        Published (requires Verified)
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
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
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-semibold"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] dark:bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        {isPending && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        )}
                        Save Question
                      </button>
                    </div>
                  </div>
                </div>

                {/* Right Student View Preview */}
                <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
                    Student View Preview
                  </p>
                  <div className="text-sm font-medium text-[#0B1F3A] dark:text-white">
                    <MathText
                      text={
                        previewStem || "Question stem preview appears here..."
                      }
                    />
                  </div>
                  {previewImageUrl.trim() && (
                    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-2 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewImageUrl.trim()}
                        alt="Question diagram preview"
                        className="max-h-48 w-auto mx-auto rounded-lg object-contain"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    {(
                      [
                        ["A", previewOptA],
                        ["B", previewOptB],
                        ["C", previewOptC],
                        ["D", previewOptD],
                      ] as [OptionLabel, string][]
                    ).map(([label, text]) => (
                      <div
                        key={label}
                        className={`rounded-xl border p-2.5 text-xs flex items-start gap-2 ${
                          previewCorrect === label
                            ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200"
                            : "border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <span className="font-extrabold">{label}.</span>
                        <MathText text={text || `Option ${label}`} />
                      </div>
                    ))}
                  </div>
                  {previewExplanation && (
                    <div className="rounded-xl bg-blue-50 dark:bg-blue-950/40 p-3 text-xs text-slate-700 dark:text-slate-200">
                      <strong className="text-[#0B1F3A] dark:text-white">Explanation: </strong>
                      <MathText text={previewExplanation} />
                    </div>
                  )}
                </div>
              </div>
            </form>
          )}

          {/* Paginated Question Bank Table */}
          <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-xs sm:text-sm">
                <thead className="bg-slate-50 dark:bg-slate-900 text-left text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Question</th>
                    <th className="px-4 py-3">Pathway / Subject</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3">Key</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {paginatedQuestions.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400"
                      >
                        No questions match your current filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedQuestions.map((q) => {
                      const sub = subjects.find((s) => s.id === q.subject_id);
                      const path = pathways.find((p) => p.id === q.pathway_id);
                      const sol = solutionByQ.get(q.id);

                      return (
                        <tr key={q.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/60">
                          <td className="px-4 py-3 max-w-md">
                            <div className="text-xs sm:text-sm font-medium text-[#0B1F3A] dark:text-white line-clamp-2">
                              <MathText text={q.question_text} />
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            <div>
                              {path?.short_title} • {sub?.title}
                            </div>
                            {(q.source || q.source_year || q.image_url) && (
                              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-400 dark:text-slate-500">
                                {(q.source || q.source_year) && (
                                  <span>
                                    {q.source || "Source"}
                                    {q.source_year ? ` (${q.source_year})` : ""}
                                  </span>
                                )}
                                {q.image_url && (
                                  <span className="rounded bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 font-semibold text-sky-700 dark:text-sky-300">
                                    Diagram
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs capitalize text-slate-700 dark:text-slate-300">
                            {q.difficulty}
                          </td>
                          <td className="px-4 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                            {sol?.correct_label ?? "—"}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  q.is_archived
                                    ? "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                                    : q.is_published
                                    ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                                    : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                {q.is_archived
                                  ? "Archived"
                                  : q.is_published
                                  ? "Published"
                                  : "Draft"}
                              </span>
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  q.is_verified
                                    ? "bg-blue-100 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-cyan-300"
                                    : "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300"
                                }`}
                              >
                                {q.is_verified ? "Verified" : "Unverified"}
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2 text-xs font-semibold">
                              <button
                                type="button"
                                onClick={() =>
                                  runAction(() =>
                                    toggleQuestionVerificationAction(
                                      q.id,
                                      !q.is_verified
                                    )
                                  )
                                }
                                title={
                                  q.is_verified
                                    ? "Mark Unverified (moves to Draft)"
                                    : "Mark Verified"
                                }
                                className={
                                  q.is_verified
                                    ? "text-[#1D4ED8] dark:text-cyan-300 hover:text-slate-600 dark:hover:text-slate-300"
                                    : "text-rose-600 dark:text-rose-400 hover:text-emerald-700 dark:hover:text-emerald-300"
                                }
                              >
                                {q.is_verified ? (
                                  <ShieldCheck className="h-3.5 w-3.5" />
                                ) : (
                                  <ShieldAlert className="h-3.5 w-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditQuestion(q)}
                                title="Edit question"
                                className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                              >
                                <Pencil className="h-3.5 w-3.5" />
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
                                title={q.is_published ? "Unpublish" : "Publish"}
                                className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                              >
                                {q.is_published ? (
                                  <EyeOff className="h-3.5 w-3.5" />
                                ) : (
                                  <Eye className="h-3.5 w-3.5" />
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
                                title={q.is_archived ? "Unarchive" : "Archive"}
                                className="text-slate-600 dark:text-slate-300 hover:text-amber-700 dark:hover:text-amber-400"
                              >
                                <Archive className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      "Delete (or archive if used in exams) this question?"
                                    )
                                  ) {
                                    runAction(() => deleteQuestionAction(q.id));
                                  }
                                }}
                                title="Delete"
                                className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>
                Showing {paginatedQuestions.length} of{" "}
                {filteredQuestions.length} questions (Page {currentPage} of{" "}
                {totalPages})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BULK CSV QUESTION IMPORT */}
      {tab === "import" && (
        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Bulk CSV Question Import
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                Download the CSV template, upload your file to validate every
                row, review errors/duplicates, and confirm import explicitly.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadCsvTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="h-4 w-4" />
              Download CSV Template
            </button>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-5">
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-white mb-2">
              Upload CSV File (.csv)
            </label>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={(e) => void handleCsvFileChange(e)}
              className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#1D4ED8] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
          </div>

          {csvHeaderError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
            >
              {csvHeaderError}
            </div>
          )}

          {csvValidationRows && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center">
                <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-3">
                  <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                    {validCsvRows.length}
                  </p>
                  <p className="text-xs text-emerald-800 dark:text-emerald-200">Ready to Import</p>
                </div>
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3">
                  <p className="text-xl font-extrabold text-amber-800 dark:text-amber-300">
                    {duplicateCsvRows.length}
                  </p>
                  <p className="text-xs text-amber-800 dark:text-amber-200">Duplicates Skipped</p>
                </div>
                <div className="rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 p-3">
                  <p className="text-xl font-extrabold text-red-700 dark:text-red-300">
                    {invalidCsvRows.length}
                  </p>
                  <p className="text-xs text-red-800 dark:text-red-200">Invalid Rows</p>
                </div>
              </div>

              {(invalidCsvRows.length > 0 || duplicateCsvRows.length > 0) && (
                <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                      <AlertTriangle className="h-4 w-4 text-amber-700 dark:text-amber-400" />
                      Validation Issues ({invalidCsvRows.length} invalid,{" "}
                      {duplicateCsvRows.length} duplicates) — Click &ldquo;Fix
                      Row&rdquo; on any item below to edit and re-validate live.
                    </p>
                  </div>
                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {[...invalidCsvRows, ...duplicateCsvRows].map((row) => {
                      const isEditing = editingCsvRowNumber === row.rowNumber;
                      return (
                        <div
                          key={row.rowNumber}
                          className="text-xs text-amber-950 dark:text-slate-100 bg-white dark:bg-slate-950 rounded-xl p-3 border border-amber-200 dark:border-amber-800/80 space-y-2"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <strong>Row {row.rowNumber}</strong> (
                              {row.status}): {row.errors.join("; ")}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setEditingCsvRowNumber(
                                  isEditing ? null : row.rowNumber
                                )
                              }
                              className="rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 text-[11px] font-bold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/60"
                            >
                              {isEditing ? "Done Editing" : "Fix Row"}
                            </button>
                          </div>
                          {!isEditing && (
                            <p className="italic text-slate-600 dark:text-slate-400 truncate">
                              {row.questionPreview}
                            </p>
                          )}
                          {isEditing && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-amber-100 dark:border-slate-800">
                              <input
                                value={row.raw.pathwaySlug}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    pathwaySlug: e.target.value,
                                  })
                                }
                                placeholder="pathway_slug"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.classSlug}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    classSlug: e.target.value,
                                  })
                                }
                                placeholder="class_slug (optional)"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.subjectSlug}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    subjectSlug: e.target.value,
                                  })
                                }
                                placeholder="subject_slug"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.chapterSlug}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    chapterSlug: e.target.value,
                                  })
                                }
                                placeholder="chapter_slug (optional)"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.questionText}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    questionText: e.target.value,
                                  })
                                }
                                placeholder="question_text"
                                className="sm:col-span-2 lg:col-span-4 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.optionA}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    optionA: e.target.value,
                                  })
                                }
                                placeholder="option_a"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.optionB}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    optionB: e.target.value,
                                  })
                                }
                                placeholder="option_b"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.optionC}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    optionC: e.target.value,
                                  })
                                }
                                placeholder="option_c"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <input
                                value={row.raw.optionD}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    optionD: e.target.value,
                                  })
                                }
                                placeholder="option_d"
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              />
                              <select
                                value={row.raw.correctOption.toUpperCase()}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    correctOption: e.target.value,
                                  })
                                }
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              >
                                <option value="">Correct: ?</option>
                                <option value="A">Correct: A</option>
                                <option value="B">Correct: B</option>
                                <option value="C">Correct: C</option>
                                <option value="D">Correct: D</option>
                              </select>
                              <select
                                value={row.raw.difficulty}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    difficulty: e.target.value,
                                  })
                                }
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              >
                                <option value="easy">easy</option>
                                <option value="medium">medium</option>
                                <option value="hard">hard</option>
                              </select>
                              <select
                                value={row.raw.verified}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    verified: e.target.value,
                                  })
                                }
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              >
                                <option value="false">verified: false</option>
                                <option value="true">verified: true</option>
                              </select>
                              <select
                                value={row.raw.publish}
                                onChange={(e) =>
                                  updateCsvRowField(row.rowNumber, {
                                    publish: e.target.value,
                                  })
                                }
                                className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                              >
                                <option value="false">publish: false (Draft)</option>
                                <option value="true">publish: true</option>
                              </select>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {validCsvRows.length > 0 && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">
                      Preview Valid Questions ({validCsvRows.length}):
                    </p>
                    <div className="flex gap-1.5 text-[11px]">
                      {(["all", "valid", "issues"] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setCsvViewFilter(mode)}
                          className={`rounded-lg px-2.5 py-1 font-semibold capitalize ${
                            csvViewFilter === mode
                              ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {validCsvRows
                      .filter(() => csvViewFilter !== "issues")
                      .map((row) => (
                        <div
                          key={row.rowNumber}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 text-xs space-y-1"
                        >
                          <div className="flex flex-wrap justify-between gap-2 font-bold text-[#1D4ED8] dark:text-cyan-300">
                            <span>
                              Row {row.rowNumber} • {row.pathwayTitle} •{" "}
                              {row.subjectTitle}
                              {row.source ? ` • ${row.source}` : ""}
                              {row.sourceYear ? ` (${row.sourceYear})` : ""}
                            </span>
                            <span>
                              Key: {row.correctLabel} •{" "}
                              {row.isVerified ? "Verified" : "Unverified"} •{" "}
                              {row.isPublished ? "Publish" : "Draft"}
                            </span>
                          </div>
                          <div className="text-[#0B1F3A] dark:text-white">
                            <MathText text={row.questionText} />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}

              {feedback?.failedRows && feedback.failedRows.length > 0 && (
                <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-4 space-y-1.5 text-xs text-red-900 dark:text-red-200">
                  <p className="font-bold">
                    Failed Rows During Server Import ({feedback.failedRows.length}):
                  </p>
                  {feedback.failedRows.map((fr) => (
                    <p key={fr.rowNumber}>
                      Row {fr.rowNumber}: {fr.reason} ({fr.questionPreview})
                    </p>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setCsvValidationRows(null);
                    setCsvHeaderError(null);
                  }}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Cancel Import
                </button>
                <button
                  type="button"
                  disabled={isPending || validCsvRows.length === 0}
                  onClick={() =>
                    runAction(
                      () => importCsvQuestionsAction(validCsvRows),
                      () => setCsvValidationRows(null)
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-5 py-2 text-xs font-bold text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Confirm Import ({validCsvRows.length} Questions)
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: EXAMINATIONS MANAGEMENT & STATISTICS */}
      {tab === "exams" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Configure exams, availability windows, question order, and review
              real student attempts &amp; scores.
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
              className="rounded-2xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-5 sm:p-6 space-y-4"
            >
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                {examFormOpen === "new"
                  ? "Create Examination"
                  : `Edit Exam: ${examFormOpen.title}`}
              </h2>
              {examFormOpen !== "new" && (
                <>
                  <input type="hidden" name="id" value={examFormOpen.id} />
                  {attempts.some((a) => a.exam_id === examFormOpen.id) && (
                    <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-900 dark:text-amber-200">
                      This exam already has student attempts. Saving changes
                      creates a new exam version for future attempts while
                      preserving active and past attempts intact.
                    </div>
                  )}
                </>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  name="title"
                  required
                  defaultValue={examFormOpen === "new" ? "" : examFormOpen.title}
                  placeholder="Exam title"
                  className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
                <select
                  name="examType"
                  defaultValue={
                    examFormOpen === "new"
                      ? "chapter_test"
                      : examFormOpen.exam_type
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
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
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Pathway
                  </label>
                  <select
                    name="pathwayId"
                    value={ePathwayId}
                    onChange={(e) => setEPathwayId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  >
                    {pathways.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Subjects (hold Ctrl to select multiple)
                  </label>
                  <select
                    name="subjectIds"
                    multiple
                    defaultValue={
                      examFormOpen === "new" ? [] : examFormOpen.subject_ids
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-1.5 text-xs h-24"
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
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Questions
                  </label>
                  <input
                    name="totalQuestions"
                    type="number"
                    min={1}
                    defaultValue={
                      examFormOpen === "new" ? 10 : examFormOpen.total_questions
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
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
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Available From (Optional)
                  </label>
                  <input
                    name="availableFrom"
                    type="datetime-local"
                    defaultValue={
                      examFormOpen !== "new" && examFormOpen.available_from
                        ? examFormOpen.available_from.slice(0, 16)
                        : ""
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Available Until (Optional)
                  </label>
                  <input
                    name="availableUntil"
                    type="datetime-local"
                    defaultValue={
                      examFormOpen !== "new" && examFormOpen.available_until
                        ? examFormOpen.available_until.slice(0, 16)
                        : ""
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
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
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-4 py-2 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-[#0B1F3A] dark:bg-blue-600 px-4 py-2 text-xs font-bold text-white"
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
                    className={`rounded-2xl border bg-white dark:bg-[#0D192B] p-4 shadow-sm space-y-2.5 ${
                      isSelected
                        ? "border-[#1D4ED8] ring-1 ring-[#1D4ED8]"
                        : "border-slate-200 dark:border-slate-800"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExamForAssign(exam);
                        setAssignedIds(
                          examQuestions
                            .filter((eq) => eq.exam_id === exam.id)
                            .sort((a, b) => a.display_order - b.display_order)
                            .map((eq) => eq.question_id)
                        );
                      }}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                          {exam.title}{" "}
                          <span className="text-[11px] font-normal text-slate-400 dark:text-slate-500">
                            v{exam.version ?? 1}
                          </span>
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            exam.is_published
                              ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {exam.is_published ? "Published" : "Draft"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {exam.total_questions} Qs • {exam.duration_minutes} min •
                        +{exam.marks_per_correct} / -
                        {exam.negative_marks_per_wrong} • {pinnedCount} pinned
                      </p>
                    </button>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => {
                          setEPathwayId(exam.pathway_id);
                          setExamFormOpen(exam);
                        }}
                        className="text-slate-700 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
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
                        className="text-slate-700 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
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
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right Panel: Ordered Question Assignment + Exam Attempt Stats */}
            {selectedExamForAssign && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 shadow-sm space-y-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                      Ordered Questions: {selectedExamForAssign.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Check questions to assign and use Up/Down arrows to set
                      exact exam order.
                    </p>
                  </div>

                  {assignedIds.length > 0 && (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 bg-slate-50 dark:bg-slate-950">
                      {assignedIds.map((qId, idx) => {
                        const q = questions.find((item) => item.id === qId);
                        if (!q) return null;
                        return (
                          <div
                            key={qId}
                            className="flex items-center justify-between gap-2 rounded-lg bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 px-2.5 py-1.5 text-xs"
                          >
                            <span className="truncate font-medium text-[#0B1F3A] dark:text-white">
                              #{idx + 1}. {q.question_text}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => moveAssignedQuestion(idx, -1)}
                                className="p-1 text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300 disabled:opacity-30"
                              >
                                <ArrowUp className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={idx === assignedIds.length - 1}
                                onClick={() => moveAssignedQuestion(idx, 1)}
                                className="p-1 text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300 disabled:opacity-30"
                              >
                                <ArrowDown className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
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
                            className="flex items-start gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-2.5 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900"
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
                            <span className="text-slate-700 dark:text-slate-200">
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
                    Save Ordered Questions ({assignedIds.length})
                  </button>
                </div>

                {/* Exam Attempts & Statistics */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 shadow-sm space-y-3">
                  <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                    Attempts &amp; Statistics ({selectedExamAttempts.length})
                  </h3>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-200 dark:border-slate-800">
                      <p className="font-extrabold text-base text-[#0B1F3A] dark:text-white">
                        {selectedExamAttempts.length}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">Total Attempts</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-200 dark:border-slate-800">
                      <p className="font-extrabold text-base text-[#0B1F3A] dark:text-white">
                        {avgMarks}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">Avg Marks</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-200 dark:border-slate-800">
                      <p className="font-extrabold text-base text-[#1D4ED8] dark:text-cyan-300">
                        {avgAccuracy}%
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">Avg Accuracy</p>
                    </div>
                  </div>

                  {selectedExamAttempts.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No attempts recorded for this exam yet.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-44 overflow-y-auto text-xs">
                      {selectedExamAttempts.slice(0, 10).map((att) => (
                        <div
                          key={att.id}
                          className="py-2 flex items-center justify-between gap-2"
                        >
                          <span className="text-slate-600 dark:text-slate-300">
                            {new Date(att.created_at).toLocaleString()} ({att.status})
                          </span>
                          <span className="font-bold text-[#0B1F3A] dark:text-white">
                            {att.status === "in_progress"
                              ? "In Progress"
                              : `${att.marks_obtained}/${att.max_marks} (${att.accuracy_percent}%)`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: QUESTION BANK QUALITY & DUPLICATE AUDIT */}
      {tab === "audit" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Active Questions</p>
              <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                {qualityAudit.totalActive}
              </p>
            </div>
            <div className="rounded-2xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/70 dark:bg-amber-950/30 p-4 shadow-sm">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">Duplicate Stems</p>
              <p className="text-2xl font-extrabold text-amber-900 dark:text-amber-200 mt-1">
                {qualityAudit.duplicateGroups.length} groups
              </p>
            </div>
            <div className="rounded-2xl border border-rose-200 dark:border-rose-800/80 bg-rose-50/70 dark:bg-rose-950/30 p-4 shadow-sm">
              <p className="text-xs font-semibold text-rose-800 dark:text-rose-300">
                Missing Options / Explanations
              </p>
              <p className="text-2xl font-extrabold text-rose-900 dark:text-rose-200 mt-1">
                {qualityAudit.missingOptions.length +
                  qualityAudit.missingExplanation.length}
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 shadow-sm">
              <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                With A/B/C/D Rationale
              </p>
              <p className="text-2xl font-extrabold text-emerald-900 dark:text-emerald-200 mt-1">
                {qualityAudit.withPerOptionCount}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                Detected Duplicate Question Groups ({qualityAudit.duplicateGroups.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Archive redundant duplicate rows cleanly while preserving past student attempts.
              </p>
            </div>

            {qualityAudit.duplicateGroups.length === 0 ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                Zero active duplicate stems detected!
              </p>
            ) : (
              <div className="space-y-3">
                {qualityAudit.duplicateGroups.slice(0, 20).map((grp) => (
                  <div
                    key={grp.hash}
                    className="rounded-xl border border-amber-200 dark:border-amber-800/80 bg-amber-50/40 dark:bg-amber-950/20 p-4 space-y-2.5"
                  >
                    <p className="text-xs font-extrabold text-amber-900 dark:text-amber-300">
                      {grp.rows.length} matching stems (hash {grp.hash.slice(0, 8)})
                    </p>
                    <div className="space-y-1.5">
                      {grp.rows.map((q) => (
                        <div
                          key={q.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-[#0B1F3A] dark:text-white truncate">
                              {q.question_text}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {q.source || "No source"}{" "}
                              {q.source_year ? `(${q.source_year})` : ""} •{" "}
                              {q.is_published ? "Published" : "Draft"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                openEditQuestion(q);
                                setTab("questions");
                              }}
                              className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-bold text-[#1D4ED8] dark:text-cyan-300"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() =>
                                  toggleQuestionFlagAction(q.id, "is_archived", true)
                                )
                              }
                              className="rounded-lg bg-amber-600 px-2.5 py-1 font-bold text-white"
                            >
                              Archive Copy
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
