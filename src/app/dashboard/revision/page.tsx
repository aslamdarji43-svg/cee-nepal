import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadRevisionWorkspaceData } from "@/lib/learning/revision";
import { SmartRevisionClient } from "@/components/learning/SmartRevisionClient";

export const metadata = {
  title: "Smart Revision & Spaced Repetition",
  description:
    "D1, D3, D7, D14, and D30 spaced repetition flashcards, active recall tests, and forgotten concept tracking.",
};

export default async function SmartRevisionPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/revision"
  );

  const data = await loadRevisionWorkspaceData(userId, profile.learning_pathway);

  return <SmartRevisionClient data={data} />;
}
