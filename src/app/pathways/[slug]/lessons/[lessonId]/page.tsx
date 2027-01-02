import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Lock,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { VideoPlayer } from "@/components/curriculum/VideoPlayer";
import { LessonSidebar } from "@/components/curriculum/LessonSidebar";
import { RichLessonContent } from "@/components/curriculum/RichLessonContent";
import { StructuredLessonWorkspace } from "@/components/curriculum/StructuredLessonWorkspace";
import { LessonVisualToolkitTabs } from "@/components/curriculum/LessonVisualToolkitTabs";
import { ContextualAiButton } from "@/components/ai/ContextualAiButton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  loadCurriculumDataset,
  loadLessonRichPayload,
} from "@/lib/curriculum/repository";
import { loadLessonVisualToolkit } from "@/lib/learning/visual-resources";
import { normalizeCeeSectionKey } from "@/lib/learning/engines";
import type { MecSection } from "@/types/smart-notes";
import {
  recordLessonAccess,
  toggleLessonBookmarkAction,
  toggleLessonCompletionAction,
} from "@/app/pathways/actions";
import type { LessonResourceType } from "@/types/database";

const RESOURCE_LABELS: Record<LessonResourceType, string> = {
  pdf_notes: "PDF Notes",
  chapter_summary: "Chapter Summary",
  formula_sheet: "Formula Sheet",
  revision_material: "Revision Material",
  other: "Study Resource",
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function LessonDetailContent({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  const { slug, lessonId } = await params;
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  let userId: string | null = null;
  if (hasAuthCookie) {
    const supabase = await createServerSupabaseClient();
    const userResult = supabase ? await supabase.auth.getUser() : null;
    userId = userResult?.data.user?.id ?? null;
  }

  const dataset = await loadCurriculumDataset(userId);
  const pathway = dataset.pathways.find((p) => p.slug === slug);
  const lesson = dataset.lessons.find((l) => l.id === lessonId);
  const topic = lesson
    ? dataset.topics.find((t) => t.id === lesson.topic_id)
    : undefined;
  const chapter = topic
    ? dataset.chapters.find((c) => c.id === topic.chapter_id)
    : undefined;
  const subject = chapter
    ? dataset.subjects.find(
        (s) => s.id === chapter.subject_id && s.pathway_id === pathway?.id
      )
    : undefined;

  if (!pathway || !subject || !chapter || !topic || !lesson) {
    notFound();
  }

  const mecSectionValue: MecSection | null =
    pathway.slug === "cee-mecee-bl"
      ? normalizeCeeSectionKey(chapter.mec_section, {
          subjectSlug: subject.slug,
          subjectName: subject.title,
          chapterSlug: chapter.slug,
          chapterTitle: chapter.title,
        })
      : null;

  const [richPayload, visualToolkit] = await Promise.all([
    dataset.isLiveDatabase
      ? loadLessonRichPayload({
          lessonId: lesson.id,
          chapterId: chapter.id,
          topicId: topic.id,
          isAuthenticated: Boolean(userId),
        })
      : Promise.resolve({
          writtenContent: lesson.written_content ?? "",
          structuredContent: lesson.structured_content ?? null,
          miniExam: null,
          practiceQuestions: [],
          hasPublishedSmartNote: false,
        }),
    dataset.isLiveDatabase
      ? loadLessonVisualToolkit({
          chapterId: chapter.id,
          chapterSlug: chapter.slug,
          chapterTitle: chapter.title,
          subjectId: subject.id,
          mecSection: mecSectionValue,
          userId,
        })
      : Promise.resolve(undefined),
    userId && dataset.isLiveDatabase && dataset.hasLessonsSchema
      ? recordLessonAccess({
          userId,
          pathwayId: pathway.id,
          subjectId: subject.id,
          chapterId: chapter.id,
          topicId: topic.id,
          lessonId: lesson.id,
        })
      : Promise.resolve(),
  ]);

  const effectiveWrittenContent =
    richPayload.writtenContent || lesson.written_content || "";
  const subjectBranch =
    pathway.slug === "cee-mecee-bl" && subject.slug === "biology"
      ? chapter.slug.startsWith("botany-")
        ? { label: "Botany", href: `/pathways/${pathway.slug}/subjects/${subject.id}?branch=botany` }
        : chapter.slug.startsWith("zoology-")
        ? { label: "Zoology", href: `/pathways/${pathway.slug}/subjects/${subject.id}?branch=zoology` }
        : null
      : null;

  const level = subject.level_id
    ? dataset.levels.find((l) => l.id === subject.level_id) ?? null
    : null;

  const chapterTopics = dataset.topics.filter(
    (t) => t.chapter_id === chapter.id
  );
  const chapterTopicIds = new Set(chapterTopics.map((t) => t.id));
  const chapterLessons = dataset.lessons.filter((l) =>
    chapterTopicIds.has(l.topic_id)
  );

  // Sort chapterLessons in topic order then lesson order
  const topicOrderMap = new Map(
    chapterTopics.map((t, index) => [t.id, index])
  );
  const orderedChapterLessons = [...chapterLessons].sort((a, b) => {
    const tDiff =
      (topicOrderMap.get(a.topic_id) ?? 0) -
      (topicOrderMap.get(b.topic_id) ?? 0);
    if (tDiff !== 0) return tDiff;
    return a.display_order - b.display_order;
  });

  const currentLessonIndex = orderedChapterLessons.findIndex(
    (l) => l.id === lesson.id
  );
  const prevLesson =
    currentLessonIndex > 0
      ? orderedChapterLessons[currentLessonIndex - 1]
      : null;
  const nextLesson =
    currentLessonIndex >= 0 &&
    currentLessonIndex < orderedChapterLessons.length - 1
      ? orderedChapterLessons[currentLessonIndex + 1]
      : null;

  const lessonResources = dataset.lessonResources.filter(
    (r) => r.lesson_id === lesson.id
  );

  const completedLessonIds = dataset.lessonProgress
    .filter((p) => p.status === "completed")
    .map((p) => p.lesson_id);
  const isCompleted = completedLessonIds.includes(lesson.id);
  const isBookmarked = dataset.bookmarks.some((b) => b.lesson_id === lesson.id);

  return (
    <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Full Hierarchy Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400"
      >
        <Link href="/pathways" className="hover:text-[#0B1F3A] dark:hover:text-white font-medium">
          Pathways
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <Link
          href={`/pathways/${pathway.slug}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {pathway.short_title}
        </Link>
        {level && (
          <>
            <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
            <span className="font-medium text-slate-700 dark:text-slate-300">{level.title}</span>
          </>
        )}
        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <Link
          href={subjectBranch?.href ?? `/pathways/${pathway.slug}/subjects/${subject.id}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {subjectBranch?.label ?? subject.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <Link
          href={`/pathways/${pathway.slug}/chapters/${chapter.id}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {chapter.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <Link
          href={`/pathways/${pathway.slug}/topics/${topic.id}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {topic.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400 dark:text-slate-500" />
        <span className="font-bold text-[#0B1F3A] dark:text-white">{lesson.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3">
          <LessonSidebar
            pathwaySlug={pathway.slug}
            chapter={chapter}
            topics={chapterTopics}
            lessons={orderedChapterLessons}
            activeLessonId={lesson.id}
            completedLessonIds={completedLessonIds}
          />
        </div>

        {/* Main Lesson Content */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-6">
          <article className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-4 sm:p-8 space-y-6">
            {/* Header & Student Controls */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#ECEAE4] dark:border-slate-800">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300">
                    {topic.title}
                  </span>
                  {lesson.duration_minutes && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
                      <Clock className="h-3.5 w-3.5" />
                      {lesson.duration_minutes} min
                    </span>
                  )}
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white">
                  {lesson.title}
                </h1>
                {lesson.description && (
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-[75ch]">
                    {lesson.description}
                  </p>
                )}
              </div>

              {userId && dataset.isLiveDatabase && dataset.hasLessonsSchema ? (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <ContextualAiButton
                    label="Explain this topic"
                    mode="academic"
                    prompt={`Explain the key concepts, formulas, and high-yield exam points for the lesson "${lesson.title}" under ${subject.title} (${chapter.title} → ${topic.title}).`}
                    contextRef={`lesson:${lesson.id}`}
                  />
                  <form action={toggleLessonBookmarkAction}>
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input
                      type="hidden"
                      name="pathwaySlug"
                      value={pathway.slug}
                    />
                    <input
                      type="hidden"
                      name="shouldBookmark"
                      value={isBookmarked ? "false" : "true"}
                    />
                    <button
                      type="submit"
                      aria-pressed={isBookmarked}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                        isBookmarked
                          ? "border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950/60 text-[#1D4ED8] dark:text-cyan-300"
                          : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          isBookmarked ? "fill-current" : ""
                        }`}
                      />
                      {isBookmarked ? "Bookmarked" : "Bookmark"}
                    </button>
                  </form>

                  <form action={toggleLessonCompletionAction}>
                    <input
                      type="hidden"
                      name="pathwayId"
                      value={pathway.id}
                    />
                    <input
                      type="hidden"
                      name="subjectId"
                      value={subject.id}
                    />
                    <input
                      type="hidden"
                      name="chapterId"
                      value={chapter.id}
                    />
                    <input type="hidden" name="topicId" value={topic.id} />
                    <input type="hidden" name="lessonId" value={lesson.id} />
                    <input
                      type="hidden"
                      name="pathwaySlug"
                      value={pathway.slug}
                    />
                    <input
                      type="hidden"
                      name="nextStatus"
                      value={isCompleted ? "in_progress" : "completed"}
                    />
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                        isCompleted
                          ? "bg-emerald-600 text-white hover:bg-emerald-700"
                          : "bg-[#0B1F3A] dark:bg-blue-600 text-white hover:bg-[#123058] dark:hover:bg-blue-700"
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      {isCompleted ? "Completed (Undo)" : "Mark as Completed"}
                    </button>
                  </form>
                </div>
              ) : (
                <Link
                  href={`/login?next=${encodeURIComponent(
                    `/pathways/${pathway.slug}/lessons/${lesson.id}`
                  )}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-bold text-white hover:bg-blue-800 shrink-0"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Sign in to Save Progress
                </Link>
              )}
            </div>

            {/* Video Player (when available) */}
            {lesson.video_url && (
              <VideoPlayer videoUrl={lesson.video_url} title={lesson.title} />
            )}

            {/* Connected LEARN -> PRACTICE -> REVISE Banner after lesson completion */}
            {isCompleted && userId && (
              <div className="rounded-xl border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" />
                    Lesson Completed &amp; Scheduled for D1 Revision
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200">
                    Next step: reinforce this chapter immediately with targeted MCQs or Past Year Questions.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    href={`/dashboard/practice?chapterId=${chapter.id}&preset=chapterwise`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
                  >
                    Practice Chapter MCQs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href={`/dashboard/practice?chapterId=${chapter.id}&sourceFilter=pyq_only`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C7E2D6] dark:border-emerald-700 bg-white dark:bg-[#121C2B] px-3 py-1.5 text-xs font-semibold text-[#0F294A] dark:text-emerald-200"
                  >
                    Solve Chapter PYQs
                  </Link>
                  <Link
                    href="/dashboard/revision"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#C7E2D6] dark:border-emerald-700 bg-white dark:bg-[#121C2B] px-3 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300"
                  >
                    D1 Revision Deck
                  </Link>
                </div>
              </div>
            )}

            {/* Written / Visual Lesson Content */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A] dark:text-white">
                  <BookOpen className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" />
                  <span>Lesson Notes &amp; Explanation</span>
                </div>
                {pathway.slug === "cee-mecee-bl" && (
                  <div className="flex flex-wrap gap-2">
                    {richPayload.hasPublishedSmartNote && (
                      <Link
                        href={`/dashboard/notes/${chapter.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300 hover:bg-blue-100"
                      >
                        {richPayload.structuredContent
                          ? "1-Page Smart Note Summary"
                          : "Open Interactive Smart Notes & Diagrams"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/practice?chapterId=${chapter.id}`}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100"
                    >
                      Practice Chapter MCQs
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {richPayload.structuredContent ? (
                <StructuredLessonWorkspace
                  lessonTitle={lesson.title}
                  lessonPath={`/pathways/${pathway.slug}/lessons/${lesson.id}`}
                  chapterId={chapter.id}
                  chapterSlug={chapter.slug}
                  subjectId={subject.id}
                  pathwayId={pathway.id}
                  visualToolkit={visualToolkit}
                  structured={richPayload.structuredContent}
                  practiceQuestions={richPayload.practiceQuestions}
                  miniExam={richPayload.miniExam}
                  isAuthenticated={Boolean(userId)}
                />
              ) : visualToolkit ? (
                <LessonVisualToolkitTabs
                  chapterId={chapter.id}
                  chapterSlug={chapter.slug}
                  chapterTitle={chapter.title}
                  subjectId={subject.id}
                  pathwayId={pathway.id}
                  toolkit={visualToolkit}
                  isAuthenticated={Boolean(userId)}
                >
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
                    <RichLessonContent
                      content={
                        effectiveWrittenContent ||
                        "Written lesson content is being prepared by our academic team."
                      }
                    />
                  </div>
                </LessonVisualToolkitTabs>
              ) : (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-5 sm:p-6">
                  <RichLessonContent
                    content={
                      effectiveWrittenContent ||
                      "Written lesson content is being prepared by our academic team."
                    }
                  />
                </div>
              )}
            </section>

            {/* Downloadable PDF Resources */}
            <section className="space-y-3 pt-2">
              <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" />
                Downloadable PDF Resources ({lessonResources.length})
              </h2>

              {!userId ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-3">
                  <span>
                    Sign in as a CEE Nepal student to view and download
                    attached PDF notes, formula sheets, and summaries.
                  </span>
                  <Link
                    href={`/login?next=${encodeURIComponent(
                      `/pathways/${pathway.slug}/lessons/${lesson.id}`
                    )}`}
                    className="font-bold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
                  >
                    Sign in
                  </Link>
                </div>
              ) : lessonResources.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  No PDF notes or formula sheets attached to this lesson yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {lessonResources.map((resource) => (
                    <div
                      key={resource.id}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                            {RESOURCE_LABELS[resource.resource_type]}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {formatFileSize(resource.file_size_bytes)}
                          </span>
                        </div>
                        <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                          {resource.title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {resource.file_name}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={`/api/resources/${resource.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          View PDF
                        </a>
                        <a
                          href={`/api/resources/${resource.id}?download=1`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D4ED8] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Previous & Next Lesson Navigation */}
            <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              {prevLesson ? (
                <Link
                  href={`/pathways/${pathway.slug}/lessons/${prevLesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous: {prevLesson.title}
                </Link>
              ) : (
                <Link
                  href={`/pathways/${pathway.slug}/topics/${topic.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Topic
                </Link>
              )}

              {nextLesson && (
                <Link
                  href={`/pathways/${pathway.slug}/lessons/${nextLesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 ml-auto"
                >
                  Next: {nextLesson.title}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </article>
        </div>
      </div>
    </main>
  );
}

export default function LessonDetailPage({
  params,
}: {
  params: Promise<{ slug: string; lessonId: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <LessonDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
