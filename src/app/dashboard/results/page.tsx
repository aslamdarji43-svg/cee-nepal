import Link from "next/link";
import { Award } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";

export const metadata = {
  title: "Test Results",
};

export default async function TestResultsPage() {
  await requireAuthenticatedProfile("/dashboard/results");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          Test Results
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
          Test History &amp; Explanations
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Review your completed practice attempts and score breakdowns.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center max-w-2xl space-y-4 shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
          <Award className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          No Test Results Yet
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Once you complete MCQ practice tests in future milestones, your scores,
          accuracy history, and detailed question explanations will appear here.
        </p>
        <div className="pt-2">
          <Link
            href="/dashboard"
            className="inline-flex items-center rounded-xl bg-[#0B1F3A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#123058]"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
