"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BookOpen,
  Brain,
  ClipboardCheck,
  FlaskConical,
  HeartPulse,
  Leaf,
  Timer,
} from "lucide-react";
import { AnimatedCounter, CircularProgressRing } from "@/components/ui/MotionPrimitives";
import { MEC_PROGRAM_GROUPS, getMecProgramGroupSpec } from "@/data/mec-syllabus";
import type { CeePublicHomepageData } from "@/lib/curriculum/public-cee";
import type { CeeProgramGroup } from "@/types/database";

const SUBJECT_VISUALS: Record<
  CeePublicHomepageData["subjects"][number]["key"],
  {
    icon: typeof Atom;
    weightBadge: string;
    topRule: string;
    iconBg: string;
  }
> = {
  physics: {
    icon: Atom,
    weightBadge: "50 Qs",
    topRule: "bg-[#0F294A]",
    iconBg:
      "bg-[#EEF3F9] text-[#0F294A] dark:bg-slate-800 dark:text-slate-200",
  },
  chemistry: {
    icon: FlaskConical,
    weightBadge: "50 Qs",
    topRule: "bg-[#1D4E89]",
    iconBg:
      "bg-[#EEF3F9] text-[#1D4E89] dark:bg-slate-800 dark:text-slate-200",
  },
  botany: {
    icon: Leaf,
    weightBadge: "40 Qs",
    topRule: "bg-[#1B6B52]",
    iconBg:
      "bg-[#EDF6F2] text-[#155742] dark:bg-[#0E2B22] dark:text-emerald-300",
  },
  zoology: {
    icon: HeartPulse,
    weightBadge: "40 Qs",
    topRule: "bg-[#8B3A3A]",
    iconBg:
      "bg-[#F9EFEF] text-[#7A2E2E] dark:bg-rose-950/50 dark:text-rose-200",
  },
  mat: {
    icon: Brain,
    weightBadge: "20 Qs",
    topRule: "bg-[#8A5A19]",
    iconBg:
      "bg-[#FBF5EA] text-[#7A4E12] dark:bg-amber-950/50 dark:text-amber-200",
  },
};

const SUBJECT_SHARE_PCT: Record<CeePublicHomepageData["subjects"][number]["key"], number> = {
  physics: 25,
  chemistry: 25,
  botany: 20,
  zoology: 20,
  mat: 10,
};

export function HeroEntrance({
  children,
}: {
  children: ReactNode;
  delay?: number;
}) {
  return <div>{children}</div>;
}

export function HeroStudyPreviewCard() {
  const [activeTab, setActiveTab] = useState<"blueprint" | "notes" | "mcq">(
    "blueprint"
  );
  const [selectedGroup, setSelectedGroup] =
    useState<CeeProgramGroup>("group_1_mbbs");
  const activeGroupSpec = getMecProgramGroupSpec(selectedGroup);

  return (
    <div className="rounded-xl border border-[#DFDBD2] dark:border-slate-800 bg-white dark:bg-[#121C2B] shadow-sm overflow-hidden">
      {/* Window Header */}
      <div className="bg-[#0F294A] text-white px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="h-4 w-4 text-[#7CD4B2] shrink-0" />
          <span className="text-xs font-semibold truncate">
            MECEE-BL Study Preview
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-300 shrink-0">
          Official Structure
        </span>
      </div>

      {/* Preview Mode Tabs */}
      <div className="border-b border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0E1724] grid grid-cols-3 px-2 pt-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("blueprint")}
          className={`px-2 py-2 text-[11px] sm:text-xs font-semibold border-b-2 transition-colors text-center ${
            activeTab === "blueprint"
              ? "border-[#0F294A] dark:border-emerald-400 text-[#0F294A] dark:text-white"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-[#0F294A] dark:hover:text-white"
          }`}
        >
          Blueprint (200)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("notes")}
          className={`px-2 py-2 text-[11px] sm:text-xs font-semibold border-b-2 transition-colors text-center ${
            activeTab === "notes"
              ? "border-[#0F294A] dark:border-emerald-400 text-[#0F294A] dark:text-white"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-[#0F294A] dark:hover:text-white"
          }`}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("mcq")}
          className={`px-2 py-2 text-[11px] sm:text-xs font-semibold border-b-2 transition-colors text-center ${
            activeTab === "mcq"
              ? "border-[#0F294A] dark:border-emerald-400 text-[#0F294A] dark:text-white"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-[#0F294A] dark:hover:text-white"
          }`}
        >
          Sample MCQ
        </button>
      </div>

      {/* Tab Body */}
      <div className="p-5 space-y-4">
        {activeTab === "blueprint" && (
          <div className="space-y-3.5">
            {/* Program Group Switcher (MEC Revised 2026) */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-1">
              {MEC_PROGRAM_GROUPS.map((grp) => (
                <button
                  key={grp.id}
                  type="button"
                  onClick={() => setSelectedGroup(grp.id)}
                  className={`flex-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    selectedGroup === grp.id
                      ? "bg-[#0F294A] text-white dark:bg-[#1B6B52]"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800"
                  }`}
                >
                  {grp.code}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-[#0F294A] dark:text-white">
                {activeGroupSpec.code}: {activeGroupSpec.shortLabel}
              </span>
              <span className="font-semibold text-[#155742] dark:text-emerald-300">
                180 min · +1 / −0.25
              </span>
            </div>

            <div className="flex h-2 w-full rounded-sm overflow-hidden bg-slate-100 dark:bg-slate-800 gap-0.5">
              {activeGroupSpec.distribution.map((row) => (
                <div
                  key={row.label}
                  className={row.color}
                  style={{ width: `${row.pct}%` }}
                  title={`${row.label}: ${row.questions} Questions`}
                />
              ))}
            </div>

            <div className="divide-y divide-[#ECEAE4] dark:divide-slate-800 border-y border-[#ECEAE4] dark:border-slate-800 text-xs">
              {activeGroupSpec.distribution.map((row) => (
                <div
                  key={row.label}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2.5 w-2.5 rounded-xs ${row.color} shrink-0`}
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {row.label}
                    </span>
                    {row.bankStatus === "specialty_pending" && (
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 shrink-0">
                        PCL Bank Pending
                      </span>
                    )}
                  </div>
                  <span className="font-semibold text-[#0F294A] dark:text-white tabular-nums shrink-0">
                    {row.questions} Qs
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {activeGroupSpec.readinessNote}
            </p>

            <div className="flex items-center justify-between pt-1 text-xs">
              <Link
                href="/dashboard/simulator"
                className="inline-flex items-center gap-1 font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
              >
                <Timer className="h-3.5 w-3.5" />
                Open 200-Q Mock Simulator
              </Link>
              <Link
                href="/dashboard/syllabus"
                className="text-slate-600 dark:text-slate-400 hover:text-[#0F294A] dark:hover:text-white font-medium"
              >
                View 442 Micro-Concepts →
              </Link>
            </div>
          </div>
        )}

        {activeTab === "notes" && (
          <div className="space-y-3.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-[#0F294A] dark:text-white text-sm">
                Student Progress &amp; Smart Notes View
              </span>
              <span className="rounded-md bg-[#EDF6F2] dark:bg-[#0E2B22] px-2 py-0.5 text-[10px] font-semibold text-[#155742] dark:text-emerald-300">
                Illustrative Preview
              </span>
            </div>

            <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900/70 p-3 flex items-center gap-3.5">
              <CircularProgressRing
                percent={68}
                size={56}
                strokeWidth={5}
                accentColor="#1B6B52"
                label="68%"
                sublabel="Demo"
              />
              <div className="flex-1 space-y-1.5 min-w-0">
                <p className="font-bold text-[#0F294A] dark:text-white truncate">
                  Illustrative Layout (Live After Sign-In)
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  Tracks real lesson completion, 84-day heatmap, D1–D30 recall,
                  and subject accuracy once you sign in.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 p-2">
                <p className="font-bold text-[#0F294A] dark:text-white">
                  32 Ch
                </p>
                <p className="text-[10px] text-slate-500">Smart Notes</p>
              </div>
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 p-2">
                <p className="font-bold text-[#1B6B52] dark:text-emerald-300">
                  84-Day
                </p>
                <p className="text-[10px] text-slate-500">Heatmap</p>
              </div>
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 p-2">
                <p className="font-bold text-[#1D4E89] dark:text-sky-300">
                  D1–D30
                </p>
                <p className="text-[10px] text-slate-500">Spaced Recall</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <Link
                href="/sample"
                className="inline-flex items-center gap-1 font-semibold text-[#1B6B52] dark:text-emerald-300 hover:underline"
              >
                Open Sample Cell Biology Lesson &amp; Diagrams →
              </Link>
            </div>
          </div>
        )}

        {activeTab === "mcq" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#1D4E89] dark:text-emerald-300">
                Sample Question · Botany
              </span>
              <span className="text-slate-500 dark:text-slate-400">
                Keys verified server-side
              </span>
            </div>
            <p className="font-semibold text-sm text-[#0F294A] dark:text-white leading-snug">
              Who modified the classical Cell Theory in 1855 with the statement
              &ldquo;Omnis cellula-e cellula&rdquo;?
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-700 dark:text-slate-300">
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 px-2.5 py-2">
                A. Rudolf Virchow
              </div>
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 px-2.5 py-2">
                B. Robert Hooke
              </div>
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 px-2.5 py-2">
                C. Matthias Schleiden
              </div>
              <div className="rounded-lg border border-[#E5E2DA] dark:border-slate-800 px-2.5 py-2">
                D. Antonie van Leeuwenhoek
              </div>
            </div>
            <div className="pt-1 flex items-center justify-between">
              <Link
                href="/sample#sample-mcqs"
                className="inline-flex items-center gap-1 font-semibold text-[#1B6B52] dark:text-emerald-300 hover:underline"
              >
                <ClipboardCheck className="h-3.5 w-3.5" />
                Answer 8 Sample MCQs &amp; View Option Rationales →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function LiveTelemetryStrip({
  totalChapters,
  totalTopics = 112,
  totalMicroConcepts = 442,
  totalMcqs,
  verifiedPyqs = 0,
  originalMcqs = 0,
  smartNotesCount = 32,
  ceeLessonsCount = 0,
  platformLessonsCount = 0,
}: {
  totalChapters: number;
  totalTopics?: number;
  totalMicroConcepts?: number;
  totalMcqs: number;
  verifiedPyqs?: number;
  originalMcqs?: number;
  smartNotesCount?: number;
  ceeLessonsCount?: number;
  platformLessonsCount?: number;
}) {
  return (
    <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] divide-y sm:divide-y-0 sm:divide-x divide-[#ECEAE4] dark:divide-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      <div className="p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          MEC Syllabus Coverage
        </p>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
          <AnimatedCounter value={totalChapters} /> Chapters
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          {totalTopics} topics &bull; {totalMicroConcepts} micro-concepts
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          CEE Question Bank
        </p>
        <p className="font-display text-2xl font-bold text-[#1B6B52] dark:text-emerald-300 mt-1 tabular-nums">
          <AnimatedCounter value={totalMcqs} /> MCQs
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          {verifiedPyqs > 0
            ? `${verifiedPyqs.toLocaleString()} PYQs · ${originalMcqs} original MCQs`
            : "Includes CEE 2021–2026 & IOM PYQs"}
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Exam Simulation Format
        </p>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
          <AnimatedCounter value={200} suffix=" Questions" />
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          Groups I–IV &bull; 180 min &bull; +1 / −0.25 scheme
        </p>
      </div>

      <div className="p-4 sm:p-5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Smart Notes &amp; Lessons
        </p>
        <p className="font-display text-2xl font-bold text-[#0F294A] dark:text-white mt-1 tabular-nums">
          <AnimatedCounter value={smartNotesCount} suffix=" Smart Notes" />
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
          {ceeLessonsCount} CEE lessons ({platformLessonsCount} total incl. NEB/PRC)
        </p>
      </div>
    </div>
  );
}

export function CeeSubjectsAnimatedGrid({
  data,
}: {
  data: CeePublicHomepageData;
}) {
  const primaryTier = data.subjects.slice(0, 2); // Physics (50 Qs) & Chemistry (50 Qs)
  const secondaryTier = data.subjects.slice(2); // Botany (40 Qs), Zoology (40 Qs), MAT (20 Qs)

  function renderSubjectCard(
    subj: CeePublicHomepageData["subjects"][number],
    featured: boolean
  ) {
    const meta = SUBJECT_VISUALS[subj.key];
    const Icon = meta.icon;

    return (
      <article
        key={subj.key}
        className={`h-full rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] overflow-hidden hover:border-[#0F294A]/40 dark:hover:border-slate-600 transition-colors flex flex-col justify-between`}
      >
        <div>
          <div className={`h-1 w-full ${meta.topRule}`} />
          <div className={featured ? "p-5 sm:p-6" : "p-5"}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div
                  className={`h-9 w-9 rounded-lg flex items-center justify-center ${meta.iconBg}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white leading-tight">
                    {subj.title}
                  </h3>
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {SUBJECT_SHARE_PCT[subj.key]}% of MECEE-BL paper
                  </p>
                </div>
              </div>
              <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-1 text-xs font-bold text-[#0F294A] dark:text-slate-200 tabular-nums shrink-0">
                {meta.weightBadge}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-3.5 leading-relaxed">
              {subj.description}
            </p>
            <div className="mt-3.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full ${meta.topRule}`}
                style={{ width: `${SUBJECT_SHARE_PCT[subj.key] * 3}%` }}
              />
            </div>
          </div>
        </div>

        <div className="px-5 pb-4 pt-3 border-t border-[#ECEAE4] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span>
              <strong className="text-[#0F294A] dark:text-white tabular-nums">
                {subj.chaptersCount}
              </strong>{" "}
              Chapters
            </span>
            <span>
              <strong className="text-[#1B6B52] dark:text-emerald-300 tabular-nums">
                {subj.mcqCount}
              </strong>{" "}
              MCQs
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={subj.href}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 transition-opacity"
            >
              Open Subject
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/dashboard/notes"
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-[#0F294A] dark:text-slate-200 hover:bg-[#FAF9F6] dark:hover:bg-slate-800 transition-colors"
            >
              Notes
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {primaryTier.map((subj) => renderSubjectCard(subj, true))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {secondaryTier.map((subj) => renderSubjectCard(subj, false))}
      </div>
    </div>
  );
}
