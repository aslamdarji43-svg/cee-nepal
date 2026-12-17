"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/curriculum/repository";

export interface ActionResult {
  success?: string;
  error?: string;
}

type CurriculumTable =
  | "pathways"
  | "program_levels"
  | "subjects"
  | "chapters"
  | "topics";

async function getAuthorizedAdminClient() {
  const { profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();

  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access is required.");
  }

  return supabase;
}

function revalidateCurriculumPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/curriculum");
  revalidatePath("/pathways");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/learning");
}

function parseOrder(value: FormDataEntryValue | null, fallback = 1): number {
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
}

export async function savePathwayAction(
  formData: FormData
): Promise<ActionResult> {
  try {
    const supabase = await getAuthorizedAdminClient();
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
    const supabase = await getAuthorizedAdminClient();
    if (!id) return { error: "Missing item ID." };

    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) return { error: error.message };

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
    const supabase = await getAuthorizedAdminClient();
    if (!id) return { error: "Missing item ID." };

    const { error } = await supabase
      .from(table)
      .update({ is_published: nextPublished })
      .eq("id", id);

    if (error) return { error: error.message };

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
    const supabase = await getAuthorizedAdminClient();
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
    const supabase = await getAuthorizedAdminClient();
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
    const supabase = await getAuthorizedAdminClient();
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
    const supabase = await getAuthorizedAdminClient();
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
