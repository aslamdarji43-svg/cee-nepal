import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadAdaptiveWorkspaceData } from "@/lib/learning/adaptive";
import { AdaptiveLearningClient } from "@/components/learning/AdaptiveLearningClient";

export const metadata = {
  title: "AI Adaptive Learning",
  description:
    "AI-powered knowledge gap diagnostics, automatic difficulty calibration, and personalized CEE improvement plans.",
};

export default async function AdaptiveLearningPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/adaptive"
  );

  const data = await loadAdaptiveWorkspaceData(userId, profile.learning_pathway);

  return <AdaptiveLearningClient data={data} />;
}
