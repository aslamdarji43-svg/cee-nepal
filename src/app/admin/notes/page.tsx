import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadAdminSmartNotesDashboardData } from "@/lib/learning/smart-notes";
import { loadAdminVisualStudioData } from "@/lib/learning/visual-admin";
import { AdminNotesStudioTabs } from "@/components/admin/AdminNotesStudioTabs";

export const metadata = {
  title: "Admin Visual Learning & Smart Notes CMS | CEE Nepal",
};

export default async function AdminSmartNotesPage() {
  await requireAdminProfile();
  const [bundles, visualData] = await Promise.all([
    loadAdminSmartNotesDashboardData(),
    loadAdminVisualStudioData(),
  ]);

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
          Visual Learning &amp; Smart Notes Studio
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Build, preview, verify, and publish interactive Mind Maps, Concept Postcards, Formula Sheets, Flashcards, Comparison Tables, Flowcharts, and sanitized SVG Diagrams without editing code.
        </p>
      </div>

      <AdminNotesStudioTabs bundles={bundles} visualData={visualData} />
    </div>
  );
}
