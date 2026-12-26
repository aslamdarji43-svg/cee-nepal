import { notFound, redirect } from "next/navigation";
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
    if (
      chapterId === "botany-cell-biology" ||
      chapterId === "01fc2b68-d1fa-4078-adca-d947cc931640"
    ) {
      redirect("/pathways/cee-mecee-bl/lessons/4ded6a5b-bbda-4f34-8778-d7bf1e871cf5");
    }
    notFound();
  }

  return <ChapterSmartNotesReader data={detail} />;
}
