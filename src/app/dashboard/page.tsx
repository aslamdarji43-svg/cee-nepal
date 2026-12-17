import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Compass,
  PlayCircle,
  ShieldAlert,
} from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getPathwayInfo } from "@/data/pathways";

export const metadata = {
  title: "Student Dashboard",
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const [{ profile }, params] = await Promise.all([
    requireAuthenticatedProfile("/dashboard"),
    searchParams,
  ]);

  const pathway = getPathwayInfo(profile.learning_pathway);
  const greeting = getGreeting();

  return (
    <div className="space-y-6">
      {params.error === "unauthorized" && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 flex items-center gap-2.5"
        >
          <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0" />
          <span>
            Access denied: Administrator permission is required to view the
            Admin Portal.
          </span>
        </div>
      )}

      {/* Welcome Section */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0B1F3A] via-[#102A4C] to-[#1D4ED8] text-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
              {greeting}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {profile.full_name}
            </h1>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/20 px-3 py-1 text-xs font-semibold text-white">
                <Compass className="h-3.5 w-3.5 text-blue-200" />
                Pathway: {pathway.title}
              </span>
              <span className="text-xs text-blue-100/90">
                {pathway.audience}
              </span>
            </div>
          </div>

          <Link
            href="/dashboard/profile"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-[#0B1F3A] hover:bg-blue-50 transition-colors shrink-0"
          >
            Manage Profile &amp; Pathway
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Dashboard Cards Grid */}
      <section
        aria-label="Student overview cards"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {/* 1. Continue learning */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <PlayCircle className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                Up Next
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Continue Learning
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              No active lesson yet. Subject and chapter lessons for{" "}
              <span className="font-semibold text-[#0B1F3A]">
                {pathway.shortTitle}
              </span>{" "}
              will appear here once content modules are enabled.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/learning"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Open My Learning
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 2. My courses */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8]">
                1 Pathway Active
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              My Courses
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Enrolled pathway:{" "}
              <span className="font-semibold text-[#0B1F3A]">
                {pathway.title}
              </span>
              . Structured subjects and chapters are scheduled for the next
              development milestone.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href={`/pathways/${pathway.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Preview Pathway Outline
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 3. Practice MCQs */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <ClipboardCheck className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                Upcoming
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Practice MCQs
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Chapter-level MCQ drills with secure grading and explanations will
              be unlocked in the MCQ practice milestone.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              View Practice Status
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 4. Test history */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <Award className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                0 Tests
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Test History
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              You have not completed any practice tests yet. Your scores and
              answer explanations will be saved here.
            </p>
          </div>
          <div className="mt-5 pt-4 border-t border-slate-100">
            <Link
              href="/dashboard/results"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
            >
              Go to Test Results
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </article>

        {/* 5. Learning progress */}
        <article className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between md:col-span-2 lg:col-span-2">
          <div>
            <div className="flex items-center justify-between">
              <div className="h-10 w-10 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
                <BarChart3 className="h-5 w-5" />
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
                Account Active
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#0B1F3A] mt-4">
              Learning Progress
            </h2>
            <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
              Your student profile and pathway are set up. As lessons and MCQ
              sets are introduced, completed chapters and accuracy trends will
              update automatically.
            </p>
          </div>
          <div className="mt-5 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Overall Pathway Completion</span>
              <span>0% (Ready to Begin)</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full w-0 rounded-full bg-[#1D4ED8]" />
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
