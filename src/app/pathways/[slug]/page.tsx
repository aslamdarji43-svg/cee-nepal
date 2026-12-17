import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Info,
  Layers,
  PlayCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildSubjectStatsForPathway,
  findContinueLearningTarget,
  getContinueLearningHref,
  loadCurriculumDataset,
  type SubjectStats,
} from "@/lib/curriculum/repository";

function SubjectCard({
  pathwaySlug,
  item,
  showProgress,
}: {
  pathwaySlug: string;
  item: SubjectStats;
  showProgress: boolean;
}) {
  return (
    <Link
      href={`/pathways/${pathwaySlug}/subjects/${item.subject.id}`}
      className="group flex flex-col justify-between rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-400 transition-all"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          {item.level && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
              {item.level.title}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-[#0B1F3A] mt-4 group-hover:text-[#1D4ED8] transition-colors">
          {item.subject.title}
        </h3>
        <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
          {item.subject.description}
        </p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
          <span>
            {item.chapterCount}{" "}
            {item.chapterCount === 1 ? "Chapter" : "Chapters"}
          </span>
          <span>
            {item.lessonCount > 0
              ? `${item.lessonCount} ${
                  item.lessonCount === 1 ? "Lesson" : "Lessons"
                }`
              : `${item.topicCount} ${
                  item.topicCount === 1 ? "Topic" : "Topics"
                }`}
          </span>
        </div>

        {showProgress && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>Progress</span>
              <span>{item.progressPercent}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#1D4ED8]"
                style={{ width: `${item.progressPercent}%` }}
              />
            </div>
          </div>
        )}

        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8]">
          Open Subject
          <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </Link>
  );
}

async function PathwayDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const userId = userResult?.data.user?.id ?? null;

  const dataset = await loadCurriculumDataset(userId);
  const pathway = dataset.pathways.find((p) => p.slug === slug);

  if (!pathway) {
    notFound();
  }

  const subjectStats = buildSubjectStatsForPathway(dataset, pathway.id);
  const levels = dataset.levels.filter((l) => l.pathway_id === pathway.id);
  const continueTarget = findContinueLearningTarget(dataset, pathway.slug);

  const totalChapters = subjectStats.reduce((sum, s) => sum + s.chapterCount, 0);
  const totalLessons = subjectStats.reduce(
    (sum, s) => sum + (s.lessonCount > 0 ? s.lessonCount : s.topicCount),
    0
  );
  const completedLessons = subjectStats.reduce(
    (sum, s) => sum + s.completedCount,
    0
  );
  const progressPercent =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return (
    <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        href="/pathways"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Pathways
      </Link>

      {/* Pathway Header Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-10 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
              {pathway.code}
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold">
              {pathway.title}
            </h1>
            <p className="text-sm font-semibold text-blue-200">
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
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500 transition-colors shadow-sm"
              >
                <PlayCircle className="h-4 w-4" />
                {continueTarget.lastAccessedAt
                  ? "Continue Learning"
                  : "Start First Lesson"}
              </Link>
            ) : (
              <span className="inline-flex items-center rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-blue-100">
                Topics coming soon
              </span>
            )}
            {!userId && (
              <Link
                href={`/register?pathway=${pathway.slug}`}
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
              >
                Enroll in this Pathway
              </Link>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="rounded-xl bg-white/10 p-4">
            <p className="text-2xl font-extrabold">{subjectStats.length}</p>
            <p className="text-xs text-blue-200 mt-0.5">Subjects</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <p className="text-2xl font-extrabold">{totalChapters}</p>
            <p className="text-xs text-blue-200 mt-0.5">Total Chapters</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <p className="text-2xl font-extrabold">{totalLessons}</p>
            <p className="text-xs text-blue-200 mt-0.5">Available Lessons</p>
          </div>
          <div className="rounded-xl bg-white/10 p-4">
            <p className="text-2xl font-extrabold">
              {userId ? `${progressPercent}%` : "Sign in"}
            </p>
            <p className="text-xs text-blue-200 mt-0.5">
              {userId
                ? `${completedLessons}/${totalLessons} Completed`
                : "To Track Progress"}
            </p>
          </div>
        </div>
      </section>

      {pathway.slug === "prc" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-start gap-3 text-sm text-[#0B1F3A]">
          <Info className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <p>
            <strong>PRC Independent Curriculum:</strong> Pre-Requisite Course
            subjects and chapters are managed independently from NEB Class
            11/12 and CEE so diploma bridge topics remain tailored.
          </p>
        </div>
      )}

      {/* Subjects by Class Level (NEB) or Flat (CEE / PRC) */}
      {subjectStats.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
          <Layers className="h-8 w-8 text-slate-400 mx-auto" />
          <h2 className="text-base font-bold text-[#0B1F3A]">
            No published subjects yet
          </h2>
          <p className="text-sm text-slate-600">
            Subjects added and published by administrators for {pathway.title}{" "}
            will appear here.
          </p>
        </div>
      ) : pathway.has_levels && levels.length > 0 ? (
        <div className="space-y-10">
          {levels.map((level) => {
            const levelSubjects = subjectStats.filter(
              (s) => s.subject.level_id === level.id
            );
            return (
              <section key={level.id} className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h2 className="text-2xl font-extrabold text-[#0B1F3A]">
                      {level.title}
                    </h2>
                    {level.description && (
                      <p className="text-sm text-slate-600 mt-0.5">
                        {level.description}
                      </p>
                    )}
                  </div>
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {levelSubjects.length}{" "}
                    {levelSubjects.length === 1 ? "Subject" : "Subjects"}
                  </span>
                </div>

                {levelSubjects.length === 0 ? (
                  <div className="rounded-xl bg-white border border-slate-200 p-6 text-sm text-slate-500">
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

          {subjectStats.some((s) => !s.subject.level_id) && (
            <section className="space-y-4">
              <h2 className="text-xl font-bold text-[#0B1F3A]">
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
            <h2 className="text-2xl font-extrabold text-[#0B1F3A]">
              Subjects in {pathway.short_title}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {subjectStats.map((item) => (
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
    </main>
  );
}

export default function PathwayDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <PathwayDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
