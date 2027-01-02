import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Layers,
  PlayCircle,
  Target,
  Video,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CurriculumSkeleton } from "@/components/curriculum/CurriculumSkeleton";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  loadCurriculumDataset,
  loadPublishedSmartNoteChapterSlugs,
} from "@/lib/curriculum/repository";
import {
  recordTopicVisit,
  toggleTopicCompletionAction,
} from "@/app/pathways/actions";

async function TopicDetailContent({
  params,
}: {
  params: Promise<{ slug: string; topicId: string }>;
}) {
  const { slug, topicId } = await params;
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  const supabase = await createServerSupabaseClient();
  let userId: string | null = null;
  if (hasAuthCookie && supabase) {
    const userResult = await supabase.auth.getUser();
    userId = userResult?.data.user?.id ?? null;
  }

  const [dataset, smartNoteSlugs] = await Promise.all([
    loadCurriculumDataset(userId),
    loadPublishedSmartNoteChapterSlugs(),
  ]);
  const pathway = dataset.pathways.find((p) => p.slug === slug);
  const topic = dataset.topics.find((t) => t.id === topicId);
  const chapter = topic
    ? dataset.chapters.find((c) => c.id === topic.chapter_id)
    : undefined;
  const subject = chapter
    ? dataset.subjects.find(
        (s) => s.id === chapter.subject_id && s.pathway_id === pathway?.id
      )
    : undefined;

  if (!pathway || !subject || !chapter || !topic) {
    notFound();
  }

  const hasSmartNote =
    pathway.slug === "cee-mecee-bl" && smartNoteSlugs.has(chapter.slug);
  const subjectBranch =
    pathway.slug === "cee-mecee-bl" && subject.slug === "biology"
      ? chapter.slug.startsWith("botany-")
        ? { label: "Botany", href: `/pathways/${pathway.slug}/subjects/${subject.id}?branch=botany` }
        : chapter.slug.startsWith("zoology-")
        ? { label: "Zoology", href: `/pathways/${pathway.slug}/subjects/${subject.id}?branch=zoology` }
        : null
      : null;

  const level = subject.level_id
    ? dataset.levels.find((l) => l.id === subject.level_id) ?? null
    : null;

  if (userId && dataset.isLiveDatabase) {
    await recordTopicVisit({
      userId,
      pathwayId: pathway.id,
      subjectId: subject.id,
      chapterId: chapter.id,
      topicId: topic.id,
    });
  }

  const topicLessons = dataset.lessons.filter((l) => l.topic_id === topic.id);
  const lessonProgressMap = new Map(
    dataset.lessonProgress.map((p) => [p.lesson_id, p])
  );
  const bookmarkedIds = new Set(dataset.bookmarks.map((b) => b.lesson_id));
  const resourceCountByLesson = new Map<string, number>();
  for (const res of dataset.lessonResources) {
    if (!res.lesson_id) continue;
    resourceCountByLesson.set(
      res.lesson_id,
      (resourceCountByLesson.get(res.lesson_id) ?? 0) + 1
    );
  }

  const currentProgress = dataset.progress.find((p) => p.topic_id === topic.id);
  const isCompleted = currentProgress?.status === "completed";

  const chapterTopics = dataset.topics.filter(
    (t) => t.chapter_id === chapter.id
  );
  const currentIndex = chapterTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentIndex > 0 ? chapterTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < chapterTopics.length - 1
      ? chapterTopics[currentIndex + 1]
      : null;

  interface TopicMicroNode {
    id: string;
    title: string;
    node_level: "topic" | "subtopic" | "micro_concept";
    parent_id: string | null;
    coverage_status: string | null;
    keywords: string[] | null;
  }

  let matchedMicroSections: Array<{
    heading: string;
    subtopics: Array<{
      id: string;
      title: string;
      microConcepts: TopicMicroNode[];
    }>;
  }> = [];

  if (supabase && pathway.slug === "cee-mecee-bl") {
    const { data: microRows } = await supabase
      .from("syllabus_micro_nodes")
      .select("id, title, node_level, parent_id, coverage_status, keywords")
      .eq("chapter_id", chapter.id)
      .eq("is_published", true)
      .order("display_order", { ascending: true });

    const allNodes = (microRows ?? []) as TopicMicroNode[];
    const normalizedTopic = topic.title.trim().toLowerCase();
    const stopWords = new Set(["and", "of", "the", "in", "for", "with", "to", "a"]);
    const topicTokens = normalizedTopic
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3 && !stopWords.has(w));

    const topicNodes = allNodes.filter((n) => n.node_level === "topic");
    const subtopicNodes = allNodes.filter((n) => n.node_level === "subtopic");
    const mcNodes = allNodes.filter((n) => n.node_level === "micro_concept");

    const mcsBySub = new Map<string, TopicMicroNode[]>();
    for (const mc of mcNodes) {
      if (!mc.parent_id) continue;
      const list = mcsBySub.get(mc.parent_id) ?? [];
      list.push(mc);
      mcsBySub.set(mc.parent_id, list);
    }

    const scoreTitle = (title: string) => {
      const lower = title.toLowerCase();
      if (lower === normalizedTopic) return 100;
      if (lower.includes(normalizedTopic) || normalizedTopic.includes(lower)) return 50;
      return topicTokens.filter((tk) => lower.includes(tk)).length;
    };

    const matchingSubtopics = subtopicNodes
      .map((st) => ({ node: st, score: scoreTitle(st.title) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.node);

    const matchingTopics = topicNodes
      .map((tp) => ({ node: tp, score: scoreTitle(tp.title) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.node);

    if (matchingSubtopics.length > 0) {
      matchedMicroSections = [
        {
          heading: `Matched MEC Micro-Syllabus for "${topic.title}"`,
          subtopics: matchingSubtopics.map((st) => ({
            id: st.id,
            title: st.title,
            microConcepts: mcsBySub.get(st.id) ?? [],
          })),
        },
      ];
    } else if (matchingTopics.length > 0) {
      matchedMicroSections = matchingTopics.map((tp) => ({
        heading: tp.title,
        subtopics: subtopicNodes
          .filter((st) => st.parent_id === tp.id)
          .map((st) => ({
            id: st.id,
            title: st.title,
            microConcepts: mcsBySub.get(st.id) ?? [],
          })),
      }));
    } else if (topicNodes.length > 0) {
      matchedMicroSections = topicNodes.map((tp) => ({
        heading: tp.title,
        subtopics: subtopicNodes
          .filter((st) => st.parent_id === tp.id)
          .map((st) => ({
            id: st.id,
            title: st.title,
            microConcepts: mcsBySub.get(st.id) ?? [],
          })),
      }));
    }
  }

  return (
    <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      {/* Full Hierarchy Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-400"
      >
        <Link href="/pathways" className="hover:text-[#0B1F3A] dark:hover:text-white font-medium">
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
            <span className="font-medium text-slate-700 dark:text-slate-300">{level.title}</span>
          </>
        )}
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={subjectBranch?.href ?? `/pathways/${pathway.slug}/subjects/${subject.id}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {subjectBranch?.label ?? subject.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <Link
          href={`/pathways/${pathway.slug}/chapters/${chapter.id}`}
          className="hover:text-[#0B1F3A] dark:hover:text-white font-medium"
        >
          {chapter.title}
        </Link>
        <ChevronRight className="h-4 w-4 text-slate-400" />
        <span className="font-bold text-[#0B1F3A] dark:text-white">{topic.title}</span>
      </nav>

      {/* Topic Card */}
      <article className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-2.5 py-1 text-xs font-semibold text-[#1B6B52] dark:text-emerald-300">
              {subject.title}
              {level ? ` • ${level.title}` : ""}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Clock className="h-3.5 w-3.5" />
              {topic.estimated_minutes} min study
            </span>
          </div>

          {userId && dataset.isLiveDatabase && topicLessons.length === 0 && (
            <form action={toggleTopicCompletionAction}>
              <input type="hidden" name="pathwayId" value={pathway.id} />
              <input type="hidden" name="subjectId" value={subject.id} />
              <input type="hidden" name="chapterId" value={chapter.id} />
              <input type="hidden" name="topicId" value={topic.id} />
              <input type="hidden" name="pathwaySlug" value={pathway.slug} />
              <input
                type="hidden"
                name="nextStatus"
                value={isCompleted ? "in_progress" : "completed"}
              />
              <button
                type="submit"
                className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                  isCompleted
                    ? "bg-[#1B6B52] text-white hover:bg-[#155742]"
                    : "bg-[#0F294A] text-white hover:bg-[#173B66]"
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isCompleted ? "Completed (Undo)" : "Mark Topic Complete"}
              </button>
            </form>
          )}
        </div>

        <div className="space-y-3">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0F294A] dark:text-white">
            {topic.title}
          </h1>
          <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {topic.summary}
          </p>
        </div>

        {topic.content_preview && (
          <div className="rounded-xl bg-[#FAF9F6] dark:bg-slate-900/90 border border-[#E5E2DA] dark:border-slate-800 p-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0F294A] dark:text-white">
              <BookOpen className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
              <span>Topic Overview</span>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {topic.content_preview}
            </p>
          </div>
        )}

        {/* Official MEC Micro-Syllabus Breakdown (populated automatically for CEE chapters) */}
        {pathway.slug === "cee-mecee-bl" && (
          <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0F1725] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                  <Layers className="h-3.5 w-3.5" />
                  Official MEC Micro-Syllabus
                </span>
                <h2 className="font-display text-lg font-extrabold text-[#0F294A] dark:text-white">
                  {chapter.title} — Micro-Concepts
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {hasSmartNote && (
                  <Link
                    href={`/dashboard/notes/${chapter.slug}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] hover:bg-[#173B66] px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    Open Smart Notes &amp; Diagrams
                  </Link>
                )}
                <Link
                  href="/dashboard/syllabus"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-700"
                >
                  Full MEC Syllabus
                </Link>
              </div>
            </div>

            {matchedMicroSections.length > 0 ? (
              <div className="space-y-4">
                {matchedMicroSections.map((sec, sIdx) => (
                  <div key={`${sec.heading}-${sIdx}`} className="space-y-2.5">
                    <p className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8] dark:text-cyan-300">
                      {sec.heading}
                    </p>
                    <div className="grid grid-cols-1 gap-3">
                      {sec.subtopics.map((st) => (
                        <div
                          key={st.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/90 p-4 space-y-2"
                        >
                          <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                            {st.title}
                          </h3>
                          {st.microConcepts.length > 0 && (
                            <ul className="space-y-1.5 pl-1">
                              {st.microConcepts.map((mc) => (
                                <li
                                  key={mc.id}
                                  className="flex flex-wrap items-start justify-between gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                                >
                                  <span className="flex items-start gap-2">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-400 shrink-0 mt-1" />
                                    <span>{mc.title}</span>
                                  </span>
                                  {mc.coverage_status && (
                                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                                      {mc.coverage_status.replace(/_/g, " ")}
                                    </span>
                                  )}
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Browse the complete structured micro-syllabus, diagrams, and solved formulas for{" "}
                <strong>{chapter.title}</strong> using Smart Notes or the full MEC Syllabus Explorer.
              </p>
            )}

            <div className="pt-1 flex flex-wrap items-center gap-2">
              <Link
                href={`/dashboard/practice?chapterId=${chapter.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white"
              >
                <Target className="h-3.5 w-3.5" />
                Practice {chapter.title} MCQs
              </Link>
            </div>
          </section>
        )}

        {/* Lessons List inside Topic */}
        <section className="space-y-3 pt-2">
          <h2 className="font-display text-lg font-extrabold text-[#0F294A] dark:text-white">
            Lessons in This Topic ({topicLessons.length})
          </h2>

          {topicLessons.length === 0 ? (
            <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/80 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-400">
              <span>
                {hasSmartNote
                  ? "Use Smart Notes & Diagrams above for full visual notes, or open a custom lesson once added by an administrator."
                  : "No published lessons in this topic yet. Administrators can add and publish lessons from the Admin Curriculum Manager."}
              </span>
              {hasSmartNote && (
                <Link
                  href={`/dashboard/notes/${chapter.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-3.5 py-2 text-xs font-semibold text-white shrink-0"
                >
                  Open Smart Notes
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {topicLessons.map((lesson, idx) => {
                const progress = lessonProgressMap.get(lesson.id);
                const lessonDone = progress?.status === "completed";
                const bookmarked = bookmarkedIds.has(lesson.id);
                const pdfCount = resourceCountByLesson.get(lesson.id) ?? 0;

                return (
                  <Link
                    key={lesson.id}
                    href={`/pathways/${pathway.slug}/lessons/${lesson.id}`}
                    className="group flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-slate-900/90 p-5 hover:border-[#1B6B52] dark:hover:border-emerald-500/60 hover:shadow-sm transition-all"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-[#1B6B52] dark:text-emerald-300">
                          Lesson {String(idx + 1).padStart(2, "0")}
                        </span>
                        {lessonDone && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/50 border border-[#BFE0D4] dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Completed
                          </span>
                        )}
                        {bookmarked && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-[#F3F6FA] dark:bg-blue-950/50 border border-[#D4DFEA] dark:border-blue-800 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4E89] dark:text-blue-300">
                            <Bookmark className="h-3 w-3 fill-current" />
                            Saved
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0F294A] dark:text-white group-hover:text-[#1B6B52] dark:group-hover:text-emerald-300 transition-colors">
                        {lesson.title}
                      </h3>
                      {lesson.description && (
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                          {lesson.description}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 pt-1">
                        {lesson.duration_minutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {lesson.duration_minutes} min
                          </span>
                        )}
                        {lesson.video_url && (
                          <span className="inline-flex items-center gap-1 text-[#1D4E89] dark:text-blue-300">
                            <Video className="h-3.5 w-3.5" />
                            Video
                          </span>
                        )}
                        {pdfCount > 0 && (
                          <span className="inline-flex items-center gap-1 text-[#1D4E89] dark:text-blue-300">
                            <FileText className="h-3.5 w-3.5" />
                            {pdfCount} PDF
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#173B66] transition-colors shrink-0">
                      <PlayCircle className="h-4 w-4" />
                      Open Lesson
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Previous / Next Topic */}
        <div className="pt-6 border-t border-[#EAE7DF] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          {prevTopic ? (
            <Link
              href={`/pathways/${pathway.slug}/topics/${prevTopic.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-white hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous Topic: {prevTopic.title}
            </Link>
          ) : (
            <Link
              href={`/pathways/${pathway.slug}/chapters/${chapter.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#D8D4CA] dark:border-slate-700 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0F294A] dark:text-white hover:bg-[#FAF9F6] dark:hover:bg-slate-800"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Chapter
            </Link>
          )}

          {nextTopic && (
            <Link
              href={`/pathways/${pathway.slug}/topics/${nextTopic.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#155742] ml-auto"
            >
              Next Topic: {nextTopic.title}
              <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </article>
    </main>
  );
}

export default function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string; topicId: string }>;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar />
      <Suspense fallback={<CurriculumSkeleton />}>
        <TopicDetailContent params={params} />
      </Suspense>
      <Footer />
    </div>
  );
}
