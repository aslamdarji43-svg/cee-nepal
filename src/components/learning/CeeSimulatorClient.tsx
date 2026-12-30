"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Award,
  BookOpenCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileSpreadsheet,
  Play,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import {
  startCeeSimulatorAction,
  type SimulatorActionState,
} from "@/app/dashboard/simulator/actions";
import { getGroupSimulatorBlueprint } from "@/lib/learning/engines";
import { MEC_PROGRAM_GROUPS, getMecProgramGroupSpec } from "@/data/mec-syllabus";
import type { CeeSimulatorData } from "@/lib/learning/simulator";
import type { CeeProgramGroup, SimulatorTier } from "@/types/database";

const TIER_ORDER: SimulatorTier[] = ["full_200", "half_100", "sectional_50"];

const SECTION_ORDER_META = [
  { key: "zoology" as const, label: "Zoology (40 Qs)" },
  { key: "botany" as const, label: "Botany (40 Qs)" },
  { key: "chemistry" as const, label: "Chemistry (50 Qs)" },
  { key: "physics" as const, label: "Physics (50 Qs)" },
  { key: "mat" as const, label: "Mental Agility Test — MAT (20 Qs)" },
];

export function CeeSimulatorClient({ data }: { data: CeeSimulatorData }) {
  const [selectedGroup, setSelectedGroup] = useState<CeeProgramGroup>(
    data.programGroup
  );
  const [selectedTier, setSelectedTier] = useState<SimulatorTier>("full_200");
  const [negativeMarks, setNegativeMarks] = useState("0.25");
  const [marksPerCorrect, setMarksPerCorrect] = useState("1");
  const [showBlueprintTable, setShowBlueprintTable] = useState(false);

  const [state, action, isPending] = useActionState<
    SimulatorActionState,
    FormData
  >(startCeeSimulatorAction, {});

  const groupSpec = getMecProgramGroupSpec(selectedGroup);
  const activeBlueprint = getGroupSimulatorBlueprint(selectedGroup, selectedTier);
  const tierBlocked =
    !activeBlueprint.supported ||
    (selectedTier === "full_200" && !data.isOfficial200Ready);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              MEC Revised 2026 Program-Specific Examination Simulator
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Realistic CEE Examination Hall Experience
            </h1>
            <p className="text-sm text-slate-200 leading-relaxed">
              Active Program: <strong>{groupSpec.code} ({groupSpec.shortLabel})</strong>. Change your target group below or in Profile Settings to inspect Group I–IV distributions alongside server-locked countdown timing and peer percentile ranking.
            </p>
          </div>

          {data.latestPercentile?.available && (
            <div className="rounded-xl bg-white/10 border border-white/15 p-5 min-w-[220px] space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
                Latest Simulator Percentile
              </p>
              <p className="font-display text-3xl font-bold text-emerald-300 tabular-nums">
                {data.latestPercentile.percentile}%ile
              </p>
              <p className="text-xs text-slate-200">
                Rank #{data.latestPercentile.rankPosition} of{" "}
                {data.latestPercentile.totalParticipants} participant(s)
              </p>
            </div>
          )}
        </div>

        {/* Live Question Pool Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
          {[
            { label: "Physics", count: data.poolCounts.physics, target: "25%" },
            { label: "Chemistry", count: data.poolCounts.chemistry, target: "25%" },
            { label: "Zoology", count: data.poolCounts.zoology, target: "20%" },
            { label: "Botany", count: data.poolCounts.botany, target: "20%" },
            { label: "MAT", count: data.poolCounts.mat, target: "10%" },
            { label: "Total CEE Pool", count: data.poolCounts.total, target: "100%" },
          ].map((sec) => (
            <div
              key={sec.label}
              className="rounded-lg bg-white/10 border border-white/15 p-3"
            >
              <p className="text-[11px] font-medium text-slate-200">
                {sec.label} ({sec.target})
              </p>
              <p className="text-xl font-bold tabular-nums">{sec.count} Qs</p>
            </div>
          ))}
        </div>
      </section>

      {/* Simulator Configuration & Launch */}
      <form
        action={action}
        className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 sm:p-6 shadow-xs space-y-6"
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base sm:text-lg font-bold text-[#0F294A] dark:text-white">
                0. Program Blueprint (MEC 2020 • Revised 2026)
              </h2>
              <Link
                href="/dashboard/profile"
                className="text-xs font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
              >
                Save Default Program in Profile →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {MEC_PROGRAM_GROUPS.map((grp) => {
                const isGrpActive = selectedGroup === grp.id;
                return (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => setSelectedGroup(grp.id)}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      isGrpActive
                        ? "border-[#0F294A] dark:border-emerald-500 bg-[#EEF3FA] dark:bg-emerald-950/30"
                        : "border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#0F294A] dark:text-white">
                        {grp.code}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          grp.fullBankSupported
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                        }`}
                      >
                        {grp.fullBankSupported ? "200-Q Ready" : "PCL Pending"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">
                      {grp.shortLabel}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <h2 className="font-display text-lg font-bold text-[#0F294A] dark:text-white">
            1. Select Simulation Format
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIER_ORDER.map((tierKey) => {
              const bp = getGroupSimulatorBlueprint(selectedGroup, tierKey);
              const active = selectedTier === tierKey;
              return (
                <button
                  key={tierKey}
                  type="button"
                  onClick={() => setSelectedTier(tierKey)}
                  className={`rounded-xl border-2 p-4 text-left transition-all space-y-2 ${
                    active
                      ? bp.supported
                        ? "border-[#1B6B52] bg-[#F2FAF6] dark:bg-emerald-950/30 shadow-xs"
                        : "border-amber-400 bg-amber-50/70 dark:bg-amber-950/30 shadow-xs"
                      : "border-[#E5E2DA] dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1B6B52] dark:text-emerald-300">
                      {bp.totalQuestions} MCQs • {bp.durationMinutes} min
                    </span>
                    {!bp.supported ? (
                      <span className="rounded bg-amber-100 dark:bg-amber-950 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                        PCL Pending
                      </span>
                    ) : active ? (
                      <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-300" />
                    ) : null}
                  </div>
                  <p className="text-sm font-bold text-[#0F294A] dark:text-white">
                    {bp.label}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {bp.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
          <input type="hidden" name="tier" value={selectedTier} />
          <input type="hidden" name="programGroup" value={selectedGroup} />

          {groupSpec.nursingSubdivisions && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-4 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-300">
                Official Group IV (BNS / BMS) Nursing Syllabus Subdivisions
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {groupSpec.nursingSubdivisions.map((sub) => (
                  <div
                    key={sub.area}
                    className="rounded-lg border border-emerald-200/80 dark:border-emerald-900 bg-white dark:bg-slate-900 p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F294A] dark:text-white">
                        {sub.area}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-bold shrink-0 ${
                          sub.bankStatus === "live"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                      >
                        {sub.bankStatus === "live" ? "Live" : "Pending"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      {sub.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Graphical Pre-Start Overview Strip */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#0B1F3A] dark:text-white">
                {groupSpec.code} Blueprint: {activeBlueprint.label}
              </span>
              <span className="text-slate-600 dark:text-slate-300 tabular-nums">
                {activeBlueprint.totalQuestions} Qs &bull;{" "}
                {activeBlueprint.durationMinutes} min &bull; +
                {marksPerCorrect} / -{negativeMarks} marking
              </span>
            </div>
            <div
              className="flex h-2.5 w-full rounded-full overflow-hidden gap-0.5 bg-slate-200 dark:bg-slate-800"
              aria-label="Program Subject Distribution Bar"
            >
              {groupSpec.distribution.map((row) => (
                <div
                  key={row.label}
                  className={row.color}
                  style={{ width: `${row.pct}%` }}
                  title={`${row.label}: ${row.pct}% (${row.questions} Qs)`}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              {groupSpec.distribution.map((row) => (
                <span key={row.label}>
                  {row.label} {row.pct}% ({row.questions} Qs)
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2 border-t border-slate-100 dark:border-slate-800 items-end">
          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Negative Marking Rule
            </label>
            <select
              name="negativeMarks"
              value={negativeMarks}
              onChange={(e) => setNegativeMarks(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="0.25">Standard MECEE-BL (-0.25 per wrong)</option>
              <option value="0">Zero Negative Marking (0 per wrong)</option>
              <option value="0.5">Strict Accuracy Drill (-0.50 per wrong)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#0B1F3A] dark:text-slate-300 mb-1">
              Marks Per Correct Answer
            </label>
            <select
              name="marksPerCorrect"
              value={marksPerCorrect}
              onChange={(e) => setMarksPerCorrect(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2.5 text-xs font-semibold text-[#0B1F3A] dark:text-slate-100"
            >
              <option value="1">+1 Mark (Official 200-Mark Scale)</option>
              <option value="4">+4 Marks (Weighted Scale)</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={isPending || data.poolCounts.total === 0 || tierBlocked}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] hover:opacity-95 px-5 py-3 text-sm font-semibold text-white shadow-xs disabled:opacity-50"
          >
            <Play className="h-4 w-4" />
            {isPending
              ? "Preparing Examination Hall..."
              : !activeBlueprint.supported
              ? "Specialty PCL Bank Pending"
              : selectedTier === "full_200"
              ? "Start Official 200-MCQ MEC Exam"
              : `Start ${activeBlueprint.totalQuestions}-MCQ Drill`}
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3.5 text-xs text-slate-600 dark:text-slate-300 flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Clock className="h-3.5 w-3.5 text-[#1D4ED8]" />
            Server-authoritative {activeBlueprint.durationMinutes}-minute clock
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <FileSpreadsheet className="h-3.5 w-3.5 text-[#1D4ED8]" />
            {selectedGroup === "group_4_bns" && activeBlueprint.supported
              ? `Group IV MAT Split: ${activeBlueprint.sectionTargets.mat} MAT Qs (No PCB mixing)`
              : `Active Split: Zool ${activeBlueprint.sectionTargets.zoology} • Bot ${activeBlueprint.sectionTargets.botany} • Chem ${activeBlueprint.sectionTargets.chemistry} • Phys ${activeBlueprint.sectionTargets.physics} • MAT ${activeBlueprint.sectionTargets.mat}`}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            50% Recall • 30% Understanding • 20% Application rule
          </span>
        </div>

        {tierBlocked && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>
              {!activeBlueprint.supported
                ? `${activeBlueprint.unsupportedReason ?? groupSpec.readinessNote} Choose ${
                    selectedGroup === "group_4_bns"
                      ? "the 20-Q Group IV MAT Benchmark Drill"
                      : "a 50-Q or 100-Q Science & MAT Sprint"
                  } for an exam matching your active blueprint, or switch your program group above.`
                : `Official 200-Q MEC blueprint is currently blocked because ${data.underfilledChapterCount} chapter(s) have fewer approved verified MCQs than their official quota. Choose a 50-Q or 100-Q Practice Sprint below or inspect chapter gaps below.`}
            </span>
          </div>
        )}

        {state.error && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            {state.error}
          </p>
        )}
      </form>

      {/* Official MEC 32-Chapter Blueprint Inspector */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <BookOpenCheck className="h-5 w-5 text-[#1D4ED8]" />
                Official MEC 32-Chapter Blueprint Readiness
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  data.isOfficial200Ready
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-700 border border-amber-200"
                }`}
              >
                {data.isOfficial200Ready
                  ? "All 32 Chapters Ready (200/200 Qs)"
                  : `${data.underfilledChapterCount} Chapter(s) Short`}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Official MECEE-BL rules: 200 Single Best Response MCQs • 180 minutes • +1 correct / -0.25 wrong • 50th percentile pass • Verified &amp; official-eligible MCQs only.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/syllabus"
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Browse Micro-Syllabus →
            </Link>
            <button
              type="button"
              onClick={() => setShowBlueprintTable((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-white"
            >
              {showBlueprintTable ? "Hide Breakdown" : "Show All 32 Chapters"}
              {showBlueprintTable ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {showBlueprintTable && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2">
            {SECTION_ORDER_META.map((sec) => {
              const rows = data.blueprintChapters.filter(
                (r) => r.mecSection === sec.key
              );
              return (
                <div
                  key={sec.key}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                >
                  <div className="bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-xs font-extrabold text-[#0B1F3A] dark:text-white flex items-center justify-between">
                    <span>{sec.label}</span>
                    <span>
                      {rows.reduce((s, r) => s + r.approvedCount, 0)} approved
                    </span>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                    {rows.map((r) => (
                      <div
                        key={r.chapterId}
                        className="px-3.5 py-2 flex items-center justify-between gap-2"
                      >
                        <span className="text-slate-700 dark:text-slate-200 truncate">
                          {r.chapterTitle}
                        </span>
                        <span className="shrink-0 font-bold">
                          <span className="text-[#1D4ED8] dark:text-blue-400">
                            {r.requiredWeight} Qs
                          </span>{" "}
                          <span
                            className={
                              r.ready ? "text-emerald-600" : "text-amber-600"
                            }
                          >
                            ({r.approvedCount} live)
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Past Simulator Attempts */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Award className="h-5 w-5 text-[#1D4ED8]" />
            Your CEE Simulator History
          </h2>
          <Link
            href="/dashboard/results"
            className="text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
          >
            All Test Results →
          </Link>
        </div>

        {data.recentAttempts.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 py-4">
            You haven&apos;t taken a CEE Simulator mock yet. Launch a 50, 100, or 200-question simulation above to benchmark your rank.
          </p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.recentAttempts.map((att) => (
              <div
                key={att.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
              >
                <div>
                  <p className="font-bold text-[#0B1F3A] dark:text-white">
                    {att.title}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400">
                    {att.status === "in_progress"
                      ? "In progress — resume before timer expires"
                      : `${att.correct_count} right • ${att.incorrect_count} wrong • ${att.accuracy_percent}% accuracy`}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {att.status !== "in_progress" && (
                    <span className="font-extrabold text-[#0B1F3A] dark:text-white">
                      {att.marks_obtained} / {att.max_marks}
                    </span>
                  )}
                  <Link
                    href={
                      att.status === "in_progress"
                        ? `/dashboard/practice/attempt/${att.id}`
                        : `/dashboard/results/${att.id}`
                    }
                    className="rounded-xl bg-[#0B1F3A] hover:bg-[#123058] px-3 py-1.5 font-bold text-white"
                  >
                    {att.status === "in_progress" ? "Resume Exam" : "View Report"}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
