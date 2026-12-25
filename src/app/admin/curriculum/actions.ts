"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/curriculum/repository";
import { isValidAuthorizedVideoUrl } from "@/lib/curriculum/video";
import { logAdminAction } from "@/lib/admin/audit";
import type { LessonResourceType } from "@/types/database";

export interface ActionResult {
  success?: string;
  error?: string;
}

type CurriculumTable =
  | "pathways"
  | "program_levels"
  | "subjects"
  | "chapters"
  | "topics"
  | "lessons"
  | "lesson_resources";

const MAX_PDF_BYTES = 20 * 1024 * 1024;
const ALLOWED_RESOURCE_TYPES: LessonResourceType[] = [
  "pdf_notes",
  "chapter_summary",
  "formula_sheet",
  "revision_material",
  "other",
];

async function getAuthorizedAdminClient() {
  const { userId, profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();

  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access is required.");
  }

  return { supabase, adminId: userId };
}

function revalidateCurriculumPaths() {
  updateTag("curriculum");
  updateTag("lessons");
  updateTag("cee-homepage");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/curriculum");
  revalidatePath("/pathways");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
  revalidatePath("/dashboard/bookmarks");
}

function parseOrder(value: FormDataEntryValue | null, fallback = 1): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
}

export async function savePathwayAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const shortTitle =
      String(formData.get("shortTitle") ?? "").trim() || title;
    const code = String(formData.get("code") ?? "").trim() || "PATHWAY";
    const slugInput = String(formData.get("slug") ?? "").trim();
    const slug = slugify(slugInput || title);
    const audience = String(formData.get("audience") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const hasLevels = formData.get("hasLevels") === "on";
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (title.length < 2) {
      return { error: "Pathway title must be at least 2 characters." };
    }

    const payload = {
      slug,
      code,
      title,
      short_title: shortTitle,
      audience,
      description,
      has_levels: hasLevels,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("pathways").update(payload).eq("id", id)
      : await supabase.from("pathways").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "pathway.updated" : "pathway.created",
      resourceType: "pathway",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} pathway "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id
        ? `Updated pathway "${title}".`
        : `Created pathway "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save pathway.",
    };
  }
}

export async function deleteCurriculumItemAction(
  table: CurriculumTable,
  id: string
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    if (!id) return { error: "Missing item ID." };

    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "curriculum.deleted",
      resourceType: table,
      resourceId: id,
      summary: `Deleted ${table} entry ${id.slice(0, 8)}.`,
    });

    revalidateCurriculumPaths();
    return { success: "Curriculum entry deleted." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to delete item.",
    };
  }
}

export async function togglePublishAction(
  table: CurriculumTable,
  id: string,
  nextPublished: boolean
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    if (!id) return { error: "Missing item ID." };

    const { error } = await supabase
      .from(table)
      .update({ is_published: nextPublished })
      .eq("id", id);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: nextPublished ? "curriculum.published" : "curriculum.unpublished",
      resourceType: table,
      resourceId: id,
      summary: `${nextPublished ? "Published" : "Unpublished"} ${table} entry ${id.slice(0, 8)}.`,
    });

    revalidateCurriculumPaths();
    return {
      success: nextPublished
        ? "Content published to students."
        : "Content unpublished (hidden from students).",
    };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Failed to update publish status.",
    };
  }
}

export async function saveLevelAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
    const description = String(formData.get("description") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (!pathwayId) return { error: "Select a pathway first." };
    if (title.length < 2) {
      return { error: "Class / Level title must be at least 2 characters." };
    }

    const payload = {
      pathway_id: pathwayId,
      slug,
      title,
      description,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("program_levels").update(payload).eq("id", id)
      : await supabase.from("program_levels").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "level.updated" : "level.created",
      resourceType: "program_levels",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} class level "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id ? `Updated level "${title}".` : `Added level "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save level.",
    };
  }
}

export async function saveSubjectAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const rawLevelId = String(formData.get("levelId") ?? "").trim();
    const levelId = rawLevelId ? rawLevelId : null;
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
    const description = String(formData.get("description") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (!pathwayId) return { error: "Select a pathway first." };
    if (title.length < 2) {
      return { error: "Subject title must be at least 2 characters." };
    }

    const payload = {
      pathway_id: pathwayId,
      level_id: levelId,
      slug,
      title,
      description,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("subjects").update(payload).eq("id", id)
      : await supabase.from("subjects").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "subject.updated" : "subject.created",
      resourceType: "subjects",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} subject "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id
        ? `Updated subject "${title}".`
        : `Added subject "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save subject.",
    };
  }
}

export async function saveChapterAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const subjectId = String(formData.get("subjectId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
    const description = String(formData.get("description") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (!subjectId) return { error: "Select a subject first." };
    if (title.length < 2) {
      return { error: "Chapter title must be at least 2 characters." };
    }

    const payload = {
      subject_id: subjectId,
      slug,
      title,
      description,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("chapters").update(payload).eq("id", id)
      : await supabase.from("chapters").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "chapter.updated" : "chapter.created",
      resourceType: "chapters",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} chapter "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id
        ? `Updated chapter "${title}".`
        : `Added chapter "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save chapter.",
    };
  }
}

export async function saveTopicAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const chapterId = String(formData.get("chapterId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
    const summary = String(formData.get("summary") ?? "").trim();
    const contentPreview = String(formData.get("contentPreview") ?? "").trim();
    const estimatedMinutes = Math.max(
      1,
      parseOrder(formData.get("estimatedMinutes"), 15)
    );
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (!chapterId) return { error: "Select a chapter first." };
    if (title.length < 2) {
      return { error: "Topic title must be at least 2 characters." };
    }

    const payload = {
      chapter_id: chapterId,
      slug,
      title,
      summary,
      content_preview: contentPreview,
      estimated_minutes: estimatedMinutes,
      has_lesson_resource: true,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("topics").update(payload).eq("id", id)
      : await supabase.from("topics").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "topic.updated" : "topic.created",
      resourceType: "topics",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} topic "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id ? `Updated topic "${title}".` : `Added topic "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save topic.",
    };
  }
}

export async function saveLessonAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const id = String(formData.get("id") ?? "").trim();
    const topicId = String(formData.get("topicId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const slug = slugify(String(formData.get("slug") ?? "").trim() || title);
    const description = String(formData.get("description") ?? "").trim();
    const writtenContent = String(formData.get("writtenContent") ?? "").trim();
    const rawVideoUrl = String(formData.get("videoUrl") ?? "").trim();
    const rawDuration = String(formData.get("durationMinutes") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const displayOrder = parseOrder(formData.get("displayOrder"), 1);

    if (!topicId) return { error: "Select a topic first." };
    if (title.length < 2) {
      return { error: "Lesson title must be at least 2 characters." };
    }

    if (rawVideoUrl && !isValidAuthorizedVideoUrl(rawVideoUrl)) {
      return {
        error:
          "Please provide a valid HTTPS YouTube, Vimeo, or direct .mp4/.webm video URL.",
      };
    }

    let durationMinutes: number | null = null;
    if (rawDuration) {
      const parsed = Number(rawDuration);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        return { error: "Duration must be a positive number of minutes." };
      }
      durationMinutes = Math.floor(parsed);
    }

    const payload = {
      topic_id: topicId,
      slug,
      title,
      description,
      written_content: writtenContent,
      video_url: rawVideoUrl || null,
      duration_minutes: durationMinutes,
      is_published: isPublished,
      display_order: displayOrder,
    };

    const { error } = id
      ? await supabase.from("lessons").update(payload).eq("id", id)
      : await supabase.from("lessons").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "lesson.updated" : "lesson.created",
      resourceType: "lessons",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} lesson "${title}".`,
    });

    revalidateCurriculumPaths();
    return {
      success: id ? `Updated lesson "${title}".` : `Added lesson "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save lesson.",
    };
  }
}

export async function uploadLessonResourceAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const lessonId = String(formData.get("lessonId") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const rawType = String(formData.get("resourceType") ?? "pdf_notes").trim();
    const isPublished = formData.get("isPublished") === "on";
    const file = formData.get("file");

    if (!lessonId) return { error: "Select a lesson first." };
    if (title.length < 2) {
      return { error: "Resource title must be at least 2 characters." };
    }
    if (!(file instanceof File) || file.size === 0) {
      return { error: "Please select a PDF file to upload." };
    }
    if (file.size > MAX_PDF_BYTES) {
      return { error: "PDF file size must be 20 MB or smaller." };
    }

    const hasPdfName = file.name.toLowerCase().endsWith(".pdf");
    const hasPdfMime = file.type === "application/pdf" || file.type === "";
    if (!hasPdfName || !hasPdfMime) {
      return { error: "Only PDF files (.pdf) are allowed." };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    // Verify PDF magic header (%PDF-)
    if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
      return { error: "Uploaded file is not a valid PDF document." };
    }

    const resourceType: LessonResourceType = ALLOWED_RESOURCE_TYPES.includes(
      rawType as LessonResourceType
    )
      ? (rawType as LessonResourceType)
      : "pdf_notes";

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const storagePath = `${lessonId}/${Date.now()}-${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from("lesson-resources")
      .upload(storagePath, buffer, {
        contentType: "application/pdf",
        upsert: false,
      });

    if (uploadError) {
      return { error: `Storage upload failed: ${uploadError.message}` };
    }

    const { error: insertError } = await supabase
      .from("lesson_resources")
      .insert({
        lesson_id: lessonId,
        title,
        resource_type: resourceType,
        storage_path: storagePath,
        file_name: safeFileName,
        file_size_bytes: file.size,
        mime_type: "application/pdf",
        is_published: isPublished,
        display_order: 1,
      });

    if (insertError) {
      await supabase.storage.from("lesson-resources").remove([storagePath]);
      return { error: insertError.message };
    }

    await logAdminAction({
      supabase,
      adminId,
      action: "resource.uploaded",
      resourceType: "lesson_resources",
      summary: `Uploaded PDF resource "${title}" (${safeFileName}).`,
    });

    revalidateCurriculumPaths();
    return { success: `Uploaded PDF resource "${title}".` };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Failed to upload PDF resource.",
    };
  }
}

export async function deleteLessonResourceAction(
  resourceId: string
): Promise<ActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    if (!resourceId) return { error: "Missing resource ID." };

    const { data: resource, error: fetchError } = await supabase
      .from("lesson_resources")
      .select("id, storage_path")
      .eq("id", resourceId)
      .maybeSingle();

    if (fetchError || !resource) {
      return { error: "Resource not found." };
    }

    await supabase.storage
      .from("lesson-resources")
      .remove([resource.storage_path]);

    const { error: deleteError } = await supabase
      .from("lesson_resources")
      .delete()
      .eq("id", resourceId);

    if (deleteError) return { error: deleteError.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "resource.deleted",
      resourceType: "lesson_resources",
      resourceId: resourceId,
      summary: `Deleted PDF resource ${resourceId.slice(0, 8)}.`,
    });

    revalidateCurriculumPaths();
    return { success: "PDF resource deleted." };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Failed to delete PDF resource.",
    };
  }
}
