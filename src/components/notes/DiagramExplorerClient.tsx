"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  Microscope,
  Search,
  Target,
  XCircle,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";
import {
  BuiltinSvgDiagram,
  UploadedDiagramViewer,
} from "@/components/notes/SvgDiagramRegistry";
import { ReportContentErrorButton } from "@/components/ui/ReportContentErrorButton";
import type {
  DiagramHotspot,
  KnowledgeCheckBlock,
  MecSection,
  SvgDiagramKey,
} from "@/types/smart-notes";

export interface DiagramExplorerItem {
  id: string;
  title: string;
  caption?: string;
  diagramKey?: SvgDiagramKey;
  imageUrl?: string;
  hotspots?: DiagramHotspot[];
  sourceLabel?: string;
  lessonSlug?: string;
  mecSection: MecSection;
  chapterSlug: string;
  chapterTitle: string;
  topicTitle: string;
  relatedCheck: KnowledgeCheckBlock | null;
}

const SECTION_LABELS: Record<MecSection | "all", string> = {
  all: "All Subjects",
  physics: "Physics",
  chemistry: "Chemistry",
  botany: "Botany",
  zoology: "Zoology",
  mat: "MAT",
};

export function DiagramExplorerClient({
  items,
}: {
  items: DiagramExplorerItem[];
}) {
  const [sectionFilter, setSectionFilter] = useState<MecSection | "all">("all");
  const [query, setQuery] = useState("");
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (sectionFilter !== "all" && item.mecSection !== sectionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.chapterTitle.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        (item.caption ?? "").toLowerCase().includes(q)
      );
    });
  }, [items, sectionFilter, query]);

  return (
    <div className="space-y-6">
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <Microscope className="h-3.5 w-3.5" />
              Interactive Diagram Learning Studio
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Explore {items.length} Clickable, Labelled CEE Diagrams
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Click numbered structure labels for high-yield explanations, toggle{" "}
              <strong>Hide Labels</strong> to self-test before exams, zoom up to{" "}
              <strong>2.5×</strong>, and solve each diagram&apos;s connected concept check.
            </p>
          </div>
          <Link
            href="/dashboard/notes"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2 text-xs font-semibold text-white shrink-0 w-fit"
          >
            <BookOpen className="h-4 w-4 text-emerald-300" />
            Explore Smart Notes
          </Link>
        </div>
      </section>

      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap gap-2">
          {(["all", "physics", "chemistry", "botany", "zoology", "mat"] as const).map(
            (sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
                  sectionFilter === sec
                    ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                    : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-[#EAE7DF] dark:hover:bg-slate-700"
                }`}
              >
                {SECTION_LABELS[sec]}
              </button>
            )
          )}
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search diagrams (e.g. nephron, heart, projectile, Wheatstone, chloroplast, SN1, Bohr)..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-8 text-center text-sm text-slate-500">
          No interactive diagrams matched your current search or subject filter.
        </div>
      ) : (
        <div className="space-y-6">
          {filtered.map((item) => {
            const check = item.relatedCheck;
            const picked = check ? answers[item.id] : undefined;
            const isCorrect =
              check && picked !== undefined ? picked === check.correctIndex : null;

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#1D4ED8] dark:text-cyan-300">
                        {SECTION_LABELS[item.mecSection]}
                      </span>
                      <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {item.chapterTitle} • {item.topicTitle}
                      </span>
                    </div>
                    <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                      {item.title}
                    </h2>
                    {item.caption && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {item.caption}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.sourceLabel && (
                      <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                        {item.sourceLabel}
                      </span>
                    )}
                    <ReportContentErrorButton
                      resourceLabel={`Diagram: ${item.title}`}
                      contextRef={`diagram:${item.diagramKey ?? item.id}:${item.chapterSlug}`}
                    />
                    {item.lessonSlug && (
                      <Link
                        href={`/pathways/cee-mecee-bl/lessons/${item.lessonSlug}`}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        Open Lesson
                      </Link>
                    )}
                    <Link
                      href={`/dashboard/notes/${item.chapterSlug}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90"
                    >
                      Chapter Smart Notes
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  <div className={check ? "lg:col-span-7" : "lg:col-span-12"}>
                    {item.imageUrl ? (
                      <UploadedDiagramViewer
                        title={item.title}
                        imageUrl={item.imageUrl}
                        hotspots={item.hotspots}
                      />
                    ) : item.diagramKey ? (
                      <BuiltinSvgDiagram diagramKey={item.diagramKey} />
                    ) : null}
                  </div>

                  {check && (
                    <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                          <Eye className="h-3.5 w-3.5" />
                          Connected Diagram Concept Check
                        </span>
                        <Link
                          href="/dashboard/practice"
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#1D4ED8]"
                        >
                          <Target className="h-3 w-3" />
                          Chapter Quiz
                        </Link>
                      </div>

                      <div className="text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-white leading-relaxed">
                        <MathText text={check.prompt} />
                      </div>

                      <div className="space-y-2">
                        {check.options.map((opt, oIdx) => {
                          const selected = picked === oIdx;
                          const rightOpt = oIdx === check.correctIndex;
                          const answered = picked !== undefined;
                          return (
                            <button
                              key={`${item.id}-opt-${oIdx}`}
                              type="button"
                              onClick={() =>
                                setAnswers((prev) => ({
                                  ...prev,
                                  [item.id]: oIdx,
                                }))
                              }
                              className={`w-full text-left rounded-xl border px-3 py-2 text-xs transition-colors flex items-start gap-2 ${
                                answered
                                  ? rightOpt
                                    ? "border-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-900 dark:text-emerald-200"
                                    : selected
                                      ? "border-rose-400 bg-rose-50 dark:bg-rose-950/50 text-rose-900 dark:text-rose-200"
                                      : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300"
                                  : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-blue-400"
                              }`}
                            >
                              <span className="font-extrabold shrink-0">
                                {String.fromCharCode(65 + oIdx)}.
                              </span>
                              <MathText text={opt} />
                            </button>
                          );
                        })}
                      </div>

                      {picked !== undefined && (
                        <div
                          className={`rounded-xl border p-3 text-xs space-y-1 ${
                            isCorrect
                              ? "border-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200"
                              : "border-amber-200 bg-amber-50/70 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200"
                          }`}
                        >
                          <p className="font-extrabold flex items-center gap-1.5">
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                Correct!
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5 text-rose-600" />
                                Review Label &amp; Explanation
                              </>
                            )}
                          </p>
                          <div className="leading-relaxed">
                            <MathText text={check.explanation} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
