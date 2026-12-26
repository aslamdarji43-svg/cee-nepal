"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import {
  deleteStudyMaterialAction,
  saveStudyMaterialAction,
  toggleStudyMaterialPublishAction,
  type StudyMaterialActionResult,
} from "@/app/admin/materials/actions";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type {
  ChapterRecord,
  LessonRecord,
  LessonResourceRecord,
  LessonResourceType,
  PathwayRecord,
  ProgramLevelRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface StudyMaterialsManagerProps {
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
  materials: LessonResourceRecord[];
}

const TYPE_LABELS: Record<LessonResourceType, string> = {
  pdf_notes: "PDF Notes",
  chapter_summary: "Chapter Summary",
  formula_sheet: "Formula Sheet",
  revision_material: "Revision Material",
  other: "Study Material",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function StudyMaterialsManager({
  pathways,
  levels,
  subjects,
  chapters,
  topics,
  lessons,
  materials,
}: StudyMaterialsManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isUploading, setIsUploading] = useState(false);
  const [feedback, setFeedback] = useState<StudyMaterialActionResult | null>(
    null
  );

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPathway, setFilterPathway] = useState("");
  const [filterLevel, setFilterLevel] = useState("");
  const [filterSubject, setFilterSubject] = useState("");
  const [filterChapter, setFilterChapter] = useState("");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft"
  >("all");

  // Upload / Edit Form State
  const [formOpen, setFormOpen] = useState<LessonResourceRecord | "new" | null>(
    "new"
  );
  const [mPathwayId, setMPathwayId] = useState(pathways[0]?.id ?? "");
  const [mLevelId, setMLevelId] = useState("");
  const [mSubjectId, setMSubjectId] = useState("");
  const [mChapterId, setMChapterId] = useState("");
  const [mTopicId, setMTopicId] = useState("");
  const [mLessonId, setMLessonId] = useState("");

  const lessonById = useMemo(
    () => new Map(lessons.map((l) => [l.id, l])),
    [lessons]
  );
  const topicById = useMemo(
    () => new Map(topics.map((t) => [t.id, t])),
    [topics]
  );
  const chapterById = useMemo(
    () => new Map(chapters.map((c) => [c.id, c])),
    [chapters]
  );
  const subjectById = useMemo(
    () => new Map(subjects.map((s) => [s.id, s])),
    [subjects]
  );
  const levelById = useMemo(
    () => new Map(levels.map((l) => [l.id, l])),
    [levels]
  );
  const pathwayById = useMemo(
    () => new Map(pathways.map((p) => [p.id, p])),
    [pathways]
  );

  // Resolve full hierarchy for any resource row (supports legacy lesson-only rows too)
  const resolvedMaterials = useMemo(() => {
    return materials.map((mat) => {
      const lesson = mat.lesson_id ? lessonById.get(mat.lesson_id) : undefined;
      const topicId = mat.topic_id ?? lesson?.topic_id ?? null;
      const topic = topicId ? topicById.get(topicId) : undefined;
      const chapterId = mat.chapter_id ?? topic?.chapter_id ?? null;
      const chapter = chapterId ? chapterById.get(chapterId) : undefined;
      const subjectId = mat.subject_id ?? chapter?.subject_id ?? null;
      const subject = subjectId ? subjectById.get(subjectId) : undefined;
      const levelId = mat.level_id ?? subject?.level_id ?? null;
      const level = levelId ? levelById.get(levelId) : undefined;
      const pathwayId = mat.pathway_id ?? subject?.pathway_id ?? null;
      const pathway = pathwayId ? pathwayById.get(pathwayId) : undefined;

      return {
        mat,
        pathwayId,
        pathway,
        levelId,
        level,
        subjectId,
        subject,
        chapterId,
        chapter,
        topicId,
        topic,
        lesson,
      };
    });
  }, [
    materials,
    lessonById,
    topicById,
    chapterById,
    subjectById,
    levelById,
    pathwayById,
  ]);

  // Form cascading dropdown options
  const formPathway = pathways.find((p) => p.id === mPathwayId);
  const formLevels = useMemo(
    () => levels.filter((l) => l.pathway_id === mPathwayId),
    [levels, mPathwayId]
  );
  const formSubjects = useMemo(() => {
    return subjects.filter((s) => {
      if (s.pathway_id !== mPathwayId) return false;
      if (formPathway?.has_levels && mLevelId) {
        return s.level_id === mLevelId;
      }
      return true;
    });
  }, [subjects, mPathwayId, formPathway, mLevelId]);

  const effectiveSubjectId = formSubjects.some((s) => s.id === mSubjectId)
    ? mSubjectId
    : formSubjects[0]?.id ?? "";

  const formChapters = useMemo(
    () => chapters.filter((c) => c.subject_id === effectiveSubjectId),
    [chapters, effectiveSubjectId]
  );
  const effectiveChapterId = formChapters.some((c) => c.id === mChapterId)
    ? mChapterId
    : "";

  const formTopics = useMemo(
    () => topics.filter((t) => t.chapter_id === effectiveChapterId),
    [topics, effectiveChapterId]
  );
  const effectiveTopicId = formTopics.some((t) => t.id === mTopicId)
    ? mTopicId
    : "";

  const formLessons = useMemo(
    () => lessons.filter((l) => l.topic_id === effectiveTopicId),
    [lessons, effectiveTopicId]
  );
  const effectiveLessonId = formLessons.some((l) => l.id === mLessonId)
    ? mLessonId
    : "";

  // Filter dropdown options
  const filterLevels = useMemo(
    () =>
      filterPathway
        ? levels.filter((l) => l.pathway_id === filterPathway)
        : [],
    [levels, filterPathway]
  );
  const filterSubjects = useMemo(
    () =>
      subjects.filter((s) => {
        if (filterPathway && s.pathway_id !== filterPathway) return false;
        if (filterLevel && s.level_id !== filterLevel) return false;
        return true;
      }),
    [subjects, filterPathway, filterLevel]
  );
  const filterChapters = useMemo(
    () =>
      filterSubject
        ? chapters.filter((c) => c.subject_id === filterSubject)
        : [],
    [chapters, filterSubject]
  );

  const filteredMaterials = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return resolvedMaterials.filter((item) => {
      if (filterPathway && item.pathwayId !== filterPathway) return false;
      if (filterLevel && item.levelId !== filterLevel) return false;
      if (filterSubject && item.subjectId !== filterSubject) return false;
      if (filterChapter && item.chapterId !== filterChapter) return false;
      if (filterStatus === "published" && !item.mat.is_published) return false;
      if (filterStatus === "draft" && item.mat.is_published) return false;
      if (q) {
        const haystack = [
          item.mat.title,
          item.mat.description ?? "",
          item.mat.source ?? "",
          item.mat.author ?? "",
          item.mat.file_name,
          item.subject?.title ?? "",
          item.chapter?.title ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    resolvedMaterials,
    filterPathway,
    filterLevel,
    filterSubject,
    filterChapter,
    filterStatus,
    searchTerm,
  ]);

  function openNewForm() {
    setMPathwayId(pathways[0]?.id ?? "");
    setMLevelId("");
    setMSubjectId("");
    setMChapterId("");
    setMTopicId("");
    setMLessonId("");
    setFormOpen("new");
  }

  function openEditForm(item: (typeof resolvedMaterials)[number]) {
    setMPathwayId(item.pathwayId ?? pathways[0]?.id ?? "");
    setMLevelId(item.levelId ?? "");
    setMSubjectId(item.subjectId ?? "");
    setMChapterId(item.chapterId ?? "");
    setMTopicId(item.topicId ?? "");
    setMLessonId(item.mat.lesson_id ?? "");
    setFormOpen(item.mat);
  }

  function runAction(
    fn: () => Promise<StudyMaterialActionResult>,
    onDone?: () => void
  ) {
    setFeedback(null);
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.success) {
        onDone?.();
        router.refresh();
      }
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const pickedFile = fd.get("file");

    if (pickedFile instanceof File && pickedFile.size > 0) {
      const isPdf =
        pickedFile.type === "application/pdf" ||
        pickedFile.name.toLowerCase().endsWith(".pdf");
      if (!isPdf) {
        setFeedback({ error: "Only PDF files (.pdf) are allowed." });
        return;
      }
      if (pickedFile.size > 20 * 1024 * 1024) {
        setFeedback({ error: "PDF file must be 20 MB or smaller." });
        return;
      }

      const pathwayId = String(fd.get("pathwayId") ?? "").trim();
      const subjectId = String(fd.get("subjectId") ?? "").trim();
      const chapterId = String(fd.get("chapterId") ?? "").trim() || null;
      const lessonId = String(fd.get("lessonId") ?? "").trim() || null;
      if (!pathwayId || !subjectId) {
        setFeedback({ error: "Select a learning pathway and subject." });
        return;
      }

      const folderKey = lessonId ?? chapterId ?? subjectId;
      const safeFileName = pickedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `materials/${pathwayId}/${folderKey}/${Date.now()}-${safeFileName}`;

      setFeedback(null);
      setIsUploading(true);
      const supabase = createBrowserSupabaseClient();
      const { error: uploadError } = await supabase.storage
        .from("lesson-resources")
        .upload(storagePath, pickedFile, {
          contentType: "application/pdf",
          upsert: false,
        });
      setIsUploading(false);

      if (uploadError) {
        setFeedback({
          error: `Storage upload failed: ${uploadError.message}`,
        });
        return;
      }

      fd.delete("file");
      fd.set("directStoragePath", storagePath);
      fd.set("directFileName", safeFileName);
      fd.set("directFileSize", String(pickedFile.size));

      startTransition(async () => {
        const res = await saveStudyMaterialAction(fd);
        if (res.error) {
          await supabase.storage.from("lesson-resources").remove([storagePath]);
        }
        setFeedback(res);
        if (res.success) {
          if (formOpen === "new") {
            form.reset();
          } else {
            setFormOpen("new");
          }
          router.refresh();
        }
      });
      return;
    }

    runAction(
      () => saveStudyMaterialAction(fd),
      () => {
        if (formOpen === "new") {
          form.reset();
        } else {
          setFormOpen("new");
        }
      }
    );
  }

  return (
    <div className="space-y-6">
      {feedback?.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          {feedback.error}
        </div>
      )}
      {feedback?.success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center gap-2"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback.success}
        </div>
      )}

      {/* Upload / Edit Material Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
              {formOpen && formOpen !== "new"
                ? `Edit / Replace Material: ${formOpen.title}`
                : "Upload New Study Material (PDF)"}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-0.5">
              Upload PDF notes, formula sheets, or chapter summaries directly to
              any pathway, class, subject, chapter, or topic.
            </p>
          </div>
          {formOpen !== "new" && (
            <button
              type="button"
              onClick={openNewForm}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-bold text-white hover:bg-blue-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Upload Another PDF
            </button>
          )}
        </div>

        <form
          key={formOpen && formOpen !== "new" ? formOpen.id : "new-material"}
          onSubmit={handleSubmit}
          className="space-y-4 border-t border-slate-100 dark:border-slate-800 pt-4"
        >
          {formOpen && formOpen !== "new" && (
            <input type="hidden" name="id" value={formOpen.id} />
          )}

          {/* Pathway, Class, Subject */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                1. Learning Pathway *
              </label>
              <select
                name="pathwayId"
                required
                value={mPathwayId}
                onChange={(e) => {
                  setMPathwayId(e.target.value);
                  setMLevelId("");
                  setMSubjectId("");
                  setMChapterId("");
                  setMTopicId("");
                  setMLessonId("");
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              >
                {pathways.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.short_title}
                  </option>
                ))}
              </select>
            </div>

            {formPathway?.has_levels && formLevels.length > 0 && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Class / Level
                </label>
                <select
                  name="levelId"
                  value={mLevelId}
                  onChange={(e) => {
                    setMLevelId(e.target.value);
                    setMSubjectId("");
                    setMChapterId("");
                    setMTopicId("");
                    setMLessonId("");
                  }}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                >
                  <option value="">All Classes</option>
                  {formLevels.map((lv) => (
                    <option key={lv.id} value={lv.id}>
                      {lv.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                2. Subject *
              </label>
              <select
                name="subjectId"
                required
                value={effectiveSubjectId}
                onChange={(e) => {
                  setMSubjectId(e.target.value);
                  setMChapterId("");
                  setMTopicId("");
                  setMLessonId("");
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              >
                {formSubjects.map((s) => {
                  const lv = s.level_id ? levelById.get(s.level_id) : null;
                  return (
                    <option key={s.id} value={s.id}>
                      {lv ? `${lv.title} — ` : ""}
                      {s.title}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Chapter, Topic, Optional Lesson */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                3. Chapter (Optional)
              </label>
              <select
                name="chapterId"
                value={effectiveChapterId}
                onChange={(e) => {
                  setMChapterId(e.target.value);
                  setMTopicId("");
                  setMLessonId("");
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              >
                <option value="">Subject-wide material</option>
                {formChapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                4. Topic (Optional)
              </label>
              <select
                name="topicId"
                value={effectiveTopicId}
                onChange={(e) => {
                  setMTopicId(e.target.value);
                  setMLessonId("");
                }}
                disabled={!effectiveChapterId}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              >
                <option value="">Chapter-wide material</option>
                {formTopics.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                5. Attach to Lesson (Optional)
              </label>
              <select
                name="lessonId"
                value={effectiveLessonId}
                onChange={(e) => setMLessonId(e.target.value)}
                disabled={!effectiveTopicId}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
              >
                <option value="">None (Standalone PDF)</option>
                {formLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Title & Material Type */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Title *
              </label>
              <input
                name="title"
                required
                defaultValue={
                  formOpen && formOpen !== "new" ? formOpen.title : ""
                }
                placeholder="e.g., Sample Kinematics Formula Sheet"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Material Type
              </label>
              <select
                name="resourceType"
                defaultValue={
                  formOpen && formOpen !== "new"
                    ? formOpen.resource_type
                    : "pdf_notes"
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
              >
                <option value="pdf_notes">PDF Notes</option>
                <option value="chapter_summary">Chapter Summary</option>
                <option value="formula_sheet">Formula Sheet</option>
                <option value="revision_material">Revision Material</option>
                <option value="other">Other Study Material</option>
              </select>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Description
            </label>
            <textarea
              name="description"
              rows={2}
              defaultValue={
                formOpen && formOpen !== "new"
                  ? formOpen.description ?? ""
                  : ""
              }
              placeholder="Brief overview of what students will learn from this PDF..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
            />
          </div>

          {/* Source & Author */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Source / Reference
              </label>
              <input
                name="source"
                defaultValue={
                  formOpen && formOpen !== "new" ? formOpen.source ?? "" : ""
                }
                placeholder="e.g., Original CEE Nepal Notes / Faculty Handout"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Author / Prepared By
              </label>
              <input
                name="author"
                defaultValue={
                  formOpen && formOpen !== "new" ? formOpen.author ?? "" : ""
                }
                placeholder="e.g., Physics Faculty Team"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* PDF File Input */}
          <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-white">
              {formOpen && formOpen !== "new"
                ? `Replace PDF File (Optional — Current: ${formOpen.file_name})`
                : "Upload PDF File (.pdf, max 20 MB) *"}
            </label>
            <input
              name="file"
              type="file"
              accept="application/pdf,.pdf"
              required={!formOpen || formOpen === "new"}
              className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-[#1D4ED8] file:px-3.5 file:py-2 file:text-xs file:font-semibold file:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                name="isPublished"
                type="checkbox"
                defaultChecked={
                  formOpen && formOpen !== "new" ? formOpen.is_published : false
                }
                className="rounded border-slate-300 dark:border-slate-600"
              />
              Publish immediately (uncheck to save as Draft)
            </label>

            <div className="flex items-center gap-2">
              {formOpen && formOpen !== "new" && (
                <button
                  type="button"
                  onClick={openNewForm}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel Edit
                </button>
              )}
              <button
                type="submit"
                disabled={isPending || isUploading}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#123058] dark:hover:bg-blue-700 disabled:opacity-60"
              >
                {isPending || isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {isUploading
                  ? "Uploading PDF..."
                  : formOpen && formOpen !== "new"
                    ? "Save Changes"
                    : "Upload Study Material"}
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Search & Filter Uploaded Materials */}
      <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
            Uploaded Materials ({filteredMaterials.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search title, source, author, filename..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 pl-9 pr-3 py-2 text-xs sm:text-sm"
            />
          </div>

          <select
            value={filterPathway}
            onChange={(e) => {
              setFilterPathway(e.target.value);
              setFilterLevel("");
              setFilterSubject("");
              setFilterChapter("");
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
          >
            <option value="">All Pathways</option>
            {pathways.map((p) => (
              <option key={p.id} value={p.id}>
                {p.short_title}
              </option>
            ))}
          </select>

          <select
            value={filterLevel}
            onChange={(e) => {
              setFilterLevel(e.target.value);
              setFilterSubject("");
              setFilterChapter("");
            }}
            disabled={filterLevels.length === 0}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
          >
            <option value="">All Classes</option>
            {filterLevels.map((lv) => (
              <option key={lv.id} value={lv.id}>
                {lv.title}
              </option>
            ))}
          </select>

          <select
            value={filterSubject}
            onChange={(e) => {
              setFilterSubject(e.target.value);
              setFilterChapter("");
            }}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
          >
            <option value="">All Subjects</option>
            {filterSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-2">
            <select
              value={filterChapter}
              onChange={(e) => setFilterChapter(e.target.value)}
              disabled={filterChapters.length === 0}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 text-xs disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500"
            >
              <option value="">All Chapters</option>
              {filterChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(
                  e.target.value as "all" | "published" | "draft"
                )
              }
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-2 text-xs"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        {/* Materials List */}
        {filteredMaterials.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No study materials match the current filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {filteredMaterials.map((item) => (
              <div
                key={item.mat.id}
                className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        item.mat.is_published
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                          : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                      }`}
                    >
                      {item.mat.is_published ? "Published" : "Draft"}
                    </span>
                    <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300">
                      {TYPE_LABELS[item.mat.resource_type] ?? "PDF"}
                    </span>
                    {item.pathway && (
                      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {item.pathway.short_title}
                        {item.level ? ` • ${item.level.title}` : ""}
                        {item.subject ? ` • ${item.subject.title}` : ""}
                        {item.chapter ? ` • ${item.chapter.title}` : ""}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                    <FileText className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300 shrink-0" />
                    <span className="truncate">{item.mat.title}</span>
                  </p>

                  {item.mat.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                      {item.mat.description}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      File: {item.mat.file_name} (
                      {formatFileSize(item.mat.file_size_bytes)})
                    </span>
                    {item.mat.author && <span>Author: {item.mat.author}</span>}
                    {item.mat.source && <span>Source: {item.mat.source}</span>}
                    {item.lesson && <span>Lesson: {item.lesson.title}</span>}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 text-xs font-semibold">
                  <a
                    href={`/api/resources/${item.mat.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View
                  </a>
                  <a
                    href={`/api/resources/${item.mat.id}?download=1`}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </a>
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        toggleStudyMaterialPublishAction(
                          item.mat.id,
                          !item.mat.is_published
                        )
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 text-[#1D4ED8] dark:text-cyan-300 hover:bg-blue-50 dark:hover:bg-blue-950/40"
                  >
                    {item.mat.is_published ? (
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
                    disabled={isPending}
                    onClick={() => {
                      if (
                        window.confirm(
                          `Permanently delete "${item.mat.title}" and its PDF file?`
                        )
                      ) {
                        runAction(() => deleteStudyMaterialAction(item.mat.id));
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 dark:border-red-800 px-2.5 py-1.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
