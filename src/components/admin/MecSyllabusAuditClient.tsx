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
    "audit" | "weights" | "gaps" | "duplicates" | "add_node"
  >("audit");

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
              ? "border-red-200 bg-red-50 text-red-800"
              : "border-emerald-200 bg-emerald-50 text-emerald-800"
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
        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Blueprint Sum
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              audit.blueprintTotalWeight === 200
                ? "text-emerald-700"
                : "text-amber-700"
            }`}
          >
            {audit.blueprintTotalWeight}/200
          </p>
          <p className="text-[11px] text-slate-500">
            {audit.chaptersCount} MEC chapters
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Syllabus Nodes
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
            {audit.totalMicroNodes}
          </p>
          <p className="text-[11px] text-slate-500">
            {audit.topicsCount}T • {audit.subtopicsCount}S •{" "}
            {audit.microConceptsCount}MC
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Official Mock Ready
          </p>
          <p
            className={`text-2xl font-extrabold mt-1 ${
              audit.isOfficialMockReady ? "text-emerald-700" : "text-rose-700"
            }`}
          >
            {audit.isOfficialMockReady ? "YES" : "BLOCKED"}
          </p>
          <p className="text-[11px] text-slate-500">
            {audit.approvedEligibleQuestions} verified Qs
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Uncovered Concepts
          </p>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">
            {audit.zeroQuestionMicroConcepts.length}
          </p>
          <p className="text-[11px] text-slate-500">
            0-question gaps (honest)
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Draft / Unverified
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
            {audit.draftQuestions} / {audit.unverifiedQuestions}
          </p>
          <p className="text-[11px] text-slate-500">
            Excluded until verified
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase">
            Hash Duplicates
          </p>
          <p className="text-2xl font-extrabold text-[#0B1F3A] mt-1">
            {audit.duplicateGroups.length}
          </p>
          <p className="text-[11px] text-slate-500">
            Exact normalized matches
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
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
                  | "audit"
                  | "weights"
                  | "gaps"
                  | "duplicates"
                  | "add_node"
              )
            }
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
              activeTab === t.id
                ? "bg-[#0B1F3A] text-white"
                : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Audit Report */}
      {activeTab === "audit" && (
        <div className="space-y-6">
          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-extrabold text-[#0B1F3A] flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" />
              MEC Mapping &amp; Governance Summary
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="font-bold text-[#0B1F3A]">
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
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5">
                <p className="font-bold text-[#0B1F3A]">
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

          <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#0B1F3A]">
                  Organizational Breakdown Nodes Flagged for Review (
                  {audit.flaggedOrganizationalNodes.length})
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  These items provide finer drill structure where the official MEC PDF only specifies section/category weights (e.g., MAT). Verify or approve each node explicitly.
                </p>
              </div>
              <Link
                href="/admin/assessments"
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#0B1F3A] hover:bg-slate-50"
              >
                Open Question Bank →
              </Link>
            </div>

            {audit.flaggedOrganizationalNodes.length === 0 ? (
              <p className="text-xs text-emerald-700 font-semibold">
                All syllabus nodes have been reviewed by an administrator.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden text-xs">
                {audit.flaggedOrganizationalNodes.map((node) => (
                  <div
                    key={node.id}
                    className="p-3 flex flex-wrap items-center justify-between gap-3 bg-white"
                  >
                    <div>
                      <p className="font-bold text-[#0B1F3A]">
                        [{node.nodeLevel}] {node.title}
                      </p>
                      <p className="text-slate-500">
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
                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-[#0B1F3A]">
                MEC 32-Chapter Question Weightage Editor
              </h2>
              <p className="text-xs text-slate-600">
                Total weight across all official MEC chapters must equal 200 to unlock Official 200-Q MEC Blueprint generation.
              </p>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-extrabold text-[#1D4ED8]">
              Current Sum: {audit.blueprintTotalWeight} / 200 Qs
            </span>
          </div>

          <div className="space-y-4">
            {data.sections.map((sec) => (
              <div
                key={sec.section}
                className="rounded-xl border border-slate-200 overflow-hidden"
              >
                <div className="bg-slate-50 px-4 py-2.5 flex items-center justify-between text-xs font-extrabold text-[#0B1F3A]">
                  <span>{sec.label}</span>
                  <span>
                    Section Weight: {sec.requiredWeight} Qs • Verified Pool:{" "}
                    {sec.approvedEligibleCount} Qs
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {sec.chapters.map((chap) => (
                    <form
                      key={chap.id}
                      onSubmit={handleWeightSubmit}
                      className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs bg-white"
                    >
                      <input type="hidden" name="chapterId" value={chap.id} />
                      <div className="min-w-[220px]">
                        <p className="font-bold text-[#0B1F3A]">
                          {chap.title}
                        </p>
                        <p className="text-slate-500">
                          Approved Pool: {chap.approvedEligibleCount} Qs •
                          Drafts: {chap.draftCount} • Unverified:{" "}
                          {chap.unverifiedCount}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="text-slate-600 font-semibold">
                          Weight:
                        </label>
                        <input
                          type="number"
                          name="mecWeight"
                          min={0}
                          max={100}
                          defaultValue={chap.mecWeight}
                          className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 text-xs font-bold text-center"
                        />
                        <button
                          type="submit"
                          disabled={isPending}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] hover:bg-[#123058] px-3 py-1.5 font-bold text-white disabled:opacity-50"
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
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] flex items-center gap-2">
            <Layers className="h-5 w-5 text-amber-600" />
            Micro-Concepts With Zero Questions (
            {audit.zeroQuestionMicroConcepts.length})
          </h2>
          <p className="text-xs text-slate-600">
            These official syllabus items currently have 0 mapped MCQs. We never generate unverified placeholder questions — use the Question Bank or CSV import to add genuine MCQs mapped to these micro-concepts.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[540px] overflow-y-auto pr-1">
            {audit.zeroQuestionMicroConcepts.map((mc) => (
              <div
                key={mc.id}
                className="rounded-xl border border-slate-200 p-3 text-xs flex items-center justify-between gap-2 bg-slate-50/50"
              >
                <div className="min-w-0">
                  <p className="font-bold text-[#0B1F3A] truncate">
                    {mc.title}
                  </p>
                  <p className="text-slate-500 uppercase text-[10px] font-semibold">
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
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] flex items-center gap-2">
            <Copy className="h-5 w-5 text-[#1D4ED8]" />
            Exact Normalized Question Text Duplicates (
            {audit.duplicateGroups.length})
          </h2>
          <p className="text-xs text-slate-600">
            Questions sharing the same MD5 normalized text hash across the CEE pool. Archive redundant copies so students never see duplicate items in drills or mocks.
          </p>

          {audit.duplicateGroups.length === 0 ? (
            <p className="text-xs font-semibold text-emerald-700">
              No duplicate question hashes found across the CEE pool.
            </p>
          ) : (
            <div className="space-y-3">
              {audit.duplicateGroups.map((grp) => (
                <div
                  key={grp.contentHash}
                  className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 font-bold text-amber-800">
                      {grp.count} copies share hash {grp.contentHash.slice(0, 10)}
                    </span>
                  </div>
                  <p className="font-semibold text-[#0B1F3A]">{grp.excerpt}…</p>
                  <div className="flex flex-wrap gap-2">
                    {grp.sampleQuestionIds.map((qId, idx) => (
                      <div
                        key={qId}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1"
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
                            className="inline-flex items-center gap-1 text-rose-700 font-bold hover:underline disabled:opacity-50"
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
        <section className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-extrabold text-[#0B1F3A] flex items-center gap-2">
            <ClipboardCheck className="h-5 w-5 text-[#1D4ED8]" />
            Add Topic, Subtopic, or Micro-Concept
          </h2>

          <form onSubmit={handleAddNodeSubmit} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Chapter
                </label>
                <select
                  name="chapterId"
                  value={selectedChapterId}
                  onChange={(e) => {
                    setSelectedChapterId(e.target.value);
                    setParentId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  {allChapters.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.mecSection}] {c.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Hierarchy Level
                </label>
                <select
                  name="nodeLevel"
                  value={nodeLevel}
                  onChange={(e) => {
                    setNodeLevel(e.target.value as SyllabusNodeLevel);
                    setParentId("");
                  }}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                >
                  <option value="topic">Topic</option>
                  <option value="subtopic">Subtopic</option>
                  <option value="micro_concept">Micro-Concept</option>
                </select>
              </div>
            </div>

            {nodeLevel !== "topic" && (
              <div>
                <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                  Parent {nodeLevel === "subtopic" ? "Topic" : "Subtopic"}
                </label>
                <select
                  name="parentId"
                  required
                  value={parentId}
                  onChange={(e) => setParentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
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
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Title
              </label>
              <input
                type="text"
                name="title"
                required
                value={nodeTitle}
                onChange={(e) => setNodeTitle(e.target.value)}
                placeholder="e.g., Bohr model energy quantization and spectral series"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">
                Auto-Mapping Keywords (comma-separated)
              </label>
              <input
                type="text"
                name="keywords"
                value={nodeKeywords}
                onChange={(e) => setNodeKeywords(e.target.value)}
                placeholder="bohr, lyman, balmer, spectral, ionization"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                name="isOfficialMec"
                checked={isOfficialMec}
                onChange={(e) => setIsOfficialMec(e.target.checked)}
                className="rounded border-slate-300"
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
