import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { CurriculumManager } from "@/components/admin/CurriculumManager";

export const metadata = {
  title: "Admin Curriculum Manager",
};

export default async function AdminCurriculumPage() {
  const { userId } = await requireAdminProfile();
  const dataset = await loadCurriculumDataset(userId, {
    includeDrafts: true,
    includeLessonContent: true,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Admin Overview
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
            Curriculum Management
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage pathways (including independent PRC modules), class levels,
            subjects, chapters, and topics.
          </p>
        </div>
      </div>

      <CurriculumManager
        isLiveDatabase={dataset.isLiveDatabase}
        hasLessonsSchema={dataset.hasLessonsSchema}
        pathways={dataset.pathways}
        levels={dataset.levels}
        subjects={dataset.subjects}
        chapters={dataset.chapters}
        topics={dataset.topics}
        lessons={dataset.lessons}
        lessonResources={dataset.lessonResources}
      />
    </div>
  );
}
