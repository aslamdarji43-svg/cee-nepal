"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  Eye,
  FileUp,
  Layers,
  Plus,
  Save,
  Search,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { NoteBlockRenderer } from "@/components/notes/NoteBlockRenderer";
import {
  VALID_COVERAGE_STATUSES,
  VALID_REVIEW_STATUSES,
  VALID_SECTION_TYPES,
  VALID_SVG_DIAGRAM_KEYS,
  validateChapterNotesJsonImport,
} from "@/lib/learning/smart-notes-validator";
import {
  deleteSmartNoteSectionAction,
  importChapterNotesJsonAction,
  reorderSmartNoteSectionsAction,
  saveChapterSmartNoteAction,
  saveSmartNoteSectionAction,
  uploadSmartNoteDiagramAction,
} from "@/app/admin/notes/actions";
import type { AdminSmartNoteChapterBundle } from "@/lib/learning/smart-notes";
import type {
  OnePageRevisionData,
  SmartNoteBlock,
  SmartNoteReviewStatus,
  SmartNoteSectionRecord,
  SmartNoteSectionType,
} from "@/types/smart-notes";

interface SmartNotesCmsClientProps {
  initialBundles: AdminSmartNoteChapterBundle[];
}

const BLOCK_TEMPLATES: Record<SmartNoteBlock["type"], SmartNoteBlock> = {
  bullet_card: {
    type: "bullet_card",
    title: "Key Concept Takeaways",
    keyTerm: "MEC Concept",
    bullets: [
      "Write concise, high-yield bullet #1 with optional **bold** and $LaTeX$.",
      "Highlight common distinction or value cleanly.",
    ],
  },
  formula_card: {
    type: "formula_card",
    title: "Core Formula",
    formulaLatex: "$$F = ma$$",
    siUnit: "N",
    dimensions: "$[MLT^{-2}]$",
    variables: [{ symbol: "$m$", meaning: "Mass", unit: "kg" }],
    examTip: "Mention exam shortcut or proportionality rule.",
  },
  comparison_table: {
    type: "comparison_table",
    title: "Side-by-Side Comparison",
    headers: ["Property", "Column A", "Column B"],
    rows: [
      ["Feature 1", "Value A1", "Value B1"],
      ["Feature 2", "Value A2", "Value B2"],
    ],
  },
  flowchart: {
    type: "flowchart",
    title: "Stepwise Process Pathway",
    layout: "linear",
    nodes: [
      { label: "Step 1", detail: "Initial state", condition: "Trigger" },
      { label: "Step 2", detail: "Final output" },
    ],
  },
  diagram: {
    type: "diagram",
    title: "Labelled Diagram",
    diagramKey: "projectile_motion",
    caption: "Clear scientific caption explaining labelled features.",
  },
  chart: {
    type: "chart",
    title: "Trend Visualization",
    chartType: "line",
    xKey: "x",
    xLabel: "Input (x)",
    yLabel: "Output (y)",
    series: [{ key: "y", label: "Series 1", color: "#1D4ED8" }],
    data: [
      { x: 1, y: 10 },
      { x: 2, y: 20 },
      { x: 3, y: 30 },
    ],
    caption: "Trend caption.",
  },
  reaction_pathway: {
    type: "reaction_pathway",
    title: "Chemical Reaction Pathway",
    steps: [
      {
        substrate: "$\\ce{R-OH}$",
        reagent: "$\\ce{PCl5}$",
        condition: "Dry ether",
        product: "$\\ce{R-Cl}$",
        note: "Chlorination",
      },
    ],
  },
  step_by_step: {
    type: "step_by_step",
    title: "Solved Numerical Example",
    problemStatement: "State the numerical problem clearly.",
    steps: ["Step 1: Write formula.", "Step 2: Substitute SI values."],
    finalAnswer: "Final value with unit",
  },
  exam_fact: {
    type: "exam_fact",
    category: "trap",
    title: "Common MEC Exam Traps",
    points: ["Point #1 distinguishing commonly confused concepts."],
  },
  mnemonic: {
    type: "mnemonic",
    title: "Quick Mnemonic",
    mnemonic: "ABC-123",
    expansion: "Explain what each letter stands for.",
  },
  flashcard: {
    type: "flashcard",
    id: "fc-template",
    front: "Front recall question?",
    back: "Concise verified answer.",
    hint: "Optional quick clue",
  },
  knowledge_check: {
    type: "knowledge_check",
    id: "kc-template",
    prompt: "Quick concept check question?",
    options: ["Option A", "Option B", "Option C", "Option D"],
    correctIndex: 0,
    explanation: "Concise explanation of why Option A is right.",
  },
  timeline: {
    type: "timeline",
    title: "Scientific Discovery Timeline",
    events: [
      { eraOrYear: "1665", title: "Milestone Event", detail: "Key discovery or law established." },
      { eraOrYear: "1838", title: "Follow-up Breakthrough", detail: "Subsequent refinement." },
    ],
  },
};

export function SmartNotesCmsClient({
  initialBundles,
}: SmartNotesCmsClientProps) {
  const [bundles, setBundles] = useState(initialBundles);
  const [selectedChapterId, setSelectedChapterId] = useState(
    initialBundles[0]?.chapterId ?? ""
  );
  const [chapterSearch, setChapterSearch] = useState("");
  const [activeTab, setActiveTab] = useState<
    "overview" | "sections" | "preview" | "json"
  >("sections");
  const [toast, setToast] = useState<{ type: "ok" | "err"; msg: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();
  const blockSeqRef = useRef(1);

  const currentBundle = useMemo(
    () =>
      bundles.find((b) => b.chapterId === selectedChapterId) ?? bundles[0] ?? null,
    [bundles, selectedChapterId]
  );

  // Overview state
  const [ovTitle, setOvTitle] = useState(
    currentBundle?.note?.title ?? currentBundle?.chapterTitle ?? ""
  );
  const [ovSummary, setOvSummary] = useState(
    currentBundle?.note?.summary_intro ?? ""
  );
  const [ovImportance, setOvImportance] = useState(
    currentBundle?.note?.importance_note ?? ""
  );
  const [ovMinutes, setOvMinutes] = useState(
    currentBundle?.note?.estimated_reading_minutes ?? 12
  );
  const [ovObjectivesText, setOvObjectivesText] = useState(
    (currentBundle?.note?.learning_objectives ?? []).join("\n")
  );
  const [ovBulletsText, setOvBulletsText] = useState(
    (currentBundle?.note?.one_page_revision.summaryBullets ?? []).join("\n")
  );
  const [ovFormulasJson, setOvFormulasJson] = useState(
    JSON.stringify(
      currentBundle?.note?.one_page_revision.mustKnowFormulas ?? [],
      null,
      2
    )
  );
  const [ovMnemonicsJson, setOvMnemonicsJson] = useState(
    JSON.stringify(
      currentBundle?.note?.one_page_revision.mnemonics ?? [],
      null,
      2
    )
  );
  const [ovOfficialAligned, setOvOfficialAligned] = useState(
    currentBundle?.note?.is_official_mec_aligned ?? true
  );
  const [ovReviewStatus, setOvReviewStatus] = useState<SmartNoteReviewStatus>(
    currentBundle?.note?.review_status ?? "draft"
  );
  const [ovCoverageStatus, setOvCoverageStatus] = useState<string>(
    currentBundle?.note?.coverage_status ??
      (currentBundle?.note?.is_published ? "published" : "content_drafted")
  );
  const [ovPublished, setOvPublished] = useState(
    currentBundle?.note?.is_published ?? false
  );

  // Section editor state
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [secTitle, setSecTitle] = useState("");
  const [secSubtitle, setSecSubtitle] = useState("");
  const [secSummary, setSecSummary] = useState("");
  const [secType, setSecType] = useState<SmartNoteSectionType>("concept");
  const [secMicroNodeId, setSecMicroNodeId] = useState("");
  const [secMinutes, setSecMinutes] = useState(5);
  const [secOfficialMec, setSecOfficialMec] = useState(true);
  const [secNeedsReview, setSecNeedsReview] = useState(false);
  const [secPublished, setSecPublished] = useState(false);
  const [secBlocksJson, setSecBlocksJson] = useState(
    JSON.stringify([BLOCK_TEMPLATES.bullet_card], null, 2)
  );

  // Diagram upload state
  const [uploadedDiagramUrl, setUploadedDiagramUrl] = useState<string | null>(
    null
  );

  // JSON import state
  const [importJsonText, setImportJsonText] = useState("");
  const [importValidation, setImportValidation] = useState<{
    ok: boolean;
    message: string;
    sectionCount?: number;
  } | null>(null);
  const [importPublishNow, setImportPublishNow] = useState(false);

  const loadChapterIntoForm = (bundle: AdminSmartNoteChapterBundle) => {
    setSelectedChapterId(bundle.chapterId);
    setOvTitle(bundle.note?.title ?? `${bundle.chapterTitle} — Smart Notes`);
    setOvSummary(bundle.note?.summary_intro ?? "");
    setOvImportance(bundle.note?.importance_note ?? "");
    setOvMinutes(bundle.note?.estimated_reading_minutes ?? 12);
    setOvObjectivesText((bundle.note?.learning_objectives ?? []).join("\n"));
    setOvBulletsText(
      (bundle.note?.one_page_revision.summaryBullets ?? []).join("\n")
    );
    setOvFormulasJson(
      JSON.stringify(
        bundle.note?.one_page_revision.mustKnowFormulas ?? [],
        null,
        2
      )
    );
    setOvMnemonicsJson(
      JSON.stringify(bundle.note?.one_page_revision.mnemonics ?? [], null, 2)
    );
    setOvOfficialAligned(bundle.note?.is_official_mec_aligned ?? true);
    setOvReviewStatus(bundle.note?.review_status ?? "draft");
    setOvCoverageStatus(
      bundle.note?.coverage_status ??
        (bundle.note?.is_published ? "published" : "content_drafted")
    );
    setOvPublished(bundle.note?.is_published ?? false);
    resetNewSectionForm();
  };

  const resetNewSectionForm = () => {
    setEditingSectionId(null);
    setSecTitle("");
    setSecSubtitle("");
    setSecSummary("");
    setSecType("concept");
    setSecMicroNodeId("");
    setSecMinutes(5);
    setSecOfficialMec(true);
    setSecNeedsReview(false);
    setSecPublished(false);
    setSecBlocksJson(JSON.stringify([BLOCK_TEMPLATES.bullet_card], null, 2));
  };

  const loadSectionIntoEditor = (sec: SmartNoteSectionRecord) => {
    setEditingSectionId(sec.id);
    setSecTitle(sec.title);
    setSecSubtitle(sec.subtitle);
    setSecSummary(sec.short_summary);
    setSecType(sec.section_type);
    setSecMicroNodeId(sec.micro_node_id ?? "");
    setSecMinutes(sec.estimated_minutes);
    setSecOfficialMec(sec.is_official_mec);
    setSecNeedsReview(sec.needs_admin_review);
    setSecPublished(sec.is_published);
    setSecBlocksJson(JSON.stringify(sec.content_blocks, null, 2));
    setActiveTab("sections");
  };

  const filteredBundles = useMemo(() => {
    const q = chapterSearch.trim().toLowerCase();
    if (!q) return bundles;
    return bundles.filter(
      (b) =>
        b.chapterTitle.toLowerCase().includes(q) ||
        b.mecSection.toLowerCase().includes(q)
    );
  }, [bundles, chapterSearch]);

  const parsedBlocksPreview: {
    blocks: SmartNoteBlock[];
    error: string | null;
  } = useMemo(() => {
    try {
      const arr = JSON.parse(secBlocksJson);
      if (!Array.isArray(arr)) {
        return { blocks: [], error: "Blocks JSON must be a JSON array [...]." };
      }
      return { blocks: arr as SmartNoteBlock[], error: null };
    } catch {
      return { blocks: [], error: "Invalid JSON syntax inside blocks editor." };
    }
  }, [secBlocksJson]);

  const appendBlockTemplate = (type: SmartNoteBlock["type"]) => {
    try {
      const existing = JSON.parse(secBlocksJson);
      const arr = Array.isArray(existing) ? existing : [];
      const template = structuredClone(BLOCK_TEMPLATES[type]);
      const seq = blockSeqRef.current++;
      if (template.type === "flashcard") template.id = `fc-new-${seq}`;
      if (template.type === "knowledge_check") template.id = `kc-new-${seq}`;
      setSecBlocksJson(JSON.stringify([...arr, template], null, 2));
    } catch {
      setSecBlocksJson(JSON.stringify([BLOCK_TEMPLATES[type]], null, 2));
    }
  };

  const handleSaveOverview = () => {
    if (!currentBundle) return;
    let formulas: OnePageRevisionData["mustKnowFormulas"] = [];
    let mnemonics: OnePageRevisionData["mnemonics"] = [];
    try {
      formulas = JSON.parse(ovFormulasJson || "[]");
      mnemonics = JSON.parse(ovMnemonicsJson || "[]");
    } catch {
      setToast({
        type: "err",
        msg: "Must-know formulas or mnemonics contains invalid JSON.",
      });
      return;
    }

    const onePage: OnePageRevisionData = {
      summaryBullets: ovBulletsText
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean),
      mustKnowFormulas: formulas,
      mnemonics,
      ...(currentBundle.note?.one_page_revision.quickTable
        ? { quickTable: currentBundle.note.one_page_revision.quickTable }
        : {}),
    };

    startTransition(async () => {
      const res = await saveChapterSmartNoteAction({
        chapterId: currentBundle.chapterId,
        chapterSlug: currentBundle.chapterSlug,
        pathwayId: currentBundle.pathwayId,
        subjectId: currentBundle.subjectId,
        mecSection: currentBundle.mecSection,
        title: ovTitle,
        summaryIntro: ovSummary,
        learningObjectives: ovObjectivesText
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
        importanceNote: ovImportance,
        estimatedReadingMinutes: ovMinutes,
        onePageRevision: onePage,
        isOfficialMecAligned: ovOfficialAligned,
        reviewStatus: ovReviewStatus,
        coverageStatus: ovCoverageStatus,
        isPublished: ovPublished,
      });

      if (!res.ok) {
        setToast({ type: "err", msg: res.error ?? "Failed to save overview." });
        return;
      }

      setBundles((prev) =>
        prev.map((b) =>
          b.chapterId !== currentBundle.chapterId
            ? b
            : {
                ...b,
                note: {
                  id: res.chapterNoteId ?? b.note?.id ?? "",
                  chapter_id: b.chapterId,
                  pathway_id: b.pathwayId,
                  subject_id: b.subjectId,
                  mec_section: b.mecSection,
                  title: ovTitle,
                  summary_intro: ovSummary,
                  learning_objectives: ovObjectivesText
                    .split(/\r?\n/)
                    .map((s) => s.trim())
                    .filter(Boolean),
                  importance_note: ovImportance,
                  estimated_reading_minutes: ovMinutes,
                  one_page_revision: onePage,
                  is_official_mec_aligned: ovOfficialAligned,
                  review_status: ovReviewStatus,
                  is_published: ovPublished,
                  created_by: b.note?.created_by ?? null,
                  updated_by: b.note?.updated_by ?? null,
                  created_at: b.note?.created_at ?? "",
                  updated_at: new Date().toISOString(),
                },
              }
        )
      );
      setToast({ type: "ok", msg: "Chapter Smart Note overview saved." });
    });
  };

  const handleSaveSection = () => {
    if (!currentBundle) return;
    if (parsedBlocksPreview.error) {
      setToast({ type: "err", msg: parsedBlocksPreview.error });
      return;
    }

    const displayOrder = editingSectionId
      ? currentBundle.sections.find((s) => s.id === editingSectionId)
          ?.display_order ?? currentBundle.sections.length + 1
      : currentBundle.sections.length + 1;

    startTransition(async () => {
      const res = await saveSmartNoteSectionAction({
        sectionId: editingSectionId,
        chapterId: currentBundle.chapterId,
        chapterSlug: currentBundle.chapterSlug,
        pathwayId: currentBundle.pathwayId,
        subjectId: currentBundle.subjectId,
        mecSection: currentBundle.mecSection,
        chapterTitle: currentBundle.chapterTitle,
        microNodeId: secMicroNodeId || null,
        sectionType: secType,
        title: secTitle,
        subtitle: secSubtitle,
        shortSummary: secSummary,
        contentBlocks: parsedBlocksPreview.blocks,
        isOfficialMec: secOfficialMec,
        needsAdminReview: secNeedsReview,
        estimatedMinutes: secMinutes,
        displayOrder,
        isPublished: secPublished,
      });

      if (!res.ok || !res.sectionId) {
        setToast({ type: "err", msg: res.error ?? "Failed to save section." });
        return;
      }

      const savedRec: SmartNoteSectionRecord = {
        id: res.sectionId,
        chapter_note_id: currentBundle.note?.id ?? "",
        chapter_id: currentBundle.chapterId,
        micro_node_id: secMicroNodeId || null,
        section_type: secType,
        title: secTitle,
        subtitle: secSubtitle,
        short_summary: secSummary,
        content_blocks: parsedBlocksPreview.blocks,
        is_official_mec: secOfficialMec,
        needs_admin_review: secNeedsReview,
        estimated_minutes: secMinutes,
        display_order: displayOrder,
        is_published: secPublished,
        created_at: "",
        updated_at: new Date().toISOString(),
      };

      setBundles((prev) =>
        prev.map((b) => {
          if (b.chapterId !== currentBundle.chapterId) return b;
          const exists = b.sections.some((s) => s.id === savedRec.id);
          return {
            ...b,
            sections: exists
              ? b.sections.map((s) => (s.id === savedRec.id ? savedRec : s))
              : [...b.sections, savedRec],
          };
        })
      );
      setEditingSectionId(savedRec.id);
      setToast({ type: "ok", msg: `Section "${secTitle}" saved cleanly.` });
    });
  };

  const handleMoveSection = (index: number, delta: -1 | 1) => {
    if (!currentBundle) return;
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= currentBundle.sections.length) return;
    const copy = [...currentBundle.sections];
    const [moved] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, moved);
    const reordered = copy.map((s, i) => ({ ...s, display_order: i + 1 }));

    setBundles((prev) =>
      prev.map((b) =>
        b.chapterId === currentBundle.chapterId ? { ...b, sections: reordered } : b
      )
    );

    startTransition(async () => {
      await reorderSmartNoteSectionsAction({
        chapterId: currentBundle.chapterId,
        chapterSlug: currentBundle.chapterSlug,
        orderedSectionIds: reordered.map((s) => s.id),
      });
    });
  };

  const handleDeleteSection = (sec: SmartNoteSectionRecord) => {
    if (!currentBundle) return;
    startTransition(async () => {
      const res = await deleteSmartNoteSectionAction({
        sectionId: sec.id,
        chapterId: currentBundle.chapterId,
        chapterSlug: currentBundle.chapterSlug,
        sectionTitle: sec.title,
      });
      if (!res.ok) {
        setToast({ type: "err", msg: res.error ?? "Delete failed." });
        return;
      }
      setBundles((prev) =>
        prev.map((b) =>
          b.chapterId === currentBundle.chapterId
            ? { ...b, sections: b.sections.filter((s) => s.id !== sec.id) }
            : b
        )
      );
      if (editingSectionId === sec.id) {
        resetNewSectionForm();
      }
      setToast({ type: "ok", msg: `Deleted "${sec.title}".` });
    });
  };

  const handleDiagramUpload = (file: File) => {
    if (!currentBundle) return;
    const formData = new FormData();
    formData.append("file", file);
    formData.append("chapterSlug", currentBundle.chapterSlug);

    startTransition(async () => {
      const res = await uploadSmartNoteDiagramAction(formData);
      if (!res.ok || !res.publicUrl) {
        setToast({ type: "err", msg: res.error ?? "Diagram upload failed." });
        return;
      }
      setUploadedDiagramUrl(res.publicUrl);
      try {
        const existing = JSON.parse(secBlocksJson);
        const arr = Array.isArray(existing) ? existing : [];
        arr.push({
          type: "diagram",
          title: file.name.replace(/\.[^.]+$/, ""),
          imageUrl: res.publicUrl,
          caption: "Uploaded labelled diagram.",
          hotspots: [],
        });
        setSecBlocksJson(JSON.stringify(arr, null, 2));
      } catch {
        // leave current json untouched, URL is still shown for copying
      }
      setToast({
        type: "ok",
        msg: "Diagram uploaded to Supabase Storage & appended to section blocks!",
      });
    });
  };

  const handleValidateImportJson = () => {
    try {
      const parsed = JSON.parse(importJsonText);
      const check = validateChapterNotesJsonImport(parsed);
      if (!check.ok) {
        setImportValidation({ ok: false, message: check.errors.join(" | ") });
        return;
      }
      setImportValidation({
        ok: true,
        sectionCount: check.data.sections.length,
        message: `Validated ${check.data.sections.length} section(s) cleanly (${
          check.data.replaceExistingSections ? "will replace existing" : "will append"
        }). Ready to commit!`,
      });
    } catch {
      setImportValidation({
        ok: false,
        message: "Invalid JSON syntax. Please check quotes and brackets.",
      });
    }
  };

  const handleCommitImportJson = () => {
    if (!currentBundle) return;
    startTransition(async () => {
      const res = await importChapterNotesJsonAction({
        chapterId: currentBundle.chapterId,
        chapterSlug: currentBundle.chapterSlug,
        pathwayId: currentBundle.pathwayId,
        subjectId: currentBundle.subjectId,
        mecSection: currentBundle.mecSection,
        chapterTitle: currentBundle.chapterTitle,
        rawJson: importJsonText,
        publishImmediately: importPublishNow,
      });
      if (!res.ok) {
        setToast({
          type: "err",
          msg: (res.errors ?? ["JSON import failed."]).join(" "),
        });
        return;
      }
      setToast({
        type: "ok",
        msg: `Imported ${res.importedSections} section(s) into "${currentBundle.chapterTitle}". Refreshing view...`,
      });
      setImportValidation(null);
      window.location.reload();
    });
  };

  const handleDownloadJsonTemplate = () => {
    if (!currentBundle) return;
    const payload = {
      replaceExistingSections: false,
      chapterOverview: {
        title: currentBundle.note?.title ?? currentBundle.chapterTitle,
        summary_intro: currentBundle.note?.summary_intro ?? "",
        learning_objectives: currentBundle.note?.learning_objectives ?? [],
        importance_note: currentBundle.note?.importance_note ?? "",
        estimated_reading_minutes:
          currentBundle.note?.estimated_reading_minutes ?? 10,
        one_page_revision: currentBundle.note?.one_page_revision ?? {
          summaryBullets: [],
          mustKnowFormulas: [],
          mnemonics: [],
        },
        is_official_mec_aligned: true,
      },
      sections:
        currentBundle.sections.length > 0
          ? currentBundle.sections.map((s) => ({
              title: s.title,
              subtitle: s.subtitle,
              short_summary: s.short_summary,
              section_type: s.section_type,
              estimated_minutes: s.estimated_minutes,
              is_official_mec: s.is_official_mec,
              needs_admin_review: s.needs_admin_review,
              is_published: s.is_published,
              content_blocks: s.content_blocks,
            }))
          : [
              {
                title: "Sample MEC Topic Section",
                subtitle: "Concise subtitle",
                short_summary: "High-level summary",
                section_type: "visual",
                estimated_minutes: 5,
                is_official_mec: true,
                needs_admin_review: false,
                is_published: false,
                content_blocks: [BLOCK_TEMPLATES.bullet_card],
              },
            ],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentBundle.chapterSlug}-smart-notes.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!currentBundle) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        No CEE chapters found in database.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {toast && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-bold flex items-center justify-between ${
            toast.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{toast.msg}</span>
          <button type="button" onClick={() => setToast(null)}>
            Dismiss
          </button>
        </div>
      )}

      <div className="grid lg:grid-cols-[290px_minmax(0,1fr)] gap-5 items-start">
        {/* Left: 32 Chapters List */}
        <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={chapterSearch}
              onChange={(e) => setChapterSearch(e.target.value)}
              placeholder="Filter 32 MEC chapters..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-8 pr-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
            />
          </div>

          <div className="space-y-1.5 max-h-[68vh] overflow-y-auto pr-1">
            {filteredBundles.map((b) => {
              const active = b.chapterId === currentBundle.chapterId;
              const hasPendingReview = b.sections.some((s) => s.needs_admin_review);
              return (
                <button
                  key={b.chapterId}
                  type="button"
                  onClick={() => loadChapterIntoForm(b)}
                  className={`w-full text-left rounded-xl p-2.5 text-xs transition-colors border ${
                    active
                      ? "bg-[#0B1F3A] text-white border-[#0B1F3A]"
                      : "bg-slate-50/70 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-[#0B1F3A] dark:text-slate-100 hover:border-blue-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[10px] font-bold uppercase opacity-75">
                      {b.mecSection} · {b.mecWeightageQuestions} Qs
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${
                        b.note?.is_published
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-400"
                      }`}
                    >
                      {b.note?.is_published ? "Live" : "Draft"}
                    </span>
                  </div>
                  <p className="font-bold mt-1 line-clamp-1">{b.chapterTitle}</p>
                  <p className="text-[10px] opacity-75 mt-0.5">
                    {b.sections.length} sections
                    {hasPendingReview ? " · Needs review" : ""}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right: Chapter CMS Workspace */}
        <section className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8]">
                {currentBundle.mecSection} · {currentBundle.subjectTitle}
              </span>
              <h2 className="text-xl font-extrabold text-[#0B1F3A] dark:text-white">
                {currentBundle.chapterTitle}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/dashboard/notes/${currentBundle.chapterSlug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Student View
              </Link>
              <button
                type="button"
                onClick={handleDownloadJsonTemplate}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50"
              >
                <Download className="h-3.5 w-3.5" />
                Export JSON
              </button>
            </div>
          </div>

          {/* CMS Tabs */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "sections", label: `Sections & Blocks (${currentBundle.sections.length})`, icon: Layers },
                { id: "overview", label: "Overview & 1-Page Sheet", icon: Sparkles },
                { id: "preview", label: "Live Visual Preview", icon: Eye },
                { id: "json", label: "JSON Import / Export", icon: Code2 },
              ] as const
            ).map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveTab(t.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                    activeTab === t.id
                      ? "bg-[#1D4ED8] text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: OVERVIEW & 1-PAGE REVISION */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Chapter Smart Note Title
                  </label>
                  <input
                    type="text"
                    value={ovTitle}
                    onChange={(e) => setOvTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Read Mins
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={ovMinutes}
                      onChange={(e) => setOvMinutes(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                      Status
                    </label>
                    <select
                      value={ovReviewStatus}
                      onChange={(e) =>
                        setOvReviewStatus(e.target.value as SmartNoteReviewStatus)
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-2 text-xs font-semibold"
                    >
                      {VALID_REVIEW_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st === "draft"
                            ? "Draft"
                            : st === "reviewed"
                            ? "In Review / Approved"
                            : "Published"}
                        </option>
                      ))}
                    </select>
                    <label className="block text-[10px] font-bold text-slate-500 mt-1.5 mb-0.5">
                      7-Stage Coverage Tracker
                    </label>
                    <select
                      value={ovCoverageStatus}
                      onChange={(e) => setOvCoverageStatus(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2 py-1.5 text-[11px] font-semibold"
                    >
                      {VALID_COVERAGE_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-col justify-end pb-1.5">
                    <label className="inline-flex items-center gap-1.5 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={ovPublished}
                        onChange={(e) => setOvPublished(e.target.checked)}
                      />
                      Published
                    </label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold mt-1">
                      <input
                        type="checkbox"
                        checked={ovOfficialAligned}
                        onChange={(e) => setOvOfficialAligned(e.target.checked)}
                      />
                      Official MEC
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  Summary Introduction (Student-Friendly)
                </label>
                <textarea
                  rows={2}
                  value={ovSummary}
                  onChange={(e) => setOvSummary(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                  MEC Examination Importance Note
                </label>
                <input
                  type="text"
                  value={ovImportance}
                  onChange={(e) => setOvImportance(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Learning Objectives (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={ovObjectivesText}
                    onChange={(e) => setOvObjectivesText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    One-Page Revision Summary Bullets (1 per line)
                  </label>
                  <textarea
                    rows={4}
                    value={ovBulletsText}
                    onChange={(e) => setOvBulletsText(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Must-Know Formulas JSON
                  </label>
                  <textarea
                    rows={5}
                    value={ovFormulasJson}
                    onChange={(e) => setOvFormulasJson(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Mnemonics JSON
                  </label>
                  <textarea
                    rows={5}
                    value={ovMnemonicsJson}
                    onChange={(e) => setOvMnemonicsJson(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={handleSaveOverview}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] hover:bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white"
              >
                <Save className="h-4 w-4" />
                Save Chapter Overview &amp; 1-Page Sheet
              </button>
            </div>
          )}

          {/* TAB 2: SECTIONS & BLOCK BUILDER */}
          {activeTab === "sections" && (
            <div className="space-y-6">
              {/* Existing Sections List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                    Chapter Sections ({currentBundle.sections.length})
                  </h3>
                  <button
                    type="button"
                    onClick={resetNewSectionForm}
                    className="inline-flex items-center gap-1 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 px-3 py-1.5 text-xs font-bold text-[#1D4ED8]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Section
                  </button>
                </div>

                {currentBundle.sections.map((sec, idx) => (
                  <div
                    key={sec.id}
                    className={`rounded-2xl border p-3 flex flex-wrap items-center justify-between gap-2 ${
                      editingSectionId === sec.id
                        ? "border-[#1D4ED8] bg-blue-50/40 dark:bg-blue-950/20"
                        : "border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase text-slate-500">
                          #{sec.display_order} · {sec.section_type}
                        </span>
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            sec.is_published
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {sec.is_published ? "Published" : "Draft"}
                        </span>
                        {sec.needs_admin_review && (
                          <span className="inline-flex items-center gap-1 rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-bold text-orange-800">
                            <AlertTriangle className="h-3 w-3" />
                            Needs Review
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-[#0B1F3A] dark:text-white truncate">
                        {sec.title}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {sec.content_blocks.length} visual/content blocks
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0 || isPending}
                        onClick={() => handleMoveSection(idx, -1)}
                        className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-30"
                        title="Move up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={
                          idx === currentBundle.sections.length - 1 || isPending
                        }
                        onClick={() => handleMoveSection(idx, 1)}
                        className="rounded-lg border border-slate-200 p-1.5 disabled:opacity-30"
                        title="Move down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => loadSectionIntoEditor(sec)}
                        className="rounded-lg bg-[#0B1F3A] px-2.5 py-1.5 text-[11px] font-bold text-white"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSection(sec)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                        title="Delete section"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Section + Block Form */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 p-4 sm:p-5 space-y-4">
                <h4 className="text-sm font-extrabold text-[#0B1F3A] dark:text-white">
                  {editingSectionId
                    ? `Editing Section: ${secTitle}`
                    : "Create New Smart Note Section"}
                </h4>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={secTitle}
                      onChange={(e) => setSecTitle(e.target.value)}
                      placeholder="e.g. Human Heart & Cardiac Cycle"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Subtitle
                    </label>
                    <input
                      type="text"
                      value={secSubtitle}
                      onChange={(e) => setSecSubtitle(e.target.value)}
                      placeholder="e.g. Valves, ECG waves & stroke volume"
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Official MEC Topic Mapping
                    </label>
                    <select
                      value={secMicroNodeId}
                      onChange={(e) => setSecMicroNodeId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs"
                    >
                      <option value="">— Chapter-wide / Exam Facts —</option>
                      {currentBundle.topicNodes.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Section Format
                    </label>
                    <select
                      value={secType}
                      onChange={(e) =>
                        setSecType(e.target.value as SmartNoteSectionType)
                      }
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-2.5 py-2 text-xs"
                    >
                      {VALID_SECTION_TYPES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      Est. Minutes
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={secMinutes}
                      onChange={(e) => setSecMinutes(Number(e.target.value))}
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Short Summary
                  </label>
                  <input
                    type="text"
                    value={secSummary}
                    onChange={(e) => setSecSummary(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 py-2 text-xs"
                  />
                </div>

                <div className="flex flex-wrap gap-4 text-xs font-semibold">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={secPublished}
                      onChange={(e) => setSecPublished(e.target.checked)}
                    />
                    Publish Section to Students
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={secOfficialMec}
                      onChange={(e) => setSecOfficialMec(e.target.checked)}
                    />
                    Official MEC Content
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={secNeedsReview}
                      onChange={(e) => setSecNeedsReview(e.target.checked)}
                    />
                    Flag Needs Admin Review
                  </label>
                </div>

                {/* Diagram Upload to Supabase Storage */}
                <div className="rounded-xl border border-dashed border-blue-300 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/20 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#0B1F3A] dark:text-white flex items-center gap-1.5">
                      <Upload className="h-3.5 w-3.5 text-[#1D4ED8]" />
                      Upload Diagram to Supabase Storage (PNG/JPG/WEBP/SVG ≤ 5MB)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Built-in SVG keys available:{" "}
                      <span className="font-mono">
                        {VALID_SVG_DIAGRAM_KEYS.slice(0, 6).join(", ")}...
                      </span>
                    </p>
                    {uploadedDiagramUrl && (
                      <p className="text-[11px] font-mono text-emerald-700 mt-1 break-all">
                        Uploaded URL: {uploadedDiagramUrl}
                      </p>
                    )}
                  </div>
                  <label className="cursor-pointer rounded-xl bg-[#1D4ED8] px-3 py-1.5 text-xs font-bold text-white">
                    Choose Diagram File
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleDiagramUpload(f);
                      }}
                    />
                  </label>
                </div>

                {/* Quick Block Palette */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Append Reusable Block Template:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(BLOCK_TEMPLATES) as SmartNoteBlock["type"][]).map(
                      (bType) => (
                        <button
                          key={bType}
                          type="button"
                          onClick={() => appendBlockTemplate(bType)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#0B1F3A] dark:text-slate-200"
                        >
                          + {bType.replace(/_/g, " ")}
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">
                    Section `content_blocks` JSON Array
                  </label>
                  <textarea
                    rows={11}
                    value={secBlocksJson}
                    onChange={(e) => setSecBlocksJson(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono"
                  />
                  {parsedBlocksPreview.error && (
                    <p className="text-xs font-bold text-rose-600 mt-1">
                      {parsedBlocksPreview.error}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  disabled={isPending}
                  onClick={handleSaveSection}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] hover:bg-[#1D4ED8] px-5 py-2.5 text-xs font-bold text-white"
                >
                  <Save className="h-4 w-4" />
                  {editingSectionId ? "Update Section" : "Save New Section"}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: LIVE VISUAL PREVIEW */}
          {activeTab === "preview" && (
            <div className="space-y-5">
              <div className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                  Pre-Publish Student Render Preview
                </p>
                <p className="text-sm font-extrabold text-[#0B1F3A] dark:text-white mt-1">
                  {secTitle || currentBundle.chapterTitle}
                </p>
              </div>

              {parsedBlocksPreview.error ? (
                <p className="text-xs font-bold text-rose-600">
                  {parsedBlocksPreview.error}
                </p>
              ) : (
                <div className="space-y-4">
                  {parsedBlocksPreview.blocks.map((block, i) => (
                    <NoteBlockRenderer key={i} block={block} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: JSON IMPORT / EXPORT */}
          {activeTab === "json" && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                <p className="text-xs font-bold text-[#0B1F3A] dark:text-white">
                  Structured Chapter Notes JSON Import
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Every block is schema-validated before saving. You can map sections to official MEC topic titles automatically (`&quot;topicTitle&quot;`). Set `&quot;replaceExistingSections&quot;: true` only if you want to overwrite existing sections in this chapter.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleDownloadJsonTemplate}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-bold"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Chapter / Template JSON
                  </button>
                  <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-[#1D4ED8]">
                    <FileUp className="h-3.5 w-3.5" />
                    Load `.json` File
                    <input
                      type="file"
                      accept="application/json,.json"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          setImportJsonText(await f.text());
                          setImportValidation(null);
                        }
                      }}
                    />
                  </label>
                </div>
              </div>

              <textarea
                rows={12}
                value={importJsonText}
                onChange={(e) => {
                  setImportJsonText(e.target.value);
                  setImportValidation(null);
                }}
                placeholder='{"replaceExistingSections": false, "sections": [...]}'
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 text-xs font-mono"
              />

              {importValidation && (
                <div
                  className={`rounded-xl border p-3 text-xs font-bold flex items-start gap-2 ${
                    importValidation.ok
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-800"
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{importValidation.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleValidateImportJson}
                  className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-bold"
                >
                  1. Validate &amp; Preview JSON
                </button>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={importPublishNow}
                    onChange={(e) => setImportPublishNow(e.target.checked)}
                  />
                  Publish immediately after import
                </label>
                <button
                  type="button"
                  disabled={!importValidation?.ok || isPending}
                  onClick={handleCommitImportJson}
                  className="rounded-xl bg-[#1D4ED8] hover:bg-blue-700 disabled:opacity-40 px-4 py-2 text-xs font-bold text-white"
                >
                  2. Confirm &amp; Import Sections
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
