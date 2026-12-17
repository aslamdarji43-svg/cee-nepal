import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  ClipboardCheck,
  ShieldCheck,
  Users,
} from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { loadAdminPlatformAnalytics } from "@/lib/analytics/admin";

export const metadata = {
  title: "Admin Platform Analytics",
};

export default async function AdminAnalyticsPage() {
  await requireAdminProfile();
  const analytics = await loadAdminPlatformAnalytics();

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Dashboard
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-2">
          Platform Analytics
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Aggregated, privacy-safe statistics calculated from verified platform
          records.
        </p>
      </div>

      <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-start gap-2.5 text-xs text-[#0B1F3A]">
        <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
        <p>
          <strong>Privacy Safeguard:</strong> All figures on this page are
          anonymous server-side aggregates. Individual student names, emails,
          and personal answer sheets are excluded.
        </p>
      </div>

      {/* Overview Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <Users className="h-5 w-5 text-[#1D4ED8]" />
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-3">
            {analytics.totalStudents}
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Total Students
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <Activity className="h-5 w-5 text-emerald-600" />
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-3">
            {analytics.activeStudentsLast7Days}
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Active Students (7 Days)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <Activity className="h-5 w-5 text-[#1D4ED8]" />
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-3">
            {analytics.activeStudentsLast30Days}
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Active Students (30 Days)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <ClipboardCheck className="h-5 w-5 text-[#1D4ED8]" />
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-3">
            {analytics.totalAttempts}
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Exam Attempts ({analytics.completedAttempts} completed)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <BarChart3 className="h-5 w-5 text-[#1D4ED8]" />
          <p className="text-2xl font-extrabold text-[#1D4ED8] mt-3">
            {analytics.averageScorePercent}%
          </p>
          <p className="text-xs font-semibold text-slate-600 mt-0.5">
            Average Exam Score
          </p>
        </div>
      </section>

      {/* Most Attempted Exams & Subjects */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Most Attempted Examinations
          </h2>
          {analytics.mostAttemptedExams.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No examination attempts recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {analytics.mostAttemptedExams.map((exam) => (
                <div
                  key={exam.examId}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <p className="font-bold text-[#0B1F3A]">{exam.title}</p>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-[#1D4ED8]">
                      {exam.attemptsCount}{" "}
                      {exam.attemptsCount === 1 ? "attempt" : "attempts"}
                    </p>
                    <p className="text-slate-500">
                      Avg score: {exam.averageScorePercent}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-[#0B1F3A]">
            Most Attempted Subjects
          </h2>
          {analytics.mostAttemptedSubjects.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No subject answers recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {analytics.mostAttemptedSubjects.map((sub) => (
                <div
                  key={sub.subjectId}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-[#0B1F3A]">{sub.title}</p>
                    <p className="text-slate-500">{sub.pathwayTitle}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-extrabold text-[#1D4ED8]">
                      {sub.questionsAnswered} Qs answered
                    </p>
                    <p className="text-slate-500">
                      Avg accuracy: {sub.averageAccuracyPercent}%
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
