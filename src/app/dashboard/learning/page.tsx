import Link from "next/link";
import { ArrowRight, BookOpen, Info } from "lucide-react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getPathwayInfo } from "@/data/pathways";

export const metadata = {
  title: "My Learning",
};

export default async function MyLearningPage() {
  const { profile } = await requireAuthenticatedProfile("/dashboard/learning");
  const pathway = getPathwayInfo(profile.learning_pathway);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
          My Learning
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] mt-1">
          {pathway.title}
        </h1>
        <p className="text-sm text-slate-600 mt-1">{pathway.audience}</p>
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center max-w-2xl space-y-4 shadow-sm">
        <div className="mx-auto h-12 w-12 rounded-2xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-[#0B1F3A]">
          Subject &amp; Chapter Modules Coming Next
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Your active pathway is saved as{" "}
          <span className="font-semibold text-[#0B1F3A]">{pathway.title}</span>.
          Subject, chapter, and lesson pages are planned for the upcoming
          content milestone.
        </p>
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600 flex items-center justify-center gap-2">
          <Info className="h-4 w-4 text-[#1D4ED8] shrink-0" />
          <span>{pathway.sampleSubjectsNotice}</span>
        </div>
        <div className="pt-2 flex flex-wrap justify-center gap-3">
          <Link
            href={`/pathways/${pathway.slug}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            View Pathway Preview
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/dashboard/profile"
            className="inline-flex items-center rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Switch Pathway
          </Link>
        </div>
      </div>
    </div>
  );
}
