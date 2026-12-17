import Link from "next/link";
import { AlertCircle, ArrowRight, PlayCircle } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import {
  loadPracticeCatalog,
  loadStudentTestHistory,
} from "@/lib/exams/repository";
import { PracticeLauncher } from "@/components/practice/PracticeLauncher";

export const metadata = {
  title: "Practice & Examinations",
};

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ userId, profile }, params] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/practice"),
    searchParams,
  ]);

  const [curriculum, catalog, history] = await Promise.all([
    loadCurriculumDataset(userId),
    loadPracticeCatalog(),
    loadStudentTestHistory(userId),
  ]);

  const activeAttempts = history.filter((a) => a.status === "in_progress");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            MCQ &amp; Examination Engine
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            Practice &amp; Mock Examinations
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Server-timed MCQ practice and examinations with autosave and
            detailed post-submission explanations.
          </p>
        </div>

        <Link
          href="/dashboard/results"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-slate-50"
        >
          View Test History ({history.length})
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {params.error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center gap-2"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{params.error}</span>
        </div>
      )}

      {activeAttempts.length > 0 && (
        <section className="rounded-2xl border border-blue-200 bg-blue-50/70 p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#0B1F3A]">
            In-Progress Attempts ({activeAttempts.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {activeAttempts.map((attempt) => (
              <Link
                key={attempt.id}
                href={`/dashboard/practice/attempt/${attempt.id}`}
                className="rounded-xl bg-white border border-blue-200 p-4 flex items-center justify-between gap-3 hover:border-[#1D4ED8] transition-colors"
              >
                <div>
                  <p className="text-sm font-bold text-[#0B1F3A]">
                    {attempt.title}
                  </p>
                  <p className="text-xs text-slate-500">
                    {attempt.total_questions} Qs • Expires{" "}
                    {new Date(attempt.expires_at).toLocaleTimeString()}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-[#1D4ED8] px-3 py-1.5 text-xs font-semibold text-white shrink-0">
                  <PlayCircle className="h-3.5 w-3.5" />
                  Resume
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <PracticeLauncher
        hasExamsSchema={catalog.hasExamsSchema}
        defaultPathwaySlug={profile.learning_pathway}
        pathways={curriculum.pathways}
        subjects={curriculum.subjects}
        chapters={curriculum.chapters}
        topics={curriculum.topics}
        publishedExams={catalog.publishedExams}
        publishedQuestionMeta={catalog.publishedQuestionMeta}
      />
    </div>
  );
}
