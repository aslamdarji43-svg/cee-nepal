import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { LEARNING_PATHWAYS } from "@/data/pathways";

export const metadata = {
  title: "Learning Pathways",
  description:
    "Explore CEE / MECEE-BL, NEB Class 11 & 12 PCB, and PRC learning pathways on CEE Nepal.",
};

export default function PathwaysPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
            CEE Nepal Tracks
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0B1F3A] mt-2">
            Choose the Pathway Built for Your Exam
          </h1>
          <p className="text-slate-600 mt-3 leading-relaxed">
            Each pathway keeps subjects, chapters, and practice sessions
            organized separately so students never mix tracks.
          </p>
        </div>

        <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 flex items-start gap-3 text-sm text-[#0B1F3A]">
          <Info className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
          <p>
            <strong>Sample Content Notice:</strong> The topic previews listed
            below are clearly labelled sample placeholders until verified
            official CEE, NEB, and PRC syllabus modules are added in later
            milestones.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {LEARNING_PATHWAYS.map((pathway) => (
            <div
              key={pathway.id}
              className="flex flex-col rounded-2xl bg-white border border-slate-200 p-6 shadow-sm"
            >
              <span className="inline-flex w-fit rounded-md bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                {pathway.code}
              </span>
              <h2 className="text-xl font-bold text-[#0B1F3A] mt-4">
                {pathway.title}
              </h2>
              <p className="text-xs font-semibold text-blue-700 mt-1">
                {pathway.audience}
              </p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                {pathway.summary}
              </p>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Sample Topics Preview
                </p>
                <ul className="space-y-2 text-sm text-slate-700">
                  {pathway.sampleTopics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
                <Link
                  href={`/pathways/${pathway.slug}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-50 transition-colors"
                >
                  Details
                </Link>
                <Link
                  href={`/register?pathway=${pathway.id}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1D4ED8] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
                >
                  Select Track
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
