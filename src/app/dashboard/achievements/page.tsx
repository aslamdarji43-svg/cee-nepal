import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getStudentAchievementsData } from "@/lib/ecosystem/repository";
import { AchievementsClient } from "@/components/ecosystem/AchievementsClient";

export default async function AchievementsPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/achievements"
  );
  const data = await getStudentAchievementsData(userId);

  return (
    <AchievementsClient
      definitions={data.definitions}
      unlocked={data.unlocked}
      totalPoints={data.totalPoints}
      initialShowcased={profile.showcased_badge_slugs ?? []}
      metrics={data.metrics}
    />
  );
}
