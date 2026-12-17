"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  deleteCurriculumItemAction,
  saveChapterAction,
  saveLevelAction,
  savePathwayAction,
  saveSubjectAction,
  saveTopicAction,
  togglePublishAction,
  type ActionResult,
} from "@/app/admin/curriculum/actions";
import type {
  ChapterRecord,
  PathwayRecord,
  ProgramLevelRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

interface CurriculumManagerProps {
  isLiveDatabase: boolean;
  pathways: PathwayRecord[];
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
}

export function CurriculumManager({
  isLiveDatabase,
  pathways,
  levels,
  subjects,
  chapters,
  topics,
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

  // Editing states (null = closed, undefined = creating new, record = editing)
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
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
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

      {/* 1. Pathways Management */}
      <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              1. Learning Pathways ({pathways.length})
            </h2>
            <p className="text-xs text-slate-500">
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
                    ? "border-[#1D4ED8] bg-blue-50/40 ring-1 ring-[#1D4ED8]"
                    : "border-slate-200 bg-slate-50/50"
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
                    <span className="text-[11px] font-bold text-[#1D4ED8]">
                      {pathway.code}
                    </span>
                    <p className="text-sm font-bold text-[#0B1F3A] mt-0.5">
                      {pathway.title}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      /{pathway.slug}
                    </p>
                  </button>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      pathway.is_published
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-slate-200 text-slate-700"
                    }`}
                  >
                    {pathway.is_published ? "Published" : "Draft"}
                  </span>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-200/70 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPathwayForm(pathway)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#1D4ED8]"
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-[#1D4ED8]"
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-800 ml-auto"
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
            className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-[#0B1F3A]">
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
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                name="shortTitle"
                defaultValue={
                  pathwayForm === "new" ? "" : pathwayForm.short_title
                }
                placeholder="Short Title"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                name="slug"
                defaultValue={pathwayForm === "new" ? "" : pathwayForm.slug}
                placeholder="URL slug (auto if blank)"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                name="code"
                defaultValue={
                  pathwayForm === "new" ? "PATHWAY" : pathwayForm.code
                }
                placeholder="Badge e.g. PATHWAY 04"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                name="audience"
                defaultValue={pathwayForm === "new" ? "" : pathwayForm.audience}
                placeholder="Target audience"
                className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <input
                name="displayOrder"
                type="number"
                min={0}
                defaultValue={
                  pathwayForm === "new" ? pathways.length + 1 : pathwayForm.display_order
                }
                placeholder="Order"
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
            </div>
            <textarea
              name="description"
              rows={2}
              defaultValue={
                pathwayForm === "new" ? "" : pathwayForm.description
              }
              placeholder="Pathway description"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs font-semibold text-slate-700">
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
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white"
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
        <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0B1F3A]">
                Class / Program Levels for {activePathway.short_title} (
                {pathwayLevels.length})
              </h2>
              <p className="text-xs text-slate-500">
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
                className="rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#0B1F3A]">
                    {level.title}
                  </p>
                  <p className="text-xs text-slate-500">{level.description}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setLevelForm(level)}
                    className="text-xs font-semibold text-slate-700 hover:text-[#1D4ED8]"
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
                    className="text-xs font-semibold text-red-600 hover:text-red-800"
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
              className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3"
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
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
                <input
                  name="slug"
                  defaultValue={levelForm === "new" ? "" : levelForm.slug}
                  placeholder="Slug (auto if blank)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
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
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </div>
              <input
                name="description"
                defaultValue={levelForm === "new" ? "" : levelForm.description}
                placeholder="Level description"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              />
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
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
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded-lg bg-[#0B1F3A] px-3.5 py-1.5 text-xs font-semibold text-white"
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
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A]">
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
                className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 space-y-2.5"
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
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={subjectForm === "new" ? "" : subjectForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={
                    subjectForm === "new" ? "" : subjectForm.description
                  }
                  placeholder="Description"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs">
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
                    className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSubjectForm(null)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {pathwaySubjects.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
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
                          ? "border-[#1D4ED8] bg-blue-50/40"
                          : "border-slate-200"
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
                          <span className="text-sm font-bold text-[#0B1F3A]">
                            {sub.title}
                          </span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              sub.is_published
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-slate-200 text-slate-700"
                            }`}
                          >
                            {sub.is_published ? "Live" : "Draft"}
                          </span>
                        </div>
                        {lvl && (
                          <p className="text-[11px] font-semibold text-[#1D4ED8] mt-0.5">
                            {lvl.title}
                          </p>
                        )}
                      </button>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setSubjectForm(sub)}
                          className="text-slate-600 hover:text-[#1D4ED8]"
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
                          className="text-slate-600 hover:text-[#1D4ED8]"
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
                          className="text-red-600 hover:text-red-800 ml-auto"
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
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A]">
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
                className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 space-y-2.5"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={chapterForm === "new" ? "" : chapterForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="description"
                  rows={2}
                  defaultValue={
                    chapterForm === "new" ? "" : chapterForm.description
                  }
                  placeholder="Chapter description"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs">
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
                    className="w-16 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setChapterForm(null)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {!activeSubject ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Select or create a subject first.
                </p>
              ) : subjectChapters.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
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
                          ? "border-[#1D4ED8] bg-blue-50/40"
                          : "border-slate-200"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedChapterId(chap.id)}
                        className="w-full text-left flex items-center justify-between gap-2"
                      >
                        <span className="text-sm font-bold text-[#0B1F3A]">
                          {chap.title}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                            chap.is_published
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {chap.is_published ? "Live" : "Draft"}
                        </span>
                      </button>
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-3 text-[11px] font-semibold">
                        <button
                          type="button"
                          onClick={() => setChapterForm(chap)}
                          className="text-slate-600 hover:text-[#1D4ED8]"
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
                          className="text-slate-600 hover:text-[#1D4ED8]"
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
                          className="text-red-600 hover:text-red-800 ml-auto"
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
          <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0B1F3A]">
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
                className="rounded-xl border border-blue-200 bg-blue-50/40 p-3 space-y-2.5"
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  name="slug"
                  defaultValue={topicForm === "new" ? "" : topicForm.slug}
                  placeholder="Slug (auto)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  name="summary"
                  defaultValue={topicForm === "new" ? "" : topicForm.summary}
                  placeholder="Short topic summary"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <textarea
                  name="contentPreview"
                  rows={2}
                  defaultValue={
                    topicForm === "new" ? "" : topicForm.content_preview
                  }
                  placeholder="Topic outline / preview notes"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-between text-xs gap-2">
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
                      className="w-14 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    />
                    <span className="text-[11px] text-slate-500">min</span>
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
                      className="w-14 rounded border border-slate-300 bg-white px-2 py-1 text-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setTopicForm(null)}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPending}
                    className="rounded bg-[#0B1F3A] px-3 py-1 text-xs font-semibold text-white"
                  >
                    Save
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2">
              {!activeChapter ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  Select or create a chapter first.
                </p>
              ) : chapterTopics.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No topics yet in {activeChapter.title}.
                </p>
              ) : (
                chapterTopics.map((topic) => (
                  <div
                    key={topic.id}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#0B1F3A]">
                          {topic.title}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {topic.estimated_minutes} min
                        </p>
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                          topic.is_published
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-slate-200 text-slate-700"
                        }`}
                      >
                        {topic.is_published ? "Live" : "Draft"}
                      </span>
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center gap-3 text-[11px] font-semibold">
                      <button
                        type="button"
                        onClick={() => setTopicForm(topic)}
                        className="text-slate-600 hover:text-[#1D4ED8]"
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
                        className="text-slate-600 hover:text-[#1D4ED8]"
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
                        className="text-red-600 hover:text-red-800 ml-auto"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
