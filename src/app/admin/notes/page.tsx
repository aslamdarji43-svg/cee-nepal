import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadAdminSmartNotesDashboardData } from "@/lib/learning/smart-notes";
import { SmartNotesCmsClient } from "@/components/admin/SmartNotesCmsClient";

export const metadata = {
  title: "Admin Smart Notes & Visual CMS | CEE Nepal",
};

export default async function AdminSmartNotesPage() {
  await requireAdminProfile();
  const bundles = await loadAdminSmartNotesDashboardData();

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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
          Smart Notes &amp; Visual Learning CMS
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Author, map, preview, upload labelled diagrams to Supabase Storage, or import/export structured chapter JSON notes across all 32 MEC chapters.
        </p>
      </div>

      <SmartNotesCmsClient initialBundles={bundles} />
    </div>
  );
}
