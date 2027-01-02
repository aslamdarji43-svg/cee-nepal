import type { SupabaseClient } from "@supabase/supabase-js";

export interface QuestionNoteLookupInput {
  questionId: string;
  chapterId: string | null;
  topicId?: string | null;
  microConceptId?: string | null;
  questionText?: string;
}

export interface ResolvedQuestionNoteLink {
  href: string;
  sectionId: string;
  sectionTitle: string;
  chapterSlug: string;
}

interface RawSmartNoteSection {
  id: string;
  chapter_id: string;
  micro_node_id: string | null;
  section_type: string;
  title: string;
  short_summary: string;
  display_order: number;
}

const SECTION_PRIORITY: Record<string, number> = {
  concept: 12,
  mechanism: 11,
  formula_sheet: 10,
  classification: 9,
  diagram: 8,
  comparison: 7,
  flowchart: 6,
  traps: 5,
  numerical_guide: 5,
  overview: 2,
  revision: 1,
};

function tokenizeText(text: string): Set<string> {
  const tokens = new Set<string>();
  for (const word of text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/)) {
    if (word.length >= 4) tokens.add(word);
  }
  return tokens;
}

/**
 * Maps missed or practiced MCQs directly to the best matching published Smart Note section
 * (`/dashboard/notes/[chapterSlug]?section=[sectionId]#section-[sectionId]`).
 */
export async function resolveQuestionNoteLinks(
  supabase: SupabaseClient,
  items: QuestionNoteLookupInput[]
): Promise<Map<string, ResolvedQuestionNoteLink>> {
  const result = new Map<string, ResolvedQuestionNoteLink>();
  const chapterIds = Array.from(
    new Set(items.map((i) => i.chapterId).filter((v): v is string => Boolean(v)))
  );
  if (chapterIds.length === 0) return result;

  const topicIds = Array.from(
    new Set(items.map((i) => i.topicId).filter((v): v is string => Boolean(v)))
  );

  const [chaptersRes, sectionsRes, topicsRes] = await Promise.all([
    supabase.from("chapters").select("id, slug").in("id", chapterIds),
    supabase
      .from("smart_note_sections")
      .select(
        "id, chapter_id, micro_node_id, section_type, title, short_summary, display_order"
      )
      .in("chapter_id", chapterIds)
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    topicIds.length > 0
      ? supabase.from("topics").select("id, title").in("id", topicIds)
      : Promise.resolve({ data: [] }),
  ]);

  const chapterSlugById = new Map<string, string>();
  for (const ch of (chaptersRes.data ?? []) as Array<{ id: string; slug: string }>) {
    chapterSlugById.set(ch.id, ch.slug);
  }

  const topicTitleById = new Map<string, string>();
  for (const tp of (topicsRes.data ?? []) as Array<{ id: string; title: string }>) {
    topicTitleById.set(tp.id, tp.title);
  }

  const sectionsByChapter = new Map<string, RawSmartNoteSection[]>();
  for (const sec of (sectionsRes.data ?? []) as RawSmartNoteSection[]) {
    const list = sectionsByChapter.get(sec.chapter_id) ?? [];
    list.push(sec);
    sectionsByChapter.set(sec.chapter_id, list);
  }

  for (const item of items) {
    if (!item.chapterId) continue;
    const chapterSlug = chapterSlugById.get(item.chapterId);
    const chapterSections = sectionsByChapter.get(item.chapterId);
    if (!chapterSlug || !chapterSections || chapterSections.length === 0) continue;

    // 1. Direct match via micro_concept_id -> micro_node_id
    let bestSection: RawSmartNoteSection | undefined = item.microConceptId
      ? chapterSections.find((s) => s.micro_node_id === item.microConceptId)
      : undefined;

    // 2. Keyword + section-type match against topic title and question stem
    if (!bestSection) {
      const topicTitle = item.topicId ? topicTitleById.get(item.topicId) ?? "" : "";
      const queryTokens = tokenizeText(`${topicTitle} ${item.questionText ?? ""}`);

      let bestScore = -1;
      for (const sec of chapterSections) {
        let score = SECTION_PRIORITY[sec.section_type] ?? 4;
        const secTokens = tokenizeText(`${sec.title} ${sec.short_summary}`);
        for (const tok of queryTokens) {
          if (secTokens.has(tok)) score += 15;
        }
        if (score > bestScore) {
          bestScore = score;
          bestSection = sec;
        }
      }
    }

    if (bestSection) {
      result.set(item.questionId, {
        href: `/dashboard/notes/${chapterSlug}?section=${bestSection.id}#section-${bestSection.id}`,
        sectionId: bestSection.id,
        sectionTitle: bestSection.title,
        chapterSlug,
      });
    }
  }

  return result;
}
