"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/admin/audit";
import type { SyllabusNodeLevel } from "@/types/database";

export interface SyllabusAdminActionResult {
  success?: string;
  error?: string;
}

async function getAdminContext() {
  const { userId, profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access is required.");
  }
  return { supabase, adminId: userId };
}

function revalidateAllSyllabusPaths() {
  updateTag("curriculum");
  updateTag("questions");
  revalidatePath("/admin");
  revalidatePath("/admin/syllabus");
  revalidatePath("/admin/assessments");
  revalidatePath("/dashboard/syllabus");
  revalidatePath("/dashboard/simulator");
  revalidatePath("/dashboard/practice");
}

function slugifyNodeTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 56);
}

export async function updateChapterWeightAction(
  formData: FormData
): Promise<SyllabusAdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    const chapterId = String(formData.get("chapterId") ?? "").trim();
    const rawWeight = Number(formData.get("mecWeight") ?? 0);
    const weight = Math.max(0, Math.min(100, Math.round(rawWeight)));

    if (!chapterId) return { error: "Missing chapterId." };

    const { data: updated, error } = await supabase
      .from("chapters")
      .update({ mec_question_weight: weight })
      .eq("id", chapterId)
      .select("id, title")
      .maybeSingle<{ id: string; title: string }>();

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "update_mec_chapter_weight",
      resourceType: "chapter",
      resourceId: chapterId,
      summary: `Updated MEC question weight for "${updated?.title ?? chapterId}" to ${weight} Qs`,
    });

    revalidateAllSyllabusPaths();
    return {
      success: `Updated "${updated?.title ?? "chapter"}" weight to ${weight} questions.`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to update weight.",
    };
  }
}

export async function resolveMicroNodeReviewAction(
  nodeId: string,
  markOfficial: boolean
): Promise<SyllabusAdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    if (!nodeId) return { error: "Missing nodeId." };

    const { data: updated, error } = await supabase
      .from("syllabus_micro_nodes")
      .update({
        needs_admin_review: false,
        is_official_mec: markOfficial,
        audit_note: markOfficial
          ? "Verified by admin against MEC reference."
          : "Approved by admin as organizational breakdown.",
      })
      .eq("id", nodeId)
      .select("id, title")
      .maybeSingle<{ id: string; title: string }>();

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "review_syllabus_micro_node",
      resourceType: "syllabus_micro_node",
      resourceId: nodeId,
      summary: `Reviewed node "${updated?.title ?? nodeId}" (${markOfficial ? "Official MEC" : "Organizational"})`,
    });

    revalidateAllSyllabusPaths();
    return {
      success: `Marked "${updated?.title ?? "node"}" as reviewed.`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to update node.",
    };
  }
}

export async function createSyllabusMicroNodeAction(
  formData: FormData
): Promise<SyllabusAdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    const chapterId = String(formData.get("chapterId") ?? "").trim();
    const parentId = String(formData.get("parentId") ?? "").trim() || null;
    const nodeLevel = String(
      formData.get("nodeLevel") ?? "micro_concept"
    ).trim() as SyllabusNodeLevel;
    const title = String(formData.get("title") ?? "").trim();
    const keywordsRaw = String(formData.get("keywords") ?? "").trim();
    const isOfficialMec = formData.get("isOfficialMec") === "on";
    const officialSourceRef = String(
      formData.get("officialSourceRef") ??
        "MEC Bachelor Level CEE Syllabus (2020, 3rd rev. Apr 28, 2026)"
    ).trim();

    if (!chapterId || title.length < 3) {
      return { error: "Chapter and node title (min 3 chars) are required." };
    }
    if (
      nodeLevel !== "topic" &&
      nodeLevel !== "subtopic" &&
      nodeLevel !== "micro_concept"
    ) {
      return { error: "Invalid syllabus hierarchy node level." };
    }
    if (nodeLevel !== "topic" && !parentId) {
      return { error: "Subtopics and micro-concepts require a parent node." };
    }

    const { data: chapterRow } = await supabase
      .from("chapters")
      .select("id, subject_id")
      .eq("id", chapterId)
      .maybeSingle<{ id: string; subject_id: string }>();

    if (!chapterRow) return { error: "Selected chapter does not exist." };

    const { data: subjectRow } = await supabase
      .from("subjects")
      .select("id, pathway_id")
      .eq("id", chapterRow.subject_id)
      .maybeSingle<{ id: string; pathway_id: string }>();

    if (!subjectRow) return { error: "Chapter subject could not be resolved." };

    const prefix =
      nodeLevel === "topic" ? "tp" : nodeLevel === "subtopic" ? "st" : "mc";
    const baseSlug = `${prefix}-${slugifyNodeTitle(title)}`;
    const uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;

    const keywords = keywordsRaw
      ? keywordsRaw
          .split(",")
          .map((k) => k.trim().toLowerCase())
          .filter((k) => k.length >= 2)
      : title
          .toLowerCase()
          .split(/[^a-z0-9-]+/)
          .filter((w) => w.length >= 4)
          .slice(0, 8);

    const { data: inserted, error } = await supabase
      .from("syllabus_micro_nodes")
      .insert({
        pathway_id: subjectRow.pathway_id,
        subject_id: subjectRow.id,
        chapter_id: chapterId,
        parent_id: parentId,
        node_level: nodeLevel,
        slug: uniqueSlug,
        title,
        is_official_mec: isOfficialMec,
        needs_admin_review: !isOfficialMec,
        official_source_ref: officialSourceRef,
        audit_note: isOfficialMec ? "" : "Added via admin syllabus editor",
        keywords,
        display_order: 999,
        is_published: true,
      })
      .select("id")
      .single<{ id: string }>();

    if (error || !inserted) {
      return { error: error?.message ?? "Failed to create syllabus node." };
    }

    await logAdminAction({
      supabase,
      adminId,
      action: "create_syllabus_micro_node",
      resourceType: "syllabus_micro_node",
      resourceId: inserted.id,
      summary: `Added ${nodeLevel} "${title}"`,
    });

    revalidateAllSyllabusPaths();
    return { success: `Added ${nodeLevel} "${title}".` };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to create node.",
    };
  }
}

export async function archiveDuplicateQuestionAction(
  questionId: string
): Promise<SyllabusAdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    if (!questionId) return { error: "Missing questionId." };

    const { error } = await supabase
      .from("questions")
      .update({ is_archived: true, is_published: false })
      .eq("id", questionId);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "archive_duplicate_question",
      resourceType: "question",
      resourceId: questionId,
      summary: `Archived duplicate question ${questionId}`,
    });

    revalidateAllSyllabusPaths();
    return { success: `Archived duplicate question ${questionId.slice(0, 8)}…` };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to archive question.",
    };
  }
}
