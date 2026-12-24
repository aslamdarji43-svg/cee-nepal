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
  FolderOpen,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildChapterStatsForSubject,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";

async function SubjectDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; subjectId: string }>;
  searchParams: Promise<{ branch?: string }>;
}) {
  const [{ slug, subjectId }, resolvedSearch] = await Promise.all([
    params,
    searchParams,
  ]);
  const supabase = await createServerSupabaseClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const userId = userResult?.data.user?.id ?? null;

  const dataset = await loadCurriculumDataset(userId);
  const pathway = dataset.pathways.find((p) => p.slug === slug);
  const subject = dataset.subjects.find(
    (s) => s.id === subjectId && s.pathway_id === pathway?.id
  );

  if (!pathway || !subject) {
    notFound();
  }

  const level = subject.level_id
    ? dataset.levels.find((l) => l.id === subject.level_id) ?? null
    : null;
  const allChapters = buildChapterStatsForSubject(dataset, subject.id);
  const supportsBioBranch =
    pathway.slug === "cee-mecee-bl" &&
    subject.slug === "biology" &&
    allChapters.some(
      (c) =>
        c.chapter.slug.startsWith("botany-") ||
        c.chapter.slug.startsWith("zoology-")
    );
  const activeBranch =
    supportsBioBranch &&
    (resolvedSearch.branch === "botany" || resolvedSearch.branch === "zoology")
      ? resolvedSearch.branch
      : null;

  const chapters = activeBranch
    ? allChapters.filter((c) => c.chapter.slug.startsWith(`${activeBranch}-`))
    : allChapters;
  const subjectChapterIds = new Set(chapters.map((c) => c.chapter.id));
  const subjectMaterials = dataset.lessonResources.filter(
    (r) =>
      r.subject_id === subject.id ||
      (r.chapter_id ? subjectChapterIds.has(r.chapter_id) : false)
  );

  const totalLessons = chapters.reduce(
    (sum, c) => sum + (c.lessonCount > 0 ? c.lessonCount : c.topicCount),
    0
  );
  const completedLessons = chapters.reduce(
    (sum, c) => sum + c.completedCount,
    0
  );
  const progressPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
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
        <span className="font-bold text-[#0B1F3A]">{subject.title}</span>
      </nav>

      {/* Subject Header */}
      <section className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                {pathway.short_title}
              </span>
              {level && (
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                  {level.title}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A]">
              {subject.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subject.description}
            </p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 min-w-[220px] space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Available Resources</span>
              <span className="text-[#0B1F3A]">
                {totalLessons} {totalLessons === 1 ? "Lesson" : "Lessons"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Subject Progress</span>
              <span className="text-[#1D4ED8]">
                {userId ? `${progressPercent}%` : "Sign in"}
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D4ED8]"
                style={{ width: `${userId ? progressPercent : 0}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Chapters List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-[#0B1F3A] dark:text-white">
            {activeBranch === "botany"
              ? "CEE Botany Chapters"
              : activeBranch === "zoology"
              ? "CEE Zoology Chapters"
              : "Chapters"}{" "}
            ({chapters.length})
          </h2>

          {supportsBioBranch && (
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/pathways/${pathway.slug}/subjects/${subject.id}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  !activeBranch
                    ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                All Biology ({allChapters.length})
              </Link>
              <Link
                href={`/pathways/${pathway.slug}/subjects/${subject.id}?branch=botany`}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeBranch === "botany"
                    ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                Botany (
                {
                  allChapters.filter((c) =>
                    c.chapter.slug.startsWith("botany-")
                  ).length
                }
                )
              </Link>
              <Link
                href={`/pathways/${pathway.slug}/subjects/${subject.id}?branch=zoology`}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  activeBranch === "zoology"
                    ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                    : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                Zoology (
                {
                  allChapters.filter((c) =>
                    c.chapter.slug.startsWith("zoology-")
                  ).length
                }
                )
              </Link>
            </div>
          )}
        </div>

        {chapters.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <FolderOpen className="h-8 w-8 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-[#0B1F3A]">
              No published chapters yet
            </h3>
            <p className="text-sm text-slate-600">
              Chapters added by administrators for {subject.title} will appear
              here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {chapters.map((item, idx) => {
              const statusBadge =
                item.status === "completed"
                  ? {
                      label: "Completed",
                      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
                    }
                  : item.status === "in_progress"
                  ? {
                      label: "In Progress",
                      className: "bg-blue-50 text-[#1D4ED8] border-blue-200",
                    }
                  : {
                      label: "Not Started",
                      className: "bg-slate-100 text-slate-600 border-slate-200",
                    };

              return (
                <Link
                  key={item.chapter.id}
                  href={`/pathways/${pathway.slug}/chapters/${item.chapter.id}`}
                  className="group block rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm hover:border-blue-400 hover:shadow-md transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#1D4ED8]">
                          Chapter {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusBadge.className}`}
                        >
                          {item.status === "completed" ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {statusBadge.label}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-[#0B1F3A] group-hover:text-[#1D4ED8] transition-colors">
                        {item.chapter.title}
                      </h3>
                      <p className="text-sm text-slate-600">
                        {item.chapter.description}
                      </p>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                        <BookOpen className="h-3.5 w-3.5 text-[#1D4ED8]" />
                        {item.topicCount}{" "}
                        {item.topicCount === 1 ? "Topic" : "Topics"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#1D4ED8]">
                        View Topics
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {subjectMaterials.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl font-extrabold text-[#0B1F3A]">
              PDF Study Materials ({subjectMaterials.length})
            </h2>
            {!userId && (
              <Link
                href={`/login?next=${encodeURIComponent(`/pathways/${pathway.slug}/subjects/${subject.id}`)}`}
                className="text-xs font-semibold text-[#1D4ED8] hover:underline"
              >
                Sign in to open PDFs
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {subjectMaterials.map((mat) => (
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
                    href={`/login?next=${encodeURIComponent(`/pathways/${pathway.slug}/subjects/${subject.id}`)}`}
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

export default function SubjectDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; subjectId: string }>;
  searchParams: Promise<{ branch?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060f1e] text-slate-900 dark:text-slate-100">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <SubjectDetailContent params={params} searchParams={searchParams} />
      </Suspense>
      <Footer />
    </div>
  );
}
