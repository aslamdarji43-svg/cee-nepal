import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { loadCeeSimulatorData } from "@/lib/learning/simulator";
import { CeeSimulatorClient } from "@/components/learning/CeeSimulatorClient";

export const metadata = {
  title: "Realistic CEE Examination Simulator",
  description:
    "Full-length 200-question MECEE-BL examination simulator with official subject weights, negative marking, and percentile ranking.",
};

export default async function CeeSimulatorPage() {
  const { userId, profile } = await requireAuthenticatedProfile("/dashboard/simulator");
  const data = await loadCeeSimulatorData(
    userId,
    profile.cee_program_group ?? "group_1_mbbs"
  );
  return <CeeSimulatorClient data={data} />;
}
