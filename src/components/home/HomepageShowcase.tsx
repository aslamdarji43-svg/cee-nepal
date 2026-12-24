"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { m, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Atom,
  Brain,
  FlaskConical,
  HeartPulse,
  Leaf,
  Sparkles,
} from "lucide-react";
import {
  AnimatedCounter,
  InteractiveCard,
  MotionReveal,
  StaggerContainer,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import type { CeePublicHomepageData } from "@/lib/curriculum/public-cee";

const SUBJECT_VISUALS: Record<
  CeePublicHomepageData["subjects"][number]["key"],
  {
    icon: typeof Atom;
    weightBadge: string;
    accentBar: string;
    iconBg: string;
  }
> = {
  physics: {
    icon: Atom,
    weightBadge: "50 MEC Qs",
    accentBar: "from-blue-600 to-cyan-500",
    iconBg:
      "bg-blue-50 text-[#1D4ED8] dark:bg-blue-950/60 dark:text-cyan-300",
  },
  chemistry: {
    icon: FlaskConical,
    weightBadge: "50 MEC Qs",
    accentBar: "from-indigo-600 to-violet-500",
    iconBg:
      "bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300",
  },
  botany: {
    icon: Leaf,
    weightBadge: "40 MEC Qs",
    accentBar: "from-emerald-600 to-teal-500",
    iconBg:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  zoology: {
    icon: HeartPulse,
    weightBadge: "40 MEC Qs",
    accentBar: "from-rose-600 to-pink-500",
    iconBg:
      "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
  },
  mat: {
    icon: Brain,
    weightBadge: "20 MEC Qs",
    accentBar: "from-amber-500 to-orange-500",
    iconBg:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  },
};

export function HeroEntrance({
  children,
  delay = 0,
}: {
  children: ReactNode;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </m.div>
  );
}

export function LiveTelemetryStrip({
  totalChapters,
  totalMcqs,
}: {
  totalChapters: number;
  totalMcqs: number;
}) {
  return (
    <MotionReveal delay={0.05}>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white/80 dark:bg-[#0D192B]/90 backdrop-blur border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Official Chapters
          </p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            <AnimatedCounter value={totalChapters} />
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            Mapped to MEC blueprint
          </p>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-[#0D192B]/90 backdrop-blur border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Verified MCQs &amp; PYQs
          </p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#1D4ED8] dark:text-cyan-300 mt-1">
            <AnimatedCounter value={totalMcqs} suffix="+" />
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            CEE 2021–2026 &amp; IOM
          </p>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-[#0D192B]/90 backdrop-blur border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Mock Exam Format
          </p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            <AnimatedCounter value={200} suffix=" Qs" />
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            3h server-timed CBT
          </p>
        </div>

        <div className="rounded-2xl bg-white/80 dark:bg-[#0D192B]/90 backdrop-blur border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Visual Smart Notes
          </p>
          <p className="font-display text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
            100%
          </p>
          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
            Diagrams &amp; 1-page sheets
          </p>
        </div>
      </div>
    </MotionReveal>
  );
}

export function CeeSubjectsAnimatedGrid({
  data,
}: {
  data: CeePublicHomepageData;
}) {
  return (
    <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {data.subjects.map((subj) => {
        const meta = SUBJECT_VISUALS[subj.key];
        const Icon = meta.icon;

        return (
          <StaggerItem key={subj.key} className="h-full">
            <InteractiveCard className="h-full">
              <div className="h-full rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0D192B] overflow-hidden shadow-sm hover:border-[#1D4ED8] dark:hover:border-cyan-500/60 transition-colors flex flex-col justify-between">
                <div>
                  <div
                    className={`h-1.5 w-full bg-gradient-to-r ${meta.accentBar}`}
                  />
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <div
                        className={`h-11 w-11 rounded-xl flex items-center justify-center ${meta.iconBg}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-lg bg-slate-100 dark:bg-slate-800/90 px-2.5 py-1 text-[10px] font-extrabold text-[#0B1F3A] dark:text-cyan-200">
                        {meta.weightBadge}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-extrabold text-[#0B1F3A] dark:text-white mt-3.5">
                      {subj.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                      {subj.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 py-1.5 px-2">
                      <span className="block font-extrabold text-[#0B1F3A] dark:text-white tabular-nums">
                        {subj.chaptersCount}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        Chapters
                      </span>
                    </div>
                    <div className="rounded-xl bg-blue-50/80 dark:bg-blue-950/40 py-1.5 px-2">
                      <span className="block font-extrabold text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                        {subj.mcqCount}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        MCQs
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={subj.href}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3 py-2 text-xs font-bold text-white hover:opacity-95 transition-opacity"
                    >
                      Start Learning
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href="/dashboard/notes"
                      title="Open Smart Notes"
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-[#1D4ED8] dark:text-cyan-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </InteractiveCard>
          </StaggerItem>
        );
      })}
    </StaggerContainer>
  );
}
