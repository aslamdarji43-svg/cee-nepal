"use client";

import { useMemo, useState, useTransition } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { MindMapViewer } from "@/components/visual/MindMapViewer";
import { ConceptPostcardGrid } from "@/components/visual/ConceptPostcardGrid";
import { FormulaSheetPanel } from "@/components/visual/FormulaSheetPanel";
import { InteractiveFlashcardDeck } from "@/components/visual/InteractiveFlashcardDeck";
import { ComparisonAndFlowPanel } from "@/components/visual/ComparisonAndFlowPanel";
import { sanitizeSvgMarkup } from "@/lib/security/svg-sanitizer";
import { VALID_SVG_DIAGRAM_KEYS } from "@/lib/learning/smart-notes-validator";
import {
  deleteChapterVisualResourceAction,
  saveChapterVisualResourceAction,
  toggleVisualResourcePublishAction,
  uploadSmartNoteDiagramAction,
} from "@/app/admin/notes/actions";
import type { AdminVisualStudioData } from "@/lib/learning/visual-admin";
import type { SvgDiagramKey } from "@/types/smart-notes";
import type {
  ChapterVisualResourceRecord,
  ComparisonTablePayload,
  ConceptPostcardLayout,
  ConceptPostcardPayload,
  DiagramPayload,
  FlashcardPayload,
  FlowchartPayload,
  FormulaSheetPayload,
  MindMapNode,
  MindMapNodeType,
  MindMapPayload,
  VisualResourcePayload,
  VisualResourceType,
  VisualVerificationStatus,
} from "@/types/visual-learning";

interface VisualToolkitCmsPanelProps {
  initialData: AdminVisualStudioData;
}

const RESOURCE_TYPE_LABELS: Record<VisualResourceType, string> = {
  mind_map: "Mind Map",
  concept_postcard: "Concept Postcard",
  formula_sheet: "Formula Sheet Entry",
  flashcard: "Flashcard",
  comparison_table: "Comparison Table",
  flowchart: "Flowchart / Process",
  diagram: "Diagram / Sanitized SVG",
  revision_note: "Revision Note",
};

const EDITABLE_TYPES: VisualResourceType[] = [
  "mind_map",
  "concept_postcard",
  "formula_sheet",
  "flashcard",
  "comparison_table",
  "flowchart",
  "diagram",
];

function createEmptyPayload(type: VisualResourceType, chapterTitle: string): VisualResourcePayload {
  switch (type) {
    case "mind_map":
      return {
        centralTopic: chapterTitle,
        summary: `High-yield topic hierarchy for ${chapterTitle}.`,
        branches: [
          {
            id: "b-1",
            label: "Core Definitions",
            nodeType: "definition",
            detail: "Primary laws, terms, and scope.",
            children: [
              {
                id: "b-1-1",
                label: "Key Concept A",
                nodeType: "topic",
                detail: "Add explanation or condition.",
              },
            ],
          },
        ],
      };
    case "concept_postcard":
      return {
        layout: "concept",
        definition: "Concise verified definition.",
        explanation: "Clear student-friendly explanation in 2-3 lines.",
        keyFacts: ["Fact 1 (verified against MEC syllabus).", "Fact 2."],
        examTrap: "Common MCQ confusion or trap to avoid.",
        memoryTrick: "Optional mnemonic or recall hook.",
      };
    case "formula_sheet":
      return {
        formulaName: "Key Equation",
        formulaLatex: "$$E = mc^2$$",
        subtopic: "Core Concepts",
        variables: [
          { symbol: "$E$", meaning: "Energy", unit: "J" },
          { symbol: "$m$", meaning: "Mass", unit: "kg" },
        ],
        siUnit: "J",
        dimensions: "$[ML^2T^{-2}]$",
        applicableConditions: "Specify validity conditions clearly.",
        relatedVariations: ["Derived form or ratio"],
        solvedExample: {
          problem: "Write a short numerical problem.",
          steps: ["Step 1: Identify SI inputs.", "Step 2: Compute result."],
          answer: "Final answer with unit",
        },
        commonMistakes: "Watch unit conversions.",
        examApplication: "Used in MECEE-BL numericals.",
      };
    case "flashcard":
      return {
        front: "Question or prompt?",
        back: "Verified concise answer.",
        hint: "Optional clue",
        subtopic: "High-Yield Recall",
      };
    case "comparison_table":
      return {
        headers: ["Parameter", "Concept A", "Concept B"],
        rows: [
          ["Location", "Value A1", "Value B1"],
          ["Mechanism", "Value A2", "Value B2"],
        ],
        caption: "Key examination distinctions.",
      };
    case "flowchart":
      return {
        layout: "linear",
        nodes: [
          { label: "Initial Step", detail: "Substrate or starting condition", condition: "Enzyme / Stimulus" },
          { label: "Final Step", detail: "Product or physiological outcome" },
        ],
        caption: "Step-by-step sequence.",
      };
    default:
      return {
        diagramKey: "projectile_motion",
        caption: "Clear caption describing labelled features.",
      };
  }
}

export function VisualToolkitCmsPanel({ initialData }: VisualToolkitCmsPanelProps) {
  const [resources, setResources] = useState<ChapterVisualResourceRecord[]>(
    initialData.resources
  );
  const subjects = useMemo(() => {
    const map = new Map<string, { id: string; title: string; pathwayTitle: string }>();
    for (const ch of initialData.chapters) {
      if (!map.has(ch.subjectId)) {
        map.set(ch.subjectId, {
          id: ch.subjectId,
          title: `${ch.pathwayTitle} — ${ch.subjectTitle}`,
          pathwayTitle: ch.pathwayTitle,
        });
      }
    }
    return Array.from(map.values());
  }, [initialData.chapters]);

  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? "");
  const filteredChapters = useMemo(
    () => initialData.chapters.filter((c) => !subjectId || c.subjectId === subjectId),
    [initialData.chapters, subjectId]
  );

  const [chapterId, setChapterId] = useState(filteredChapters[0]?.chapterId ?? "");
  const currentChapter = useMemo(
    () =>
      initialData.chapters.find((c) => c.chapterId === chapterId) ??
      filteredChapters[0] ??
      null,
    [initialData.chapters, filteredChapters, chapterId]
  );

  const [topicId, setTopicId] = useState<string>("");
  const [lessonId, setLessonId] = useState<string>("");
  const availableLessons = useMemo(() => {
    if (!currentChapter) return [];
    const tp = currentChapter.topics.find((t) => t.id === topicId);
    return tp ? tp.lessons : currentChapter.topics.flatMap((t) => t.lessons);
  }, [currentChapter, topicId]);

  // Editor State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [resourceType, setResourceType] =
    useState<VisualResourceType>("concept_postcard");
  const [title, setTitle] = useState("");
  const [subtopicLabel, setSubtopicLabel] = useState("");
  const [summary, setSummary] = useState("");
  const [sourceReference, setSourceReference] = useState("");
  const [authorName, setAuthorName] = useState("CEE Nepal Academic Team");
  const [verificationStatus, setVerificationStatus] =
    useState<VisualVerificationStatus>("draft");
  const [isPublished, setIsPublished] = useState(false);
  const [payload, setPayload] = useState<VisualResourcePayload>(() =>
    createEmptyPayload("concept_postcard", currentChapter?.chapterTitle ?? "Chapter")
  );
  const [showPreview, setShowPreview] = useState(true);
  const [searchList, setSearchList] = useState("");
  const [toast, setToast] = useState<{ ok: boolean; msg: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  function resetForm(nextType: VisualResourceType = resourceType) {
    setEditingId(null);
    setResourceType(nextType);
    setTitle("");
    setSummary("");
    setVerificationStatus("draft");
    setIsPublished(false);
    setPayload(createEmptyPayload(nextType, currentChapter?.chapterTitle ?? "Chapter"));
  }

  function loadResourceForEdit(res: ChapterVisualResourceRecord) {
    setEditingId(res.id);
    setSubjectId(res.subject_id);
    setChapterId(res.chapter_id);
    setTopicId(res.topic_id ?? "");
    setLessonId(res.lesson_id ?? "");
    setResourceType(res.resource_type);
    setTitle(res.title);
    setSubtopicLabel(res.subtopic_label);
    setSummary(res.summary);
    setSourceReference(res.source_reference);
    setAuthorName(res.author_name);
    setVerificationStatus(res.verification_status);
    setIsPublished(res.is_published);
    setPayload(structuredClone(res.payload));
    setToast(null);
  }

  const chapterResources = useMemo(() => {
    const q = searchList.trim().toLowerCase();
    return resources.filter((r) => {
      if (currentChapter && r.chapter_id !== currentChapter.chapterId) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.subtopic_label.toLowerCase().includes(q) ||
        r.resource_type.toLowerCase().includes(q)
      );
    });
  }, [resources, currentChapter, searchList]);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !currentChapter) return;
    const fd = new FormData();
    fd.append("file", file);
    fd.append("chapterSlug", currentChapter.chapterSlug);

    startTransition(async () => {
      const res = await uploadSmartNoteDiagramAction(fd);
      if (!res.ok || !res.publicUrl) {
        setToast({ ok: false, msg: res.error ?? "Upload failed." });
        return;
      }
      setPayload((prev) => ({
        ...prev,
        imageUrl: res.publicUrl,
      }));
      setToast({ ok: true, msg: "Diagram uploaded & sanitized cleanly!" });
    });
  }

  function handleSave(publishRequested: boolean) {
    if (!currentChapter) return;
    if (publishRequested && verificationStatus !== "verified") {
      setToast({
        ok: false,
        msg: "Unverified educational resources cannot be published. Change Verification Status to Verified first.",
      });
      return;
    }

    startTransition(async () => {
      const res = await saveChapterVisualResourceAction({
        id: editingId,
        chapterId: currentChapter.chapterId,
        chapterSlug: currentChapter.chapterSlug,
        topicId: topicId || null,
        lessonId: lessonId || null,
        subjectId: currentChapter.subjectId,
        pathwayId: currentChapter.pathwayId,
        mecSection: currentChapter.mecSection,
        subtopicLabel,
        resourceType,
        title: title.trim() || `${RESOURCE_TYPE_LABELS[resourceType]} — ${currentChapter.chapterTitle}`,
        summary,
        payload,
        sourceReference,
        authorName,
        verificationStatus,
        isPublished: publishRequested,
        displayOrder: chapterResources.length + 1,
      });

      if (!res.ok || !res.id) {
        setToast({ ok: false, msg: res.error ?? "Failed to save resource." });
        return;
      }

      const savedRecord: ChapterVisualResourceRecord = {
        id: res.id,
        chapter_id: currentChapter.chapterId,
        topic_id: topicId || null,
        lesson_id: lessonId || null,
        subject_id: currentChapter.subjectId,
        pathway_id: currentChapter.pathwayId,
        mec_section: currentChapter.mecSection,
        subtopic_label: subtopicLabel,
        resource_type: resourceType,
        title: title.trim() || `${RESOURCE_TYPE_LABELS[resourceType]} — ${currentChapter.chapterTitle}`,
        summary,
        payload,
        source_reference: sourceReference,
        author_name: authorName,
        verification_status: verificationStatus,
        is_published: publishRequested,
        display_order: chapterResources.length + 1,
        created_by: null,
        updated_by: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      setResources((prev) => {
        const idx = prev.findIndex((item) => item.id === savedRecord.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = savedRecord;
          return copy;
        }
        return [savedRecord, ...prev];
      });
      setEditingId(savedRecord.id);
      setIsPublished(publishRequested);
      setToast({
        ok: true,
        msg: publishRequested
          ? "Verified resource saved & published live!"
          : "Saved as draft / reviewed.",
      });
    });
  }

  return (
    <div className="space-y-6">
      {/* Cascading Chapter & Hierarchy Selector */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              1. Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => {
                const nextSub = e.target.value;
                setSubjectId(nextSub);
                const firstChap = initialData.chapters.find((c) => c.subjectId === nextSub);
                if (firstChap) {
                  setChapterId(firstChap.chapterId);
                  setTopicId("");
                  setLessonId("");
                }
              }}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              2. Chapter
            </label>
            <select
              value={currentChapter?.chapterId ?? ""}
              onChange={(e) => {
                setChapterId(e.target.value);
                setTopicId("");
                setLessonId("");
              }}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              {filteredChapters.map((c) => (
                <option key={c.chapterId} value={c.chapterId}>
                  {c.chapterTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              3. Topic (Optional)
            </label>
            <select
              value={topicId}
              onChange={(e) => {
                setTopicId(e.target.value);
                setLessonId("");
              }}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              <option value="">All Topics in Chapter</option>
              {(currentChapter?.topics ?? []).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
              4. Lesson Link (Optional)
            </label>
            <select
              value={lessonId}
              onChange={(e) => setLessonId(e.target.value)}
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              <option value="">Chapter-Wide Visual Resource</option>
              {availableLessons.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
            toast.ok
              ? "border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
              : "border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200"
          }`}
        >
          {toast.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Structured Editor + Live Preview */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#ECEAE4] dark:border-slate-800">
            <div className="flex flex-wrap gap-1.5">
              {EDITABLE_TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => resetForm(t)}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                    resourceType === t
                      ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                      : "bg-[#F3F1EC] dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {RESOURCE_TYPE_LABELS[t]}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>
          </div>

          {/* Core Metadata */}
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-white mb-1">
                Resource Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Bohr Radius Formula & Energy Levels"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#0F294A] dark:text-white mb-1">
                Subtopic Label
              </label>
              <input
                type="text"
                value={subtopicLabel}
                onChange={(e) => setSubtopicLabel(e.target.value)}
                placeholder="e.g. Atomic Models / Cell Organelles"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
              />
            </div>
          </div>

          {/* Type-specific Code-Free Form Builders */}
          {resourceType === "mind_map" && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#0F294A] dark:text-white mb-1">
                  Central Node Title
                </label>
                <input
                  type="text"
                  value={(payload as MindMapPayload).centralTopic ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as MindMapPayload),
                      centralTopic: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#0F294A] dark:text-white">
                    Branches
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const mm = payload as MindMapPayload;
                      setPayload({
                        ...mm,
                        branches: [
                          ...(mm.branches ?? []),
                          {
                            id: `b-${Date.now()}`,
                            label: "New Branch",
                            nodeType: "topic",
                            detail: "",
                            children: [],
                          },
                        ],
                      });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#155742]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Branch
                  </button>
                </div>
                {((payload as MindMapPayload).branches ?? []).map((br, idx) => (
                  <div
                    key={br.id}
                    className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900 p-3 space-y-2"
                  >
                    <div className="grid sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={br.label}
                        onChange={(e) => {
                          const mm = structuredClone(payload as MindMapPayload);
                          mm.branches[idx].label = e.target.value;
                          setPayload(mm);
                        }}
                        placeholder="Branch title"
                        className="sm:col-span-2 rounded border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      />
                      <select
                        value={br.nodeType}
                        onChange={(e) => {
                          const mm = structuredClone(payload as MindMapPayload);
                          mm.branches[idx].nodeType = e.target.value as MindMapNodeType;
                          setPayload(mm);
                        }}
                        className="rounded border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-xs"
                      >
                        <option value="topic">Topic</option>
                        <option value="definition">Definition</option>
                        <option value="mechanism">Mechanism</option>
                        <option value="formula">Formula</option>
                        <option value="example">Example</option>
                        <option value="exam_fact">Exam Fact</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={br.detail ?? ""}
                      onChange={(e) => {
                        const mm = structuredClone(payload as MindMapPayload);
                        mm.branches[idx].detail = e.target.value;
                        setPayload(mm);
                      }}
                      placeholder="Short branch summary"
                      className="w-full rounded border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    />
                    <textarea
                      rows={2}
                      value={(br.children ?? []).map((c) => c.label).join("\n")}
                      onChange={(e) => {
                        const mm = structuredClone(payload as MindMapPayload);
                        mm.branches[idx].children = e.target.value
                          .split(/\r?\n/)
                          .filter(Boolean)
                          .map((lbl, cIdx): MindMapNode => ({
                            id: `${br.id}-c-${cIdx}`,
                            label: lbl.trim(),
                            nodeType: br.nodeType,
                          }));
                        setPayload(mm);
                      }}
                      placeholder="Sub-branches (one per line)"
                      className="w-full rounded border border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {resourceType === "concept_postcard" && (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Card Layout</label>
                  <select
                    value={(payload as ConceptPostcardPayload).layout ?? "concept"}
                    onChange={(e) =>
                      setPayload({
                        ...(payload as ConceptPostcardPayload),
                        layout: e.target.value as ConceptPostcardLayout,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                  >
                    <option value="concept">Core Concept Card</option>
                    <option value="scientist">Scientist &amp; Discovery</option>
                    <option value="terminology">Biological Terminology</option>
                    <option value="physics_law">Physics Law Card</option>
                    <option value="chemistry_reaction">Chemistry Reaction Card</option>
                    <option value="comparison">Comparison Card</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Optional Formula (LaTeX)</label>
                  <input
                    type="text"
                    value={(payload as ConceptPostcardPayload).formulaLatex ?? ""}
                    onChange={(e) =>
                      setPayload({
                        ...(payload as ConceptPostcardPayload),
                        formulaLatex: e.target.value || undefined,
                      })
                    }
                    placeholder="e.g. $$PV = nRT$$"
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                  />
                </div>
              </div>
              <textarea
                rows={2}
                value={(payload as ConceptPostcardPayload).definition ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as ConceptPostcardPayload),
                    definition: e.target.value,
                  })
                }
                placeholder="Short precise definition"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                value={((payload as ConceptPostcardPayload).keyFacts ?? []).join("\n")}
                onChange={(e) =>
                  setPayload({
                    ...(payload as ConceptPostcardPayload),
                    keyFacts: e.target.value.split(/\r?\n/).filter(Boolean),
                  })
                }
                placeholder="Key scientific facts (one bullet per line)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={(payload as ConceptPostcardPayload).examTrap ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as ConceptPostcardPayload),
                      examTrap: e.target.value || undefined,
                    })
                  }
                  placeholder="Common CEE exam trap"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={(payload as ConceptPostcardPayload).memoryTrick ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as ConceptPostcardPayload),
                      memoryTrick: e.target.value || undefined,
                    })
                  }
                  placeholder="Mnemonic / Memory trick"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {resourceType === "formula_sheet" && (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={(payload as FormulaSheetPayload).formulaName ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as FormulaSheetPayload),
                      formulaName: e.target.value,
                      subtopic: subtopicLabel || "Core Formula",
                    })
                  }
                  placeholder="Formula Name"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={(payload as FormulaSheetPayload).siUnit ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as FormulaSheetPayload),
                      siUnit: e.target.value,
                    })
                  }
                  placeholder="SI Unit (e.g. J, N/m²)"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={(payload as FormulaSheetPayload).dimensions ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as FormulaSheetPayload),
                      dimensions: e.target.value,
                    })
                  }
                  placeholder="Dimensions e.g. $[ML^2T^{-2}]$"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={(payload as FormulaSheetPayload).formulaLatex ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FormulaSheetPayload),
                    formulaLatex: e.target.value,
                    subtopic: subtopicLabel || (payload as FormulaSheetPayload).subtopic || "Core",
                  })
                }
                placeholder="Mathematical notation in LaTeX (e.g. $$F = \\frac{Gm_1m_2}{r^2}$$)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-mono"
              />
              <textarea
                rows={3}
                value={((payload as FormulaSheetPayload).variables ?? [])
                  .map((v) => `${v.symbol} | ${v.meaning} | ${v.unit ?? ""}`)
                  .join("\n")}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FormulaSheetPayload),
                    variables: e.target.value
                      .split(/\r?\n/)
                      .filter(Boolean)
                      .map((line) => {
                        const [symbol = "", meaning = "", unit = ""] = line
                          .split("|")
                          .map((s) => s.trim());
                        return { symbol, meaning, unit: unit || undefined };
                      }),
                  })
                }
                placeholder="Variables: symbol | meaning | unit (one per line)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <div className="grid sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={(payload as FormulaSheetPayload).applicableConditions ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as FormulaSheetPayload),
                      applicableConditions: e.target.value,
                    })
                  }
                  placeholder="Applicable conditions"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  value={(payload as FormulaSheetPayload).commonMistakes ?? ""}
                  onChange={(e) =>
                    setPayload({
                      ...(payload as FormulaSheetPayload),
                      commonMistakes: e.target.value,
                    })
                  }
                  placeholder="Common numerical mistakes"
                  className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                value={(payload as FormulaSheetPayload).examApplication ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FormulaSheetPayload),
                    examApplication: e.target.value,
                  })
                }
                placeholder="Relevant MECEE-BL application note"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </div>
          )}

          {resourceType === "flashcard" && (
            <div className="space-y-3">
              <textarea
                rows={2}
                value={(payload as FlashcardPayload).front ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FlashcardPayload),
                    front: e.target.value,
                    subtopic: subtopicLabel || "Flashcard",
                  })
                }
                placeholder="Front question / recall prompt"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <textarea
                rows={3}
                value={(payload as FlashcardPayload).back ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FlashcardPayload),
                    back: e.target.value,
                  })
                }
                placeholder="Back verified answer"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={(payload as FlashcardPayload).hint ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FlashcardPayload),
                    hint: e.target.value || undefined,
                  })
                }
                placeholder="Optional hint"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </div>
          )}

          {resourceType === "comparison_table" && (
            <div className="space-y-3">
              <input
                type="text"
                value={((payload as ComparisonTablePayload).headers ?? []).join(" | ")}
                onChange={(e) =>
                  setPayload({
                    ...(payload as ComparisonTablePayload),
                    headers: e.target.value.split("|").map((s) => s.trim()),
                  })
                }
                placeholder="Columns separated by | (e.g. Property | Mitosis | Meiosis)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <textarea
                rows={5}
                value={((payload as ComparisonTablePayload).rows ?? [])
                  .map((row) => row.join(" | "))
                  .join("\n")}
                onChange={(e) =>
                  setPayload({
                    ...(payload as ComparisonTablePayload),
                    rows: e.target.value
                      .split(/\r?\n/)
                      .filter(Boolean)
                      .map((line) => line.split("|").map((c) => c.trim())),
                  })
                }
                placeholder="Rows (one per line, cells separated by |)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-mono"
              />
            </div>
          )}

          {resourceType === "flowchart" && (
            <div className="space-y-3">
              <select
                value={(payload as FlowchartPayload).layout ?? "linear"}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FlowchartPayload),
                    layout: e.target.value as "linear" | "cycle" | "branch",
                  })
                }
                className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              >
                <option value="linear">Linear Pathway</option>
                <option value="cycle">Cyclic Pathway</option>
                <option value="branch">Branching Classification</option>
              </select>
              <textarea
                rows={5}
                value={((payload as FlowchartPayload).nodes ?? [])
                  .map((n) => `${n.label} | ${n.detail ?? ""} | ${n.condition ?? ""}`)
                  .join("\n")}
                onChange={(e) =>
                  setPayload({
                    ...(payload as FlowchartPayload),
                    nodes: e.target.value
                      .split(/\r?\n/)
                      .filter(Boolean)
                      .map((line) => {
                        const [label = "", detail = "", condition = ""] = line
                          .split("|")
                          .map((s) => s.trim());
                        return {
                          label,
                          detail: detail || undefined,
                          condition: condition || undefined,
                        };
                      }),
                  })
                }
                placeholder="Steps (one per line): Step Label | Detail | Arrow Condition"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
            </div>
          )}

          {resourceType === "diagram" && (
            <div className="space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold mb-1">Built-in Interactive Schematic</label>
                  <select
                    value={(payload as DiagramPayload).diagramKey ?? ""}
                    onChange={(e) =>
                      setPayload({
                        ...(payload as DiagramPayload),
                        diagramKey: (e.target.value || undefined) as SvgDiagramKey | undefined,
                      })
                    }
                    className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
                  >
                    <option value="">None (use upload or custom SVG)</option>
                    {VALID_SVG_DIAGRAM_KEYS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Upload Image / SVG</label>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7E2D6] bg-[#EDF6F2] px-3 py-2 text-xs font-semibold text-[#155742] cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Diagram File
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleFileUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              <input
                type="text"
                value={(payload as DiagramPayload).caption ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as DiagramPayload),
                    caption: e.target.value,
                  })
                }
                placeholder="Diagram caption"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs"
              />
              <textarea
                rows={4}
                value={(payload as DiagramPayload).sanitizedSvg ?? ""}
                onChange={(e) =>
                  setPayload({
                    ...(payload as DiagramPayload),
                    sanitizedSvg: e.target.value || undefined,
                  })
                }
                placeholder="Optional inline <svg>...</svg> markup (automatically sanitized against scripts)"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-mono"
              />
            </div>
          )}

          {/* Verification Governance Strip */}
          <div className="pt-3 border-t border-[#ECEAE4] dark:border-slate-800 grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold mb-1">Author</label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Source Reference</label>
              <input
                type="text"
                value={sourceReference}
                onChange={(e) => setSourceReference(e.target.value)}
                placeholder="e.g. Official MEC 2026 / NEB Class 11"
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Verification Status</label>
              <select
                value={verificationStatus}
                onChange={(e) => {
                  const next = e.target.value as VisualVerificationStatus;
                  setVerificationStatus(next);
                  if (next !== "verified") setIsPublished(false);
                }}
                className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-2.5 py-1.5 text-xs font-semibold"
              >
                <option value="draft">Draft (Unverified)</option>
                <option value="reviewed">Reviewed (Internal)</option>
                <option value="verified">Verified (Ready to Publish)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={() => resetForm(resourceType)}
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Reset Form
            </button>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleSave(false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F294A] px-3.5 py-2 text-xs font-semibold text-[#0F294A] dark:border-slate-600 dark:text-white"
              >
                <Save className="h-3.5 w-3.5" />
                Save Draft
              </button>
              <button
                type="button"
                disabled={isPending || verificationStatus !== "verified"}
                onClick={() => handleSave(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1B6B52] px-4 py-2 text-xs font-semibold text-white hover:bg-[#155742] disabled:opacity-50"
                title={
                  verificationStatus !== "verified"
                    ? "Mark Verification Status as Verified before publishing"
                    : "Publish resource to students"
                }
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isPending ? "Saving..." : isPublished ? "Update Published" : "Publish Live"}
              </button>
            </div>
          </div>
        </div>

        {/* Live Interactive Preview Column */}
        {showPreview && currentChapter && (
          <div className="lg:col-span-5 rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-[#0B121D] p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Live Student Preview ({RESOURCE_TYPE_LABELS[resourceType]})
            </p>
            {resourceType === "mind_map" && (
              <MindMapViewer
                items={[
                  {
                    resourceKey: "preview-mm",
                    title: title || "Mind Map Preview",
                    summary,
                    subtopic: subtopicLabel || currentChapter.chapterTitle,
                    sourceOrigin: "admin_cms",
                    verificationStatus,
                    mindMap: payload as MindMapPayload,
                  },
                ]}
              />
            )}
            {resourceType === "concept_postcard" && (
              <ConceptPostcardGrid
                chapterId={currentChapter.chapterId}
                items={[
                  {
                    resourceKey: "preview-card",
                    title: title || "Concept Postcard Preview",
                    subtopic: subtopicLabel || currentChapter.chapterTitle,
                    sourceOrigin: "admin_cms",
                    verificationStatus,
                    card: payload as ConceptPostcardPayload,
                  },
                ]}
                interactionsByKey={{}}
                isAuthenticated={false}
              />
            )}
            {resourceType === "formula_sheet" && (
              <FormulaSheetPanel
                chapterId={currentChapter.chapterId}
                chapterTitle={currentChapter.chapterTitle}
                formulas={[
                  {
                    resourceKey: "preview-formula",
                    title: title || "Formula Preview",
                    subtopic: subtopicLabel || "Subtopic",
                    sourceOrigin: "admin_cms",
                    verificationStatus,
                    formula: payload as FormulaSheetPayload,
                  },
                ]}
                interactionsByKey={{}}
                isAuthenticated={false}
              />
            )}
            {resourceType === "flashcard" && (
              <InteractiveFlashcardDeck
                cards={[
                  {
                    resourceKey: "preview-fc",
                    id: "preview-fc",
                    subtopic: subtopicLabel || currentChapter.chapterTitle,
                    sourceOrigin: "admin_cms",
                    verificationStatus,
                    card: payload as FlashcardPayload,
                  },
                ]}
                interactionsByKey={{}}
                isAuthenticated={false}
              />
            )}
            {resourceType === "comparison_table" && (
              <ComparisonAndFlowPanel
                comparisons={[
                  {
                    resourceKey: "preview-cmp",
                    title: title || "Comparison Table Preview",
                    subtopic: subtopicLabel || currentChapter.chapterTitle,
                    sourceOrigin: "admin_cms",
                    table: payload as ComparisonTablePayload,
                  },
                ]}
                flowcharts={[]}
                diagrams={[]}
              />
            )}
            {resourceType === "flowchart" && (
              <ComparisonAndFlowPanel
                comparisons={[]}
                flowcharts={[
                  {
                    resourceKey: "preview-flow",
                    title: title || "Flowchart Preview",
                    subtopic: subtopicLabel || currentChapter.chapterTitle,
                    sourceOrigin: "admin_cms",
                    flowchart: payload as FlowchartPayload,
                  },
                ]}
                diagrams={[]}
              />
            )}
            {resourceType === "diagram" && (
              <div className="space-y-2">
                {(payload as DiagramPayload).sanitizedSvg &&
                  !sanitizeSvgMarkup((payload as DiagramPayload).sanitizedSvg!).ok && (
                    <p className="text-xs font-bold text-rose-600">
                      {sanitizeSvgMarkup((payload as DiagramPayload).sanitizedSvg!).error}
                    </p>
                  )}
                <ComparisonAndFlowPanel
                  comparisons={[]}
                  flowcharts={[]}
                  diagrams={[
                    {
                      resourceKey: "preview-diag",
                      title: title || "Diagram Preview",
                      subtopic: subtopicLabel || currentChapter.chapterTitle,
                      sourceOrigin: "admin_cms",
                      diagram: payload as DiagramPayload,
                    },
                  ]}
                />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Existing Chapter Visual Resources Table */}
      <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
            Saved Visual Resources for {currentChapter?.chapterTitle ?? "Chapter"} ({chapterResources.length})
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchList}
              onChange={(e) => setSearchList(e.target.value)}
              placeholder="Search resources..."
              className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 pl-8 pr-3 py-1.5 text-xs"
            />
          </div>
        </div>

        {chapterResources.length === 0 ? (
          <p className="text-xs text-slate-500">
            No custom visual resources added to this chapter yet. Existing 32-chapter Smart Notes continue to synthesize default views automatically, and any resource you publish above merges cleanly on top.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-lg border border-[#ECEAE4] dark:border-slate-800">
            <table className="min-w-full text-xs text-left">
              <thead className="bg-[#FAF9F6] dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Title &amp; Subtopic</th>
                  <th className="px-3.5 py-2.5 font-semibold">Type</th>
                  <th className="px-3.5 py-2.5 font-semibold">Status &amp; Updated</th>
                  <th className="px-3.5 py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] dark:divide-slate-800">
                {chapterResources.map((res) => (
                  <tr key={res.id}>
                    <td className="px-3.5 py-2.5">
                      <p className="font-bold text-[#0F294A] dark:text-white">
                        {res.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {res.subtopic_label || "Chapter-wide"} &bull; {res.author_name}
                      </p>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="rounded bg-[#EEF3FA] dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-bold uppercase text-[#0F294A] dark:text-blue-200">
                        {RESOURCE_TYPE_LABELS[res.resource_type]}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            res.is_published
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200"
                              : res.verification_status === "verified"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200"
                                : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-200"
                          }`}
                        >
                          {res.is_published ? "Published" : res.verification_status}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {res.updated_at ? res.updated_at.slice(0, 10) : ""}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 py-2.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => loadResourceForEdit(res)}
                        className="font-semibold text-[#1D4ED8] hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          startTransition(async () => {
                            const toggleRes = await toggleVisualResourcePublishAction({
                              id: res.id,
                              chapterId: res.chapter_id,
                              chapterSlug: currentChapter?.chapterSlug,
                              nextPublished: !res.is_published,
                              verificationStatus: res.verification_status,
                              title: res.title,
                            });
                            if (!toggleRes.ok) {
                              setToast({ ok: false, msg: toggleRes.error ?? "Failed." });
                              return;
                            }
                            setResources((prev) =>
                              prev.map((item) =>
                                item.id === res.id
                                  ? { ...item, is_published: !res.is_published }
                                  : item
                              )
                            );
                          });
                        }}
                        className="font-semibold text-[#155742] hover:underline"
                      >
                        {res.is_published ? "Unpublish" : "Publish"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          startTransition(async () => {
                            const delRes = await deleteChapterVisualResourceAction({
                              id: res.id,
                              chapterId: res.chapter_id,
                              chapterSlug: currentChapter?.chapterSlug,
                              title: res.title,
                            });
                            if (delRes.ok) {
                              setResources((prev) =>
                                prev.filter((item) => item.id !== res.id)
                              );
                            }
                          });
                        }}
                        className="inline-flex items-center text-rose-600 hover:underline"
                        title="Delete"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
