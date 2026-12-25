import { cacheLife, cacheTag } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { fetchAllRows } from "@/lib/supabase/paginate";
import {
  normalizeChapterSmartNoteRow,
  normalizeSmartNoteSectionRow,
} from "./smart-notes-validator";
import type { SyllabusMicroNodeRecord } from "@/types/database";
import type {
  ChapterSmartNoteRecord,
  MecSection,
  SmartNoteBookmarkRecord,
  SmartNoteProgressRecord,
  SmartNoteSectionRecord,
} from "@/types/smart-notes";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export interface SmartNoteHubChapterItem {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  chapterDescription: string;
  displayOrder: number;
  subjectId: string;
  subjectTitle: string;
  mecSection: MecSection | null;
  mecWeightageQuestions: number;
  noteTitle: string;
  summaryIntro: string;
  estimatedReadingMinutes: number;
  totalSections: number;
  visualSectionsCount: number;
  mcqCount: number;
  pyqCount: number;
  percentComplete: number;
  lastReadAt: string | null;
  completedAt: string | null;
  bookmarkCount: number;
  isPublished: boolean;
  reviewStatus: string;
}

export interface SmartNotesHubData {
  chapters: SmartNoteHubChapterItem[];
  continueReading: SmartNoteHubChapterItem | null;
  totalChaptersWithNotes: number;
  completedChaptersCount: number;
  totalBookmarksCount: number;
  recentBookmarkedChapters: SmartNoteHubChapterItem[];
}

export interface SmartNoteMicroNodeWithCount {
  id: string;
  title: string;
  node_level: SyllabusMicroNodeRecord["node_level"];
  parent_id: string | null;
  mec_question_weight: number;
  mcqCount: number;
  pyqCount: number;
}

export interface ChapterSmartNoteDetailData {
  chapter: {
    id: string;
    slug: string;
    title: string;
    description: string;
    mec_section: MecSection | null;
    mec_weightage_questions: number;
    subject_id: string;
    subject_title: string;
    pathway_id: string;
    pathway_slug: string;
    pathway_title: string;
  };
  chapterNote: ChapterSmartNoteRecord | null;
  sections: SmartNoteSectionRecord[];
  microNodes: SmartNoteMicroNodeWithCount[];
  progress: SmartNoteProgressRecord | null;
  bookmarks: SmartNoteBookmarkRecord[];
  mcqSummary: {
    totalMcqs: number;
    pyqCount: number;
    practiceNonPyqCount?: number;
    coveredMicroConceptsCount?: number;
    totalMicroConceptsCount?: number;
    topicIdsByMicroNodeId: Record<string, string>;
  };
  prevChapter: { id: string; slug: string; title: string } | null;
  nextChapter: { id: string; slug: string; title: string } | null;
}

function inferSectionFromChapter(
  mecSection: string | null,
  subjectTitle: string
): MecSection {
  const s = (mecSection ?? "").toLowerCase();
  if (
    s === "zoology" ||
    s === "botany" ||
    s === "chemistry" ||
    s === "physics" ||
    s === "mat"
  ) {
    return s;
  }
  const sub = subjectTitle.toLowerCase();
  if (sub.includes("zoology")) return "zoology";
  if (sub.includes("botany")) return "botany";
  if (sub.includes("chem")) return "chemistry";
  if (sub.includes("phys")) return "physics";
  return "mat";
}

async function loadCachedSmartNotesHubCatalog() {
  "use cache";
  cacheLife("minutes");
  cacheTag("smart-notes", "curriculum", "questions");

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const [notesRes, chaptersRes, subjectsRes, sectionsRes, mcqsRes] =
    await Promise.all([
      supabase
        .from("chapter_smart_notes")
        .select(
          "id, chapter_id, pathway_id, subject_id, mec_section, title, summary_intro, estimated_reading_minutes, is_published, review_status, coverage_status"
        )
        .eq("is_published", true),
      supabase
        .from("chapters")
        .select(
          "id, subject_id, title, slug, description, display_order, is_published, mec_section, mec_question_weight"
        )
        .eq("is_published", true)
        .order("display_order", { ascending: true }),
      supabase
        .from("subjects")
        .select("id, title, pathway_id, pathways!inner(slug)")
        .eq("is_published", true),
      supabase
        .from("smart_note_sections")
        .select("id, chapter_id, section_type, is_published")
        .eq("is_published", true),
      fetchAllRows<{
        id: string;
        chapter_id: string | null;
        question_style: string | null;
        source_year: number | null;
      }>((from, to) =>
        supabase
          .from("questions")
          .select("id, chapter_id, question_style, source_year")
          .eq("is_published", true)
          .eq("is_archived", false)
          .eq("is_verified", true)
          .order("id", { ascending: true })
          .range(from, to)
      ),
    ]);

  return {
    notes: notesRes.data ?? [],
    chapters: chaptersRes.data ?? [],
    subjects: subjectsRes.data ?? [],
    sections: sectionsRes.data ?? [],
    mcqs: mcqsRes.data ?? [],
  };
}

export async function loadSmartNotesHubData(
  userId: string
): Promise<SmartNotesHubData> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      chapters: [],
      continueReading: null,
      totalChaptersWithNotes: 0,
      completedChaptersCount: 0,
      totalBookmarksCount: 0,
      recentBookmarkedChapters: [],
    };
  }

  const [catalog, progressRes, bookmarksRes] = await Promise.all([
    loadCachedSmartNotesHubCatalog(),
    supabase
      .from("smart_note_progress")
      .select("chapter_id, percent_complete, last_read_at, completed_at")
      .eq("user_id", userId),
    supabase
      .from("smart_note_bookmarks")
      .select("id, chapter_id")
      .eq("user_id", userId),
  ]);

  if (!catalog) {
    return {
      chapters: [],
      continueReading: null,
      totalChaptersWithNotes: 0,
      completedChaptersCount: 0,
      totalBookmarksCount: 0,
      recentBookmarkedChapters: [],
    };
  }

  const ceeSubjects = new Map<string, { title: string }>();
  for (const sub of catalog.subjects) {
    const pw = Array.isArray(sub.pathways) ? sub.pathways[0] : sub.pathways;
    if (pw && (pw as { slug?: string }).slug === "cee-mecee-bl") {
      ceeSubjects.set(String(sub.id), { title: String(sub.title) });
    }
  }

  const noteByChapter = new Map<string, Record<string, unknown>>();
  for (const n of catalog.notes) {
    noteByChapter.set(String(n.chapter_id), n as Record<string, unknown>);
  }

  const sectionStats = new Map<string, { total: number; visual: number }>();
  for (const sec of catalog.sections) {
    const cid = String(sec.chapter_id);
    const curr = sectionStats.get(cid) ?? { total: 0, visual: 0 };
    curr.total += 1;
    if (sec.section_type === "visual" || sec.section_type === "reasoning") {
      curr.visual += 1;
    }
    sectionStats.set(cid, curr);
  }

  const progressByChapter = new Map<
    string,
    { percent: number; lastReadAt: string | null; completedAt: string | null }
  >();
  for (const p of progressRes.data ?? []) {
    progressByChapter.set(String(p.chapter_id), {
      percent: Number(p.percent_complete ?? 0),
      lastReadAt: typeof p.last_read_at === "string" ? p.last_read_at : null,
      completedAt: typeof p.completed_at === "string" ? p.completed_at : null,
    });
  }

  const bookmarkCountByChapter = new Map<string, number>();
  for (const b of bookmarksRes.data ?? []) {
    const cid = String(b.chapter_id);
    bookmarkCountByChapter.set(cid, (bookmarkCountByChapter.get(cid) ?? 0) + 1);
  }

  const mcqCountByChapter = new Map<string, { total: number; pyq: number }>();
  for (const q of catalog.mcqs) {
    if (!q.chapter_id) continue;
    const cid = String(q.chapter_id);
    const curr = mcqCountByChapter.get(cid) ?? { total: 0, pyq: 0 };
    curr.total += 1;
    if (q.question_style === "pyq" || q.source_year !== null) curr.pyq += 1;
    mcqCountByChapter.set(cid, curr);
  }

  const chapters: SmartNoteHubChapterItem[] = [];
  for (const ch of catalog.chapters) {
    const subInfo = ceeSubjects.get(String(ch.subject_id));
    if (!subInfo) continue;

    const note = noteByChapter.get(String(ch.id));
    if (!note) continue;

    const secInfo = sectionStats.get(String(ch.id)) ?? { total: 0, visual: 0 };
    const prog = progressByChapter.get(String(ch.id));
    const mcq = mcqCountByChapter.get(String(ch.id)) ?? { total: 0, pyq: 0 };
    const section = inferSectionFromChapter(
      (note.mec_section as string | null) ?? (ch.mec_section as string | null),
      subInfo.title
    );

    chapters.push({
      chapterId: String(ch.id),
      chapterSlug: String(ch.slug),
      chapterTitle: String(ch.title),
      chapterDescription: String(ch.description ?? ""),
      displayOrder: Number(ch.display_order ?? 1),
      subjectId: String(ch.subject_id),
      subjectTitle: subInfo.title,
      mecSection: section,
      mecWeightageQuestions: Number(ch.mec_question_weight ?? 0),
      noteTitle: String(note.title ?? ch.title),
      summaryIntro: String(note.summary_intro ?? ""),
      estimatedReadingMinutes: Number(note.estimated_reading_minutes ?? 10),
      totalSections: secInfo.total,
      visualSectionsCount: secInfo.visual,
      mcqCount: mcq.total,
      pyqCount: mcq.pyq,
      percentComplete: prog?.percent ?? 0,
      lastReadAt: prog?.lastReadAt ?? null,
      completedAt: prog?.completedAt ?? null,
      bookmarkCount: bookmarkCountByChapter.get(String(ch.id)) ?? 0,
      isPublished: Boolean(note.is_published),
      reviewStatus: String(note.review_status ?? "published"),
    });
  }

  const sortedByRecent = [...chapters]
    .filter((c) => Boolean(c.lastReadAt))
    .sort((a, b) =>
      String(b.lastReadAt ?? "").localeCompare(String(a.lastReadAt ?? ""))
    );

  const continueReading =
    sortedByRecent.find((c) => c.percentComplete < 100) ??
    sortedByRecent[0] ??
    chapters[0] ??
    null;

  return {
    chapters,
    continueReading,
    totalChaptersWithNotes: chapters.length,
    completedChaptersCount: chapters.filter((c) => c.percentComplete >= 100).length,
    totalBookmarksCount: (bookmarksRes.data ?? []).length,
    recentBookmarkedChapters: chapters
      .filter((c) => c.bookmarkCount > 0)
      .slice(0, 6),
  };
}

export async function loadChapterSmartNoteDetail({
  chapterIdOrSlug,
  userId,
  includeDrafts = false,
}: {
  chapterIdOrSlug: string;
  userId: string;
  includeDrafts?: boolean;
}): Promise<ChapterSmartNoteDetailData | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const isUuid = UUID_REGEX.test(chapterIdOrSlug);
  const chapterQuery = supabase
    .from("chapters")
    .select(
      "id, slug, title, description, mec_section, mec_question_weight, subject_id, display_order, subjects!inner(id, title, pathway_id, pathways!inner(id, slug, title))"
    );

  const { data: chapterRow, error: chError } = await (isUuid
    ? chapterQuery.eq("id", chapterIdOrSlug)
    : chapterQuery.eq("slug", chapterIdOrSlug)
  ).maybeSingle();

  if (chError || !chapterRow) return null;

  const sub = Array.isArray(chapterRow.subjects)
    ? chapterRow.subjects[0]
    : chapterRow.subjects;
  const pw = sub && (Array.isArray(sub.pathways) ? sub.pathways[0] : sub.pathways);
  const chapterId = String(chapterRow.id);

  let noteQuery = supabase
    .from("chapter_smart_notes")
    .select("*")
    .eq("chapter_id", chapterId);
  if (!includeDrafts) {
    noteQuery = noteQuery.eq("is_published", true);
  }

  let sectionsQuery = supabase
    .from("smart_note_sections")
    .select("*")
    .eq("chapter_id", chapterId)
    .order("display_order", { ascending: true });
  if (!includeDrafts) {
    sectionsQuery = sectionsQuery.eq("is_published", true);
  }

  const [
    noteRes,
    sectionsRes,
    microNodesRes,
    progressRes,
    bookmarksRes,
    siblingsRes,
    mcqsRes,
  ] = await Promise.all([
    noteQuery.maybeSingle(),
    sectionsQuery,
    supabase
      .from("syllabus_micro_nodes")
      .select("id, title, node_level, parent_id, display_order")
      .eq("chapter_id", chapterId)
      .eq("is_published", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("smart_note_progress")
      .select("*")
      .eq("user_id", userId)
      .eq("chapter_id", chapterId)
      .maybeSingle(),
    supabase
      .from("smart_note_bookmarks")
      .select("*")
      .eq("user_id", userId)
      .eq("chapter_id", chapterId),
    (() => {
      let q = supabase
        .from("chapters")
        .select("id, slug, title, display_order, mec_section")
        .eq("subject_id", String(chapterRow.subject_id))
        .eq("is_published", true)
        .order("display_order", { ascending: true });
      if (chapterRow.mec_section) {
        q = q.eq("mec_section", String(chapterRow.mec_section));
      }
      return q;
    })(),
    fetchAllRows<{
      id: string;
      topic_id: string | null;
      micro_concept_id: string | null;
      question_style: string | null;
      source_year: number | null;
    }>((from, to) =>
      supabase
        .from("questions")
        .select("id, topic_id, micro_concept_id, question_style, source_year")
        .eq("chapter_id", chapterId)
        .eq("is_published", true)
        .eq("is_archived", false)
        .eq("is_verified", true)
        .order("id", { ascending: true })
        .range(from, to)
    ),
  ]);

  const rawMicroNodes = microNodesRes.data ?? [];
  const mcqs = mcqsRes.data ?? [];

  const countsByMicroId = new Map<string, { mcq: number; pyq: number }>();
  for (const q of mcqs) {
    if (q.micro_concept_id) {
      const mid = String(q.micro_concept_id);
      const curr = countsByMicroId.get(mid) ?? { mcq: 0, pyq: 0 };
      curr.mcq += 1;
      if (q.question_style === "pyq" || q.source_year !== null) curr.pyq += 1;
      countsByMicroId.set(mid, curr);
    }
  }

  // Roll up counts to topic/subtopic nodes
  const childrenByParent = new Map<string, string[]>();
  for (const node of rawMicroNodes) {
    if (node.parent_id) {
      const pid = String(node.parent_id);
      const list = childrenByParent.get(pid) ?? [];
      list.push(String(node.id));
      childrenByParent.set(pid, list);
    }
  }

  function sumSubtree(nodeId: string): { mcq: number; pyq: number } {
    const direct = countsByMicroId.get(nodeId) ?? { mcq: 0, pyq: 0 };
    const kids = childrenByParent.get(nodeId) ?? [];
    let mcq = direct.mcq;
    let pyq = direct.pyq;
    for (const k of kids) {
      const subCounts = sumSubtree(k);
      mcq += subCounts.mcq;
      pyq += subCounts.pyq;
    }
    return { mcq, pyq };
  }

  const microNodes: SmartNoteMicroNodeWithCount[] = rawMicroNodes.map((n) => {
    const sums = sumSubtree(String(n.id));
    return {
      id: String(n.id),
      title: String(n.title),
      node_level: n.node_level as SyllabusMicroNodeRecord["node_level"],
      parent_id: n.parent_id ? String(n.parent_id) : null,
      mec_question_weight: 0,
      mcqCount: sums.mcq,
      pyqCount: sums.pyq,
    };
  });

  const siblings = (siblingsRes.data ?? []) as {
    id: string;
    slug: string;
    title: string;
  }[];
  const currIdx = siblings.findIndex((s) => s.id === chapterId);
  const prevChapter = currIdx > 0 ? siblings[currIdx - 1] : null;
  const nextChapter =
    currIdx >= 0 && currIdx < siblings.length - 1 ? siblings[currIdx + 1] : null;

  const progressRow = progressRes.data as Record<string, unknown> | null;
  const progress: SmartNoteProgressRecord | null = progressRow
    ? {
        id: String(progressRow.id),
        user_id: String(progressRow.user_id),
        chapter_id: String(progressRow.chapter_id),
        last_section_id: progressRow.last_section_id
          ? String(progressRow.last_section_id)
          : null,
        completed_section_ids: Array.isArray(progressRow.completed_section_ids)
          ? progressRow.completed_section_ids.map(String)
          : [],
        completed_check_ids: Array.isArray(progressRow.completed_check_ids)
          ? progressRow.completed_check_ids.map(String)
          : [],
        weak_check_ids: Array.isArray(progressRow.weak_check_ids)
          ? progressRow.weak_check_ids.map(String)
          : [],
        highlighted_block_keys: Array.isArray(progressRow.highlighted_block_keys)
          ? progressRow.highlighted_block_keys.map(String)
          : [],
        chapter_personal_note:
          typeof progressRow.chapter_personal_note === "string"
            ? progressRow.chapter_personal_note
            : "",
        percent_complete: Number(progressRow.percent_complete ?? 0),
        font_size_pref:
          progressRow.font_size_pref === "sm" || progressRow.font_size_pref === "lg"
            ? progressRow.font_size_pref
            : "md",
        last_read_at: String(progressRow.last_read_at ?? ""),
        completed_at:
          typeof progressRow.completed_at === "string" ? progressRow.completed_at : null,
        created_at: String(progressRow.created_at ?? ""),
        updated_at: String(progressRow.updated_at ?? ""),
      }
    : null;

  const bookmarks: SmartNoteBookmarkRecord[] = (bookmarksRes.data ?? []).map(
    (b) => ({
      id: String(b.id),
      user_id: String(b.user_id),
      chapter_id: String(b.chapter_id),
      section_id: String(b.section_id),
      personal_note: String(b.personal_note ?? ""),
      created_at: String(b.created_at ?? ""),
      updated_at: String(b.updated_at ?? ""),
    })
  );

  return {
    chapter: {
      id: chapterId,
      slug: String(chapterRow.slug),
      title: String(chapterRow.title),
      description: String(chapterRow.description ?? ""),
      mec_section: inferSectionFromChapter(
        chapterRow.mec_section ? String(chapterRow.mec_section) : null,
        sub ? String(sub.title) : ""
      ),
      mec_weightage_questions: Number(chapterRow.mec_question_weight ?? 0),
      subject_id: String(chapterRow.subject_id),
      subject_title: sub ? String(sub.title) : "Subject",
      pathway_id: sub ? String(sub.pathway_id) : "",
      pathway_slug: pw ? String((pw as { slug: string }).slug) : "cee-mecee-bl",
      pathway_title: pw
        ? String((pw as { title: string }).title)
        : "CEE / MECEE-BL",
    },
    chapterNote: noteRes.data
      ? normalizeChapterSmartNoteRow(noteRes.data as Record<string, unknown>)
      : null,
    sections: (sectionsRes.data ?? []).map((row) =>
      normalizeSmartNoteSectionRow(row as Record<string, unknown>)
    ),
    microNodes,
    progress,
    bookmarks,
    mcqSummary: (() => {
      const pyqCount = mcqs.filter(
        (q) => q.question_style === "pyq" || q.source_year !== null
      ).length;
      const mcNodes = microNodes.filter((n) => n.node_level === "micro_concept");
      return {
        totalMcqs: mcqs.length,
        pyqCount,
        practiceNonPyqCount: Math.max(0, mcqs.length - pyqCount),
        coveredMicroConceptsCount: mcNodes.filter((m) => m.mcqCount > 0).length,
        totalMicroConceptsCount: mcNodes.length,
        topicIdsByMicroNodeId: {},
      };
    })(),
    prevChapter,
    nextChapter,
  };
}

export interface AdminSmartNoteChapterBundle {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  subjectTitle: string;
  pathwayId: string;
  mecSection: MecSection;
  mecWeightageQuestions: number;
  note: ChapterSmartNoteRecord | null;
  sections: SmartNoteSectionRecord[];
  topicNodes: { id: string; title: string }[];
}

export async function loadAdminSmartNotesDashboardData(): Promise<
  AdminSmartNoteChapterBundle[]
> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const [chaptersRes, notesRes, sectionsRes, topicsRes] = await Promise.all([
    supabase
      .from("chapters")
      .select(
        "id, slug, title, display_order, mec_section, mec_question_weight, subject_id, subjects!inner(id, title, pathway_id, pathways!inner(slug))"
      )
      .order("display_order", { ascending: true }),
    supabase.from("chapter_smart_notes").select("*"),
    supabase
      .from("smart_note_sections")
      .select("*")
      .order("display_order", { ascending: true }),
    supabase
      .from("syllabus_micro_nodes")
      .select("id, chapter_id, title, display_order")
      .eq("node_level", "topic")
      .order("display_order", { ascending: true }),
  ]);

  const noteByChapter = new Map<string, ChapterSmartNoteRecord>();
  for (const row of notesRes.data ?? []) {
    const rec = normalizeChapterSmartNoteRow(row as Record<string, unknown>);
    noteByChapter.set(rec.chapter_id, rec);
  }

  const sectionsByChapter = new Map<string, SmartNoteSectionRecord[]>();
  for (const row of sectionsRes.data ?? []) {
    const rec = normalizeSmartNoteSectionRow(row as Record<string, unknown>);
    const list = sectionsByChapter.get(rec.chapter_id) ?? [];
    list.push(rec);
    sectionsByChapter.set(rec.chapter_id, list);
  }

  const topicsByChapter = new Map<string, { id: string; title: string }[]>();
  for (const t of topicsRes.data ?? []) {
    const cid = String(t.chapter_id);
    const list = topicsByChapter.get(cid) ?? [];
    list.push({ id: String(t.id), title: String(t.title) });
    topicsByChapter.set(cid, list);
  }

  const bundles: AdminSmartNoteChapterBundle[] = [];
  for (const ch of chaptersRes.data ?? []) {
    const sub = Array.isArray(ch.subjects) ? ch.subjects[0] : ch.subjects;
    const pw = sub && (Array.isArray(sub.pathways) ? sub.pathways[0] : sub.pathways);
    if (!pw || (pw as { slug?: string }).slug !== "cee-mecee-bl") continue;

    const chapterId = String(ch.id);
    const subjectTitle = sub ? String(sub.title) : "Subject";
    bundles.push({
      chapterId,
      chapterSlug: String(ch.slug),
      chapterTitle: String(ch.title),
      subjectId: String(ch.subject_id),
      subjectTitle,
      pathwayId: sub ? String(sub.pathway_id) : "",
      mecSection: inferSectionFromChapter(
        ch.mec_section ? String(ch.mec_section) : null,
        subjectTitle
      ),
      mecWeightageQuestions: Number(ch.mec_question_weight ?? 0),
      note: noteByChapter.get(chapterId) ?? null,
      sections: sectionsByChapter.get(chapterId) ?? [],
      topicNodes: topicsByChapter.get(chapterId) ?? [],
    });
  }

  return bundles;
}

