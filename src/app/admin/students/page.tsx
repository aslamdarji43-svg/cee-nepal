import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadAdminStudentsData } from "@/lib/admin/repository";
import { StudentsManager } from "@/components/admin/StudentsManager";

export const metadata = {
  title: "Admin Student Management",
};

export default async function AdminStudentsPage() {
  await requireAdminProfile();
  const payload = await loadAdminStudentsData();

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
          Student Management
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Inspect student profiles, learning progress, exam history, and manage
          account status safely.
        </p>
      </div>

      <StudentsManager
        students={payload.students}
        lessonProgress={payload.lessonProgress}
        attempts={payload.attempts}
        publishedLessonCountByPathway={payload.publishedLessonCountByPathway}
      />
    </div>
  );
}
