import { notFound } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadChapterSmartNoteDetail } from "@/lib/learning/smart-notes";
import { ChapterSmartNotesReader } from "@/components/notes/ChapterSmartNotesReader";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  return {
    title: `${chapterId.replace(/-/g, " ")} Smart Notes | CEE Nepal`,
  };
}

export default async function ChapterSmartNotesPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const [{ userId, profile }, { chapterId }] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/notes"),
    params,
  ]);

  const detail = await loadChapterSmartNoteDetail({
    chapterIdOrSlug: chapterId,
    userId,
    includeDrafts: profile.role === "admin",
  });

  if (!detail) {
    notFound();
  }

  return <ChapterSmartNotesReader data={detail} />;
}
