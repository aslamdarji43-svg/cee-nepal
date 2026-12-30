import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getCommunityData } from "@/lib/ecosystem/repository";
import { CommunityClient } from "@/components/ecosystem/CommunityClient";
import type { CommunityThreadCategory } from "@/types/database";

const VALID_CATS = new Set<CommunityThreadCategory>([
  "chapter_doubt",
  "subject_discussion",
  "study_partner",
  "daily_question",
]);

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; chapterId?: string }>;
}) {
  const [{ userId, profile }, resolved] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/community"),
    searchParams,
  ]);
  const data = await getCommunityData(userId);
  const matchedPathway = data.pathways.find(
    (p) => p.slug === profile.learning_pathway
  );
  const initialCategory: "all" | CommunityThreadCategory =
    resolved.category && VALID_CATS.has(resolved.category as CommunityThreadCategory)
      ? (resolved.category as CommunityThreadCategory)
      : "all";

  return (
    <CommunityClient
      currentUserId={userId}
      isAdmin={profile.role === "admin"}
      defaultPathwayId={matchedPathway?.id ?? data.pathways[0]?.id ?? null}
      initialCategory={initialCategory}
      initialChapterId={resolved.chapterId ?? "all"}
      threads={data.threads}
      pathways={data.pathways}
      subjects={data.subjects}
      chapters={data.chapters}
      partners={data.partners}
      activeRooms={data.activeRooms}
    />
  );
}
