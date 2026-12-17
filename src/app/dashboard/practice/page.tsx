import Link from "next/link";
import { ClipboardCheck, ShieldCheck } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";

export const metadata = {
  title: "Practice MCQs",
};

export default async function PracticePage() {
  await requireAuthenticatedProfile("/dashboard/practice");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          Practice
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
          MCQ Practice Center
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Chapter-wise MCQ drills with secure server-side grading.
        </p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center max-w-2xl space-y-4 shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
          <ClipboardCheck className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          MCQ Practice Launches in a Later Milestone
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          To keep exam answers secure before submission, MCQ grading and
          post-test explanations will be built alongside the content and
          question database tables.
        </p>
        <div className="rounded-xl bg-blue-50 border border-blue-200 p-3 text-xs text-[#0B1F3A] flex items-center justify-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#1D4ED8] shrink-0" />
          <span>Answers will always be verified server-side upon submission.</span>
        </div>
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
