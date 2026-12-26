"use client";

import { useMemo, useState } from "react";
import { Download, ExternalLink, FileText, Search } from "lucide-react";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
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

interface StudyMaterialsBrowserProps {
  defaultPathwaySlug?: string;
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

export function StudyMaterialsBrowser({
  defaultPathwaySlug,
  pathways,
  levels,
  subjects,
  chapters,
  topics,
  lessons,
  materials,
}: StudyMaterialsBrowserProps) {
  const initialPathway =
    pathways.find((p) => p.slug === defaultPathwaySlug)?.id ?? "";
  const [pathwayId, setPathwayId] = useState(initialPathway);
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [query, setQuery] = useState("");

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

  const resolved = useMemo(() => {
    return materials.map((mat) => {
      const lesson = mat.lesson_id ? lessonById.get(mat.lesson_id) : undefined;
      const topicId = mat.topic_id ?? lesson?.topic_id ?? null;
      const topic = topicId ? topicById.get(topicId) : undefined;
      const resolvedChapterId = mat.chapter_id ?? topic?.chapter_id ?? null;
      const chapter = resolvedChapterId
        ? chapterById.get(resolvedChapterId)
        : undefined;
      const resolvedSubjectId = mat.subject_id ?? chapter?.subject_id ?? null;
      const subject = resolvedSubjectId
        ? subjectById.get(resolvedSubjectId)
        : undefined;
      const resolvedLevelId = mat.level_id ?? subject?.level_id ?? null;
      const level = resolvedLevelId ? levelById.get(resolvedLevelId) : undefined;
      const resolvedPathwayId = mat.pathway_id ?? subject?.pathway_id ?? null;
      const pathway = resolvedPathwayId
        ? pathwayById.get(resolvedPathwayId)
        : undefined;

      return {
        mat,
        pathwayId: resolvedPathwayId,
        pathway,
        level,
        subjectId: resolvedSubjectId,
        subject,
        chapterId: resolvedChapterId,
        chapter,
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

  const filterSubjects = useMemo(
    () =>
      pathwayId
        ? subjects.filter((s) => s.pathway_id === pathwayId)
        : subjects,
    [subjects, pathwayId]
  );
  const filterChapters = useMemo(
    () =>
      subjectId ? chapters.filter((c) => c.subject_id === subjectId) : [],
    [chapters, subjectId]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return resolved.filter((item) => {
      if (pathwayId && item.pathwayId !== pathwayId) return false;
      if (subjectId && item.subjectId !== subjectId) return false;
      if (chapterId && item.chapterId !== chapterId) return false;
      if (q) {
        const hay = [
          item.mat.title,
          item.mat.description ?? "",
          item.mat.author ?? "",
          item.mat.source ?? "",
          item.subject?.title ?? "",
          item.chapter?.title ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resolved, pathwayId, subjectId, chapterId, query]);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 dark:text-slate-500 absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, formulas, topics..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
          />
        </div>

        <select
          value={pathwayId}
          onChange={(e) => {
            setPathwayId(e.target.value);
            setSubjectId("");
            setChapterId("");
          }}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
        >
          <option value="">All Pathways</option>
          {pathways.map((p) => (
            <option key={p.id} value={p.id}>
              {p.short_title}
            </option>
          ))}
        </select>

        <select
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setChapterId("");
          }}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs sm:text-sm focus:border-[#1D4ED8] focus:outline-none"
        >
          <option value="">All Subjects</option>
          {filterSubjects.map((s) => {
            const lv = s.level_id ? levelById.get(s.level_id) : null;
            return (
              <option key={s.id} value={s.id}>
                {lv ? `${lv.title} — ` : ""}
                {s.title}
              </option>
            );
          })}
        </select>

        <select
          value={chapterId}
          onChange={(e) => setChapterId(e.target.value)}
          disabled={filterChapters.length === 0}
          className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs sm:text-sm disabled:bg-slate-100 dark:disabled:bg-slate-900 dark:disabled:text-slate-500 focus:border-[#1D4ED8] focus:outline-none"
        >
          <option value="">All Chapters</option>
          {filterChapters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-10 text-center space-y-2 shadow-sm">
          <FileText className="h-8 w-8 text-slate-400 dark:text-slate-500 mx-auto" />
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            No published study materials found
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Try clearing a filter or check back once instructors publish notes
            for this subject.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => (
            <article
              key={item.mat.id}
              className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                    {TYPE_LABELS[item.mat.resource_type] ?? "PDF Notes"}
                  </span>
                  {item.pathway && (
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {item.pathway.short_title}
                      {item.level ? ` • ${item.level.title}` : ""}
                      {item.subject ? ` • ${item.subject.title}` : ""}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {item.mat.title}
                </h3>

                {item.mat.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.mat.description}
                  </p>
                )}

                <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                  {item.chapter && <p>Chapter: {item.chapter.title}</p>}
                  {item.mat.author && <p>Author: {item.mat.author}</p>}
                  {item.mat.source && <p>Source: {item.mat.source}</p>}
                  <p>
                    {item.mat.file_name} (
                    {formatFileSize(item.mat.file_size_bytes)})
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                <a
                  href={`/api/resources/${item.mat.id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-[#123058] dark:hover:bg-blue-700"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open PDF
                </a>
                <a
                  href={`/api/resources/${item.mat.id}?download=1`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </a>
                <ContextualAiButton
                  label="Explain this topic"
                  mode="academic"
                  prompt={`Explain the core concepts and exam formulas covered in "${item.mat.title}"${item.subject ? ` (${item.subject.title})` : ""}${item.chapter ? ` – Chapter: ${item.chapter.title}` : ""}.`}
                  contextRef={`material:${item.mat.id}`}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
