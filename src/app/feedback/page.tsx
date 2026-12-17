import Link from "next/link";
import { ArrowLeft, Bug, MessageSquare } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Beta Feedback & Bug Reports",
};

export default function FeedbackPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
              Controlled Beta Program
            </p>
            <h1 className="text-3xl font-extrabold text-[#0B1F3A]">
              Feedback &amp; Bug Reporting
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thank you for helping test the CEE Nepal MVP! When reporting an
              issue or content correction, please include the details below so
              our team can reproduce and fix it quickly.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#0B1F3A] text-sm">
                <Bug className="h-4 w-4 text-[#1D4ED8]" />
                <span>What to Include in a Bug Report</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                <li>Page URL (e.g. `/dashboard/practice` or lesson link)</li>
                <li>Device &amp; browser (mobile vs desktop)</li>
                <li>Steps you took before the issue happened</li>
                <li>Any error message shown on screen</li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2">
              <div className="flex items-center gap-2 font-bold text-[#0B1F3A] text-sm">
                <MessageSquare className="h-4 w-4 text-[#1D4ED8]" />
                <span>Content &amp; Question Corrections</span>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                <li>Pathway, Subject, and Chapter name</li>
                <li>Question text or Lesson title</li>
                <li>Suggested correction or explanation note</li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs sm:text-sm text-[#0B1F3A]">
            <strong>Beta Coordinator Contact:</strong> Configure your beta
            support email or Google Form URL here before sharing invite links
            with your first student cohort.
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
