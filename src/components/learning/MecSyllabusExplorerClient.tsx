"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Compass,
  PlayCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import type { CeeSectionKey } from "@/lib/learning/engines";
import type {
  ChapterCoverageSummary,
  MecMicroSyllabusExplorerData,
  TopicTreeNode,
} from "@/lib/learning/mec-audit";

export function MecSyllabusExplorerClient({
  data,
}: {
  data: MecMicroSyllabusExplorerData;
}) {
  const [activeSection, setActiveSection] = useState<CeeSectionKey>("zoology");
  const [query, setQuery] = useState("");
  const [coverageFilter, setCoverageFilter] = useState<
    "all" | "has_questions" | "zero_questions"
  >("all");
  const [expandedChapters, setExpandedChapters] = useState<
    Record<string, boolean>
  >({});
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>(
    {}
  );

  const normalizedQuery = query.trim().toLowerCase();

  function toggleChapter(id: string) {
    setExpandedChapters((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function toggleTopic(id: string) {
    setExpandedTopics((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  const activeSectionData = useMemo(
    () =>
      data.sections.find((s) => s.section === activeSection) ??
      data.sections[0] ??
      null,
    [data.sections, activeSection]
  );

  const filteredChapters = useMemo(() => {
    const baseChapters = normalizedQuery
      ? data.sections.flatMap((sec) => sec.chapters)
      : activeSectionData?.chapters ?? [];

    return baseChapters
      .map((chap) => {
        const chapTitleMatch =
          !normalizedQuery ||
          chap.title.toLowerCase().includes(normalizedQuery);

        const filteredTopics: TopicTreeNode[] = chap.topics
          .map((topic) => {
            const topicMatch =
              chapTitleMatch ||
              topic.title.toLowerCase().includes(normalizedQuery);

            const filteredSubtopics = topic.subtopics
              .map((st) => {
                const stMatch =
                  topicMatch ||
                  st.title.toLowerCase().includes(normalizedQuery);

                const filteredMcs = st.microConcepts.filter((mc) => {
                  const textMatch =
                    stMatch ||
                    mc.title.toLowerCase().includes(normalizedQuery) ||
                    mc.keywords.some((kw) =>
                      kw.toLowerCase().includes(normalizedQuery)
                    );
                  if (!textMatch) return false;
                  if (coverageFilter === "has_questions") {
                    return mc.approvedQuestions > 0;
                  }
                  if (coverageFilter === "zero_questions") {
                    return mc.approvedQuestions === 0;
                  }
                  return true;
                });

                if (filteredMcs.length === 0) return null;
                return { ...st, microConcepts: filteredMcs };
              })
              .filter((st): st is NonNullable<typeof st> => st !== null);

            if (filteredSubtopics.length === 0) return null;
            return { ...topic, subtopics: filteredSubtopics };
          })
          .filter((t): t is NonNullable<typeof t> => t !== null);

        if (filteredTopics.length === 0 && !chapTitleMatch) return null;
        if (filteredTopics.length === 0 && coverageFilter !== "all") return null;
        return { ...chap, topics: filteredTopics };
      })
      .filter((c): c is ChapterCoverageSummary => c !== null);
  }, [data.sections, activeSectionData, normalizedQuery, coverageFilter]);

  return (
    <div className="space-y-6">
      {/* Top MEC Blueprint Header */}
      <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-blue-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              MEC Bachelor Level CEE Syllabus (2020 • 3rd Rev. Apr 28, 2026)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Complete MECEE-BL Micro-Syllabus &amp; Chapter Weightage
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 leading-relaxed">
              Every chapter, topic, subtopic, and individual micro-concept is mapped directly to the live MCQ bank. Official exam rules: 200 Single Best Response MCQs • 180 minutes • +1 / -0.25 • 50th percentile pass • 50% Recall / 30% Understanding / 20% Application.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/dashboard/simulator"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-blue-500 px-4 py-2.5 text-xs font-bold text-white"
            >
              <Target className="h-4 w-4" />
              Official 200-Q Mock Simulator
            </Link>
            <Link
              href="/dashboard/practice"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2.5 text-xs font-bold text-white"
            >
              <PlayCircle className="h-4 w-4" />
              Custom Practice Modes
            </Link>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="rounded-xl bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-semibold text-blue-200">
              Official Weightage
            </p>
            <p className="text-xl font-extrabold">
              {data.audit.blueprintTotalWeight} MCQs
            </p>
            <p className="text-[11px] text-blue-100/80">
              {data.audit.chaptersCount} MEC chapters
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-semibold text-blue-200">
              Topics / Subtopics
            </p>
            <p className="text-xl font-extrabold">
              {data.audit.topicsCount} / {data.audit.subtopicsCount}
            </p>
            <p className="text-[11px] text-blue-100/80">Hierarchical nodes</p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-semibold text-blue-200">
              Micro-Concepts
            </p>
            <p className="text-xl font-extrabold">
              {data.audit.microConceptsCount}
            </p>
            <p className="text-[11px] text-blue-100/80">
              {data.audit.coveredMicroConceptsCount} have live MCQs
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-semibold text-blue-200">
              Verified CEE Pool
            </p>
            <p className="text-xl font-extrabold">
              {data.audit.approvedEligibleQuestions}
            </p>
            <p className="text-[11px] text-blue-100/80">
              Mock-ready questions
            </p>
          </div>
          <div className="rounded-xl bg-white/10 border border-white/15 p-3">
            <p className="text-[11px] font-semibold text-blue-200">
              PYQ &amp; Numericals
            </p>
            <p className="text-xl font-extrabold">
              {data.audit.pyqQuestions} / {data.audit.numericalQuestions}
            </p>
            <p className="text-[11px] text-blue-100/80">
              Past paper &amp; numericals
            </p>
          </div>
        </div>
      </section>

      {/* Search & Coverage Filter Bar */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any MEC chapter, topic, subtopic, or micro-concept (e.g., Krebs cycle, nephron, SN1, Bragg)..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-10 pr-4 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {[
            { id: "all", label: "All Concepts" },
            { id: "has_questions", label: "With MCQs Only" },
            { id: "zero_questions", label: "Uncovered Gaps (0 Qs)" },
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() =>
                setCoverageFilter(
                  pill.id as "all" | "has_questions" | "zero_questions"
                )
              }
              className={`rounded-xl px-3 py-2 font-bold transition-colors ${
                coverageFilter === pill.id
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
              }`}
            >
              {pill.label}
            </button>
          ))}
        </div>
      </section>

      {/* 5 Official Subject Section Tabs */}
      {!normalizedQuery && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {data.sections.map((sec) => {
            const active = sec.section === activeSection;
            return (
              <button
                key={sec.section}
                type="button"
                onClick={() => setActiveSection(sec.section)}
                className={`rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/30 shadow-sm"
                    : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[#0B1F3A] dark:text-white">
                    {sec.section === "mat" ? "MAT" : sec.label}
                  </span>
                  <span className="rounded-md bg-[#1D4ED8]/10 px-2 py-0.5 text-[11px] font-extrabold text-[#1D4ED8] dark:text-blue-300">
                    {sec.requiredWeight} Qs
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {sec.chapters.length} chapters • {sec.approvedEligibleCount} MCQs
                </p>
              </button>
            );
          })}
        </div>
      )}

      {/* Honest MAT Notice when MAT or Search matches MAT */}
      {(activeSection === "mat" || normalizedQuery) && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/20 px-4 py-3 text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2.5">
          <Compass className="h-4 w-4 text-[#1D4ED8] shrink-0 mt-0.5" />
          <p>
            <strong>Transparency Note:</strong> In the official MEC PDF, Mental Agility Test specifies the exact 4 category allocations (Verbal 5, Numerical 5, Logical Sequencing 5, Spatial/Abstract 5 = 20 Qs). Its granular drill subtopics are tagged as{" "}
            <span className="font-bold text-amber-700 dark:text-amber-300">
              Organizational Breakdown
            </span>{" "}
            until MEC publishes finer subtopic bullets.
          </p>
        </div>
      )}

      {/* Chapter -> Topic -> Subtopic -> Micro-concept Tree */}
      {filteredChapters.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500">
          No syllabus chapters or micro-concepts match &ldquo;{query}&rdquo; with the selected filter.
        </div>
      ) : (
        <div className="space-y-4">
          {filteredChapters.map((chap) => {
            const isOpen =
              normalizedQuery.length > 0 || Boolean(expandedChapters[chap.id]);
            const mcTotalInChapter = chap.topics.reduce(
              (acc, t) =>
                acc +
                t.subtopics.reduce(
                  (stAcc, st) => stAcc + st.microConcepts.length,
                  0
                ),
              0
            );

            return (
              <article
                key={chap.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/40">
                  <button
                    type="button"
                    onClick={() => toggleChapter(chap.id)}
                    className="flex items-start gap-2.5 text-left flex-1 min-w-[240px]"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-5 w-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                    ) : (
                      <ChevronRight className="h-5 w-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                          {chap.title}
                        </h2>
                        <span className="rounded-full bg-blue-50 dark:bg-blue-950 px-2.5 py-0.5 text-[11px] font-extrabold text-[#1D4ED8] dark:text-blue-300">
                          MEC Weight: {chap.mecWeight} Qs
                        </span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            chap.readyForOfficialMock
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {chap.approvedEligibleCount} verified MCQs
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {chap.topics.length} topics • {mcTotalInChapter} micro-concepts
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/notes/${chap.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Smart Notes
                    </Link>
                    <Link
                      href={`/dashboard/practice?preset=chapterwise&chapterId=${chap.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-3.5 py-2 text-xs font-bold text-white"
                    >
                      <PlayCircle className="h-3.5 w-3.5" />
                      Practice Chapter ({chap.approvedEligibleCount})
                    </Link>
                    <Link
                      href={`/pathways/cee-mecee-bl/subjects/${chap.subjectId}`}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
                    >
                      Lessons
                    </Link>
                  </div>
                </div>

                {isOpen && (
                  <div className="p-4 sm:p-5 space-y-3 border-t border-slate-100 dark:border-slate-800">
                    {chap.topics.map((topic) => {
                      const topicOpen =
                        normalizedQuery.length > 0 ||
                        expandedTopics[topic.id] !== false;

                      return (
                        <div
                          key={topic.id}
                          className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => toggleTopic(topic.id)}
                            className="w-full px-4 py-2.5 bg-white dark:bg-slate-900 flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          >
                            <div className="flex items-center gap-2">
                              {topicOpen ? (
                                <ChevronDown className="h-4 w-4 text-[#1D4ED8]" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-slate-400" />
                              )}
                              <span className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                                {topic.title}
                              </span>
                            </div>
                            <span className="text-xs font-semibold text-slate-500">
                              {topic.approvedQuestions} MCQs
                            </span>
                          </button>

                          {topicOpen && (
                            <div className="bg-slate-50/50 dark:bg-slate-950/30 px-4 py-3 space-y-3 border-t border-slate-100 dark:border-slate-800">
                              {topic.subtopics.map((subtopic) => (
                                <div key={subtopic.id} className="space-y-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                                      <Sparkles className="h-3 w-3 text-[#1D4ED8]" />
                                      {subtopic.title}
                                      {!subtopic.isOfficialMec && (
                                        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                                          Organizational
                                        </span>
                                      )}
                                    </p>
                                    <span className="text-[11px] font-semibold text-slate-500">
                                      {subtopic.approvedQuestions} MCQs
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {subtopic.microConcepts.map((mc) => (
                                      <div
                                        key={mc.id}
                                        className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-3"
                                      >
                                        <div className="min-w-0 space-y-1">
                                          <p className="text-xs font-bold text-[#0B1F3A] dark:text-white leading-snug">
                                            {mc.title}
                                          </p>
                                          <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold">
                                            {mc.approvedQuestions > 0 ? (
                                              <span className="rounded bg-emerald-50 text-emerald-700 px-1.5 py-0.5">
                                                {mc.approvedQuestions} MCQs
                                              </span>
                                            ) : (
                                              <span className="rounded bg-slate-100 text-slate-500 px-1.5 py-0.5 inline-flex items-center gap-1">
                                                <AlertCircle className="h-2.5 w-2.5" />
                                                0 MCQs yet
                                              </span>
                                            )}
                                            {mc.pyqQuestions > 0 && (
                                              <span className="rounded bg-indigo-50 text-indigo-700 px-1.5 py-0.5">
                                                {mc.pyqQuestions} PYQ
                                              </span>
                                            )}
                                            {mc.numericalQuestions > 0 && (
                                              <span className="rounded bg-purple-50 text-purple-700 px-1.5 py-0.5">
                                                {mc.numericalQuestions} Numerical
                                              </span>
                                            )}
                                            {mc.coverageStatus && (
                                              <span
                                                className={`rounded px-1.5 py-0.5 capitalize ${
                                                  mc.coverageStatus === "published" || mc.coverageStatus === "verified"
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : mc.coverageStatus === "not_started"
                                                    ? "bg-slate-100 text-slate-500"
                                                    : "bg-amber-50 text-amber-800"
                                                }`}
                                              >
                                                {mc.coverageStatus.replace(/_/g, " ")}
                                              </span>
                                            )}
                                            {mc.userAccuracyPercent !== null && (
                                              <span
                                                className={`rounded px-1.5 py-0.5 ${
                                                  mc.userAccuracyPercent < 60
                                                    ? "bg-rose-50 text-rose-700"
                                                    : "bg-blue-50 text-[#1D4ED8]"
                                                }`}
                                              >
                                                Your Accuracy: {mc.userAccuracyPercent}% ({mc.userAttempted} Qs)
                                              </span>
                                            )}
                                          </div>
                                        </div>

                                        {mc.approvedQuestions > 0 && (
                                          <Link
                                            href={`/dashboard/practice?preset=micro_concept&chapterId=${chap.id}&microConceptId=${mc.id}`}
                                            className="shrink-0 rounded-lg bg-[#1D4ED8] hover:bg-blue-700 px-2.5 py-1.5 text-[11px] font-bold text-white"
                                          >
                                            Practice
                                          </Link>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
