import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadMecMicroSyllabusExplorer } from "@/lib/learning/mec-audit";
import { MecSyllabusExplorerClient } from "@/components/learning/MecSyllabusExplorerClient";

export const metadata = {
  title: "MEC Micro-Syllabus & Weightage | CEE Nepal",
};

export default async function MecSyllabusExplorerPage() {
  const { userId } = await requireAuthenticatedProfile("/dashboard/syllabus");
  const data = await loadMecMicroSyllabusExplorer({
    userId,
    includeAdminAudit: false,
  });

  return <MecSyllabusExplorerClient data={data} />;
}
