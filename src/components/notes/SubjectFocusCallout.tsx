"use client";

import Link from "next/link";
import {
  Atom,
  Brain,
  Calculator,
  Dna,
  FlaskConical,
  Leaf,
  Microscope,
} from "lucide-react";
import type { MecSection, SmartNoteSectionRecord } from "@/types/smart-notes";

interface SubjectFocusCalloutProps {
  mecSection: MecSection | null;
  sections: SmartNoteSectionRecord[];
  onOpenVisualLab: () => void;
  onOpenRevision: () => void;
}

const SUBJECT_TEMPLATES: Record<
  MecSection,
  {
    label: string;
    pillars: string;
    accentClass: string;
    Icon: typeof Atom;
    extraToolHref?: string;
    extraToolLabel?: string;
  }
> = {
  physics: {
    label: "Physics Conceptual & Numerical Focus",
    pillars:
      "Formulas with SI units & dimensions, vector/ray/circuit diagrams, motion & field graphs, and step-by-step solved numericals.",
    accentClass:
      "border-indigo-200 dark:border-indigo-900 bg-indigo-50/70 dark:bg-indigo-950/25 text-indigo-900 dark:text-indigo-100",
    Icon: Atom,
    extraToolHref: "/dashboard/numerical-lab",
    extraToolLabel: "Open Numerical Lab",
  },
  chemistry: {
    label: "Chemistry Reactions, Trends & Stoichiometry Focus",
    pillars:
      "Balanced equations, reaction mechanisms & named reagents, periodic/thermodynamic tables, and step-by-step chemical calculations.",
    accentClass:
      "border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/25 text-amber-950 dark:text-amber-100",
    Icon: FlaskConical,
    extraToolHref: "/dashboard/numerical-lab",
    extraToolLabel: "Chemistry Numericals",
  },
  botany: {
    label: "Botany Morphology, Physiology & Taxonomy Focus",
    pillars:
      "Labelled plant anatomy/organelle diagrams, botanical life-cycle flowcharts, taxon comparisons, and floral formulas.",
    accentClass:
      "border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/25 text-emerald-950 dark:text-emerald-100",
    Icon: Leaf,
    extraToolHref: "/dashboard/diagrams",
    extraToolLabel: "Diagram Studio",
  },
  zoology: {
    label: "Zoology Anatomy, Histology & Physiology Focus",
    pillars:
      "Organ-system & selected-animal SVGs, physiological pathways, diagnostic comparison matrices, and pathogen/immunity charts.",
    accentClass:
      "border-cyan-200 dark:border-cyan-900 bg-cyan-50/70 dark:bg-cyan-950/25 text-cyan-950 dark:text-cyan-100",
    Icon: Dna,
    extraToolHref: "/dashboard/diagrams",
    extraToolLabel: "Anatomy Diagrams",
  },
  mat: {
    label: "Mental Agility Test (MAT) Pattern & Speed Focus",
    pillars:
      "Step-by-step deductive patterns, spatial/Venn diagrams, formula shortcuts, and timed solving strategies.",
    accentClass:
      "border-purple-200 dark:border-purple-900 bg-purple-50/70 dark:bg-purple-950/25 text-purple-950 dark:text-purple-100",
    Icon: Brain,
  },
};

export function SubjectFocusCallout({
  mecSection,
  sections,
  onOpenVisualLab,
  onOpenRevision,
}: SubjectFocusCalloutProps) {
  const key: MecSection = mecSection ?? "physics";
  const meta = SUBJECT_TEMPLATES[key];
  const Icon = meta.Icon;

  let formulas = 0;
  let numericals = 0;
  let visuals = 0;
  let tables = 0;
  let reactions = 0;

  for (const sec of sections) {
    for (const blk of sec.content_blocks) {
      if (blk.type === "formula_card") formulas += 1;
      if (blk.type === "step_by_step") numericals += 1;
      if (blk.type === "diagram" || blk.type === "chart" || blk.type === "flowchart") {
        visuals += 1;
      }
      if (blk.type === "comparison_table") tables += 1;
      if (blk.type === "reaction_pathway") reactions += 1;
    }
  }

  return (
    <section
      className={`rounded-2xl border p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3 print:hidden ${meta.accentClass}`}
    >
      <div className="space-y-1 max-w-2xl">
        <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider">
          <Icon className="h-4 w-4 shrink-0" />
          <span>{meta.label}</span>
        </div>
        <p className="text-xs leading-relaxed opacity-90">{meta.pillars}</p>
        <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-bold">
          <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5">
            {visuals} Visuals &amp; Flowcharts
          </span>
          <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5">
            {tables} Tables
          </span>
          {formulas > 0 && (
            <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5">
              {formulas} Formula Cards
            </span>
          )}
          {reactions > 0 && (
            <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5">
              {reactions} Reaction Pathways
            </span>
          )}
          {numericals > 0 && (
            <span className="rounded-md bg-white/80 dark:bg-slate-900/80 px-2 py-0.5">
              {numericals} Worked Examples
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenVisualLab}
          className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50"
        >
          <Microscope className="h-3.5 w-3.5 text-[#1D4ED8]" />
          Visual Lab ({visuals + tables})
        </button>
        <button
          type="button"
          onClick={onOpenRevision}
          className="inline-flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50"
        >
          <Calculator className="h-3.5 w-3.5 text-amber-600" />
          1-Page Sheet
        </button>
        {meta.extraToolHref && meta.extraToolLabel && (
          <Link
            href={meta.extraToolHref}
            className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] text-white px-3 py-1.5 text-xs font-bold hover:bg-[#1D4ED8] transition-colors"
          >
            {meta.extraToolLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
