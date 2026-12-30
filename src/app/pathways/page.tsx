import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Info, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import {
  AnimatedCounter,
  AnimatedProgressBar,
  InteractiveCard,
  MotionReveal,
} from "@/components/ui/MotionPrimitives";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildPathwaySummaries,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";

export const metadata = {
  title: "Learning Pathways",
  description:
    "Explore CEE / MECEE-BL, NEB Class 11 & 12 PCB, and PRC learning pathways on CEE Nepal.",
};

async function PathwaysContent() {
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
  const summaries = buildPathwaySummaries(dataset);

  return (
    <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <MotionReveal>
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-400">
            CEE Nepal Curriculum
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#0F294A] dark:text-white mt-2">
            Three Dedicated Learning Pathways
          </h1>
          <p className="text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
            Browse subjects, chapters, and topics organized separately for CEE /
            MECEE-BL, NEB Class 11 &amp; 12 PCB, and PRC students.
          </p>
        </div>
      </MotionReveal>

      {!dataset.isLiveDatabase && (
        <div className="mt-6 rounded-xl border border-[#D4DFEA] dark:border-blue-800 bg-[#F3F6FA] dark:bg-blue-950/40 px-4 py-3 flex items-start gap-3 text-sm text-[#0F294A] dark:text-blue-200">
          <Info className="h-5 w-5 text-[#1D4E89] dark:text-emerald-300 shrink-0 mt-0.5" />
          <p>
            <strong>Sample Curriculum Preview:</strong> Showing sample
            placeholder structure until Supabase is connected.
          </p>
        </div>
      )}

      {summaries.length === 0 ? (
        <div className="mt-10 rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-10 text-center text-slate-600 dark:text-slate-300">
          No published pathways are available yet. Administrators can publish
          pathways from the Admin Curriculum Manager.
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {summaries.map((item) => (
            <InteractiveCard key={item.pathway.id} className="h-full">
              <article className="h-full flex flex-col rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 shadow-xs hover:border-[#0F294A]/40 dark:hover:border-emerald-500/60 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] px-2.5 py-1 text-xs font-bold text-[#155742] dark:text-emerald-300">
                    {item.pathway.code}
                  </span>
                  {item.pathway.has_levels && (
                    <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                      Class 11 &amp; 12
                    </span>
                  )}
                </div>

                <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white mt-4">
                  {item.pathway.title}
                </h2>
                <p className="text-xs font-semibold text-[#1B6B52] dark:text-emerald-300 mt-1">
                  {item.pathway.audience}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 leading-relaxed flex-1">
                  {item.pathway.description}
                </p>

                <div className="mt-5 pt-4 border-t border-[#ECEAE4] dark:border-slate-800 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-800/70 p-2.5">
                    <p className="text-base font-bold text-[#0F294A] dark:text-white tabular-nums">
                      <AnimatedCounter value={item.subjectCount} />
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Subjects</p>
                  </div>
                  <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-800/70 p-2.5">
                    <p className="text-base font-bold text-[#0F294A] dark:text-white tabular-nums">
                      <AnimatedCounter value={item.chapterCount} />
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Chapters</p>
                  </div>
                  <div className="rounded-lg bg-[#FAF9F6] dark:bg-slate-800/70 p-2.5">
                    <p className="text-base font-bold text-[#0F294A] dark:text-white tabular-nums">
                      <AnimatedCounter value={item.topicCount} />
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Topics</p>
                  </div>
                </div>

                {userId && (
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400" />
                        Your Progress
                      </span>
                      <span className="tabular-nums">{item.progressPercent}%</span>
                    </div>
                    <AnimatedProgressBar percent={item.progressPercent} heightClass="h-1.5" />
                  </div>
                )}

                <div className="mt-6 pt-4 border-t border-[#ECEAE4] dark:border-slate-800 flex items-center gap-3">
                  <Link
                    href={`/pathways/${item.pathway.slug}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95 transition-opacity"
                  >
                    <BookOpen className="h-4 w-4" />
                    Explore Pathway
                  </Link>
                  {!userId && (
                    <Link
                      href={`/register?pathway=${item.pathway.slug}`}
                      className="inline-flex items-center justify-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3.5 py-2.5 text-sm font-semibold text-[#0F294A] dark:text-white hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
                    >
                      <Layers className="h-4 w-4" />
                      Enroll
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            </InteractiveCard>
          ))}
        </div>
      )}
    </main>
  );
}

export default function PathwaysPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <PathwaysContent />
      </Suspense>
      <Footer />
    </div>
  );
}
