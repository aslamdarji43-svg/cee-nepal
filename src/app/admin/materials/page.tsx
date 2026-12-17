import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { StudyMaterialsManager } from "@/components/admin/StudyMaterialsManager";

export const metadata = {
  title: "Admin Study Materials",
};

export default async function AdminMaterialsPage() {
  const { userId } = await requireAdminProfile();
  const dataset = await loadCurriculumDataset(userId);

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
          Study Materials &amp; PDF Notes
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Upload, organize, publish, replace, and manage PDF study materials
          across CEE, NEB Class 11 &amp; 12, and PRC pathways.
        </p>
      </div>

      <StudyMaterialsManager
        pathways={dataset.pathways}
        levels={dataset.levels}
        subjects={dataset.subjects}
        chapters={dataset.chapters}
        topics={dataset.topics}
        lessons={dataset.lessons}
        materials={dataset.lessonResources}
      />
    </div>
  );
}
