import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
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

  // Record visit so "Continue Learning" remembers this student's last location
  if (userId && dataset.isLiveDatabase) {
    await recordTopicVisit({
      userId,
      pathwayId: pathway.id,
      subjectId: subject.id,
      chapterId: chapter.id,
      topicId: topic.id,
    });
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

          {userId && dataset.isLiveDatabase && (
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

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <BookOpen className="h-4 w-4 text-[#1D4ED8]" />
            <span>Topic Overview &amp; Lesson Preview</span>
          </div>
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
            {topic.content_preview ||
              "Topic outline ready. Full study notes and examples will be added in Milestone 4."}
          </p>
        </div>

        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-[#0B1F3A]">
          <Info className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <p>
            {userId
              ? "Your visit to this topic is saved automatically so you can resume right here from your Student Dashboard."
              : "Sign in to save your last visited topic and mark chapters completed."}
          </p>
        </div>

        {/* Previous / Next Topic */}
        <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
          {prevTopic ? (
            <Link
              href={`/pathways/${pathway.slug}/topics/${prevTopic.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous: {prevTopic.title}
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
              Next: {nextTopic.title}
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
