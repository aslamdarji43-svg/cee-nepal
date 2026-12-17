import { Suspense } from "react";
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
  FileText,
  PlayCircle,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import {
  recordTopicVisit,
  toggleTopicCompletionAction,
} from "@/app/pathways/actions";

async function TopicDetailContent({
  params,
}: {
  params: Promise<{ slug: string; topicId: string }>;
}) {
  const { slug, topicId } = await params;
  const supabase = await createServerSupabaseClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const userId = userResult?.data.user?.id ?? null;

  const dataset = await loadCurriculumDataset(userId);
  const pathway = dataset.pathways.find((p) => p.slug === slug);
  const topic = dataset.topics.find((t) => t.id === topicId);
  const chapter = topic
    ? dataset.chapters.find((c) => c.id === topic.chapter_id)
    : undefined;
  const subject = chapter
    ? dataset.subjects.find(
        (s) => s.id === chapter.subject_id && s.pathway_id === pathway?.id
      )
    : undefined;

  if (!pathway || !subject || !chapter || !topic) {
    notFound();
  }

  const level = subject.level_id
    ? dataset.levels.find((l) => l.id === subject.level_id) ?? null
    : null;

  if (userId && dataset.isLiveDatabase) {
    await recordTopicVisit({
      userId,
      pathwayId: pathway.id,
      subjectId: subject.id,
      chapterId: chapter.id,
      topicId: topic.id,
    });
  }

  const topicLessons = dataset.lessons.filter((l) => l.topic_id === topic.id);
  const lessonProgressMap = new Map(
    dataset.lessonProgress.map((p) => [p.lesson_id, p])
  );
  const bookmarkedIds = new Set(dataset.bookmarks.map((b) => b.lesson_id));
  const resourceCountByLesson = new Map<string, number>();
  for (const res of dataset.lessonResources) {
    if (!res.lesson_id) continue;
    resourceCountByLesson.set(
      res.lesson_id,
      (resourceCountByLesson.get(res.lesson_id) ?? 0) + 1
    );
  }

  const currentProgress = dataset.progress.find((p) => p.topic_id === topic.id);
  const isCompleted = currentProgress?.status === "completed";

  const chapterTopics = dataset.topics.filter(
    (t) => t.chapter_id === chapter.id
  );
  const currentIndex = chapterTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentIndex > 0 ? chapterTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < chapterTopics.length - 1
      ? chapterTopics[currentIndex + 1]
      : null;

  return (
    <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Full Hierarchy Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600"
      >
        <Link href="/pathways" className="hover:text-[#0B1F3A] font-medium">
          Pathways
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={`/pathways/${pathway.slug}`}
          className="hover:text-[#0B1F3A] font-medium"
        >
          {pathway.short_title}
        </Link>
        {level && (
          <>
            <ChevronRight className="h-4 w-4 text-slate-400" />
            <span className="font-medium text-slate-700">{level.title}</span>
          </>
        )}
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={`/pathways/${pathway.slug}/subjects/${subject.id}`}
          className="hover:text-[#0B1F3A] font-medium"
        >
          {subject.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={`/pathways/${pathway.slug}/chapters/${chapter.id}`}
          className="hover:text-[#0B1F3A] font-medium"
        >
          {chapter.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <span className="font-bold text-[#0B1F3A]">{topic.title}</span>
      </nav>

      {/* Topic Card */}
      <article className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
              {subject.title}
              {level ? ` • ${level.title}` : ""}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              <Clock className="h-3.5 w-3.5" />
              {topic.estimated_minutes} min study
            </span>
          </div>

          {userId && dataset.isLiveDatabase && topicLessons.length === 0 && (
            <form action={toggleTopicCompletionAction}>
              <input type="hidden" name="pathwayId" value={pathway.id} />
              <input type="hidden" name="subjectId" value={subject.id} />
              <input type="hidden" name="chapterId" value={chapter.id} />
              <input type="hidden" name="topicId" value={topic.id} />
              <input type="hidden" name="pathwaySlug" value={pathway.slug} />
              <input
                type="hidden"
                name="nextStatus"
                value={isCompleted ? "in_progress" : "completed"}
              />
              <button
                type="submit"
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                  isCompleted
                    ? "bg-emerald-600 text-white hover:bg-emerald-700"
                    : "bg-[#0B1F3A] text-white hover:bg-[#123058]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? "Completed (Undo)" : "Mark Topic Complete"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
            {topic.title}
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            {topic.summary}
          </p>
        </div>

        {topic.content_preview && (
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
              <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
              <span>Topic Overview</span>
            </div>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {topic.content_preview}
            </p>
          </div>
        )}

        {/* Lessons List inside Topic */}
        <section className="space-y-3 pt-2">
          <h2 className="text-lg font-extrabold text-[#0B1F3A]">
            Lessons in This Topic ({topicLessons.length})
          </h2>

          {topicLessons.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
              No published lessons in this topic yet. Administrators can add and
              publish lessons from the Admin Curriculum Manager.
            </div>
          ) : (
            <div className="space-y-3">
              {topicLessons.map((lesson, idx) => {
                const progress = lessonProgressMap.get(lesson.id);
                const lessonDone = progress?.status === "completed";
                const bookmarked = bookmarkedIds.has(lesson.id);
                const pdfCount = resourceCountByLesson.get(lesson.id) ?? 0;

                return (
                  <Link
                    key={lesson.id}
                    href={`/pathways/${pathway.slug}/lessons/${lesson.id}`}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 hover:border-blue-400 hover:shadow-md transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#1D4ED8]">
                          Lesson {String(idx + 1).padStart(2, "0")}
                        </span>
                        {lessonDone && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                        {bookmarked && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                            <Bookmark className="h-3 w-3 fill-current" />
                            Saved
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F3A] group-hover:text-[#1D4ED8]">
                        {lesson.title}
                      </h3>
                      {lesson.description && (
                        <p className="text-xs sm:text-sm text-slate-600">
                          {lesson.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 pt-1">
                        {lesson.duration_minutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {lesson.duration_minutes} min
                          </span>
                        )}
                        {lesson.video_url && (
                          <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                            <Video className="h-3.5 w-3.5" />
                            Video
                          </span>
                        )}
                        {pdfCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                            <FileText className="h-3.5 w-3.5" />
                            {pdfCount} PDF
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white group-hover:bg-[#1D4ED8] transition-colors shrink-0">
                      <PlayCircle className="h-4 w-4" />
                      Open Lesson
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Previous / Next Topic */}
        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          {prevTopic ? (
            <Link
              href={`/pathways/${pathway.slug}/topics/${prevTopic.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous Topic: {prevTopic.title}
            </Link>
          ) : (
            <Link
              href={`/pathways/${pathway.slug}/chapters/${chapter.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Chapter
            </Link>
          )}

          {nextTopic && (
            <Link
              href={`/pathways/${pathway.slug}/topics/${nextTopic.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-800 ml-auto"
            >
              Next Topic: {nextTopic.title}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </article>
    </main>
  );
}

export default function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string; topicId: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <TopicDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
