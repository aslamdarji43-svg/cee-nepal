import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadMecMicroSyllabusExplorer } from "@/lib/learning/mec-audit";
import { MecSyllabusAuditClient } from "@/components/admin/MecSyllabusAuditClient";

export const metadata = {
  title: "Admin MEC Syllabus Audit & Blueprint | CEE Nepal",
};

export default async function AdminSyllabusPage() {
  await requireAdminProfile();
  const data = await loadMecMicroSyllabusExplorer({ includeAdminAudit: true });

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Overview
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
          MEC Syllabus Audit, Blueprint Weightage &amp; Question Governance
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect official MEC 200-question chapter allocations, audit zero-question micro-concepts, resolve organizational MAT nodes, and archive exact text duplicates.
        </p>
      </div>

      <MecSyllabusAuditClient data={data} />
    </div>
  );
}
