import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ChevronRight,
  Download,
  FileText,
  PlayCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import {
  SubjectChaptersExplorer,
  type SubjectChapterCardItem,
} from "@/components/curriculum/SubjectChaptersExplorer";
import {
  AnimatedProgressBar,
  CircularProgressRing,
  MotionReveal,
} from "@/components/ui/MotionPrimitives";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildChapterStatsForSubject,
  loadCurriculumDataset,
  loadPublishedSmartNoteChapterSlugs,
} from "@/lib/curriculum/repository";
import { loadCeeChapterMcqCounts } from "@/lib/curriculum/public-cee";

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

  const [dataset, smartNoteSlugs, ceeChapterMcqs] = await Promise.all([
    loadCurriculumDataset(userId),
    loadPublishedSmartNoteChapterSlugs(),
    slug === "cee-mecee-bl"
      ? loadCeeChapterMcqCounts()
      : Promise.resolve({} as Record<string, number>),
  ]);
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

  const totalTopics = chapters.reduce((sum, c) => sum + c.topicCount, 0);
  const actualLessonCount = chapters.reduce((sum, c) => sum + c.lessonCount, 0);
  const progressUnits = actualLessonCount > 0 ? actualLessonCount : totalTopics;
  const completedUnits = chapters.reduce(
    (sum, c) => sum + c.completedCount,
    0
  );
  const progressPercent =
    progressUnits > 0 ? Math.round((completedUnits / progressUnits) * 100) : 0;

  const materialCountByChapter = new Map<string, number>();
  for (const r of subjectMaterials) {
    if (!r.chapter_id) continue;
    materialCountByChapter.set(
      r.chapter_id,
      (materialCountByChapter.get(r.chapter_id) ?? 0) + 1
    );
  }

  const totalSubjectMcqs = chapters.reduce(
    (sum, c) => sum + (ceeChapterMcqs[c.chapter.id] ?? 0),
    0
  );
  const continuationChapter =
    chapters.find((c) => c.status === "in_progress") ??
    chapters.find((c) => c.status === "not_started") ??
    chapters[0] ??
    null;

  const explorerItems: SubjectChapterCardItem[] = chapters.map((c) => ({
    id: c.chapter.id,
    slug: c.chapter.slug,
    title: c.chapter.title,
    description: c.chapter.description,
    topicCount: c.topicCount,
    lessonCount: c.lessonCount,
    mcqCount: ceeChapterMcqs[c.chapter.id] ?? 0,
    materialCount: materialCountByChapter.get(c.chapter.id) ?? 0,
    status: c.status,
    mecWeight: c.chapter.mec_question_weight ?? 0,
    hasSmartNote: smartNoteSlugs.has(c.chapter.slug),
  }));

  return (
    <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400"
      >
        <Link
          href="/pathways"
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          Pathways
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={`/pathways/${pathway.slug}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {pathway.short_title}
        </Link>
        {level && (
          <>
            <ChevronRight className="h-4 w-4 text-slate-400" />
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {level.title}
            </span>
          </>
        )}
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <span className="font-bold text-[#0B1F3A] dark:text-white">
          {subject.title}
        </span>
      </nav>

      {/* Subject Header */}
      <MotionReveal>
        <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-7">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-[#EEF3F9] dark:bg-slate-800 border border-[#C8D8EA] dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-[#0F294A] dark:text-slate-200">
                  {pathway.short_title}
                </span>
                {level && (
                  <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {level.title}
                  </span>
                )}
                {pathway.slug === "cee-mecee-bl" && (
                  <Link
                    href="/dashboard/notes"
                    className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-1 text-xs font-semibold text-[#155742] dark:text-emerald-300 hover:opacity-90 transition-opacity"
                  >
                    <FileText className="h-3 w-3" />
                    Smart Notes Hub
                  </Link>
                )}
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F294A] dark:text-white">
                {activeBranch === "botany"
                  ? "Botany (CEE Biology)"
                  : activeBranch === "zoology"
                  ? "Zoology (CEE Biology)"
                  : subject.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {subject.description}
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {continuationChapter && (
                  <Link
                    href={`/pathways/${pathway.slug}/chapters/${continuationChapter.chapter.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    {continuationChapter.status === "in_progress"
                      ? `Continue: ${continuationChapter.chapter.title}`
                      : `Start: ${continuationChapter.chapter.title}`}
                  </Link>
                )}
                {totalSubjectMcqs > 0 && (
                  <Link
                    href="/dashboard/practice"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:border-[#0F294A]"
                  >
                    Practice {totalSubjectMcqs.toLocaleString()} MCQs
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] dark:bg-slate-900/90 border border-[#E5E2DA] dark:border-slate-800 p-4 min-w-[260px] flex items-center gap-4">
              <CircularProgressRing
                percent={userId ? progressPercent : 0}
                size={68}
                strokeWidth={6}
                accentColor="#1B6B52"
                label={userId ? `${progressPercent}%` : "—"}
                sublabel={userId ? "Done" : "Sign in"}
              />
              <div className="flex-1 space-y-2 min-w-0">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                  <span>{chapters.length} Chapters &bull; {totalTopics} Topics</span>
                  <span className="text-[#0F294A] dark:text-white font-bold tabular-nums">
                    {totalSubjectMcqs > 0
                      ? `${totalSubjectMcqs} MCQs`
                      : `${actualLessonCount} Lessons`}
                  </span>
                </div>
                <AnimatedProgressBar
                  percent={userId ? progressPercent : 0}
                  heightClass="h-1.5"
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {completedUnits}/{progressUnits}{" "}
                  {actualLessonCount > 0 ? "lessons" : "topics"} complete
                  {subjectMaterials.length > 0 ? ` · ${subjectMaterials.length} PDFs` : ""}
                </p>
              </div>
            </div>
          </div>
        </section>
      </MotionReveal>

      {/* Searchable, Filterable Chapters Explorer */}
      <SubjectChaptersExplorer
        pathwaySlug={pathway.slug}
        subjectId={subject.id}
        subjectTitle={subject.title}
        supportsBioBranch={supportsBioBranch}
        activeBranch={activeBranch}
        allBranchCount={allChapters.length}
        botanyCount={
          allChapters.filter((c) => c.chapter.slug.startsWith("botany-")).length
        }
        zoologyCount={
          allChapters.filter((c) => c.chapter.slug.startsWith("zoology-"))
            .length
        }
        chapters={explorerItems}
      />

      {subjectMaterials.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-xl font-extrabold text-[#0B1F3A] dark:text-white">
              PDF Study Materials ({subjectMaterials.length})
            </h2>
            {!userId && (
              <Link
                href={`/login?next=${encodeURIComponent(
                  `/pathways/${pathway.slug}/subjects/${subject.id}`
                )}`}
                className="text-xs font-semibold text-[#155742] dark:text-emerald-400 hover:underline"
              >
                Sign in to open PDFs
              </Link>
            )}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {subjectMaterials.map((mat) => (
              <div
                key={mat.id}
                className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#0F294A] dark:text-white truncate flex items-center gap-1.5">
                    <FileText className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{mat.title}</span>
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {mat.file_name}
                    {mat.author ? ` • ${mat.author}` : ""}
                  </p>
                </div>
                {userId ? (
                  <a
                    href={`/api/resources/${mat.id}?download=1`}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-2 text-xs font-semibold text-white hover:opacity-90 shrink-0 transition-opacity"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                ) : (
                  <Link
                    href={`/login?next=${encodeURIComponent(
                      `/pathways/${pathway.slug}/subjects/${subject.id}`
                    )}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white shrink-0"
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
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <SubjectDetailContent params={params} searchParams={searchParams} />
      </Suspense>
      <Footer />
    </div>
  );
}
