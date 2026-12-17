import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, CheckCircle2, Info, Layers } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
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
  const supabase = await createServerSupabaseClient();
  const userResult = supabase ? await supabase.auth.getUser() : null;
  const userId = userResult?.data.user?.id ?? null;

  const dataset = await loadCurriculumDataset(userId);
  const summaries = buildPathwaySummaries(dataset);

  return (
    <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          CEE Nepal Curriculum
        </p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] mt-2">
          Three Dedicated Learning Pathways
        </h1>
        <p className="text-slate-600 mt-3 leading-relaxed">
          Browse subjects, chapters, and topics organized separately for CEE /
          MECEE-BL, NEB Class 11 &amp; 12 PCB, and PRC students.
        </p>
      </div>

      {!dataset.isLiveDatabase && (
        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-start gap-3 text-sm text-[#0B1F3A]">
          <Info className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <p>
            <strong>Sample Curriculum Preview:</strong> Showing sample
            placeholder structure until Supabase is connected and Milestone 3
            SQL migrations are applied.
          </p>
        </div>
      )}

      {summaries.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-600">
          No published pathways are available yet. Administrators can publish
          pathways from the Admin Curriculum Manager.
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {summaries.map((item) => (
            <article
              key={item.pathway.id}
              className="flex flex-col rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                  {item.pathway.code}
                </span>
                {item.pathway.has_levels && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                    Class 11 &amp; 12
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-[#0B1F3A] mt-4">
                {item.pathway.title}
              </h2>
              <p className="text-xs font-semibold text-blue-700 mt-1">
                {item.pathway.audience}
              </p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed flex-1">
                {item.pathway.description}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <p className="text-base font-extrabold text-[#0B1F3A]">
                    {item.subjectCount}
                  </p>
                  <p className="text-[11px] text-slate-500">Subjects</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <p className="text-base font-extrabold text-[#0B1F3A]">
                    {item.chapterCount}
                  </p>
                  <p className="text-[11px] text-slate-500">Chapters</p>
                </div>
                <div className="rounded-lg bg-slate-50 p-2.5">
                  <p className="text-base font-extrabold text-[#0B1F3A]">
                    {item.topicCount}
                  </p>
                  <p className="text-[11px] text-slate-500">Topics</p>
                </div>
              </div>

              {userId && (
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      Your Progress
                    </span>
                    <span>{item.progressPercent}%</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#1D4ED8] transition-all"
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <Link
                  href={`/pathways/${item.pathway.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123058] transition-colors"
                >
                  <BookOpen className="h-4 w-4" />
                  Explore Pathway
                </Link>
                {!userId && (
                  <Link
                    href={`/register?pathway=${item.pathway.slug}`}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50"
                  >
                    <Layers className="h-4 w-4" />
                    Enroll
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default function PathwaysPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <PathwaysContent />
      </Suspense>
      <Footer />
    </div>
  );
}
