import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { MecSection } from "@/types/smart-notes";
import type {
  ChapterVisualResourceRecord,
  VisualResourceType,
  VisualVerificationStatus,
} from "@/types/visual-learning";

export interface AdminVisualChapterOption {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  subjectTitle: string;
  pathwayId: string;
  pathwayTitle: string;
  mecSection: MecSection | null;
  topics: Array<{
    id: string;
    title: string;
    lessons: Array<{ id: string; title: string }>;
  }>;
}

export interface AdminVisualStudioData {
  chapters: AdminVisualChapterOption[];
  resources: ChapterVisualResourceRecord[];
}

export async function loadAdminVisualStudioData(): Promise<AdminVisualStudioData> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { chapters: [], resources: [] };

  const [chaptersRes, topicsRes, lessonsRes, resourcesRes] = await Promise.all([
    supabase
      .from("chapters")
      .select(
        "id, slug, title, display_order, mec_section, subject_id, subjects!inner(id, title, pathway_id, pathways!inner(id, title, short_title))"
      )
      .order("display_order", { ascending: true }),
    supabase
      .from("topics")
      .select("id, chapter_id, title, display_order")
      .order("display_order", { ascending: true }),
    supabase
      .from("lessons")
      .select("id, topic_id, title, display_order")
      .order("display_order", { ascending: true }),
    supabase
      .from("chapter_visual_resources")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(300),
  ]);

  const lessonsByTopic = new Map<string, Array<{ id: string; title: string }>>();
  for (const l of lessonsRes.data ?? []) {
    const tid = String(l.topic_id);
    const list = lessonsByTopic.get(tid) ?? [];
    list.push({ id: String(l.id), title: String(l.title) });
    lessonsByTopic.set(tid, list);
  }

  const topicsByChapter = new Map<
    string,
    Array<{
      id: string;
      title: string;
      lessons: Array<{ id: string; title: string }>;
    }>
  >();
  for (const t of topicsRes.data ?? []) {
    const cid = String(t.chapter_id);
    const tid = String(t.id);
    const list = topicsByChapter.get(cid) ?? [];
    list.push({
      id: tid,
      title: String(t.title),
      lessons: lessonsByTopic.get(tid) ?? [],
    });
    topicsByChapter.set(cid, list);
  }

  const chapters: AdminVisualChapterOption[] = [];
  for (const ch of chaptersRes.data ?? []) {
    const sub = Array.isArray(ch.subjects) ? ch.subjects[0] : ch.subjects;
    const pw =
      sub && (Array.isArray(sub.pathways) ? sub.pathways[0] : sub.pathways);
    if (!sub || !pw) continue;

    const cid = String(ch.id);
    const secRaw = ch.mec_section ? String(ch.mec_section).toLowerCase() : null;
    const mecSection: MecSection | null =
      secRaw === "physics" ||
      secRaw === "chemistry" ||
      secRaw === "botany" ||
      secRaw === "zoology" ||
      secRaw === "mat"
        ? secRaw
        : null;

    chapters.push({
      chapterId: cid,
      chapterSlug: String(ch.slug),
      chapterTitle: String(ch.title),
      subjectId: String(ch.subject_id),
      subjectTitle: String((sub as { title: string }).title),
      pathwayId: String((sub as { pathway_id: string }).pathway_id),
      pathwayTitle: String(
        (pw as { short_title?: string; title: string }).short_title ||
          (pw as { title: string }).title
      ),
      mecSection,
      topics: topicsByChapter.get(cid) ?? [],
    });
  }

  const resources: ChapterVisualResourceRecord[] = (resourcesRes.data ?? []).map(
    (row) => {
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
        resource_type: String(row.resource_type) as VisualResourceType,
        title: String(row.title ?? ""),
        summary: String(row.summary ?? ""),
        payload:
          (row.payload as ChapterVisualResourceRecord["payload"]) ??
          ({} as ChapterVisualResourceRecord["payload"]),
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
  );

  return { chapters, resources };
}
