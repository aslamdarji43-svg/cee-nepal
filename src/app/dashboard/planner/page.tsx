import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadSmartPlannerData } from "@/lib/learning/planner";
import { SmartPlannerClient } from "@/components/learning/SmartPlannerClient";

export const metadata = {
  title: "Smart Study Planner",
  description:
    "Personalized CEE, NEB, and PRC daily & weekly schedules with automatic missed-target rollover and Study Tracker integration.",
};

export default async function SmartStudyPlannerPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/planner"
  );

  const data = await loadSmartPlannerData(userId, profile.learning_pathway);

  return <SmartPlannerClient data={data} />;
}
