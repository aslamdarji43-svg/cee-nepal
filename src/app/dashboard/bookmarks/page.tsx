import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, HelpCircle, PlayCircle, Trash2 } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  buildBookmarkedLessons,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";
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
  const [dataset, supabase] = await Promise.all([
    loadCurriculumDataset(userId),
    createServerSupabaseClient(),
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
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            Saved for Revision
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
            Bookmarked Lessons ({bookmarkedLessons.length})
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Quickly revisit important concepts, formula sheets, and video
            explanations you saved.
          </p>
        </div>

        <Link
          href="/dashboard/learning"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#123058]"
        >
          Browse My Learning
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {bookmarkedLessons.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center max-w-2xl space-y-3 shadow-sm">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
            <Bookmark className="h-6 w-6" />
          </div>
          <h2 className="text-lg font-bold text-[#0B1F3A]">
            No bookmarked lessons yet
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Open any lesson in your pathway and click <strong>Bookmark</strong>{" "}
            to save it here for quick revision.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard/learning"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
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
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
                    {item.pathway.short_title} • {item.subject.title}
                  </span>
                  {item.isCompleted && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3 w-3" />
                      Completed
                    </span>
                  )}
                </div>

                <h2 className="text-base font-bold text-[#0B1F3A]">
                  {item.lesson.title}
                </h2>
                <p className="text-xs text-slate-500">
                  {item.chapter.title} → {item.topic.title}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <Link
                  href={`/pathways/${item.pathway.slug}/lessons/${item.lesson.id}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#123058]"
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
                    className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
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
      <section className="space-y-4 pt-4 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#0B1F3A]">
              Bookmarked Questions ({bookmarkedQuestions.length})
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Important MCQs saved during practice or result review.
            </p>
          </div>
          <Link
            href="/dashboard/practice"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-[#0B1F3A] hover:bg-slate-50"
          >
            Practice MCQs
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {bookmarkedQuestions.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-2 shadow-sm">
            <HelpCircle className="h-7 w-7 text-slate-400 mx-auto" />
            <p className="text-sm font-bold text-[#0B1F3A]">
              No bookmarked questions yet
            </p>
            <p className="text-xs text-slate-600">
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
                  className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-md bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
                      {pathway?.short_title ?? "Pathway"} •{" "}
                      {subject?.title ?? "Subject"} • {q.difficulty}
                    </span>
                    <QuestionBookmarkButton
                      questionId={q.id}
                      initialBookmarked={true}
                    />
                  </div>

                  <div className="text-sm sm:text-base font-medium text-[#0B1F3A]">
                    <MathText text={q.question_text} />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {opts.map((opt) => (
                      <div
                        key={opt.id}
                        className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${
                          sol && sol.correct_label === opt.option_label
                            ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                            : "border-slate-200 bg-slate-50 text-slate-700"
                        }`}
                      >
                        <span className="font-bold">{opt.option_label}.</span>
                        <MathText text={opt.option_text} />
                      </div>
                    ))}
                  </div>

                  {sol ? (
                    <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3 text-xs text-slate-800 space-y-1">
                      <p className="font-bold text-[#0B1F3A]">
                        Correct Answer: {sol.correct_label}
                      </p>
                      {sol.explanation && <MathText text={sol.explanation} />}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-500 italic">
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
    </div>
  );
}
