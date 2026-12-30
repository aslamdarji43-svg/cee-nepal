import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  normalizeChapterSmartNoteRow,
  normalizeSmartNoteSectionRow,
} from "./smart-notes-validator";
import type {
  ChapterSmartNoteRecord,
  MecSection,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";
import type {
  ChapterVisualResourceRecord,
  StudentVisualInteractionRecord,
  UnifiedChapterVisualToolkit,
  VisualResourceType,
  VisualVerificationStatus,
} from "@/types/visual-learning";
import { buildChapterVisualToolkit } from "./visual-synthesizer";

function normalizeVisualResourceRow(
  row: Record<string, unknown>
): ChapterVisualResourceRecord {
  const ver = String(row.verification_status ?? "draft");
  const verificationStatus: VisualVerificationStatus =
    ver === "verified" || ver === "reviewed" ? ver : "draft";

  return {
    id: String(row.id),
    chapter_id: String(row.chapter_id),
    topic_id: row.topic_id ? String(row.topic_id) : null,
    lesson_id: row.lesson_id ? String(row.lesson_id) : null,
    subject_id: String(row.subject_id),
    pathway_id: String(row.pathway_id),
    mec_section: (row.mec_section as MecSection | null) ?? null,
    subtopic_label: String(row.subtopic_label ?? ""),
    resource_type: String(row.resource_type ?? "concept_postcard") as VisualResourceType,
    title: String(row.title ?? ""),
    summary: String(row.summary ?? ""),
    payload:
      row.payload && typeof row.payload === "object"
        ? (row.payload as ChapterVisualResourceRecord["payload"])
        : ({} as ChapterVisualResourceRecord["payload"]),
    source_reference: String(row.source_reference ?? ""),
    author_name: String(row.author_name ?? "CEE Nepal Academic Team"),
    verification_status: verificationStatus,
    is_published: Boolean(row.is_published),
    display_order: Number(row.display_order ?? 1),
    created_by: row.created_by ? String(row.created_by) : null,
    updated_by: row.updated_by ? String(row.updated_by) : null,
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

function normalizeStudentVisualInteractionRow(
  row: Record<string, unknown>
): StudentVisualInteractionRecord {
  const rating = row.confidence_rating ? String(row.confidence_rating) : null;
  return {
    id: String(row.id),
    user_id: String(row.user_id),
    chapter_id: String(row.chapter_id),
    subject_id: row.subject_id ? String(row.subject_id) : null,
    resource_key: String(row.resource_key),
    resource_type: String(row.resource_type) as VisualResourceType,
    resource_title: String(row.resource_title ?? ""),
    resource_href: String(row.resource_href ?? ""),
    is_bookmarked: Boolean(row.is_bookmarked),
    is_completed: Boolean(row.is_completed),
    confidence_rating:
      rating === "easy" || rating === "medium" || rating === "hard"
        ? rating
        : null,
    last_viewed_at: String(row.last_viewed_at ?? ""),
    created_at: String(row.created_at ?? ""),
    updated_at: String(row.updated_at ?? ""),
  };
}

export async function loadChapterVisualResources({
  chapterId,
  chapterSlug,
  chapterTitle,
  subjectId,
  mecSection,
  chapterNote,
  sections,
  microTopics,
  userId,
  includeDrafts = false,
}: {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  mecSection: MecSection | null;
  chapterNote: ChapterSmartNoteRecord | null;
  sections: SmartNoteSectionRecord[];
  microTopics?: Array<{ id: string; title: string; mcqCount?: number }>;
  userId: string | null;
  includeDrafts?: boolean;
}): Promise<UnifiedChapterVisualToolkit> {
  const supabase = await createServerSupabaseClient();
  let explicitResources: ChapterVisualResourceRecord[] = [];
  let interactions: StudentVisualInteractionRecord[] = [];

  if (supabase) {
    let resQuery = supabase
      .from("chapter_visual_resources")
      .select("*")
      .eq("chapter_id", chapterId)
      .order("display_order", { ascending: true });

    if (!includeDrafts) {
      resQuery = resQuery
        .eq("is_published", true)
        .eq("verification_status", "verified");
    }

    const [resRows, interactionRows] = await Promise.all([
      resQuery,
      userId
        ? supabase
            .from("student_visual_interactions")
            .select("*")
            .eq("user_id", userId)
            .eq("chapter_id", chapterId)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (!resRows.error && Array.isArray(resRows.data)) {
      explicitResources = resRows.data.map((r) =>
        normalizeVisualResourceRow(r as Record<string, unknown>)
      );
    }

    if (!interactionRows.error && Array.isArray(interactionRows.data)) {
      interactions = interactionRows.data.map((r) =>
        normalizeStudentVisualInteractionRow(r as Record<string, unknown>)
      );
    }
  }

  return buildChapterVisualToolkit({
    chapterId,
    chapterSlug,
    chapterTitle,
    subjectId,
    mecSection,
    chapterNote,
    sections,
    microTopics,
    explicitResources,
    interactions,
  });
}

export async function loadLessonVisualToolkit({
  chapterId,
  chapterSlug,
  chapterTitle,
  subjectId,
  mecSection,
  userId,
}: {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  mecSection: MecSection | null;
  userId: string | null;
}): Promise<UnifiedChapterVisualToolkit> {
  const supabase = await createServerSupabaseClient();
  let chapterNote: ChapterSmartNoteRecord | null = null;
  let sections: SmartNoteSectionRecord[] = [];
  let explicitResources: ChapterVisualResourceRecord[] = [];
  let interactions: StudentVisualInteractionRecord[] = [];

  if (supabase) {
    const [noteRes, secRes, resRows, interRows] = await Promise.all([
      supabase
        .from("chapter_smart_notes")
        .select("*")
        .eq("chapter_id", chapterId)
        .eq("is_published", true)
        .maybeSingle(),
      supabase
        .from("smart_note_sections")
        .select("*")
        .eq("chapter_id", chapterId)
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("chapter_visual_resources")
        .select("*")
        .eq("chapter_id", chapterId)
        .eq("is_published", true)
        .eq("verification_status", "verified")
        .order("display_order", { ascending: true }),
      userId
        ? supabase
            .from("student_visual_interactions")
            .select("*")
            .eq("user_id", userId)
            .eq("chapter_id", chapterId)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (noteRes.data) {
      chapterNote = normalizeChapterSmartNoteRow(
        noteRes.data as Record<string, unknown>
      );
    }
    if (Array.isArray(secRes.data)) {
      sections = secRes.data.map((row) =>
        normalizeSmartNoteSectionRow(row as Record<string, unknown>)
      );
    }
    if (!resRows.error && Array.isArray(resRows.data)) {
      explicitResources = resRows.data.map((r) =>
        normalizeVisualResourceRow(r as Record<string, unknown>)
      );
    }
    if (!interRows.error && Array.isArray(interRows.data)) {
      interactions = interRows.data.map((r) =>
        normalizeStudentVisualInteractionRow(r as Record<string, unknown>)
      );
    }
  }

  return buildChapterVisualToolkit({
    chapterId,
    chapterSlug,
    chapterTitle,
    subjectId,
    mecSection,
    chapterNote,
    sections,
    explicitResources,
    interactions,
  });
}

export async function loadStudentVisualPersonalizationSummary(userId: string): Promise<{
  bookmarkedVisuals: StudentVisualInteractionRecord[];
  recentVisuals: StudentVisualInteractionRecord[];
  difficultFlashcards: StudentVisualInteractionRecord[];
  completedCount: number;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      bookmarkedVisuals: [],
      recentVisuals: [],
      difficultFlashcards: [],
      completedCount: 0,
    };
  }

  const { data, error } = await supabase
    .from("student_visual_interactions")
    .select("*")
    .eq("user_id", userId)
    .order("last_viewed_at", { ascending: false })
    .limit(120);

  if (error || !data) {
    return {
      bookmarkedVisuals: [],
      recentVisuals: [],
      difficultFlashcards: [],
      completedCount: 0,
    };
  }

  const items = data.map((r) =>
    normalizeStudentVisualInteractionRow(r as Record<string, unknown>)
  );

  return {
    bookmarkedVisuals: items.filter((i) => i.is_bookmarked),
    recentVisuals: items.slice(0, 12),
    difficultFlashcards: items.filter(
      (i) => i.resource_type === "flashcard" && i.confidence_rating === "hard"
    ),
    completedCount: items.filter((i) => i.is_completed).length,
  };
}
