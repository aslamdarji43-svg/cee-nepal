import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Info } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { isValidPathway, LEARNING_PATHWAYS, PATHWAY_MAP } from "@/data/pathways";

export function generateStaticParams() {
  return LEARNING_PATHWAYS.map((pathway) => ({ slug: pathway.slug }));
}

export default async function PathwayDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!isValidPathway(slug)) {
    notFound();
  }

  const pathway = PATHWAY_MAP[slug];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-12">
        <Link
          href="/pathways"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Pathways
        </Link>

        <div className="mt-6 rounded-2xl bg-white border border-slate-200 p-6 sm:p-10 shadow-sm">
          <span className="inline-flex rounded-md bg-blue-50 px-3 py-1 text-xs font-bold text-[#1D4ED8]">
            {pathway.code}
          </span>
          <h1 className="text-3xl font-extrabold text-[#0B1F3A] mt-4">
            {pathway.title}
          </h1>
          <p className="text-sm font-semibold text-blue-700 mt-1">
            {pathway.audience}
          </p>
          <p className="text-slate-600 mt-4 leading-relaxed">{pathway.summary}</p>

          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 flex items-start gap-3 text-sm text-amber-950">
            <Info className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <p>{pathway.sampleSubjectsNotice}</p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0B1F3A]">
                Key Pathway Focus
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {pathway.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#1D4ED8] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#0B1F3A]">
                Sample Topics (Preview)
              </h2>
              <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
                {pathway.sampleTopics.map((topic) => (
                  <li key={topic} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                    <span>{topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-600">
              Full subject, chapter, and lesson pages will launch in the next
              milestones.
            </p>
            <Link
              href={`/register?pathway=${pathway.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
            >
              Start with {pathway.shortTitle}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
