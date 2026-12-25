"use server";

import { revalidatePath, updateTag } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/admin/audit";
import type { LessonResourceType } from "@/types/database";

export interface StudyMaterialActionResult {
  success?: string;
  error?: string;
}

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

function revalidateMaterialPaths() {
  updateTag("curriculum");
  updateTag("lessons");
  revalidatePath("/admin");
  revalidatePath("/admin/materials");
  revalidatePath("/admin/curriculum");
  revalidatePath("/pathways");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
  revalidatePath("/dashboard/materials");
}

async function validateAndReadPdf(file: File): Promise<
  | { ok: true; buffer: Buffer; safeFileName: string; size: number }
  | { ok: false; error: string }
> {
  if (file.size === 0) {
    return { ok: false, error: "Selected PDF file is empty." };
  }
  if (file.size > MAX_PDF_BYTES) {
    return { ok: false, error: "PDF file size must be 20 MB or smaller." };
  }

  const hasPdfName = file.name.toLowerCase().endsWith(".pdf");
  const hasPdfMime = file.type === "application/pdf" || file.type === "";
  if (!hasPdfName || !hasPdfMime) {
    return { ok: false, error: "Only PDF documents (.pdf) are allowed." };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return { ok: false, error: "Uploaded file is not a valid PDF document." };
  }

  const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
  return { ok: true, buffer, safeFileName, size: file.size };
}

export async function saveStudyMaterialAction(
  formData: FormData
): Promise<StudyMaterialActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();

    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const rawType = String(formData.get("resourceType") ?? "pdf_notes").trim();
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const levelId = String(formData.get("levelId") ?? "").trim() || null;
    const subjectId = String(formData.get("subjectId") ?? "").trim();
    const chapterId = String(formData.get("chapterId") ?? "").trim() || null;
    const topicId = String(formData.get("topicId") ?? "").trim() || null;
    const lessonId = String(formData.get("lessonId") ?? "").trim() || null;
    const source = String(formData.get("source") ?? "").trim();
    const author = String(formData.get("author") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const file = formData.get("file");
    const directStoragePath = String(
      formData.get("directStoragePath") ?? ""
    ).trim();
    const directFileName = String(
      formData.get("directFileName") ?? ""
    ).trim();
    const directFileSizeRaw = Number(formData.get("directFileSize") ?? 0);

    if (title.length < 2) {
      return { error: "Material title must be at least 2 characters." };
    }
    if (!pathwayId || !subjectId) {
      return { error: "Select a learning pathway and subject." };
    }

    const resourceType: LessonResourceType = ALLOWED_RESOURCE_TYPES.includes(
      rawType as LessonResourceType
    )
      ? (rawType as LessonResourceType)
      : "pdf_notes";

    const hasNewFile = file instanceof File && file.size > 0;
    const hasDirectUpload = Boolean(directStoragePath && directFileName);
    if (!id && !hasNewFile && !hasDirectUpload) {
      return { error: "Please choose a PDF file to upload." };
    }

    let uploadedStoragePath: string | null = null;
    let uploadedFileName: string | null = null;
    let uploadedSize: number | null = null;

    if (hasDirectUpload) {
      const pathParts = directStoragePath.split("/");
      const validPath =
        pathParts.length === 4 &&
        pathParts[0] === "materials" &&
        pathParts[1] === pathwayId &&
        !directStoragePath.includes("..") &&
        pathParts.every((seg) => /^[a-zA-Z0-9._-]+$/.test(seg));

      if (!validPath) {
        return { error: "Invalid uploaded storage path." };
      }

      const safeDirectName = directFileName.replace(/[^a-zA-Z0-9._-]/g, "_");
      if (!safeDirectName.toLowerCase().endsWith(".pdf")) {
        return { error: "Uploaded file must have a .pdf extension." };
      }

      const parentDir = `${pathParts[0]}/${pathParts[1]}/${pathParts[2]}`;
      const objectName = pathParts[3];
      const { data: listed, error: listErr } = await supabase.storage
        .from("lesson-resources")
        .list(parentDir, { limit: 20, search: objectName });

      const matched = listed?.find((item) => item.name === objectName);
      if (listErr || !matched) {
        return {
          error:
            "Uploaded PDF could not be verified in storage. Please try uploading again.",
        };
      }

      const verifiedSize =
        typeof matched.metadata?.size === "number"
          ? matched.metadata.size
          : directFileSizeRaw;
      if (!Number.isFinite(verifiedSize) || verifiedSize <= 0) {
        return { error: "Uploaded PDF appears to be empty." };
      }
      if (verifiedSize > MAX_PDF_BYTES) {
        await supabase.storage
          .from("lesson-resources")
          .remove([directStoragePath]);
        return {
          error: "PDF exceeds the 20 MB maximum file size.",
        };
      }

      uploadedStoragePath = directStoragePath;
      uploadedFileName = safeDirectName;
      uploadedSize = verifiedSize;
    } else if (hasNewFile && file instanceof File) {
      const checked = await validateAndReadPdf(file);
      if (!checked.ok) {
        return { error: checked.error };
      }

      const folderKey = lessonId ?? chapterId ?? subjectId;
      uploadedStoragePath = `materials/${pathwayId}/${folderKey}/${Date.now()}-${checked.safeFileName}`;
      uploadedFileName = checked.safeFileName;
      uploadedSize = checked.size;

      const { error: uploadError } = await supabase.storage
        .from("lesson-resources")
        .upload(uploadedStoragePath, checked.buffer, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        return { error: `Storage upload failed: ${uploadError.message}` };
      }
    }

    if (id) {
      const { data: existing, error: fetchErr } = await supabase
        .from("lesson_resources")
        .select("id, storage_path")
        .eq("id", id)
        .maybeSingle<{ id: string; storage_path: string }>();

      if (fetchErr || !existing) {
        if (uploadedStoragePath) {
          await supabase.storage
            .from("lesson-resources")
            .remove([uploadedStoragePath]);
        }
        return { error: "Study material not found." };
      }

      const updatePayload: Record<string, unknown> = {
        title,
        description,
        resource_type: resourceType,
        pathway_id: pathwayId,
        level_id: levelId,
        subject_id: subjectId,
        chapter_id: chapterId,
        topic_id: topicId,
        lesson_id: lessonId,
        source,
        author,
        is_published: isPublished,
      };

      if (uploadedStoragePath && uploadedFileName && uploadedSize) {
        updatePayload.storage_path = uploadedStoragePath;
        updatePayload.file_name = uploadedFileName;
        updatePayload.file_size_bytes = uploadedSize;
        updatePayload.mime_type = "application/pdf";
      }

      const { error: updateErr } = await supabase
        .from("lesson_resources")
        .update(updatePayload)
        .eq("id", id);

      if (updateErr) {
        if (uploadedStoragePath) {
          await supabase.storage
            .from("lesson-resources")
            .remove([uploadedStoragePath]);
        }
        return { error: updateErr.message };
      }

      if (uploadedStoragePath && existing.storage_path) {
        await supabase.storage
          .from("lesson-resources")
          .remove([existing.storage_path]);
      }

      await logAdminAction({
        supabase,
        adminId,
        action: uploadedStoragePath
          ? "material.replaced_pdf"
          : "material.updated",
        resourceType: "lesson_resources",
        resourceId: id,
        summary: `Updated study material "${title}" (${isPublished ? "published" : "draft"}).`,
      });

      revalidateMaterialPaths();
      return {
        success: uploadedStoragePath
          ? `Updated "${title}" and replaced PDF file.`
          : `Updated study material "${title}".`,
      };
    }

    const { data: inserted, error: insertError } = await supabase
      .from("lesson_resources")
      .insert({
        pathway_id: pathwayId,
        level_id: levelId,
        subject_id: subjectId,
        chapter_id: chapterId,
        topic_id: topicId,
        lesson_id: lessonId,
        title,
        description,
        source,
        author,
        uploaded_by: adminId,
        resource_type: resourceType,
        storage_path: uploadedStoragePath,
        file_name: uploadedFileName,
        file_size_bytes: uploadedSize,
        mime_type: "application/pdf",
        is_published: isPublished,
        display_order: 1,
      })
      .select("id")
      .single<{ id: string }>();

    if (insertError) {
      if (uploadedStoragePath) {
        await supabase.storage
          .from("lesson-resources")
          .remove([uploadedStoragePath]);
      }
      return { error: insertError.message };
    }

    await logAdminAction({
      supabase,
      adminId,
      action: "material.uploaded",
      resourceType: "lesson_resources",
      resourceId: inserted.id,
      summary: `Uploaded study material "${title}" (${uploadedFileName}) as ${
        isPublished ? "published" : "draft"
      }.`,
    });

    revalidateMaterialPaths();
    return {
      success: `Uploaded study material "${title}" (${
        isPublished ? "Published" : "Saved as Draft"
      }).`,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error ? err.message : "Failed to save study material.",
    };
  }
}

export async function toggleStudyMaterialPublishAction(
  resourceId: string,
  nextPublished: boolean
): Promise<StudyMaterialActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    const { error } = await supabase
      .from("lesson_resources")
      .update({ is_published: nextPublished })
      .eq("id", resourceId);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: nextPublished ? "material.published" : "material.unpublished",
      resourceType: "lesson_resources",
      resourceId,
      summary: `${
        nextPublished ? "Published" : "Unpublished"
      } study material ${resourceId.slice(0, 8)}.`,
    });

    revalidateMaterialPaths();
    return {
      success: nextPublished
        ? "Study material published for students."
        : "Study material moved back to draft.",
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to change publication status.",
    };
  }
}

export async function deleteStudyMaterialAction(
  resourceId: string
): Promise<StudyMaterialActionResult> {
  try {
    const { supabase, adminId } = await getAuthorizedAdminClient();
    if (!resourceId) return { error: "Missing study material ID." };

    const { data: resource, error: fetchError } = await supabase
      .from("lesson_resources")
      .select("id, title, storage_path")
      .eq("id", resourceId)
      .maybeSingle<{ id: string; title: string; storage_path: string }>();

    if (fetchError || !resource) {
      return { error: "Study material not found." };
    }

    if (resource.storage_path) {
      await supabase.storage
        .from("lesson-resources")
        .remove([resource.storage_path]);
    }

    const { error: deleteError } = await supabase
      .from("lesson_resources")
      .delete()
      .eq("id", resourceId);

    if (deleteError) return { error: deleteError.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "material.deleted",
      resourceType: "lesson_resources",
      resourceId,
      summary: `Deleted study material "${resource.title}".`,
    });

    revalidateMaterialPaths();
    return { success: `Deleted "${resource.title}".` };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to delete study material.",
    };
  }
}
