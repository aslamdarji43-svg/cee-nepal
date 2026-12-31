"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Layers,
  Loader2,
  Plus,
  Save,
  ShieldCheck,
} from "lucide-react";
import type { MecMicroSyllabusExplorerData } from "@/lib/learning/mec-audit";
import {
  archiveDuplicateQuestionAction,
  createSyllabusMicroNodeAction,
  resolveMicroNodeReviewAction,
  updateChapterWeightAction,
  type SyllabusAdminActionResult,
} from "@/app/admin/syllabus/actions";
import type { SyllabusNodeLevel } from "@/types/database";

export function MecSyllabusAuditClient({
  data,
}: {
  data: MecMicroSyllabusExplorerData;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<SyllabusAdminActionResult | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<
    "coverage" | "audit" | "weights" | "gaps" | "duplicates" | "add_node"
  >("coverage");

  const allChapters = data.sections.flatMap((s) => s.chapters);
  const [selectedChapterId, setSelectedChapterId] = useState(
    allChapters[0]?.id ?? ""
  );
  const [nodeLevel, setNodeLevel] =
    useState<SyllabusNodeLevel>("micro_concept");
  const [parentId, setParentId] = useState("");
  const [nodeTitle, setNodeTitle] = useState("");
  const [nodeKeywords, setNodeKeywords] = useState("");
  const [isOfficialMec, setIsOfficialMec] = useState(true);

  const selectedChapter = allChapters.find((c) => c.id === selectedChapterId);
  const availableParentOptions =
    nodeLevel === "subtopic"
      ? (selectedChapter?.topics ?? []).map((t) => ({ id: t.id, title: t.title }))
      : nodeLevel === "micro_concept"
      ? (selectedChapter?.topics ?? []).flatMap((t) =>
          t.subtopics.map((st) => ({
            id: st.id,
            title: `${t.title} → ${st.title}`,
          }))
        )
      : [];

  function runAction(fn: () => Promise<SyllabusAdminActionResult>) {
    startTransition(async () => {
      const res = await fn();
      setFeedback(res);
      if (res.success) router.refresh();
    });
  }

  function handleWeightSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    runAction(() => updateChapterWeightAction(formData));
  }

  function handleAddNodeSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    runAction(async () => {
      const res = await createSyllabusMicroNodeAction(formData);
      if (res.success) {
        setNodeTitle("");
        setNodeKeywords("");
      }
      return res;
    });
  }

  const { audit } = data;

  return (
    <div className="space-y-6">
      {/* Feedback Alert */}
      {feedback && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
            feedback.error
              ? "border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300"
              : "border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
          }`}
        >
          {feedback.error ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.error ?? feedback.success}</span>
        </div>
      )}

      {/* Summary Audit Cards */}
      <section className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Blueprint Sum
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              audit.blueprintTotalWeight === 200
                ? "text-emerald-700 dark:text-emerald-400"
                : "text-amber-700 dark:text-amber-400"
            }`}
          >
            {audit.blueprintTotalWeight}/200
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {audit.chaptersCount} MEC chapters
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Syllabus Nodes
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {audit.totalMicroNodes}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {audit.topicsCount}T • {audit.subtopicsCount}S •{" "}
            {audit.microConceptsCount}MC
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Official Mock Ready
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              audit.isOfficialMockReady ? "text-emerald-700 dark:text-emerald-400" : "text-rose-700 dark:text-rose-400"
            }`}
          >
            {audit.isOfficialMockReady ? "YES" : "BLOCKED"}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {audit.approvedEligibleQuestions} verified Qs
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Uncovered Concepts
          </p>
          <p className="text-2xl font-extrabold text-amber-700 dark:text-amber-400 mt-1">
            {audit.zeroQuestionMicroConcepts.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            0-question gaps (honest)
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Draft / Unverified
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {audit.draftQuestions} / {audit.unverifiedQuestions}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Excluded until verified
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase">
            Hash Duplicates
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
            {audit.duplicateGroups.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Exact normalized matches
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "coverage", label: `32-Chapter Coverage Matrix (${allChapters.length})` },
          { id: "audit", label: "Syllabus Audit Report" },
          { id: "weights", label: "Chapter Weights (200 Qs)" },
          {
            id: "gaps",
            label: `0-Question Micro-Concepts (${audit.zeroQuestionMicroConcepts.length})`,
          },
          {
            id: "duplicates",
            label: `Duplicate Hash Audit (${audit.duplicateGroups.length})`,
          },
          { id: "add_node", label: "Add Micro-Syllabus Node" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() =>
              setActiveTab(
                t.id as
                  | "coverage"
                  | "audit"
                  | "weights"
                  | "gaps"
                  | "duplicates"
                  | "add_node"
              )
            }
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === t.id
                ? "bg-[#0B1F3A] dark:bg-blue-600 text-white"
                : "bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 0: Persistent 32-Chapter Curriculum & Resource Coverage Matrix */}
      {activeTab === "coverage" && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#1B6B52] dark:text-emerald-400" />
                Persistent MEC Curriculum Coverage Matrix (32 Chapters)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live database audit of MEC weightage, full lessons, Smart Notes, custom visual resources, and verified MCQs per chapter.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <Link
                href="/admin/curriculum"
                className="rounded-lg bg-[#0F294A] px-3 py-1.5 font-semibold text-white hover:bg-[#183B66]"
              >
                Open Lesson Editor
              </Link>
              <Link
                href="/admin/notes"
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 font-semibold text-slate-700 dark:text-slate-200"
              >
                Open Visual CMS
              </Link>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-[#0B1F3A] text-white">
                <tr>
                  <th className="px-3.5 py-2.5 font-bold">Subject</th>
                  <th className="px-3.5 py-2.5 font-bold">MEC Chapter</th>
                  <th className="px-3.5 py-2.5 font-bold text-right">Weight</th>
                  <th className="px-3.5 py-2.5 font-bold text-right">Full Lessons</th>
                  <th className="px-3.5 py-2.5 font-bold text-right">Smart Notes</th>
                  <th className="px-3.5 py-2.5 font-bold text-right">Custom Visuals</th>
                  <th className="px-3.5 py-2.5 font-bold text-right">MCQs</th>
                  <th className="px-3.5 py-2.5 font-bold">Priority Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.sections.flatMap((sec) =>
                  sec.chapters.map((ch) => {
                    const pubL = ch.publishedLessonCount ?? 0;
                    const draftL = ch.draftLessonCount ?? 0;
                    const noteSecs = ch.smartNoteSectionsCount ?? 0;
                    const visCnt = ch.visualResourcesCount ?? 0;
                    const isComplete = pubL > 0 && noteSecs > 0 && ch.approvedEligibleCount >= ch.mecWeight;
                    const isHighPriorityGap = pubL === 0 && ch.mecWeight >= 8;
                    return (
                      <tr key={ch.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/50">
                        <td className="px-3.5 py-2.5 font-bold text-[#1D4ED8] dark:text-cyan-300 whitespace-nowrap">
                          {sec.label}
                        </td>
                        <td className="px-3.5 py-2.5 font-semibold text-[#0B1F3A] dark:text-white">
                          <Link href={`/dashboard/notes/${ch.slug}`} className="hover:underline">
                            {ch.title}
                          </Link>
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                          {ch.mecWeight} Qs
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          <span className={pubL > 0 ? "font-bold text-emerald-700 dark:text-emerald-300" : "text-slate-400"}>
                            {pubL} pub
                          </span>
                          {draftL > 0 ? ` (${draftL} draft)` : ""}
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {noteSecs > 0 ? `${noteSecs} sec` : "0"} · {ch.smartNoteStatus ?? "none"}
                        </td>
                        <td className="px-3.5 py-2.5 text-right tabular-nums">
                          {visCnt}
                        </td>
                        <td className="px-3.5 py-2.5 text-right font-bold tabular-nums">
                          {ch.approvedEligibleCount}
                        </td>
                        <td className="px-3.5 py-2.5">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              isComplete
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                                : isHighPriorityGap
                                ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                                : pubL === 0
                                ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                                : "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
                            }`}
                          >
                            {isComplete
                              ? "Lesson + Notes Complete"
                              : isHighPriorityGap
                              ? "High-Weight: Needs Lesson"
                              : pubL === 0
                              ? "Needs Full Lesson"
                              : "In Progress"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 1: Audit Report */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
              MEC Mapping &amp; Governance Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-slate-700 dark:text-slate-300">
                <p className="font-bold text-[#0B1F3A] dark:text-white">
                  Question Bank Integrity
                </p>
                <p>• Total Active CEE Questions: {audit.totalCeeQuestions}</p>
                <p>
                  • Approved Official-Mock Eligible:{" "}
                  {audit.approvedEligibleQuestions}
                </p>
                <p>
                  • Sample/Demo Excluded from Official Mocks:{" "}
                  {audit.sampleExcludedQuestions}
                </p>
                <p>
                  • Questions Missing Chapter / Micro-Concept:{" "}
                  {audit.unmappedChapterQuestions} /{" "}
                  {audit.unmappedMicroConceptQuestions}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 space-y-1.5 text-slate-700 dark:text-slate-300">
                <p className="font-bold text-[#0B1F3A] dark:text-white">
                  Section Allocation vs Live Pool
                </p>
                {data.sections.map((sec) => (
                  <p key={sec.section}>
                    • {sec.label}: Target{" "}
                    <strong>{sec.requiredWeight} Qs</strong> — Live Verified{" "}
                    <strong>{sec.approvedEligibleCount}</strong>{" "}
                    {sec.readyForOfficialMock ? "(Ready)" : "(Shortfall)"}
                  </p>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                  Organizational Breakdown Nodes Flagged for Review (
                  {audit.flaggedOrganizationalNodes.length})
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                  These items provide finer drill structure where the official MEC PDF only specifies section/category weights (e.g., MAT). Verify or approve each node explicitly.
                </p>
              </div>
              <Link
                href="/admin/assessments"
                className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Open Question Bank →
              </Link>
            </div>

            {audit.flaggedOrganizationalNodes.length === 0 ? (
              <p className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                All syllabus nodes have been reviewed by an administrator.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                {audit.flaggedOrganizationalNodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-3 flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-950"
                  >
                    <div>
                      <p className="font-bold text-[#0B1F3A] dark:text-white">
                        [{node.nodeLevel}] {node.title}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        {node.chapterTitle} — {node.auditNote}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(() =>
                            resolveMicroNodeReviewAction(node.id, false)
                          )
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1.5 font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
                      >
                        Approve as Organizational
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          runAction(() =>
                            resolveMicroNodeReviewAction(node.id, true)
                          )
                        }
                        className="rounded-lg bg-[#1D4ED8] px-2.5 py-1.5 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        Mark Official MEC
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Chapter Weightage Governance */}
      {activeTab === "weights" && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                MEC 32-Chapter Question Weightage Editor
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                Total weight across all official MEC chapters must equal 200 to unlock Official 200-Q MEC Blueprint generation.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 text-xs font-extrabold text-[#1D4ED8] dark:text-cyan-300">
              Current Sum: {audit.blueprintTotalWeight} / 200 Qs
            </span>
          </div>

          <div className="space-y-4">
            {data.sections.map((sec) => (
              <div
                key={sec.section}
                className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden"
              >
                <div className="bg-slate-50 dark:bg-slate-900 px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-[#0B1F3A] dark:text-white">
                  <span>{sec.label}</span>
                  <span>
                    Section Weight: {sec.requiredWeight} Qs • Verified Pool:{" "}
                    {sec.approvedEligibleCount} Qs
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sec.chapters.map((chap) => (
                    <form
                      key={chap.id}
                      onSubmit={handleWeightSubmit}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs bg-white dark:bg-slate-950"
                    >
                      <input type="hidden" name="chapterId" value={chap.id} />
                      <div className="min-w-[220px]">
                        <p className="font-bold text-[#0B1F3A] dark:text-white">
                          {chap.title}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400">
                          Approved Pool: {chap.approvedEligibleCount} Qs •
                          Drafts: {chap.draftCount} • Unverified:{" "}
                          {chap.unverifiedCount}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-slate-600 dark:text-slate-300 font-semibold">
                          Weight:
                        </label>
                        <input
                          type="number"
                          name="mecWeight"
                          min={0}
                          max={100}
                          defaultValue={chap.mecWeight}
                          className="w-20 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 px-2 py-1.5 text-xs font-bold text-center"
                        />
                        <button
                          type="submit"
                          disabled={isPending}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] dark:bg-blue-600 hover:bg-[#123058] dark:hover:bg-blue-700 px-3 py-1.5 font-bold text-white disabled:opacity-50"
                        >
                          <Save className="h-3.5 w-3.5" />
                          Save
                        </button>
                      </div>
                    </form>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: Uncovered Zero-Question Micro-Concepts */}
      {activeTab === "gaps" && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            Micro-Concepts With Zero Questions (
            {audit.zeroQuestionMicroConcepts.length})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            These official syllabus items currently have 0 mapped MCQs. We never generate unverified placeholder questions — use the Question Bank or CSV import to add genuine MCQs mapped to these micro-concepts.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[540px] overflow-y-auto pr-1">
            {audit.zeroQuestionMicroConcepts.map((mc) => (
              <div
                key={mc.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs flex items-center justify-between gap-2 bg-slate-50/50 dark:bg-slate-950"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#0B1F3A] dark:text-white truncate">
                    {mc.title}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 uppercase text-[10px] font-semibold">
                    {mc.mecSection} • {mc.chapterTitle}
                  </p>
                </div>
                <Link
                  href="/admin/assessments"
                  className="shrink-0 rounded-lg bg-[#1D4ED8] px-2.5 py-1 text-[11px] font-bold text-white"
                >
                  Add MCQ
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Exact Hash Duplicates */}
      {activeTab === "duplicates" && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <Copy className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
            Exact Normalized Question Text Duplicates (
            {audit.duplicateGroups.length})
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Questions sharing the same MD5 normalized text hash across the CEE pool. Archive redundant copies so students never see duplicate items in drills or mocks.
          </p>

          {audit.duplicateGroups.length === 0 ? (
            <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              No duplicate question hashes found across the CEE pool.
            </p>
          ) : (
            <div className="space-y-3">
              {audit.duplicateGroups.map((grp) => (
                <div
                  key={grp.contentHash}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-50 dark:bg-amber-950/60 px-2.5 py-0.5 font-bold text-amber-800 dark:text-amber-300">
                      {grp.count} copies share hash {grp.contentHash.slice(0, 10)}
                    </span>
                  </div>
                  <p className="font-semibold text-[#0B1F3A] dark:text-white">{grp.excerpt}…</p>
                  <div className="flex flex-wrap gap-2">
                    {grp.sampleQuestionIds.map((qId, idx) => (
                      <div
                        key={qId}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1 text-slate-700 dark:text-slate-200"
                      >
                        <span className="font-mono text-[11px]">
                          {idx === 0 ? "Keep:" : "Copy:"} {qId.slice(0, 8)}
                        </span>
                        {idx > 0 && (
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              runAction(() =>
                                archiveDuplicateQuestionAction(qId)
                              )
                            }
                            className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400 font-bold hover:underline disabled:opacity-50"
                          >
                            <Archive className="h-3 w-3" />
                            Archive Copy
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: Add Micro-Syllabus Node */}
      {activeTab === "add_node" && (
        <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
            Add Topic, Subtopic, or Micro-Concept
          </h2>

          <form onSubmit={handleAddNodeSubmit} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Chapter
                </label>
                <select
                  name="chapterId"
                  value={selectedChapterId}
                  onChange={(e) => {
                    setSelectedChapterId(e.target.value);
                    setParentId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                >
                  {allChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.mecSection}] {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Hierarchy Level
                </label>
                <select
                  name="nodeLevel"
                  value={nodeLevel}
                  onChange={(e) => {
                    setNodeLevel(e.target.value as SyllabusNodeLevel);
                    setParentId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                >
                  <option value="topic">Topic</option>
                  <option value="subtopic">Subtopic</option>
                  <option value="micro_concept">Micro-Concept</option>
                </select>
              </div>
            </div>

            {nodeLevel !== "topic" && (
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                  Parent {nodeLevel === "subtopic" ? "Topic" : "Subtopic"}
                </label>
                <select
                  name="parentId"
                  required
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 px-3 py-2 text-xs"
                >
                  <option value="">Select parent node…</option>
                  {availableParentOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                Title
              </label>
              <input
                type="text"
                name="title"
                required
                value={nodeTitle}
                onChange={(e) => setNodeTitle(e.target.value)}
                placeholder="e.g., Bohr model energy quantization and spectral series"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 dark:text-slate-300 mb-1">
                Auto-Mapping Keywords (comma-separated)
              </label>
              <input
                type="text"
                name="keywords"
                value={nodeKeywords}
                onChange={(e) => setNodeKeywords(e.target.value)}
                placeholder="bohr, lyman, balmer, spectral, ionization"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 px-3 py-2 text-xs"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                name="isOfficialMec"
                checked={isOfficialMec}
                onChange={(e) => setIsOfficialMec(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-600"
              />
              Verified directly against Official MEC Syllabus document
            </label>

            <div>
              <button
                type="submit"
                disabled={isPending}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Add Syllabus Node
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
