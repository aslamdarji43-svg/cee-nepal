import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getStudyTrackerData } from "@/lib/ecosystem/repository";
import { StudyTrackerClient } from "@/components/ecosystem/StudyTrackerClient";

export default async function StudyTrackerPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/study-tracker"
  );
  const data = await getStudyTrackerData(userId);
  const matchedPathway = data.pathways.find(
    (p) => p.slug === profile.learning_pathway
  );

  return (
    <StudyTrackerClient
      defaultPathwayId={matchedPathway?.id ?? data.pathways[0]?.id ?? null}
      sessions={data.sessions}
      goals={data.goals}
      streaks={data.streaks}
      pathways={data.pathways}
      subjects={data.subjects}
    />
  );
}
