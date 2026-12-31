"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import {
  deleteCurriculumItemAction,
  deleteLessonResourceAction,
  saveChapterAction,
  saveLessonAction,
  saveLevelAction,
  savePathwayAction,
  saveSubjectAction,
  saveTopicAction,
  togglePublishAction,
  uploadLessonResourceAction,
  type ActionResult,
} from "@/app/admin/curriculum/actions";
import type {
  ChapterRecord,
  LessonRecord,
  LessonResourceRecord,
  PathwayRecord,
  ProgramLevelRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface CurriculumManagerProps {
  isLiveDatabase: boolean;
  hasLessonsSchema: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
  lessonResources: LessonResourceRecord[];
}

export function CurriculumManager({
  isLiveDatabase,
  hasLessonsSchema,
  pathways,
  levels,
  subjects,
  chapters,
  topics,
  lessons,
  lessonResources,
}: CurriculumManagerProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<ActionResult | null>(null);

  const [selectedPathwayId, setSelectedPathwayId] = useState<string>(
    pathways[0]?.id ?? ""
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>(
    subjects.find((s) => s.pathway_id === pathways[0]?.id)?.id ?? ""
  );
  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    chapters.find(
      (c) =>
        c.subject_id ===
        subjects.find((s) => s.pathway_id === pathways[0]?.id)?.id
    )?.id ?? ""
  );
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [selectedLessonId, setSelectedLessonId] = useState<string>("");

  // Editing states (null = closed, "new" = creating new, record = editing)
  const [pathwayForm, setPathwayForm] = useState<
    PathwayRecord | "new" | null
  >(null);
  const [levelForm, setLevelForm] = useState<
    ProgramLevelRecord | "new" | null
  >(null);
  const [subjectForm, setSubjectForm] = useState<
    SubjectRecord | "new" | null
  >(null);
  const [chapterForm, setChapterForm] = useState<
    ChapterRecord | "new" | null
  >(null);
  const [topicForm, setTopicForm] = useState<TopicRecord | "new" | null>(null);
  const [lessonForm, setLessonForm] = useState<LessonRecord | "new" | null>(
    null
  );

  const activePathway =
    pathways.find((p) => p.id === selectedPathwayId) ?? pathways[0] ?? null;
  const pathwayLevels = levels.filter(
    (l) => l.pathway_id === activePathway?.id
  );
  const pathwaySubjects = subjects.filter(
    (s) => s.pathway_id === activePathway?.id
  );
  const activeSubject =
    pathwaySubjects.find((s) => s.id === selectedSubjectId) ??
    pathwaySubjects[0] ??
    null;
  const subjectChapters = chapters.filter(
    (c) => c.subject_id === activeSubject?.id
  );
  const activeChapter =
    subjectChapters.find((c) => c.id === selectedChapterId) ??
    subjectChapters[0] ??
    null;
  const chapterTopics = topics.filter(
    (t) => t.chapter_id === activeChapter?.id
  );
  const activeTopic =
    chapterTopics.find((t) => t.id === selectedTopicId) ??
    chapterTopics[0] ??
    null;
  const topicLessons = lessons.filter((l) => l.topic_id === activeTopic?.id);
  const activeLesson =
    topicLessons.find((l) => l.id === selectedLessonId) ??
    topicLessons[0] ??
    null;
  const activeLessonResources = lessonResources.filter(
    (r) => r.lesson_id === activeLesson?.id
  );

  function runAction(fn: () => Promise<ActionResult>, onSuccess?: () => void) {
    setFeedback(null);
    startTransition(async () => {
      const result = await fn();
      setFeedback(result);
      if (result.success) {
        onSuccess?.();
        router.refresh();
      }
    });
  }

  function handleFormSubmit(
    event: FormEvent<HTMLFormElement>,
    action: (formData: FormData) => Promise<ActionResult>,
    closeForm: () => void
  ) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    runAction(() => action(formData), closeForm);
  }

  return (
    <div className="space-y-6">
      {!isLiveDatabase && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-950 dark:text-amber-200">
          Database tables from Milestone 3 migration are not active yet. Run{" "}
          <code className="font-mono">
            supabase/migrations/202612170002_curriculum_and_progress.sql
          </code>{" "}
          in Supabase before saving curriculum changes.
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

      {/* 1. Pathways Management */}
      <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
              1. Learning Pathways ({pathways.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Create, edit, publish, or select a pathway to manage its classes,
              subjects, chapters, and topics.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setPathwayForm("new")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            New Pathway
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {pathways.map((pathway) => {
            const isSelected = activePathway?.id === pathway.id;
            return (
              <div
                key={pathway.id}
                className={`rounded-xl border p-4 transition-all ${
                  isSelected
                    ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/40 ring-1 ring-[#1D4ED8]"
                    : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPathwayId(pathway.id);
                      const firstSub = subjects.find(
                        (s) => s.pathway_id === pathway.id
                      );
                      setSelectedSubjectId(firstSub?.id ?? "");
                      const firstChap = chapters.find(
                        (c) => c.subject_id === firstSub?.id
                      );
                      setSelectedChapterId(firstChap?.id ?? "");
                    }}
                    className="text-left flex-1"
                  >
                    <span className="text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {pathway.code}
                    </span>
                    <p className="text-sm font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                      {pathway.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      /{pathway.slug}
                    </p>
                  </button>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      pathway.is_published
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                        : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {pathway.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPathwayForm(pathway)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      runAction(() =>
                        togglePublishAction(
                          "pathways",
                          pathway.id,
                          !pathway.is_published
                        )
                      )
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                  >
                    {pathway.is_published ? (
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
                          `Delete pathway "${pathway.title}" and all its subjects/chapters?`
                        )
                      ) {
                        runAction(() =>
                          deleteCurriculumItemAction("pathways", pathway.id)
                        );
                      }
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {pathwayForm && (
          <form
            onSubmit={(e) =>
              handleFormSubmit(e, savePathwayAction, () => setPathwayForm(null))
            }
            className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              {pathwayForm === "new"
                ? "Create New Pathway"
                : `Edit Pathway: ${pathwayForm.title}`}
            </h3>
            {pathwayForm !== "new" && (
              <input type="hidden" name="id" value={pathwayForm.id} />
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <input
                name="title"
                required
                defaultValue={pathwayForm === "new" ? "" : pathwayForm.title}
                placeholder="Pathway Title"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
              <input
                name="shortTitle"
                defaultValue={
                  pathwayForm === "new" ? "" : pathwayForm.short_title
                }
                placeholder="Short Title"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
              <input
                name="slug"
                defaultValue={pathwayForm === "new" ? "" : pathwayForm.slug}
                placeholder="URL slug (auto if blank)"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
              <input
                name="code"
                defaultValue={
                  pathwayForm === "new" ? "PATHWAY" : pathwayForm.code
                }
                placeholder="Badge e.g. PATHWAY 04"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                name="audience"
                defaultValue={pathwayForm === "new" ? "" : pathwayForm.audience}
                placeholder="Target audience"
                className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
              <input
                name="displayOrder"
                type="number"
                min={0}
                defaultValue={
                  pathwayForm === "new" ? pathways.length + 1 : pathwayForm.display_order
                }
                placeholder="Order"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              name="description"
              rows={2}
              defaultValue={
                pathwayForm === "new" ? "" : pathwayForm.description
              }
              placeholder="Pathway description"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="hasLevels"
                    defaultChecked={
                      pathwayForm === "new" ? false : pathwayForm.has_levels
                    }
                  />
                  Uses Class Levels (e.g. Class 11 / 12)
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={
                      pathwayForm === "new" ? true : pathwayForm.is_published
                    }
                  />
                  Published
                </label>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPathwayForm(null)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-3 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] dark:bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Save Pathway
                </button>
              </div>
            </div>
          </form>
        )}
      </section>

      {/* 2. Class Levels (when active pathway uses levels, e.g. NEB Class 11 & 12) */}
      {activePathway?.has_levels && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white">
                Class / Program Levels for {activePathway.short_title} (
                {pathwayLevels.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage Class 11, Class 12, or other structured grade levels.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLevelForm("new")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              Add Class Level
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pathwayLevels.map((level) => (
              <div
                key={level.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                    {level.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{level.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLevelForm(level)}
                    className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Delete level "${level.title}"?`)) {
                        runAction(() =>
                          deleteCurriculumItemAction("program_levels", level.id)
                        );
                      }
                    }}
                    className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {levelForm && (
            <form
              onSubmit={(e) =>
                handleFormSubmit(e, saveLevelAction, () => setLevelForm(null))
              }
              className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-4 space-y-3"
            >
              <input type="hidden" name="pathwayId" value={activePathway.id} />
              {levelForm !== "new" && (
                <input type="hidden" name="id" value={levelForm.id} />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  name="title"
                  required
                  defaultValue={levelForm === "new" ? "" : levelForm.title}
                  placeholder="Level Title e.g. Class 11"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
                <input
                  name="slug"
                  defaultValue={levelForm === "new" ? "" : levelForm.slug}
                  placeholder="Slug (auto if blank)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
                <input
                  name="displayOrder"
                  type="number"
                  min={0}
                  defaultValue={
                    levelForm === "new"
                      ? pathwayLevels.length + 1
                      : levelForm.display_order
                  }
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                />
              </div>
              <input
                name="description"
                defaultValue={levelForm === "new" ? "" : levelForm.description}
                placeholder="Level description"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={
                      levelForm === "new" ? true : levelForm.is_published
                    }
                  />
                  Published
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLevelForm(null)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-[#0B1F3A] dark:bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Save Level
                  </button>
                </div>
              </div>
            </form>
          )}
        </section>
      )}

      {/* 3. Subjects, Chapters, and Topics Hierarchy */}
      {activePathway && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Subjects Column */}
          <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                2. Subjects ({pathwaySubjects.length})
              </h2>
              <button
                type="button"
                onClick={() => setSubjectForm("new")}
                className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-2.5 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>

            {subjectForm && (
              <form
                onSubmit={(e) =>
                  handleFormSubmit(e, saveSubjectAction, () =>
                    setSubjectForm(null)
                  )
                }
                className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-3 space-y-2.5"
              >
                <input type="hidden" name="pathwayId" value={activePathway.id} />
                {subjectForm !== "new" && (
                  <input type="hidden" name="id" value={subjectForm.id} />
                )}
                {activePathway.has_levels && (
                  <select
                    name="levelId"
                    defaultValue={
                      subjectForm === "new"
                        ? pathwayLevels[0]?.id ?? ""
                        : subjectForm.level_id ?? ""
                    }
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
                  >
                    <option value="">No specific class</option>
                    {pathwayLevels.map((lvl) => (
                      <option key={lvl.id} value={lvl.id}>
                        {lvl.title}
                      </option>
                    ))}
                  </select>
                )}
                <input
                  name="title"
                  required
                  defaultValue={subjectForm === "new" ? "" : subjectForm.title}
                  placeholder="Subject title"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={subjectForm === "new" ? "" : subjectForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={
                    subjectForm === "new" ? "" : subjectForm.description
                  }
                  placeholder="Description"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={
                        subjectForm === "new" ? true : subjectForm.is_published
                      }
                    />
                    Published
                  </label>
                  <input
                    name="displayOrder"
                    type="number"
                    min={0}
                    defaultValue={
                      subjectForm === "new"
                        ? pathwaySubjects.length + 1
                        : subjectForm.display_order
                    }
                    className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubjectForm(null)}
                    className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] dark:bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {pathwaySubjects.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  No subjects yet for {activePathway.short_title}.
                </p>
              ) : (
                pathwaySubjects.map((sub) => {
                  const lvl = pathwayLevels.find((l) => l.id === sub.level_id);
                  const selected = activeSubject?.id === sub.id;
                  return (
                    <div
                      key={sub.id}
                      className={`rounded-xl border p-3 ${
                        selected
                          ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSubjectId(sub.id);
                          const firstChap = chapters.find(
                            (c) => c.subject_id === sub.id
                          );
                          setSelectedChapterId(firstChap?.id ?? "");
                        }}
                        className="w-full text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                            {sub.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              sub.is_published
                                ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                                : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {sub.is_published ? "Live" : "Draft"}
                          </span>
                        </div>
                        {lvl && (
                          <p className="text-[11px] font-semibold text-[#1D4ED8] dark:text-cyan-300 mt-0.5">
                            {lvl.title}
                          </p>
                        )}
                      </button>
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setSubjectForm(sub)}
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() =>
                              togglePublishAction(
                                "subjects",
                                sub.id,
                                !sub.is_published
                              )
                            )
                          }
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          {sub.is_published ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${sub.title}"?`)) {
                              runAction(() =>
                                deleteCurriculumItemAction("subjects", sub.id)
                              );
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Chapters Column */}
          <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                3. Chapters ({subjectChapters.length})
              </h2>
              {activeSubject && (
                <button
                  type="button"
                  onClick={() => setChapterForm("new")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              )}
            </div>

            {chapterForm && activeSubject && (
              <form
                onSubmit={(e) =>
                  handleFormSubmit(e, saveChapterAction, () =>
                    setChapterForm(null)
                  )
                }
                className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-3 space-y-2.5"
              >
                <input type="hidden" name="subjectId" value={activeSubject.id} />
                {chapterForm !== "new" && (
                  <input type="hidden" name="id" value={chapterForm.id} />
                )}
                <input
                  name="title"
                  required
                  defaultValue={chapterForm === "new" ? "" : chapterForm.title}
                  placeholder="Chapter title"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={chapterForm === "new" ? "" : chapterForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={
                    chapterForm === "new" ? "" : chapterForm.description
                  }
                  placeholder="Chapter description"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={
                        chapterForm === "new" ? true : chapterForm.is_published
                      }
                    />
                    Published
                  </label>
                  <input
                    name="displayOrder"
                    type="number"
                    min={0}
                    defaultValue={
                      chapterForm === "new"
                        ? subjectChapters.length + 1
                        : chapterForm.display_order
                    }
                    className="w-16 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setChapterForm(null)}
                    className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] dark:bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {!activeSubject ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  Select or create a subject first.
                </p>
              ) : subjectChapters.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  No chapters yet in {activeSubject.title}.
                </p>
              ) : (
                subjectChapters.map((chap) => {
                  const selected = activeChapter?.id === chap.id;
                  return (
                    <div
                      key={chap.id}
                      className={`rounded-xl border p-3 ${
                        selected
                          ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(chap.id)}
                        className="w-full text-left flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                          {chap.title}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                            chap.is_published
                              ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {chap.is_published ? "Live" : "Draft"}
                        </span>
                      </button>
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setChapterForm(chap)}
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() =>
                              togglePublishAction(
                                "chapters",
                                chap.id,
                                !chap.is_published
                              )
                            )
                          }
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          {chap.is_published ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${chap.title}"?`)) {
                              runAction(() =>
                                deleteCurriculumItemAction("chapters", chap.id)
                              );
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Topics Column */}
          <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                4. Topics ({chapterTopics.length})
              </h2>
              {activeChapter && (
                <button
                  type="button"
                  onClick={() => setTopicForm("new")}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-2.5 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </button>
              )}
            </div>

            {topicForm && activeChapter && (
              <form
                onSubmit={(e) =>
                  handleFormSubmit(e, saveTopicAction, () => setTopicForm(null))
                }
                className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-3 space-y-2.5"
              >
                <input type="hidden" name="chapterId" value={activeChapter.id} />
                {topicForm !== "new" && (
                  <input type="hidden" name="id" value={topicForm.id} />
                )}
                <input
                  name="title"
                  required
                  defaultValue={topicForm === "new" ? "" : topicForm.title}
                  placeholder="Topic title"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={topicForm === "new" ? "" : topicForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <input
                  name="summary"
                  defaultValue={topicForm === "new" ? "" : topicForm.summary}
                  placeholder="Short topic summary"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="contentPreview"
                  rows={2}
                  defaultValue={
                    topicForm === "new" ? "" : topicForm.content_preview
                  }
                  placeholder="Topic outline / preview notes"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs gap-2 text-slate-700 dark:text-slate-300">
                  <label className="inline-flex items-center gap-1">
                    <input
                      type="checkbox"
                      name="isPublished"
                      defaultChecked={
                        topicForm === "new" ? true : topicForm.is_published
                      }
                    />
                    Published
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      name="estimatedMinutes"
                      type="number"
                      min={1}
                      defaultValue={
                        topicForm === "new" ? 15 : topicForm.estimated_minutes
                      }
                      title="Estimated minutes"
                      className="w-14 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                    />
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">min</span>
                    <input
                      name="displayOrder"
                      type="number"
                      min={0}
                      defaultValue={
                        topicForm === "new"
                          ? chapterTopics.length + 1
                          : topicForm.display_order
                      }
                      title="Display order"
                      className="w-14 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2 py-1 text-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTopicForm(null)}
                    className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] dark:bg-blue-600 px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {!activeChapter ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  Select or create a chapter first.
                </p>
              ) : chapterTopics.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                  No topics yet in {activeChapter.title}.
                </p>
              ) : (
                chapterTopics.map((topic) => {
                  const selectedTopic = activeTopic?.id === topic.id;
                  return (
                    <div
                      key={topic.id}
                      className={`rounded-xl border p-3 ${
                        selectedTopic
                          ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(topic.id);
                          setSelectedLessonId("");
                        }}
                        className="w-full text-left flex items-start justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                            {topic.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            {topic.estimated_minutes} min
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                            topic.is_published
                              ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {topic.is_published ? "Live" : "Draft"}
                        </span>
                      </button>
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setTopicForm(topic)}
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() =>
                              togglePublishAction(
                                "topics",
                                topic.id,
                                !topic.is_published
                              )
                            )
                          }
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          {topic.is_published ? "Unpublish" : "Publish"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${topic.title}"?`)) {
                              runAction(() =>
                                deleteCurriculumItemAction("topics", topic.id)
                              );
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      )}

      {/* 4. Lessons & PDF Resources Management */}
      {activeTopic && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
                Topic Selected: {activeTopic.title}
              </p>
              <h2 className="text-lg font-bold text-[#0B1F3A] dark:text-white mt-0.5">
                5. Lessons &amp; PDF Resources ({topicLessons.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Add multiple lessons per topic, attach YouTube/HTTPS video URLs,
                write lesson notes, and upload PDF study resources.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setLessonForm("new")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
            >
              <Plus className="h-4 w-4" />
              New Lesson
            </button>
          </div>

          {!hasLessonsSchema && isLiveDatabase && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-xs text-amber-950 dark:text-amber-200">
              Run{" "}
              <code className="font-mono">
                supabase/migrations/202612170003_lessons_resources_bookmarks.sql
              </code>{" "}
              in Supabase SQL Editor to enable lesson and PDF management.
            </div>
          )}

          {lessonForm && (
            <form
              onSubmit={(e) =>
                handleFormSubmit(e, saveLessonAction, () => setLessonForm(null))
              }
              className="rounded-xl border border-blue-200 dark:border-blue-800/80 bg-blue-50/40 dark:bg-blue-950/30 p-4 space-y-3"
            >
              <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                {lessonForm === "new"
                  ? `Create Lesson in "${activeTopic.title}"`
                  : `Edit Lesson: ${lessonForm.title}`}
              </h3>
              <input type="hidden" name="topicId" value={activeTopic.id} />
              {lessonForm !== "new" && (
                <input type="hidden" name="id" value={lessonForm.id} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  name="title"
                  required
                  defaultValue={lessonForm === "new" ? "" : lessonForm.title}
                  placeholder="Lesson title"
                  className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
                <input
                  name="slug"
                  defaultValue={lessonForm === "new" ? "" : lessonForm.slug}
                  placeholder="URL slug (auto)"
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
              </div>

              <input
                name="description"
                defaultValue={
                  lessonForm === "new" ? "" : lessonForm.description
                }
                placeholder="Short lesson description"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  name="videoUrl"
                  type="url"
                  defaultValue={
                    lessonForm === "new" ? "" : lessonForm.video_url ?? ""
                  }
                  placeholder="Video URL (https://youtube.com/... or Vimeo/MP4)"
                  className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    name="durationMinutes"
                    type="number"
                    min={1}
                    defaultValue={
                      lessonForm === "new"
                        ? 15
                        : lessonForm.duration_minutes ?? ""
                    }
                    placeholder="Minutes"
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                  <input
                    name="displayOrder"
                    type="number"
                    min={0}
                    defaultValue={
                      lessonForm === "new"
                        ? topicLessons.length + 1
                        : lessonForm.display_order
                    }
                    placeholder="Order"
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <textarea
                name="writtenContent"
                rows={5}
                defaultValue={
                  lessonForm === "new" ? "" : lessonForm.written_content
                }
                placeholder="Written lesson content and key points..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-sm"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    name="isPublished"
                    defaultChecked={
                      lessonForm === "new" ? true : lessonForm.is_published
                    }
                  />
                  Published to students
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setLessonForm(null)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] dark:bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    {isPending && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Save Lesson
                  </button>
                </div>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Lessons List */}
            <div className="space-y-2.5">
              {topicLessons.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                  No lessons in this topic yet. Click &ldquo;New Lesson&rdquo;
                  above.
                </p>
              ) : (
                topicLessons.map((lesson) => {
                  const selected = activeLesson?.id === lesson.id;
                  const pdfCount = lessonResources.filter(
                    (r) => r.lesson_id === lesson.id
                  ).length;

                  return (
                    <div
                      key={lesson.id}
                      className={`rounded-xl border p-3.5 ${
                        selected
                          ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/40"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedLessonId(lesson.id)}
                        className="w-full text-left flex items-start justify-between gap-2"
                      >
                        <div>
                          <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                            #{lesson.display_order} {lesson.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                            {lesson.duration_minutes && (
                              <span>{lesson.duration_minutes} min</span>
                            )}
                            {lesson.video_url && (
                              <span className="inline-flex items-center gap-1 text-[#1D4ED8] dark:text-cyan-300">
                                <Video className="h-3 w-3" />
                                Video
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {pdfCount} PDF
                            </span>
                          </div>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                            lesson.is_published
                              ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                              : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {lesson.is_published ? "Live" : "Draft"}
                        </span>
                      </button>

                      <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setLessonForm(lesson)}
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            runAction(() =>
                              togglePublishAction(
                                "lessons",
                                lesson.id,
                                !lesson.is_published
                              )
                            )
                          }
                          className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                        >
                          {lesson.is_published ? "Unpublish" : "Publish"}
                        </button>
                        {activePathway && (
                          <a
                            href={`/pathways/${activePathway.slug}/lessons/${lesson.id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#155742] dark:text-emerald-300 hover:underline"
                          >
                            Preview ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete "${lesson.title}"?`)) {
                              runAction(() =>
                                deleteCurriculumItemAction("lessons", lesson.id)
                              );
                            }
                          }}
                          className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* PDF Resources Panel for Selected Lesson */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                  PDF Resources for{" "}
                  {activeLesson ? activeLesson.title : "Selected Lesson"}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Upload PDF notes, chapter summaries, or formula sheets (max 20
                  MB, private storage).
                </p>
              </div>

              {activeLesson && (
                <>
                  <form
                    onSubmit={(e) => {
                      const form = e.currentTarget;
                      handleFormSubmit(e, uploadLessonResourceAction, () =>
                        form.reset()
                      );
                    }}
                    className="rounded-xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-3.5 space-y-2.5"
                  >
                    <input
                      type="hidden"
                      name="lessonId"
                      value={activeLesson.id}
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        name="title"
                        required
                        placeholder="Resource title e.g. Formula Sheet"
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-2.5 py-1.5 text-xs"
                      />
                      <select
                        name="resourceType"
                        defaultValue="pdf_notes"
                        className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-2.5 py-1.5 text-xs"
                      >
                        <option value="pdf_notes">PDF Notes</option>
                        <option value="chapter_summary">Chapter Summary</option>
                        <option value="formula_sheet">Formula Sheet</option>
                        <option value="revision_material">
                          Revision Material
                        </option>
                        <option value="other">Other Resource</option>
                      </select>
                    </div>

                    <input
                      name="file"
                      type="file"
                      required
                      accept="application/pdf,.pdf"
                      className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-blue-50 dark:file:bg-blue-950/60 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#1D4ED8] dark:file:text-cyan-300"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          name="isPublished"
                          defaultChecked
                        />
                        Published
                      </label>
                      <button
                        type="submit"
                        disabled={isPending}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        Upload PDF
                      </button>
                    </div>
                  </form>

                  <div className="space-y-2">
                    {activeLessonResources.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400 text-center py-2">
                        No PDF resources uploaded for this lesson yet.
                      </p>
                    ) : (
                      activeLessonResources.map((res) => (
                        <div
                          key={res.id}
                          className="rounded-lg bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#0B1F3A] dark:text-white truncate">
                              {res.title}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {res.file_name} •{" "}
                              {res.is_published ? "Published" : "Draft"}
                            </p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0 text-[11px] font-semibold">
                            <button
                              type="button"
                              onClick={() =>
                                runAction(() =>
                                  togglePublishAction(
                                    "lesson_resources",
                                    res.id,
                                    !res.is_published
                                  )
                                )
                              }
                              className="text-slate-600 dark:text-slate-300 hover:text-[#1D4ED8] dark:hover:text-cyan-300"
                            >
                              {res.is_published ? "Hide" : "Publish"}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (
                                  window.confirm(`Delete PDF "${res.title}"?`)
                                ) {
                                  runAction(() =>
                                    deleteLessonResourceAction(res.id)
                                  );
                                }
                              }}
                              className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
