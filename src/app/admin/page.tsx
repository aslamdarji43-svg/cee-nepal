import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  ShieldCheck,
  Users,
} from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";

export const metadata = {
  title: "Admin Portal",
};

export default async function AdminPage() {
  const { userId, profile } = await requireAdminProfile();
  const dataset = await loadCurriculumDataset(userId);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Server-Verified Admin Access
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-3">
            CEE Nepal Admin Portal
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Signed in as {profile.full_name} ({profile.email}).
          </p>
        </div>

        <Link
          href="/admin/curriculum"
          className="inline-flex items-center gap-2 self-start sm:self-auto rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors"
        >
          Manage Curriculum
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link
          href="/admin/curriculum"
          className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:border-blue-400 hover:shadow-md transition-all"
        >
          <BookOpen className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3 group-hover:text-[#1D4ED8]">
            Pathways &amp; Curriculum
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            {dataset.pathways.length} Pathways • {dataset.subjects.length}{" "}
            Subjects • {dataset.chapters.length} Chapters •{" "}
            {dataset.lessons.length} Lessons
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8]">
            Open Curriculum Manager
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <Link
          href="/admin/assessments"
          className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:border-blue-400 hover:shadow-md transition-all"
        >
          <ClipboardList className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3 group-hover:text-[#1D4ED8]">
            MCQ Question Bank &amp; Exams
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Create MCQ questions with KaTeX math, manage answer keys securely,
            and configure timed mock tests.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8]">
            Open Assessments Manager
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <Users className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3">
            Role Security Active
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            All curriculum mutations require server-verified admin role plus
            PostgreSQL RLS enforcement.
          </p>
        </div>
      </div>
    </div>
  );
}
