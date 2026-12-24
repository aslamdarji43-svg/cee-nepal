import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadMistakeNotebookData } from "@/lib/learning/mistakes";
import { MistakeNotebookClient } from "@/components/learning/MistakeNotebookClient";

export const metadata = {
  title: "Personal Mistake Notebook",
  description:
    "Automatically capture missed CEE, NEB, and PRC MCQs, categorize errors, and practice until mastery.",
};

export default async function MistakeNotebookPage() {
  const { userId, profile } = await requireAuthenticatedProfile(
    "/dashboard/mistakes"
  );

  const data = await loadMistakeNotebookData(userId, profile.learning_pathway);

  return <MistakeNotebookClient data={data} />;
}
