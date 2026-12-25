import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { AlertCircle, ArrowRight, PlayCircle } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import {
  loadPracticeCatalog,
  loadStudentTestHistory,
} from "@/lib/exams/repository";
import { PracticeLauncher } from "@/components/practice/PracticeLauncher";
import type { SyllabusMicroNodeRecord } from "@/types/database";

export const metadata = {
  title: "Practice & Examinations",
};

type MicroConceptPracticeNode = Pick<
  SyllabusMicroNodeRecord,
  "id" | "chapter_id" | "node_level" | "title" | "is_published"
>;

async function loadCachedPublishedMicroConceptsForPractice(): Promise<
  MicroConceptPracticeNode[]
> {
  "use cache";
  cacheLife("minutes");
  cacheTag("curriculum");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data } = await fetchAllRows<MicroConceptPracticeNode>((from, to) =>
    supabase
      .from("syllabus_micro_nodes")
      .select("id, chapter_id, node_level, title, is_published")
      .eq("node_level", "micro_concept")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .range(from, to)
  );

  return data ?? [];
}

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string;
    preset?: string;
    chapterId?: string;
    topicId?: string;
    microConceptId?: string;
    difficulty?: string;
    sourceFilter?: string;
  }>;
}) {
  const [{ userId, profile }, params] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/practice"),
    searchParams,
  ]);

  const supabase = await createServerSupabaseClient();
  const [curriculum, catalog, history, microConcepts, mistakeRes, bookmarkRes] =
    await Promise.all([
      loadCurriculumDataset(userId),
      loadPracticeCatalog(),
      loadStudentTestHistory(userId),
      loadCachedPublishedMicroConceptsForPractice(),
      supabase
        ? supabase
            .from("mistake_notebook_entries")
            .select("question_id")
            .eq("user_id", userId)
            .eq("is_mastered", false)
        : Promise.resolve({ data: [] }),
      supabase
        ? supabase
            .from("question_bookmarks")
            .select("question_id")
            .eq("user_id", userId)
        : Promise.resolve({ data: [] }),
    ]);

  const activeAttempts = history.filter((a) => a.status === "in_progress");
  const incorrectQuestionIds = Array.from(
    new Set(
      ((mistakeRes.data ?? []) as Array<{ question_id: string }>).map(
        (r) => r.question_id
      )
    )
  );
  const bookmarkedQuestionIds = Array.from(
    new Set(
      ((bookmarkRes.data ?? []) as Array<{ question_id: string }>).map(
        (r) => r.question_id
      )
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            MCQ Practice &amp; Examination Engine
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            Practice Modes &amp; Examinations
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Server-timed custom drills (Chapter, Multi-Chapter, Micro-Concept, PCB, MAT, PYQ, Numerical) and timed mock examinations.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/dashboard/syllabus"
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-bold text-[#1D4ED8] hover:bg-blue-100"
          >
            MEC Micro-Syllabus
          </Link>
          <Link
            href="/dashboard/simulator"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#123058]"
          >
            Official 200-Q MEC Simulator
          </Link>
          <Link
            href="/dashboard/results"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-slate-50"
          >
            Test History ({history.length})
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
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
        microConcepts={microConcepts}
        incorrectQuestionIds={incorrectQuestionIds}
        bookmarkedQuestionIds={bookmarkedQuestionIds}
        publishedExams={catalog.publishedExams}
        publishedQuestionMeta={catalog.publishedQuestionMeta}
        initialPreset={params.preset}
        initialChapterId={params.chapterId}
        initialTopicId={params.topicId}
        initialMicroConceptId={params.microConceptId}
        initialDifficulty={params.difficulty}
        initialSourceFilter={params.sourceFilter}
      />
    </div>
  );
}
