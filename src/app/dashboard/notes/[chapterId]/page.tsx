import { notFound } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadChapterSmartNoteDetail } from "@/lib/learning/smart-notes";
import { loadChapterVisualResources } from "@/lib/learning/visual-resources";
import { ChapterSmartNotesReader } from "@/components/notes/ChapterSmartNotesReader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  return {
    title: `${chapterId.replace(/-/g, " ")} Smart Notes`,
  };
}

export default async function ChapterSmartNotesPage({
  params,
  searchParams,
}: {
  params: Promise<{ chapterId: string }>;
  searchParams?: Promise<{ tab?: string; section?: string }>;
}) {
  const [{ userId, profile }, { chapterId }, sp] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/notes"),
    params,
    searchParams ?? Promise.resolve({ tab: undefined, section: undefined }),
  ]);

  const detail = await loadChapterSmartNoteDetail({
    chapterIdOrSlug: chapterId,
    userId,
    includeDrafts: profile.role === "admin",
  });

  if (!detail) {
    notFound();
  }

  const visualToolkit = await loadChapterVisualResources({
    chapterId: detail.chapter.id,
    chapterSlug: detail.chapter.slug,
    chapterTitle: detail.chapter.title,
    subjectId: detail.chapter.subject_id,
    mecSection: detail.chapter.mec_section,
    chapterNote: detail.chapterNote,
    sections: detail.sections,
    microTopics: detail.microNodes
      .filter((n) => n.node_level === "topic")
      .map((n) => ({ id: n.id, title: n.title, mcqCount: n.mcqCount })),
    userId,
    includeDrafts: profile.role === "admin",
  });

  return (
    <ChapterSmartNotesReader
      data={detail}
      visualToolkit={visualToolkit}
      initialTab={sp?.tab}
      initialSectionId={sp?.section}
    />
  );
}
