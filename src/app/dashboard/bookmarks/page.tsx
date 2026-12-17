import Link from "next/link";
import { ArrowRight, Bookmark, CheckCircle2, PlayCircle, Trash2 } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import {
  buildBookmarkedLessons,
  loadCurriculumDataset,
} from "@/lib/curriculum/repository";
import { toggleLessonBookmarkAction } from "@/app/pathways/actions";

export const metadata = {
  title: "Bookmarked Lessons",
};

export default async function BookmarksPage() {
  const { userId } = await requireAuthenticatedProfile("/dashboard/bookmarks");
  const dataset = await loadCurriculumDataset(userId);
  const bookmarkedLessons = buildBookmarkedLessons(dataset);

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
    </div>
  );
}
