import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, HelpCircle, PlayCircle, Trash2 } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildBookmarkedLessons,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";
import { loadStudentVisualPersonalizationSummary } from "@/lib/learning/visual-resources";
import { toggleLessonBookmarkAction } from "@/app/pathways/actions";
import { MathText } from "@/components/math/MathText";
import { QuestionBookmarkButton } from "@/components/practice/QuestionBookmarkButton";
import type {
  QuestionOptionRecord,
  QuestionRecord,
  QuestionSolutionRecord,
} from "@/types/database";

export const metadata = {
  title: "Bookmarks",
};

export default async function BookmarksPage() {
  const { userId } = await requireAuthenticatedProfile("/dashboard/bookmarks");
  const [dataset, supabase, visualSummary] = await Promise.all([
    loadCurriculumDataset(userId),
    createServerSupabaseClient(),
    loadStudentVisualPersonalizationSummary(userId),
  ]);
  const bookmarkedLessons = buildBookmarkedLessons(dataset);

  const { data: qBookmarkRows } = supabase
    ? await supabase
        .from("question_bookmarks")
        .select("id, question_id, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
    : { data: [] };

  const bookmarkedQIds = (qBookmarkRows ?? []).map(
    (row) => row.question_id as string
  );

  const [qRes, optRes, solRes] =
    supabase && bookmarkedQIds.length > 0
      ? await Promise.all([
          supabase.from("questions").select("*").in("id", bookmarkedQIds),
          supabase
            .from("question_options")
            .select("*")
            .in("question_id", bookmarkedQIds)
            .order("display_order", { ascending: true }),
          // Protected by RLS: returns ONLY solutions for questions already completed in a finalized attempt
          supabase
            .from("question_solutions")
            .select("*")
            .in("question_id", bookmarkedQIds),
        ])
      : [{ data: [] }, { data: [] }, { data: [] }];

  const questionById = new Map(
    ((qRes.data ?? []) as QuestionRecord[]).map((q) => [q.id, q])
  );
  const optionsByQ = new Map<string, QuestionOptionRecord[]>();
  for (const opt of (optRes.data ?? []) as QuestionOptionRecord[]) {
    const arr = optionsByQ.get(opt.question_id) ?? [];
    arr.push(opt);
    optionsByQ.set(opt.question_id, arr);
  }
  const solutionByQ = new Map(
    ((solRes.data ?? []) as QuestionSolutionRecord[]).map((s) => [
      s.question_id,
      s,
    ])
  );
  const pathwayById = new Map(dataset.pathways.map((p) => [p.id, p]));
  const subjectById = new Map(dataset.subjects.map((s) => [s.id, s]));

  const bookmarkedQuestions = bookmarkedQIds
    .map((qId) => questionById.get(qId))
    .filter((q): q is QuestionRecord => Boolean(q));

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
              Saved for Revision
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A] dark:text-white mt-1">
              Bookmarked Lessons ({bookmarkedLessons.length})
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Quickly revisit important concepts, formula sheets, and video
              explanations you saved.
            </p>
          </div>

          <Link
            href="/dashboard/learning"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95"
          >
            Browse My Learning
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {bookmarkedLessons.length === 0 ? (
        <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-10 text-center max-w-2xl space-y-3">
          <div className="mx-auto h-12 w-12 rounded-xl bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 text-[#1B6B52] dark:text-emerald-400 flex items-center justify-center">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0F294A] dark:text-white">
            No bookmarked lessons yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Open any lesson in your pathway and click <strong>Bookmark</strong>{" "}
            to save it here for quick revision.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/learning"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-95"
            >
              Explore Lessons
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarkedLessons.map((item) => (
            <article
              key={item.bookmark.id}
              className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-[#155742] dark:text-emerald-300">
                    {item.pathway.short_title} • {item.subject.title}
                  </span>
                  {item.isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Completed
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
                  {item.lesson.title}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {item.chapter.title} → {item.topic.title}
                </p>
              </div>

              <div className="pt-3 border-t border-[#E5E2DA] dark:border-slate-800 flex items-center justify-between gap-3">
                <Link
                  href={`/pathways/${item.pathway.slug}/lessons/${item.lesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  <PlayCircle className="h-3.5 w-3.5" />
                  Open Lesson
                </Link>

                <form action={toggleLessonBookmarkAction}>
                  <input type="hidden" name="lessonId" value={item.lesson.id} />
                  <input
                    type="hidden"
                    name="pathwaySlug"
                    value={item.pathway.slug}
                  />
                  <input type="hidden" name="shouldBookmark" value="false" />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </form>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Bookmarked MCQs */}
      <section className="space-y-4 pt-4 border-t border-[#E5E2DA] dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white">
              Bookmarked Questions ({bookmarkedQuestions.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Important MCQs saved during practice or result review.
            </p>
          </div>
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            Practice MCQs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {bookmarkedQuestions.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-8 text-center space-y-2">
            <HelpCircle className="h-7 w-7 text-slate-400 dark:text-slate-500 mx-auto" />
            <p className="text-sm font-bold text-[#0F294A] dark:text-white">
              No bookmarked questions yet
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Click Bookmark on any MCQ during practice or in a submitted test
              report to save it for revision.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarkedQuestions.map((q) => {
              const pathway = pathwayById.get(q.pathway_id);
              const subject = subjectById.get(q.subject_id);
              const opts = optionsByQ.get(q.id) ?? [];
              const sol = solutionByQ.get(q.id);

              return (
                <article
                  key={q.id}
                  className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] border border-[#C7E2D6] dark:border-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-[#155742] dark:text-emerald-300">
                      {pathway?.short_title ?? "Pathway"} •{" "}
                      {subject?.title ?? "Subject"} • {q.difficulty}
                    </span>
                    <QuestionBookmarkButton
                      questionId={q.id}
                      initialBookmarked={true}
                    />
                  </div>

                  <div className="text-sm sm:text-base font-medium text-[#0F294A] dark:text-white">
                    <MathText text={q.question_text} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {opts.map((opt) => (
                      <div
                        key={opt.id}
                        className={`rounded-lg border px-3 py-2 text-xs flex items-start gap-2 ${
                          sol && sol.correct_label === opt.option_label
                            ? "border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200"
                            : "border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <span className="font-bold">{opt.option_label}.</span>
                        <MathText text={opt.option_text} />
                      </div>
                    ))}
                  </div>

                  {sol ? (
                    <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-[#0B121D] p-3 text-xs text-slate-800 dark:text-slate-200 space-y-1">
                      <p className="font-bold text-[#0F294A] dark:text-white">
                        Correct Answer: {sol.correct_label}
                      </p>
                      {sol.explanation && <MathText text={sol.explanation} />}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                      Answer key and explanation remain protected until you
                      submit an attempt containing this question.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Personal Visual Revision Collection: Saved Cards, Formulas, Flashcards & Recents */}
      <section className="space-y-4 pt-4 border-t border-[#E5E2DA] dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white">
              Saved Concept Cards, Formulas &amp; Flashcards ({visualSummary.bookmarkedVisuals.length})
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Personal visual revision items you saved &bull; {visualSummary.completedCount} visual items mastered
            </p>
          </div>
          <Link
            href="/dashboard/notes"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-[#121C2B] px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:text-slate-100 hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
          >
            Browse Smart Notes
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {visualSummary.bookmarkedVisuals.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Save any Concept Postcard, Formula entry, or Flashcard inside Smart Notes or Lessons to build your personal visual revision collection here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visualSummary.bookmarkedVisuals.map((item) => (
              <Link
                key={item.id}
                href={item.resource_href || "/dashboard/notes"}
                className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-4 flex items-center justify-between gap-3 hover:border-[#1B6B52] transition-colors"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#EEF3FA] dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0F294A] dark:text-blue-200">
                      {item.resource_type.replace(/_/g, " ")}
                    </span>
                    {item.confidence_rating && (
                      <span className="rounded bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                        {item.confidence_rating}
                      </span>
                    )}
                    {item.is_completed && (
                      <span className="rounded bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">
                        Mastered
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-bold text-[#0F294A] dark:text-white truncate">
                    {item.resource_title}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </Link>
            ))}
          </div>
        )}

        {visualSummary.recentVisuals.length > 0 && (
          <div className="pt-2 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Recently Studied Visual Materials
            </p>
            <div className="flex flex-wrap gap-2">
              {visualSummary.recentVisuals.slice(0, 8).map((item) => (
                <Link
                  key={`recent-${item.id}`}
                  href={item.resource_href || "/dashboard/notes"}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-[#0F294A] dark:text-slate-200 hover:border-[#1B6B52]"
                >
                  <span className="text-[10px] font-bold uppercase text-[#155742] dark:text-emerald-400">
                    {item.resource_type.replace(/_/g, " ")}
                  </span>
                  <span className="truncate max-w-[200px]">{item.resource_title}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
