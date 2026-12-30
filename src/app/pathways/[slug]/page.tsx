import { Suspense } from "react";
import { cookies } from "next/headers";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Info,
  Layers,
  MessageSquare,
  PlayCircle,
  Trophy,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import {
  AnimatedCounter,
  AnimatedProgressBar,
} from "@/components/ui/MotionPrimitives";
import { getSubjectVisualMeta } from "@/components/ui/VisualPrimitives";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildSubjectStatsForPathway,
  findContinueLearningTarget,
  getContinueLearningHref,
  loadCurriculumDataset,
  type SubjectStats,
} from "@/lib/curriculum/repository";
import {
  loadCeeHomepageStats,
  loadPlatformCurriculumCounts,
} from "@/lib/curriculum/public-cee";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "cee-mecee-bl") {
    return {
      title: "CEE / MECEE-BL Medical Entrance Preparation",
      description:
        "Complete Physics, Chemistry, Botany, Zoology, and MAT preparation for Nepal's CEE / MECEE-BL medical entrance examination.",
    };
  }
  if (slug === "neb-pcb") {
    return {
      title: "NEB Class 11 & 12 PCB Science Portal",
      description:
        "Structured NEB Class 11 and Class 12 Physics, Chemistry, and Biology chapters, MCQs, textbooks, and progress tracking.",
    };
  }
  if (slug === "prc") {
    return {
      title: "PRC Pre-Requisite Course Learning Portal",
      description:
        "Dedicated independent PRC subjects, chapters, practice MCQs, and bridge study materials for eligible diploma students.",
    };
  }
  return { title: "Learning Pathway" };
}

function SubjectCard({
  pathwaySlug,
  item,
  showProgress,
  mcqCount,
}: {
  pathwaySlug: string;
  item: SubjectStats;
  showProgress: boolean;
  mcqCount?: number;
}) {
  const visualMeta = getSubjectVisualMeta(item.subject.title);
  const SubIcon = visualMeta.icon;

  return (
    <Link
      href={item.href ?? `/pathways/${pathwaySlug}/subjects/${item.subject.id}`}
      className={`group h-full flex flex-col justify-between rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 border-t-[3px] ${visualMeta.topBorderClass} p-6 shadow-sm hover:shadow-md transition-all`}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div
            className={`h-10 w-10 rounded-lg flex items-center justify-center ${visualMeta.iconBoxClass}`}
          >
            <SubIcon className="h-5 w-5" />
          </div>
          {item.level && (
            <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
              {item.level.title}
            </span>
          )}
        </div>

        <h3 className="font-display text-lg font-extrabold text-[#0F294A] dark:text-white mt-4 group-hover:text-[#1B6B52] dark:group-hover:text-emerald-300 transition-colors">
          {item.subject.title}
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
          {item.subject.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-[#EAE7DF] dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400">
          <span>
            {item.chapterCount}{" "}
            {item.chapterCount === 1 ? "Chapter" : "Chapters"}
          </span>
          <span className="tabular-nums">
            {item.topicCount} {item.topicCount === 1 ? "Topic" : "Topics"}
            {typeof mcqCount === "number" && mcqCount > 0
              ? ` · ${mcqCount.toLocaleString()} MCQs`
              : item.lessonCount > 0
              ? ` · ${item.lessonCount} ${
                  item.lessonCount === 1 ? "Lesson" : "Lessons"
                }`
              : ""}
          </span>
        </div>

        {showProgress && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              <span>Progress</span>
              <span className="tabular-nums">{item.progressPercent}%</span>
            </div>
            <AnimatedProgressBar
              percent={item.progressPercent}
              heightClass="h-1.5"
              barClassName={visualMeta.barClass}
            />
          </div>
        )}

        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1B6B52] dark:text-emerald-300">
          Open Subject
          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </Link>
  );
}

async function PathwayDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ level?: string }>;
}) {
  const [{ slug }, resolvedSearch] = await Promise.all([params, searchParams]);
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

  const [dataset, ceeStats, platformCounts] = await Promise.all([
    loadCurriculumDataset(userId),
    slug === "cee-mecee-bl" ? loadCeeHomepageStats() : Promise.resolve(null),
    slug === "cee-mecee-bl"
      ? loadPlatformCurriculumCounts()
      : Promise.resolve(null),
  ]);
  const pathway = dataset.pathways.find((p) => p.slug === slug);

  if (!pathway) {
    notFound();
  }

  const ceeSubjectMcqs = new Map<string, number>();
  if (ceeStats) {
    for (const s of ceeStats.subjects) {
      ceeSubjectMcqs.set(s.key, s.mcqCount);
    }
  }

  const subjectStats = buildSubjectStatsForPathway(dataset, pathway.id);
  const levels = dataset.levels.filter((l) => l.pathway_id === pathway.id);
  const requestedLevelSlug =
    resolvedSearch.level === "class-11" || resolvedSearch.level === "class-12"
      ? resolvedSearch.level
      : null;
  const visibleLevels = requestedLevelSlug
    ? levels.filter((l) => l.slug === requestedLevelSlug)
    : levels;
  const continueTarget = findContinueLearningTarget(dataset, pathway.slug);

  const totalChapters = subjectStats.reduce((sum, s) => sum + s.chapterCount, 0);
  const totalTopics = subjectStats.reduce((sum, s) => sum + s.topicCount, 0);
  const totalLessons = subjectStats.reduce((sum, s) => sum + s.lessonCount, 0);
  const totalProgressUnits = totalLessons > 0 ? totalLessons : totalTopics;
  const completedUnits = subjectStats.reduce(
    (sum, s) => sum + s.completedCount,
    0
  );
  const progressPercent =
    totalProgressUnits > 0
      ? Math.round((completedUnits / totalProgressUnits) * 100)
      : 0;

  return (
    <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href={pathway.slug === "cee-mecee-bl" ? "/" : "/pathways"}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4E89] dark:text-blue-300 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        {pathway.slug === "cee-mecee-bl" ? "Back to Home" : "All Learning Portals"}
      </Link>

      {/* Pathway Header Card */}
      <section className="rounded-xl bg-[#0F294A] border border-[#1B3A63] text-white p-6 sm:p-10 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex rounded-md bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-slate-200">
              {pathway.code}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold">
              {pathway.title}
            </h1>
            <p className="text-sm font-semibold text-[#A7E0CB]">
              {pathway.audience}
            </p>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {pathway.description}
            </p>
          </div>

          <div className="flex flex-col gap-3 shrink-0">
            {continueTarget ? (
              <Link
                href={getContinueLearningHref(continueTarget)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B6B52] px-5 py-3 text-sm font-semibold text-white hover:bg-[#155742] transition-colors shadow-sm"
              >
                <PlayCircle className="h-4 w-4" />
                {continueTarget.lastAccessedAt
                  ? "Continue Learning"
                  : "Start First Lesson"}
              </Link>
            ) : (
              <span className="inline-flex items-center rounded-lg bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-200">
                Topics coming soon
              </span>
            )}
            {!userId && (
              <Link
                href={`/register?pathway=${pathway.slug}`}
                className="inline-flex items-center justify-center rounded-lg border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                Enroll in this Portal
              </Link>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div
          className={`mt-8 pt-6 border-t border-white/15 grid grid-cols-2 ${
            platformCounts ? "sm:grid-cols-3 lg:grid-cols-6" : "sm:grid-cols-5"
          } gap-3 sm:gap-4`}
        >
          <div className="rounded-lg bg-white/10 p-4">
            <p className="font-display text-2xl font-extrabold">
              <AnimatedCounter value={subjectStats.length} />
            </p>
            <p className="text-xs text-slate-200 mt-0.5">Subjects</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4">
            <p className="font-display text-2xl font-extrabold">
              <AnimatedCounter value={platformCounts?.ceeChapters ?? totalChapters} />
            </p>
            <p className="text-xs text-slate-200 mt-0.5">Chapters</p>
          </div>
          <div className="rounded-lg bg-white/10 p-4">
            <p className="font-display text-2xl font-extrabold">
              <AnimatedCounter value={platformCounts?.ceeTopics ?? totalTopics} />
            </p>
            <p className="text-xs text-slate-200 mt-0.5">Curriculum Topics</p>
          </div>
          {platformCounts && (
            <div className="rounded-lg bg-white/10 p-4">
              <p className="font-display text-2xl font-extrabold">
                <AnimatedCounter value={platformCounts.ceeVerifiedMcqs} />
              </p>
              <p className="text-xs text-slate-200 mt-0.5">Verified MCQs</p>
            </div>
          )}
          <div className="rounded-lg bg-white/10 p-4">
            <p className="font-display text-2xl font-extrabold">
              <AnimatedCounter
                value={
                  platformCounts
                    ? platformCounts.publishedSmartNotes
                    : totalLessons
                }
              />
            </p>
            <p className="text-xs text-slate-200 mt-0.5">
              {platformCounts
                ? `Smart Notes (${totalLessons} Lesson)`
                : "Published Lessons"}
            </p>
          </div>
          <div className="rounded-lg bg-white/10 p-4 col-span-2 sm:col-span-1">
            <p className="font-display text-2xl font-extrabold">
              {userId ? <AnimatedCounter value={progressPercent} suffix="%" /> : "Sign in"}
            </p>
            <p className="text-xs text-slate-200 mt-0.5">
              {userId
                ? `${completedUnits}/${totalProgressUnits} ${totalLessons > 0 ? "Lessons" : "Topics"} Done`
                : "To Track Progress"}
            </p>
          </div>
        </div>
      </section>

      {/* Portal Quick Actions (MCQs, Resources, Rankings, Community) */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#173B66] transition-colors"
          >
            <ClipboardCheck className="h-3.5 w-3.5" />
            Practice {pathway.short_title} MCQs
          </Link>
          {pathway.slug === "cee-mecee-bl" && (
            <>
              <Link
                href="/dashboard/notes"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#BFE0D4] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-emerald-950/40 px-3.5 py-2 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300 hover:bg-[#E1F1EB]"
              >
                <BookOpen className="h-3.5 w-3.5" />
                Smart Notes ({platformCounts?.publishedSmartNotes ?? 32} Ch.)
              </Link>
              <Link
                href="/dashboard/syllabus"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#F3F1EC]"
              >
                <Layers className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400" />
                MEC Micro-Syllabus ({platformCounts?.ceeMicroConcepts ?? 442} Concepts)
              </Link>
              <Link
                href="/dashboard/simulator"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F3F1EC] dark:hover:bg-slate-800"
              >
                Official 200-Q MEC Simulator
              </Link>
            </>
          )}
          <Link
            href="/dashboard/materials"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F3F1EC] dark:hover:bg-slate-800"
          >
            <FileText className="h-3.5 w-3.5 text-[#1D4E89] dark:text-blue-300" />
            Revision Resources &amp; PDFs
          </Link>
          <Link
            href={`/dashboard/leaderboard?scope=${
              pathway.slug === "neb-pcb"
                ? requestedLevelSlug === "class-12"
                  ? "neb-12"
                  : "neb-11"
                : pathway.slug
            }`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F3F1EC] dark:hover:bg-slate-800"
          >
            <Trophy className="h-3.5 w-3.5 text-amber-600" />
            Portal Leaderboard
          </Link>
          <Link
            href="/dashboard/community"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-[#F3F1EC] dark:hover:bg-slate-800"
          >
            <MessageSquare className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400" />
            Doubt Discussions
          </Link>
        </div>

        {pathway.has_levels && levels.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              href={`/pathways/${pathway.slug}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                !requestedLevelSlug
                  ? "bg-[#1B6B52] text-white"
                  : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              All Grades
            </Link>
            {levels.map((lvl) => (
              <Link
                key={lvl.id}
                href={`/pathways/${pathway.slug}?level=${lvl.slug}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  requestedLevelSlug === lvl.slug
                    ? "bg-[#1B6B52] text-white"
                    : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                }`}
              >
                {lvl.title}
              </Link>
            ))}
          </div>
        )}
      </section>

      {pathway.slug === "prc" && (
        <div className="rounded-xl border border-[#D4DFEA] dark:border-blue-800 bg-[#F3F6FA] dark:bg-blue-950/40 px-4 py-3 flex items-start gap-3 text-sm text-[#0F294A] dark:text-blue-100">
          <Info className="h-5 w-5 text-[#1D4E89] shrink-0 mt-0.5" />
          <p>
            <strong>PRC Independent Curriculum:</strong> Pre-Requisite Course
            subjects and chapters are managed independently from NEB Class
            11/12 and CEE so diploma bridge topics remain tailored.
          </p>
        </div>
      )}

      {/* Subjects by Class Level (NEB) or Flat (CEE / PRC) */}
      {subjectStats.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-10 text-center space-y-2">
          <Layers className="h-8 w-8 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
            No published subjects yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Subjects added and published by administrators for {pathway.title}{" "}
            will appear here.
          </p>
        </div>
      ) : pathway.has_levels && visibleLevels.length > 0 ? (
        <div className="space-y-10">
          {visibleLevels.map((level) => {
            const levelSubjects = subjectStats.filter(
              (s) => s.subject.level_id === level.id
            );
            return (
              <section key={level.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E5E2DA] dark:border-slate-800 pb-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0F294A] dark:text-white">
                      {level.title}
                    </h2>
                    {level.description && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
                        {level.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-3 py-1 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {levelSubjects.length}{" "}
                    {levelSubjects.length === 1 ? "Subject" : "Subjects"}
                  </span>
                </div>

                {levelSubjects.length === 0 ? (
                  <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 text-sm text-slate-500">
                    No published subjects under {level.title} yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {levelSubjects.map((item) => (
                      <SubjectCard
                        key={item.subject.id}
                        pathwaySlug={pathway.slug}
                        item={item}
                        showProgress={Boolean(userId)}
                      />
                    ))}
                  </div>
                )}
              </section>
            );
          })}

          {!requestedLevelSlug &&
            subjectStats.some((s) => !s.subject.level_id) && (
              <section className="space-y-4">
                <h2 className="text-xl font-bold text-[#0F294A] dark:text-white">
                  General Subjects
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {subjectStats
                    .filter((s) => !s.subject.level_id)
                    .map((item) => (
                      <SubjectCard
                        key={item.subject.id}
                        pathwaySlug={pathway.slug}
                        item={item}
                        showProgress={Boolean(userId)}
                      />
                    ))}
                </div>
              </section>
            )}
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-extrabold text-[#0F294A] dark:text-white">
              Subjects in {pathway.short_title}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-5">
            {subjectStats.map((item) => (
              <SubjectCard
                key={item.key ?? item.subject.id}
                pathwaySlug={pathway.slug}
                item={item}
                showProgress={Boolean(userId)}
                mcqCount={
                  item.key ? ceeSubjectMcqs.get(item.key) : undefined
                }
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function PathwayDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ level?: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <PathwayDetailContent params={params} searchParams={searchParams} />
      </Suspense>
      <Footer />
    </div>
  );
}
