"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  FileText,
  HelpCircle,
  Layers,
  Target,
} from "lucide-react";
import { LEARNING_PATHWAYS } from "@/data/pathways";
import type { LearningPathwayId } from "@/types/database";

interface TrackGuidance {
  bestFor: string;
  subjects: string[];
  firstSteps: { label: string; detail: string; href: string; action: string }[];
}

const TRACK_GUIDANCE: Record<LearningPathwayId, TrackGuidance> = {
  "cee-mecee-bl": {
    bestFor:
      "Students aiming for MBBS, BDS, BSc Nursing, or allied medical entrance (CEE / MECEE-BL).",
    subjects: [
      "Physics",
      "Chemistry",
      "Biology (Botany & Zoology)",
      "Mental Agility Test (MAT)",
    ],
    firstSteps: [
      {
        label: "1. Check CEE Syllabus & Chapters",
        detail: "Preview subjects, chapters, and available lessons.",
        href: "/pathways/cee-mecee-bl",
        action: "Open CEE Track",
      },
      {
        label: "2. Practice 2021–2026 PYQs & MCQs",
        detail: "Solve subject-wise MCQs or attempt timed mock tests.",
        href: "/dashboard/practice",
        action: "Go to Practice",
      },
      {
        label: "3. Read Syllabus & Reference PDFs",
        detail: "Open uploaded syllabus documents and notes.",
        href: "/dashboard/materials",
        action: "Open PDF Library",
      },
    ],
  },
  "neb-pcb": {
    bestFor:
      "Grade 11 and Grade 12 science (Biology group) students preparing for NEB board exams and future entrance.",
    subjects: [
      "Class 11 & 12 Physics",
      "Class 11 & 12 Chemistry",
      "Class 11 & 12 Biology",
    ],
    firstSteps: [
      {
        label: "1. Browse Class 11 & 12 Subjects",
        detail: "Separate Class 11 and Class 12 chapters and lessons.",
        href: "/pathways/neb-pcb",
        action: "Open NEB Track",
      },
      {
        label: "2. Open Textbooks & Study PDFs",
        detail: "Access uploaded Class 11/12 PDF materials in one place.",
        href: "/dashboard/materials",
        action: "Open PDF Library",
      },
      {
        label: "3. Check Understanding with MCQs",
        detail: "Practice chapter-level MCQs and review explanations.",
        href: "/dashboard/practice",
        action: "Go to Practice",
      },
    ],
  },
  prc: {
    bestFor:
      "Eligible diploma and PCL health science graduates completing Pre-Requisite Course (PRC) foundations.",
    subjects: [
      "PRC Physics Bridge",
      "PRC Chemistry Bridge",
      "PRC Biology Bridge",
    ],
    firstSteps: [
      {
        label: "1. View Independent PRC Modules",
        detail: "Kept separate from NEB so diploma bridge topics stay clear.",
        href: "/pathways/prc",
        action: "Open PRC Track",
      },
      {
        label: "2. Study Refresher Notes & PDFs",
        detail: "Follow step-by-step foundational lessons and notes.",
        href: "/dashboard/materials",
        action: "Open PDF Library",
      },
      {
        label: "3. Track Progress & Weak Areas",
        detail: "See accuracy by subject and topic in analytics.",
        href: "/dashboard/analytics",
        action: "View Analytics",
      },
    ],
  },
};

const BEGINNER_FAQS = [
  {
    q: "I am completely new — where should I click first?",
    a: "Pick your study track above (CEE, NEB 11–12 PCB, or PRC). You can preview the syllabus right away without logging in, or create a free account in under a minute to save lesson progress, download PDFs, and practice MCQs.",
  },
  {
    q: "How do I find 2021–2026 CEE previous year questions (PYQs)?",
    a: "Sign in to your Student Dashboard and open Practice & Exams (/dashboard/practice). Select the CEE / MECEE-BL pathway, pick a subject or topic (or select a timed mock exam), and start practicing with post-submission explanations.",
  },
  {
    q: "Why does clicking Practice, Materials, or Analytics ask me to log in?",
    a: "Your test answers, scores, bookmarks, and PDF library access are private to your student account. Once you sign in, you are automatically redirected back to the exact tool you clicked.",
  },
  {
    q: "Can I change my learning pathway later?",
    a: "Yes. After logging in, open Profile in the dashboard sidebar to switch between CEE / MECEE-BL, NEB Class 11 & 12 PCB, and PRC anytime.",
  },
  {
    q: "How do timed exams and negative marking work?",
    a: "Each mock exam shows its exact duration and marking rules before you begin. Your timer and score are verified on the server, answers auto-save while you work, and full solutions appear after submission.",
  },
];

export function QuickPathwayFinder() {
  const [selectedId, setSelectedId] =
    useState<LearningPathwayId>("cee-mecee-bl");

  const activePathway =
    LEARNING_PATHWAYS.find((p) => p.id === selectedId) ?? LEARNING_PATHWAYS[0];
  const guidance = TRACK_GUIDANCE[selectedId];

  return (
    <div className="rounded-3xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      {/* Selector Tabs */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/70 p-3 sm:p-4">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1 mb-2.5">
          Select what describes you best:
        </p>
        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
          role="tablist"
          aria-label="Choose your study track"
        >
          {LEARNING_PATHWAYS.map((pathway) => {
            const active = pathway.id === selectedId;
            return (
              <button
                key={pathway.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedId(pathway.id)}
                className={`text-left rounded-xl px-4 py-3 border transition-all ${
                  active
                    ? "bg-[#0B1F3A] dark:bg-blue-600 text-white border-[#0B1F3A] dark:border-blue-600 shadow-sm"
                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/40"
                }`}
              >
                <span
                  className={`block text-[10px] font-bold uppercase tracking-wider ${
                    active ? "text-blue-300" : "text-[#1D4ED8] dark:text-cyan-300"
                  }`}
                >
                  {pathway.code}
                </span>
                <span className="block text-sm font-bold mt-0.5">
                  {pathway.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Guided Plan for Selected Pathway */}
      <div className="p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
            <Target className="h-3.5 w-3.5" />
            Recommended Roadmap: {activePathway.shortTitle}
          </div>

          <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B1F3A] dark:text-white">
            {activePathway.title}
          </h3>

          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {guidance.bestFor}
          </p>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
              Subjects Covered
            </p>
            <div className="flex flex-wrap gap-2">
              {guidance.subjects.map((subj) => (
                <span
                  key={subj}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
                  {subj}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-2.5">
            <Link
              href={`/register?pathway=${activePathway.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#1E40AF] transition-colors"
            >
              Start With This Track
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href={`/pathways/${activePathway.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              Preview Syllabus
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Your Direct Shortcuts (Zero Guesswork)
          </p>
          {guidance.firstSteps.map((step, index) => {
            const Icon =
              index === 0 ? Layers : index === 1 ? ClipboardCheck : FileText;
            return (
              <Link
                key={step.label}
                href={step.href}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 transition-all"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="h-10 w-10 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-blue-300 dark:text-white" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
                      {step.label}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                      {step.detail}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300 group-hover:border-blue-300 shrink-0">
                  {step.action}
                  <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function BeginnerFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {BEGINNER_FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-50/70 dark:hover:bg-slate-800/60 transition-colors"
            >
              <span className="flex items-center gap-2.5 text-sm sm:text-base font-bold text-[#0B1F3A] dark:text-white">
                <HelpCircle className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300 shrink-0" />
                {item.q}
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-500 dark:text-slate-400 shrink-0 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 pt-0 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800">
                <p className="pt-3">{item.a}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
