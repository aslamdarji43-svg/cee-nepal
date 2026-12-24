import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadSmartNotesHubData } from "@/lib/learning/smart-notes";
import { SmartNotesHubClient } from "@/components/notes/SmartNotesHubClient";

export const metadata = {
  title: "Smart Notes & Visual Learning | CEE Nepal",
  description:
    "Interactive MEC-aligned chapter notes, diagrams, comparison tables, flowcharts, and one-page revision sheets.",
};

export default async function SmartNotesHubPage() {
  const { userId } = await requireAuthenticatedProfile("/dashboard/notes");
  const data = await loadSmartNotesHubData(userId);

  return <SmartNotesHubClient data={data} />;
}
