"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/admin/audit";
import {
  normalizeOnePageRevision,
  VALID_REVIEW_STATUSES,
  VALID_SECTION_TYPES,
  validateChapterNotesJsonImport,
  validateSmartNoteBlock,
} from "@/lib/learning/smart-notes-validator";
import { sanitizeSvgMarkup } from "@/lib/security/svg-sanitizer";
import type {
  OnePageRevisionData,
  SmartNoteBlock,
  SmartNoteReviewStatus,
  SmartNoteSectionType,
} from "@/types/smart-notes";
import type {
  VisualResourcePayload,
  VisualResourceType,
  VisualVerificationStatus,
} from "@/types/visual-learning";

async function getAuthorizedAdmin() {
  const { userId, profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access required.");
  }
  return { supabase, adminId: userId };
}

function revalidateSmartNotePaths(chapterId: string, chapterSlug?: string) {
  updateTag("smart-notes");
  revalidatePath("/admin");
  revalidatePath("/admin/notes");
  revalidatePath("/dashboard/notes");
  revalidatePath(`/dashboard/notes/${chapterId}`);
  if (chapterSlug) {
    revalidatePath(`/dashboard/notes/${chapterSlug}`);
  }
}

export async function saveChapterSmartNoteAction(input: {
  chapterId: string;
  chapterSlug?: string;
  pathwayId: string;
  subjectId: string;
  mecSection: string | null;
  title: string;
  summaryIntro: string;
  learningObjectives: string[];
  importanceNote: string;
  estimatedReadingMinutes: number;
  onePageRevision: OnePageRevisionData;
  isOfficialMecAligned: boolean;
  reviewStatus: SmartNoteReviewStatus;
  coverageStatus?: string;
  isPublished: boolean;
}): Promise<{ ok: boolean; chapterNoteId?: string; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();

  const title = input.title.trim();
  const summaryIntro = input.summaryIntro.trim();
  if (title.length < 3 || summaryIntro.length < 5) {
    return {
      ok: false,
      error: "Chapter note title and summary introduction are required.",
    };
  }

  const reviewStatus: SmartNoteReviewStatus = VALID_REVIEW_STATUSES.includes(
    input.reviewStatus
  )
    ? input.reviewStatus
    : "draft";
  const coverageStatus =
    input.coverageStatus &&
    [
      "not_started",
      "content_drafted",
      "diagram_completed",
      "explanation_reviewed",
      "mcqs_completed",
      "verified",
      "published",
    ].includes(input.coverageStatus)
      ? input.coverageStatus
      : Boolean(input.isPublished)
      ? "published"
      : reviewStatus === "reviewed"
      ? "explanation_reviewed"
      : "content_drafted";
  const mins = Math.min(
    180,
    Math.max(1, Math.round(Number(input.estimatedReadingMinutes || 10)))
  );
  const onePage = normalizeOnePageRevision(input.onePageRevision);

  const { data, error } = await supabase
    .from("chapter_smart_notes")
    .upsert(
      {
        chapter_id: input.chapterId,
        pathway_id: input.pathwayId,
        subject_id: input.subjectId,
        mec_section: input.mecSection,
        title,
        summary_intro: summaryIntro,
        learning_objectives: input.learningObjectives
          .map((o) => o.trim())
          .filter(Boolean),
        importance_note: input.importanceNote.trim(),
        estimated_reading_minutes: mins,
        one_page_revision: onePage,
        is_official_mec_aligned: Boolean(input.isOfficialMecAligned),
        review_status: reviewStatus,
        coverage_status: coverageStatus,
        is_published: Boolean(input.isPublished),
        updated_by: adminId,
      },
      { onConflict: "chapter_id" }
    )
    .select("id")
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Failed to save chapter note." };
  }

  await logAdminAction({
    supabase,
    adminId,
    action: "upsert_chapter_smart_note",
    resourceType: "chapter_smart_notes",
    resourceId: String(data.id),
    summary: `Saved Smart Note overview for "${title}" (${input.isPublished ? "published" : "draft"}).`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true, chapterNoteId: String(data.id) };
}

export async function saveSmartNoteSectionAction(input: {
  sectionId?: string | null;
  chapterId: string;
  chapterSlug?: string;
  pathwayId: string;
  subjectId: string;
  mecSection: string | null;
  chapterTitle: string;
  microNodeId: string | null;
  sectionType: SmartNoteSectionType;
  title: string;
  subtitle: string;
  shortSummary: string;
  contentBlocks: SmartNoteBlock[];
  isOfficialMec: boolean;
  needsAdminReview: boolean;
  estimatedMinutes: number;
  displayOrder: number;
  isPublished: boolean;
}): Promise<{ ok: boolean; sectionId?: string; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();

  const title = input.title.trim();
  if (!title) {
    return { ok: false, error: "Section title is required." };
  }

  if (!Array.isArray(input.contentBlocks) || input.contentBlocks.length === 0) {
    return { ok: false, error: "Add at least one content block before saving." };
  }

  const validBlocks: SmartNoteBlock[] = [];
  for (let i = 0; i < input.contentBlocks.length; i++) {
    const check = validateSmartNoteBlock(input.contentBlocks[i], i);
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    validBlocks.push(check.block);
  }

  // Ensure parent chapter_smart_notes record exists
  let { data: parentNote } = await supabase
    .from("chapter_smart_notes")
    .select("id")
    .eq("chapter_id", input.chapterId)
    .maybeSingle();

  if (!parentNote) {
    const { data: createdParent, error: parentErr } = await supabase
      .from("chapter_smart_notes")
      .insert({
        chapter_id: input.chapterId,
        pathway_id: input.pathwayId,
        subject_id: input.subjectId,
        mec_section: input.mecSection,
        title: input.chapterTitle,
        summary_intro: `${input.chapterTitle} structured MEC Smart Notes.`,
        review_status: "draft",
        is_published: false,
        created_by: adminId,
        updated_by: adminId,
      })
      .select("id")
      .single();

    if (parentErr || !createdParent) {
      return {
        ok: false,
        error: parentErr?.message ?? "Could not initialize chapter smart note.",
      };
    }
    parentNote = createdParent;
  }

  const sectionType: SmartNoteSectionType = VALID_SECTION_TYPES.includes(
    input.sectionType
  )
    ? input.sectionType
    : "concept";

  const payload = {
    chapter_note_id: String(parentNote.id),
    chapter_id: input.chapterId,
    micro_node_id: input.microNodeId || null,
    section_type: sectionType,
    title,
    subtitle: input.subtitle.trim(),
    short_summary: input.shortSummary.trim(),
    content_blocks: validBlocks,
    is_official_mec: Boolean(input.isOfficialMec),
    needs_admin_review: Boolean(input.needsAdminReview),
    estimated_minutes: Math.min(
      120,
      Math.max(1, Math.round(Number(input.estimatedMinutes || 5)))
    ),
    display_order: Math.max(1, Math.round(Number(input.displayOrder || 1))),
    is_published: Boolean(input.isPublished),
  };

  let savedId = input.sectionId ?? null;
  if (savedId) {
    const { error } = await supabase
      .from("smart_note_sections")
      .update(payload)
      .eq("id", savedId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data: inserted, error } = await supabase
      .from("smart_note_sections")
      .insert(payload)
      .select("id")
      .single();
    if (error || !inserted) {
      return { ok: false, error: error?.message ?? "Failed to create section." };
    }
    savedId = String(inserted.id);
  }

  await logAdminAction({
    supabase,
    adminId,
    action: input.sectionId
      ? "update_smart_note_section"
      : "create_smart_note_section",
    resourceType: "smart_note_sections",
    resourceId: savedId,
    summary: `Saved section "${title}" (${validBlocks.length} blocks).`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true, sectionId: savedId };
}

export async function reorderSmartNoteSectionsAction(input: {
  chapterId: string;
  chapterSlug?: string;
  orderedSectionIds: string[];
}): Promise<{ ok: boolean; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();
  for (let i = 0; i < input.orderedSectionIds.length; i++) {
    const { error } = await supabase
      .from("smart_note_sections")
      .update({ display_order: i + 1 })
      .eq("id", input.orderedSectionIds[i])
      .eq("chapter_id", input.chapterId);
    if (error) return { ok: false, error: error.message };
  }

  await logAdminAction({
    supabase,
    adminId,
    action: "reorder_smart_note_sections",
    resourceType: "smart_note_sections",
    resourceId: input.chapterId,
    summary: `Reordered ${input.orderedSectionIds.length} sections in chapter ${input.chapterSlug ?? input.chapterId}.`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true };
}

export async function deleteSmartNoteSectionAction(input: {
  sectionId: string;
  chapterId: string;
  chapterSlug?: string;
  sectionTitle: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();
  const { error } = await supabase
    .from("smart_note_sections")
    .delete()
    .eq("id", input.sectionId);

  if (error) return { ok: false, error: error.message };

  await logAdminAction({
    supabase,
    adminId,
    action: "delete_smart_note_section",
    resourceType: "smart_note_sections",
    resourceId: input.sectionId,
    summary: `Deleted smart note section "${input.sectionTitle}".`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true };
}

const ALLOWED_IMAGE_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

export async function uploadSmartNoteDiagramAction(
  formData: FormData
): Promise<{ ok: boolean; publicUrl?: string; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();
  const file = formData.get("file");
  const chapterSlug = String(formData.get("chapterSlug") ?? "general").replace(
    /[^a-zA-Z0-9_-]/g,
    "_"
  );

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Please select an image file." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: "Diagram image must be 5 MB or smaller." };
  }
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return {
      ok: false,
      error: "Only PNG, JPG, WEBP, or SVG diagrams are supported.",
    };
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `${chapterSlug}/${Date.now()}_${safeName}`;
  let uploadBody: Buffer = Buffer.from(await file.arrayBuffer());

  if (file.type === "image/svg+xml") {
    const svgCheck = sanitizeSvgMarkup(uploadBody.toString("utf-8"));
    if (!svgCheck.ok || !svgCheck.sanitized) {
      return {
        ok: false,
        error: svgCheck.error ?? "Unsafe SVG markup detected and blocked.",
      };
    }
    uploadBody = Buffer.from(svgCheck.sanitized, "utf-8");
  }

  const { error: uploadError } = await supabase.storage
    .from("smart-note-diagrams")
    .upload(storagePath, uploadBody, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: uploadError.message };
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from("smart-note-diagrams").getPublicUrl(storagePath);

  await logAdminAction({
    supabase,
    adminId,
    action: "upload_smart_note_diagram",
    resourceType: "storage.smart-note-diagrams",
    resourceId: storagePath,
    summary: `Uploaded diagram asset ${safeName}.`,
  });

  return { ok: true, publicUrl };
}

export async function importChapterNotesJsonAction(input: {
  chapterId: string;
  chapterSlug?: string;
  pathwayId: string;
  subjectId: string;
  mecSection: string | null;
  chapterTitle: string;
  rawJson: string;
  publishImmediately: boolean;
}): Promise<{
  ok: boolean;
  importedSections?: number;
  errors?: string[];
}> {
  const { supabase, adminId } = await getAuthorizedAdmin();

  let parsed: unknown;
  try {
    parsed = JSON.parse(input.rawJson);
  } catch {
    return {
      ok: false,
      errors: ["Invalid JSON syntax. Please check commas, quotes, and brackets."],
    };
  }

  const validation = validateChapterNotesJsonImport(parsed);
  if (!validation.ok) {
    return { ok: false, errors: validation.errors };
  }

  const { chapterOverview, sections, replaceExistingSections } = validation.data;

  // Fetch existing parent or upsert overview
  const { data: existingParent } = await supabase
    .from("chapter_smart_notes")
    .select("*")
    .eq("chapter_id", input.chapterId)
    .maybeSingle();

  const noteUpsert = {
    chapter_id: input.chapterId,
    pathway_id: input.pathwayId,
    subject_id: input.subjectId,
    mec_section: input.mecSection,
    title:
      chapterOverview?.title ??
      (existingParent?.title ? String(existingParent.title) : input.chapterTitle),
    summary_intro:
      chapterOverview?.summary_intro ??
      (existingParent?.summary_intro
        ? String(existingParent.summary_intro)
        : `${input.chapterTitle} Smart Notes`),
    learning_objectives:
      chapterOverview?.learning_objectives ??
      (Array.isArray(existingParent?.learning_objectives)
        ? existingParent.learning_objectives
        : []),
    importance_note:
      chapterOverview?.importance_note ??
      (existingParent?.importance_note
        ? String(existingParent.importance_note)
        : ""),
    estimated_reading_minutes:
      chapterOverview?.estimated_reading_minutes ??
      Number(existingParent?.estimated_reading_minutes ?? 10),
    one_page_revision:
      chapterOverview?.one_page_revision ??
      (existingParent?.one_page_revision ?? {
        summaryBullets: [],
        mustKnowFormulas: [],
        mnemonics: [],
      }),
    is_official_mec_aligned:
      chapterOverview?.is_official_mec_aligned ??
      Boolean(existingParent?.is_official_mec_aligned ?? true),
    review_status: input.publishImmediately ? "published" : "draft",
    is_published: input.publishImmediately,
    updated_by: adminId,
  };

  const { data: savedParent, error: parentErr } = await supabase
    .from("chapter_smart_notes")
    .upsert(noteUpsert, { onConflict: "chapter_id" })
    .select("id")
    .single();

  if (parentErr || !savedParent) {
    return {
      ok: false,
      errors: [parentErr?.message ?? "Failed to save chapter smart note record."],
    };
  }

  // Load topic nodes to resolve topicTitle automatically if micro_node_id is omitted
  const { data: topicNodes } = await supabase
    .from("syllabus_micro_nodes")
    .select("id, title")
    .eq("chapter_id", input.chapterId)
    .eq("node_level", "topic");

  const topicMap = new Map<string, string>();
  for (const t of topicNodes ?? []) {
    topicMap.set(String(t.title).trim().toLowerCase(), String(t.id));
  }

  let baseOrder = 1;
  if (replaceExistingSections) {
    await supabase
      .from("smart_note_sections")
      .delete()
      .eq("chapter_id", input.chapterId);
  } else {
    const { data: maxRow } = await supabase
      .from("smart_note_sections")
      .select("display_order")
      .eq("chapter_id", input.chapterId)
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    baseOrder = Number(maxRow?.display_order ?? 0) + 1;
  }

  const rowsToInsert = sections.map((sec, idx) => ({
    chapter_note_id: String(savedParent.id),
    chapter_id: input.chapterId,
    micro_node_id:
      sec.micro_node_id ||
      (sec.topicTitle
        ? topicMap.get(sec.topicTitle.trim().toLowerCase()) ?? null
        : null),
    section_type: sec.section_type,
    title: sec.title,
    subtitle: sec.subtitle,
    short_summary: sec.short_summary,
    content_blocks: sec.content_blocks,
    is_official_mec: sec.is_official_mec,
    needs_admin_review: sec.needs_admin_review,
    estimated_minutes: sec.estimated_minutes,
    display_order: baseOrder + idx,
    is_published: input.publishImmediately || sec.is_published,
  }));

  const { error: insertErr } = await supabase
    .from("smart_note_sections")
    .insert(rowsToInsert);

  if (insertErr) {
    return { ok: false, errors: [insertErr.message] };
  }

  await logAdminAction({
    supabase,
    adminId,
    action: "import_chapter_notes_json",
    resourceType: "chapter_smart_notes",
    resourceId: String(savedParent.id),
    summary: `Imported ${rowsToInsert.length} Smart Note sections (${replaceExistingSections ? "replaced existing" : "appended"}) into ${input.chapterTitle}.`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true, importedSections: rowsToInsert.length };
}

const VALID_VISUAL_TYPES = new Set<VisualResourceType>([
  "mind_map",
  "concept_postcard",
  "formula_sheet",
  "flashcard",
  "comparison_table",
  "flowchart",
  "diagram",
  "revision_note",
]);

export async function saveChapterVisualResourceAction(input: {
  id?: string | null;
  chapterId: string;
  chapterSlug?: string;
  topicId?: string | null;
  lessonId?: string | null;
  subjectId: string;
  pathwayId: string;
  mecSection: string | null;
  subtopicLabel: string;
  resourceType: VisualResourceType;
  title: string;
  summary: string;
  payload: VisualResourcePayload;
  sourceReference: string;
  authorName: string;
  verificationStatus: VisualVerificationStatus;
  isPublished: boolean;
  displayOrder: number;
}): Promise<{ ok: boolean; id?: string; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();

  if (!VALID_VISUAL_TYPES.has(input.resourceType)) {
    return { ok: false, error: "Unsupported visual resource type." };
  }

  const title = input.title.trim();
  if (title.length < 2) {
    return { ok: false, error: "Resource title is required." };
  }

  const verificationStatus: VisualVerificationStatus =
    input.verificationStatus === "verified" ||
    input.verificationStatus === "reviewed"
      ? input.verificationStatus
      : "draft";

  if (input.isPublished && verificationStatus !== "verified") {
    return {
      ok: false,
      error:
        "Unverified resources cannot be published automatically. Set Verification Status to Verified before publishing.",
    };
  }

  const payload = structuredClone(input.payload) as unknown as Record<string, unknown>;
  if (typeof payload.sanitizedSvg === "string" && payload.sanitizedSvg.trim()) {
    const svgCheck = sanitizeSvgMarkup(payload.sanitizedSvg);
    if (!svgCheck.ok || !svgCheck.sanitized) {
      return {
        ok: false,
        error: svgCheck.error ?? "SVG diagram failed safety sanitization.",
      };
    }
    payload.sanitizedSvg = svgCheck.sanitized;
  }

  const row = {
    chapter_id: input.chapterId,
    topic_id: input.topicId || null,
    lesson_id: input.lessonId || null,
    subject_id: input.subjectId,
    pathway_id: input.pathwayId,
    mec_section: input.mecSection,
    subtopic_label: input.subtopicLabel.trim(),
    resource_type: input.resourceType,
    title,
    summary: input.summary.trim(),
    payload,
    source_reference: input.sourceReference.trim(),
    author_name: input.authorName.trim() || "CEE Nepal Academic Team",
    verification_status: verificationStatus,
    is_published: Boolean(input.isPublished),
    display_order: Math.max(1, Math.round(Number(input.displayOrder || 1))),
    updated_by: adminId,
  };

  let savedId = input.id ?? null;
  if (savedId) {
    const { error } = await supabase
      .from("chapter_visual_resources")
      .update(row)
      .eq("id", savedId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { data, error } = await supabase
      .from("chapter_visual_resources")
      .insert({ ...row, created_by: adminId })
      .select("id")
      .single();
    if (error || !data) {
      return {
        ok: false,
        error: error?.message ?? "Failed to create visual resource.",
      };
    }
    savedId = String(data.id);
  }

  await logAdminAction({
    supabase,
    adminId,
    action: input.id
      ? "update_chapter_visual_resource"
      : "create_chapter_visual_resource",
    resourceType: "chapter_visual_resources",
    resourceId: savedId,
    summary: `Saved ${input.resourceType} "${title}" (${input.isPublished ? "published & verified" : verificationStatus}).`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true, id: savedId };
}

export async function toggleVisualResourcePublishAction(input: {
  id: string;
  chapterId: string;
  chapterSlug?: string;
  nextPublished: boolean;
  verificationStatus: VisualVerificationStatus;
  title: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();
  if (input.nextPublished && input.verificationStatus !== "verified") {
    return {
      ok: false,
      error: "Only verified resources can be published to students.",
    };
  }

  const { error } = await supabase
    .from("chapter_visual_resources")
    .update({ is_published: input.nextPublished, updated_by: adminId })
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  await logAdminAction({
    supabase,
    adminId,
    action: input.nextPublished
      ? "publish_chapter_visual_resource"
      : "unpublish_chapter_visual_resource",
    resourceType: "chapter_visual_resources",
    resourceId: input.id,
    summary: `${input.nextPublished ? "Published" : "Unpublished"} visual resource "${input.title}".`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true };
}

export async function deleteChapterVisualResourceAction(input: {
  id: string;
  chapterId: string;
  chapterSlug?: string;
  title: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { supabase, adminId } = await getAuthorizedAdmin();
  const { error } = await supabase
    .from("chapter_visual_resources")
    .delete()
    .eq("id", input.id);

  if (error) return { ok: false, error: error.message };

  await logAdminAction({
    supabase,
    adminId,
    action: "delete_chapter_visual_resource",
    resourceType: "chapter_visual_resources",
    resourceId: input.id,
    summary: `Deleted visual resource "${input.title}".`,
  });

  revalidateSmartNotePaths(input.chapterId, input.chapterSlug);
  return { ok: true };
}
