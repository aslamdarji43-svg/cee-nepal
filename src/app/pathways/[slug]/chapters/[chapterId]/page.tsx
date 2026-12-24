import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileText,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";

async function ChapterDetailContent({
  params,
}: {
  params: Promise<{ slug: string; chapterId: string }>;
}) {
  const { slug, chapterId } = await params;
  const supabase = await createServerSupabaseClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const userId = userResult?.data.user?.id ?? null;

  const dataset = await loadCurriculumDataset(userId);
  const pathway = dataset.pathways.find((p) => p.slug === slug);
  const chapter = dataset.chapters.find((c) => c.id === chapterId);
  const subject = chapter
    ? dataset.subjects.find(
        (s) => s.id === chapter.subject_id && s.pathway_id === pathway?.id
      )
    : undefined;

  if (!pathway || !subject || !chapter) {
    notFound();
  }

  const level = subject.level_id
    ? dataset.levels.find((l) => l.id === subject.level_id) ?? null
    : null;
  const topics = dataset.topics.filter((t) => t.chapter_id === chapter.id);
  const chapterTopicIds = new Set(topics.map((t) => t.id));
  const chapterMaterials = dataset.lessonResources.filter(
    (r) =>
      r.chapter_id === chapter.id ||
      (r.topic_id ? chapterTopicIds.has(r.topic_id) : false)
  );
  const progressMap = new Map(dataset.progress.map((p) => [p.topic_id, p]));

  const completedCount = topics.filter(
    (t) => progressMap.get(t.id)?.status === "completed"
  ).length;
  const progressPercent =
    topics.length > 0 ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <main className="flex-1 mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Breadcrumb */}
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
        <span className="font-bold text-[#0B1F3A]">{chapter.title}</span>
      </nav>

      {/* Chapter Header */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
              {subject.title}
              {level ? ` • ${level.title}` : ""}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              {chapter.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {chapter.description}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 min-w-[220px] space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Available Lessons</span>
              <span className="text-[#0B1F3A]">{topics.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Chapter Status</span>
              <span className="text-[#1D4ED8]">
                {userId ? `${progressPercent}% Done` : "Sign in"}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D4ED8]"
                style={{ width: `${userId ? progressPercent : 0}%` }}
              />
            </div>
            {pathway.slug === "cee-mecee-bl" && (
              <Link
                href={`/dashboard/notes/${chapter.slug}`}
                className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] hover:bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-white transition-colors"
              >
                Open Smart Notes &amp; Diagrams
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Topics List */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#0B1F3A]">
          Topics in This Chapter ({topics.length})
        </h2>

        {topics.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-[#0B1F3A]">
              No published topics yet
            </h3>
            <p className="text-sm text-slate-600">
              Topics created by administrators under this chapter will appear
              here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {topics.map((topic, idx) => {
              const progress = progressMap.get(topic.id);
              const isCompleted = progress?.status === "completed";
              const isInProgress = progress?.status === "in_progress";

              return (
                <Link
                  key={topic.id}
                  href={`/pathways/${pathway.slug}/topics/${topic.id}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#1D4ED8]">
                        Topic {String(idx + 1).padStart(2, "0")}
                      </span>
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Completed
                        </span>
                      )}
                      {isInProgress && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                          In Progress
                        </span>
                      )}
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#0B1F3A] group-hover:text-[#1D4ED8] transition-colors">
                      {topic.title}
                    </h3>
                    <p className="text-sm text-slate-600">{topic.summary}</p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-3 text-xs font-medium text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {topic.estimated_minutes} min
                      </span>
                      {topic.has_lesson_resource && (
                        <span className="inline-flex items-center gap-1 text-[#1D4ED8]">
                          <FileText className="h-3.5 w-3.5" />
                          Outline
                        </span>
                      )}
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] group-hover:bg-[#1D4ED8] group-hover:text-white transition-colors">
                      Open Topic
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {chapterMaterials.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#0B1F3A]">
              Chapter PDF Notes &amp; Materials ({chapterMaterials.length})
            </h2>
            {!userId && (
              <Link
                href={`/login?next=${encodeURIComponent(`/pathways/${pathway.slug}/chapters/${chapter.id}`)}`}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Sign in to open PDFs
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {chapterMaterials.map((mat) => (
              <div
                key={mat.id}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0B1F3A] truncate flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#1D4ED8] shrink-0" />
                    <span className="truncate">{mat.title}</span>
                  </p>
                  <p className="text-xs text-slate-500 truncate mt-0.5">
                    {mat.file_name}
                    {mat.author ? ` • ${mat.author}` : ""}
                  </p>
                </div>
                {userId ? (
                  <a
                    href={`/api/resources/${mat.id}?download=1`}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] px-3 py-2 text-xs font-bold text-white hover:bg-[#123058] shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(`/pathways/${pathway.slug}/chapters/${chapter.id}`)}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs font-bold text-[#0B1F3A] shrink-0"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ChapterDetailPage({
  params,
}: {
  params: Promise<{ slug: string; chapterId: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <ChapterDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
