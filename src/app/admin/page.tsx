import Link from "next/link";
import {
  Activity,
  ArrowRight,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FileWarning,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadAdminOverviewData } from "@/lib/admin/repository";
import { MathText } from "@/components/math/MathText";

export const metadata = {
  title: "Admin Dashboard",
};

export default async function AdminPage() {
  const { profile } = await requireAdminProfile();
  const overview = await loadAdminOverviewData();

  const totalDrafts =
    overview.draftCounts.pathways +
    overview.draftCounts.subjects +
    overview.draftCounts.chapters +
    overview.draftCounts.topics +
    overview.draftCounts.lessons +
    overview.draftCounts.materials +
    overview.draftCounts.questions +
    overview.draftCounts.exams;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-950/60 border border-amber-400/40 px-3 py-1 text-xs font-bold text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Server-Verified Admin Portal
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight mt-3">
            CEE Nepal Administration
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Signed in as {profile.full_name} ({profile.email}). Live metrics
            reflect persisted database records.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/materials"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors"
          >
            Study Materials
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/assessments"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
          >
            Question Bank &amp; Exams
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/syllabus"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-300 transition-colors"
          >
            MEC Syllabus Audit
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/notes"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-300 transition-colors"
          >
            Smart Notes CMS
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/support"
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-rose-400 transition-colors"
          >
            Support &amp; Bug Queue
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/testimonials"
            className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-400 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-300 transition-colors"
          >
            Student Reviews
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/admin/curriculum"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors"
          >
            Curriculum
          </Link>
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
          >
            Students
          </Link>
          <Link
            href="/admin/analytics"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/10 transition-colors"
          >
            Analytics
          </Link>
        </div>
      </section>

      {/* Overview Cards (Real Database Metrics) */}
      <section
        aria-label="Admin overview metrics"
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-4"
      >
        <Link
          href="/admin/materials"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <FileText className="h-5 w-5 text-[#1B6B52] dark:text-emerald-400" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalMaterials}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Uploaded Materials
          </p>
        </Link>

        <Link
          href="/admin/assessments"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <HelpCircle className="h-5 w-5 text-[#0F294A] dark:text-slate-300" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalQuestions}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Total MCQs
          </p>
        </Link>

        <Link
          href="/admin/assessments"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <ShieldCheck className="h-5 w-5 text-[#1B6B52] dark:text-emerald-400" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalCeeVerifiedMcqs || overview.totalPublishedQuestions}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Verified CEE MCQs ({overview.totalPublishedQuestions} Total Published)
          </p>
        </Link>

        <Link
          href="/admin/assessments"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <FileWarning className="h-5 w-5 text-amber-600 dark:text-amber-400" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalDraftQuestions}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Draft Questions
          </p>
        </Link>

        <Link
          href="/admin/assessments"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <ShieldAlert className="h-5 w-5 text-rose-600 dark:text-rose-400" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalUnverifiedQuestions}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Unverified Questions
          </p>
        </Link>

        <Link
          href="/admin/students"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <Users className="h-5 w-5 text-[#0F294A] dark:text-slate-300" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalStudents}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Registered Students
          </p>
        </Link>

        <Link
          href="/admin/assessments"
          className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5 hover:border-[#1B6B52] transition-colors"
        >
          <ClipboardList className="h-5 w-5 text-[#0F294A] dark:text-slate-300" />
          <p className="text-2xl font-bold text-[#0F294A] dark:text-white mt-3 tabular-nums">
            {overview.totalExams}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Examinations
          </p>
        </Link>

        <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-5">
          <ClipboardCheck className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-3 tabular-nums">
            {overview.totalAttempts}
          </p>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-0.5">
            Exam Attempts &bull; {overview.totalPublishedLessons} Pub Lessons &bull; {overview.totalSmartNotes} Notes
          </p>
        </div>
      </section>

      {/* Main Dashboard Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Uploaded Materials */}
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Recent Uploaded Materials
            </h2>
            <Link
              href="/admin/materials"
              className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
            >
              Manage Materials
            </Link>
          </div>
          {overview.recentUploads.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No PDF study materials uploaded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {overview.recentUploads.map((mat) => (
                <div
                  key={mat.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                      {mat.title}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 truncate">
                      {mat.file_name} •{" "}
                      {new Date(mat.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold shrink-0 ${
                      mat.is_published
                        ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                        : "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300"
                    }`}
                  >
                    {mat.is_published ? "Published" : "Draft"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Student Registrations */}
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Recent Student Registrations
            </h2>
            <Link
              href="/admin/students"
              className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
            >
              Manage All
            </Link>
          </div>
          {overview.recentStudents.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No student registrations found yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {overview.recentStudents.map((student) => (
                <div
                  key={student.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                      {student.full_name}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 truncate">{student.email}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-semibold text-[#1D4ED8] dark:text-cyan-300">
                      {student.learning_pathway}
                    </span>
                    <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                      {new Date(student.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent Examination Attempts */}
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Recent Examination Attempts
            </h2>
            <Link
              href="/admin/assessments"
              className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
            >
              View Exams
            </Link>
          </div>
          {overview.recentAttempts.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No examination attempts recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {overview.recentAttempts.map((att) => (
                <div
                  key={att.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                      {att.title}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">
                      Status: {att.status} •{" "}
                      {new Date(att.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right shrink-0 font-bold text-[#0B1F3A] dark:text-white">
                    {att.status === "in_progress"
                      ? "Active"
                      : `${att.marks_obtained}/${att.max_marks}`}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recently Added Questions */}
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              Recently Added Questions
            </h2>
            <Link
              href="/admin/assessments"
              className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
            >
              Question Bank
            </Link>
          </div>
          {overview.recentQuestions.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
              No questions added yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {overview.recentQuestions.map((q) => (
                <div key={q.id} className="py-2.5 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="capitalize font-semibold text-[#1D4ED8] dark:text-cyan-300">
                      {q.difficulty}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        q.is_published
                          ? "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300"
                          : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {q.is_published ? "Published" : "Draft"}
                    </span>
                  </div>
                  <div className="text-slate-700 dark:text-slate-200 line-clamp-2">
                    <MathText text={q.question_text} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Draft Content Awaiting Publication */}
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <FileWarning className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Draft Content Awaiting Publication ({totalDrafts})
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <Link
              href="/admin/curriculum"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.pathways}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Pathways</p>
            </Link>
            <Link
              href="/admin/curriculum"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.subjects}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Subjects</p>
            </Link>
            <Link
              href="/admin/curriculum"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.chapters + overview.draftCounts.topics}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Chapters/Topics</p>
            </Link>
            <Link
              href="/admin/curriculum"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.lessons}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Lessons</p>
            </Link>
            <Link
              href="/admin/assessments"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300 col-span-2"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.questions}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Draft Questions</p>
            </Link>
            <Link
              href="/admin/assessments"
              className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 hover:border-blue-300 col-span-2"
            >
              <p className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
                {overview.draftCounts.exams}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Draft Examinations</p>
            </Link>
          </div>
        </section>
      </div>

      {/* Recent Administrator Activities */}
      <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            Recent Administrator Activity Logs ({overview.recentLogs.length})
          </h2>
        </div>

        {overview.recentLogs.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
            No administrative actions logged yet (apply Migration 0005 in
            Supabase to enable audit logging).
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {overview.recentLogs.map((log) => (
              <div
                key={log.id}
                className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 font-mono font-bold text-[#1D4ED8] dark:text-cyan-300">
                      {log.action}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 capitalize">
                      {log.resource_type}
                    </span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 font-medium">{log.summary}</p>
                </div>
                <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">
                  {new Date(log.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
