import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getCommunityData } from "@/lib/ecosystem/repository";
import { CommunityClient } from "@/components/ecosystem/CommunityClient";

export default async function CommunityPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/community"
  );
  const data = await getCommunityData(userId);
  const matchedPathway = data.pathways.find(
    (p) => p.slug === profile.learning_pathway
  );

  return (
    <CommunityClient
      currentUserId={userId}
      isAdmin={profile.role === "admin"}
      defaultPathwayId={matchedPathway?.id ?? data.pathways[0]?.id ?? null}
      threads={data.threads}
      pathways={data.pathways}
      subjects={data.subjects}
    />
  );
}
