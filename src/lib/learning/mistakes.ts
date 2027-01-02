import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadCurriculumDataset } from "@/lib/curriculum/repository";
import { resolveQuestionNoteLinks } from "./note-links";
import { summarizeMistakeEntries, type MistakeSummary } from "./engines";
import type {
  MistakeNotebookEntry,
  OptionLabel,
  QuestionDifficulty,
} from "@/types/database";

export interface HydratedMistakeEntry {
  entry: MistakeNotebookEntry;
  questionText: string;
  imageUrl: string | null;
  difficulty: QuestionDifficulty;
  source: string | null;
  sourceYear: number | null;
  isPyq: boolean;
  isBookmarked: boolean;
  options: Array<{ optionLabel: OptionLabel; optionText: string }>;
  correctLabel: OptionLabel;
  explanation: string;
  pathwaySlug: string;
  pathwayTitle: string;
  subjectTitle: string;
  chapterTitle: string | null;
  chapterSlug: string | null;
  topicTitle: string | null;
  lessonHref: string | null;
  matchedNoteHref: string | null;
  matchedNoteTitle: string | null;
  hasRevisionCard: boolean;
}

export interface UnansweredAttemptQuestionItem {
  questionId: string;
  attemptId: string;
  attemptTitle: string;
  attemptedAt: string;
  questionText: string;
  difficulty: QuestionDifficulty;
  subjectTitle: string;
  chapterTitle: string | null;
  isPyq: boolean;
  sourceYear: number | null;
  correctLabel: OptionLabel;
  explanation: string;
}

export interface MistakeNotebookPayload {
  entries: HydratedMistakeEntry[];
  unansweredQuestions: UnansweredAttemptQuestionItem[];
  summary: MistakeSummary;
  repeatedMistakesCount: number;
  subjects: Array<{ id: string; title: string }>;
  chapters: Array<{ id: string; subjectId: string; title: string }>;
  pathwayId: string | null;
  pathwaySlug: string;
  pathwayTitle: string;
}

function detectPyqFlag(
  style: string | null | undefined,
  year: number | null | undefined,
  source: string | null | undefined
): boolean {
  if (style === "pyq" || (typeof year === "number" && year > 1990)) return true;
  const s = (source ?? "").toLowerCase();
  return (
    s.includes("pyq") ||
    s.includes("iom") ||
    s.includes("pahs") ||
    s.includes("bpkihs") ||
    s.includes("cee 20")
  );
}

/**
 * Loads the authenticated student's Personal Mistake Notebook entries, unanswered test questions,
 * question bookmark states, and lesson backlinks. Solutions remain protected until an attempt is finalized.
 */
export async function loadMistakeNotebookData(
  userId: string,
  preferredPathwaySlug?: string
): Promise<MistakeNotebookPayload> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      entries: [],
      unansweredQuestions: [],
      summary: summarizeMistakeEntries([]),
      repeatedMistakesCount: 0,
      subjects: [],
      chapters: [],
      pathwayId: null,
      pathwaySlug: preferredPathwaySlug ?? "cee-mecee-bl",
      pathwayTitle: "CEE / MECEE-BL",
    };
  }

  const [
    entriesRes,
    curriculum,
    cardsRes,
    bookmarksRes,
    skippedAnswersRes,
  ] = await Promise.all([
    supabase
      .from("mistake_notebook_entries")
      .select("*")
      .eq("user_id", userId)
      .order("last_wrong_at", { ascending: false })
      .limit(400),
    loadCurriculumDataset(userId),
    supabase
      .from("revision_cards")
      .select("source_question_id")
      .eq("user_id", userId)
      .not("source_question_id", "is", null),
    supabase
      .from("question_bookmarks")
      .select("question_id")
      .eq("user_id", userId),
    supabase
      .from("attempt_answers")
      .select(
        "question_id, attempt_id, exam_attempts!inner(id, user_id, title, status, submitted_at, created_at)"
      )
      .eq("exam_attempts.user_id", userId)
      .in("exam_attempts.status", ["submitted", "expired"])
      .is("selected_label", null)
      .limit(120),
  ]);

  const rawEntries = (entriesRes.data ?? []) as MistakeNotebookEntry[];
  const activePathway =
    curriculum.pathways.find((p) => p.slug === preferredPathwaySlug) ??
    curriculum.pathways[0] ??
    null;

  const pathwayMap = new Map(curriculum.pathways.map((p) => [p.id, p]));
  const subjectMap = new Map(curriculum.subjects.map((s) => [s.id, s.title]));
  const chapterMap = new Map(curriculum.chapters.map((c) => [c.id, c]));
  const topicMap = new Map(curriculum.topics.map((t) => [t.id, t.title]));

  // Map topic/chapter -> first published lesson so mistakes link back to lessons
  const firstLessonByTopic = new Map<string, string>();
  for (const l of curriculum.lessons) {
    if (!firstLessonByTopic.has(l.topic_id)) {
      firstLessonByTopic.set(l.topic_id, l.id);
    }
  }
  const firstLessonByChapter = new Map<string, string>();
  for (const t of curriculum.topics) {
    if (!firstLessonByChapter.has(t.chapter_id)) {
      const lId = firstLessonByTopic.get(t.id);
      if (lId) firstLessonByChapter.set(t.chapter_id, lId);
    }
  }

  const cardQuestionIds = new Set(
    ((cardsRes.data ?? []) as Array<{ source_question_id: string | null }>)
      .map((c) => c.source_question_id)
      .filter((v): v is string => Boolean(v))
  );

  const bookmarkedIds = new Set(
    ((bookmarksRes.data ?? []) as Array<{ question_id: string }>).map(
      (b) => b.question_id
    )
  );

  const skippedRaw = (skippedAnswersRes.data ?? []) as unknown as Array<{
    question_id: string;
    attempt_id: string;
    exam_attempts:
      | {
          id: string;
          title: string;
          submitted_at: string | null;
          created_at: string;
        }
      | Array<{
          id: string;
          title: string;
          submitted_at: string | null;
          created_at: string;
        }>;
  }>;

  const skippedUniqueMap = new Map<
    string,
    { questionId: string; attemptId: string; title: string; date: string }
  >();
  for (const row of skippedRaw) {
    const att = Array.isArray(row.exam_attempts)
      ? row.exam_attempts[0]
      : row.exam_attempts;
    if (!att) continue;
    if (!skippedUniqueMap.has(row.question_id)) {
      skippedUniqueMap.set(row.question_id, {
        questionId: row.question_id,
        attemptId: row.attempt_id,
        title: att.title,
        date: att.submitted_at ?? att.created_at,
      });
    }
  }

  const allQuestionIds = Array.from(
    new Set([
      ...rawEntries.map((e) => e.question_id),
      ...Array.from(skippedUniqueMap.keys()),
    ])
  );

  const questionMap = new Map<
    string,
    {
      question_text: string;
      image_url: string | null;
      difficulty: QuestionDifficulty;
      source: string | null;
      source_year: number | null;
      question_style: string | null;
      subject_id: string | null;
      chapter_id: string | null;
      topic_id: string | null;
      micro_concept_id: string | null;
    }
  >();
  const optionsMap = new Map<
    string,
    Array<{ optionLabel: OptionLabel; optionText: string }>
  >();
  const solutionMap = new Map<
    string,
    { correctLabel: OptionLabel; explanation: string }
  >();

  for (let i = 0; i < allQuestionIds.length; i += 100) {
    const chunk = allQuestionIds.slice(i, i + 100);
    const [qRes, optRes, solRes] = await Promise.all([
      supabase
        .from("questions")
        .select(
          "id, question_text, image_url, difficulty, source, source_year, question_style, subject_id, chapter_id, topic_id, micro_concept_id"
        )
        .in("id", chunk),
      supabase
        .from("question_options")
        .select("question_id, option_label, option_text")
        .in("question_id", chunk)
        .order("option_label", { ascending: true }),
      supabase
        .from("question_solutions")
        .select("question_id, correct_label, explanation")
        .in("question_id", chunk),
    ]);

    for (const q of (qRes.data ?? []) as Array<{
      id: string;
      question_text: string;
      image_url: string | null;
      difficulty: QuestionDifficulty;
      source: string | null;
      source_year: number | null;
      question_style: string | null;
      subject_id: string | null;
      chapter_id: string | null;
      topic_id: string | null;
      micro_concept_id: string | null;
    }>) {
      questionMap.set(q.id, q);
    }

    for (const opt of (optRes.data ?? []) as Array<{
      question_id: string;
      option_label: OptionLabel;
      option_text: string;
    }>) {
      const list = optionsMap.get(opt.question_id) ?? [];
      list.push({
        optionLabel: opt.option_label,
        optionText: opt.option_text,
      });
      optionsMap.set(opt.question_id, list);
    }

    for (const sol of (solRes.data ?? []) as Array<{
      question_id: string;
      correct_label: OptionLabel;
      explanation: string;
    }>) {
      solutionMap.set(sol.question_id, {
        correctLabel: sol.correct_label,
        explanation: sol.explanation,
      });
    }
  }

  const hydrated: HydratedMistakeEntry[] = [];
  const usedSubjectsMap = new Map<string, string>();
  const usedChaptersMap = new Map<
    string,
    { id: string; subjectId: string; title: string }
  >();

  const noteLinksMap = await resolveQuestionNoteLinks(
    supabase,
    rawEntries.map((entry) => {
      const q = questionMap.get(entry.question_id);
      return {
        questionId: entry.question_id,
        chapterId: entry.chapter_id ?? q?.chapter_id ?? null,
        topicId: entry.topic_id ?? q?.topic_id ?? null,
        microConceptId: q?.micro_concept_id ?? null,
        questionText: q?.question_text ?? "",
      };
    })
  );

  for (const entry of rawEntries) {
    const q = questionMap.get(entry.question_id);
    if (!q) continue;
    const sol = solutionMap.get(entry.question_id);
    const pw = pathwayMap.get(entry.pathway_id);
    const pSlug = pw?.slug ?? activePathway?.slug ?? "cee-mecee-bl";
    const subjTitle = entry.subject_id
      ? subjectMap.get(entry.subject_id) ?? "General"
      : "General";
    if (entry.subject_id) {
      usedSubjectsMap.set(entry.subject_id, subjTitle);
    }
    const chap = entry.chapter_id ? chapterMap.get(entry.chapter_id) : undefined;
    if (chap && entry.subject_id) {
      usedChaptersMap.set(chap.id, {
        id: chap.id,
        subjectId: entry.subject_id,
        title: chap.title,
      });
    }

      const lessonId =
      (entry.topic_id ? firstLessonByTopic.get(entry.topic_id) : undefined) ??
      (entry.chapter_id ? firstLessonByChapter.get(entry.chapter_id) : undefined);
    const matchedNote = noteLinksMap.get(entry.question_id);

    hydrated.push({
      entry,
      questionText: q.question_text,
      imageUrl: q.image_url,
      difficulty: q.difficulty,
      source: q.source,
      sourceYear: q.source_year,
      isPyq: detectPyqFlag(q.question_style, q.source_year, q.source),
      isBookmarked: bookmarkedIds.has(entry.question_id),
      options: optionsMap.get(entry.question_id) ?? [],
      correctLabel: sol?.correctLabel ?? "A",
      explanation: sol?.explanation ?? "",
      pathwaySlug: pSlug,
      pathwayTitle: pw?.title ?? "CEE",
      subjectTitle: subjTitle,
      chapterTitle: chap?.title ?? null,
      chapterSlug: chap?.slug ?? null,
      topicTitle: entry.topic_id ? topicMap.get(entry.topic_id) ?? null : null,
      lessonHref: lessonId ? `/pathways/${pSlug}/lessons/${lessonId}` : null,
      matchedNoteHref: matchedNote?.href ?? null,
      matchedNoteTitle: matchedNote?.sectionTitle ?? null,
      hasRevisionCard: cardQuestionIds.has(entry.question_id),
    });
  }

  const unansweredQuestions: UnansweredAttemptQuestionItem[] = [];
  for (const item of skippedUniqueMap.values()) {
    const q = questionMap.get(item.questionId);
    const sol = solutionMap.get(item.questionId);
    if (!q || !sol) continue;
    unansweredQuestions.push({
      questionId: item.questionId,
      attemptId: item.attemptId,
      attemptTitle: item.title,
      attemptedAt: item.date,
      questionText: q.question_text,
      difficulty: q.difficulty,
      subjectTitle: q.subject_id ? subjectMap.get(q.subject_id) ?? "General" : "General",
      chapterTitle: q.chapter_id ? chapterMap.get(q.chapter_id)?.title ?? null : null,
      isPyq: detectPyqFlag(q.question_style, q.source_year, q.source),
      sourceYear: q.source_year,
      correctLabel: sol.correctLabel,
      explanation: sol.explanation,
    });
  }

  return {
    entries: hydrated,
    unansweredQuestions,
    summary: summarizeMistakeEntries(rawEntries),
    repeatedMistakesCount: hydrated.filter((h) => h.entry.wrong_count >= 2).length,
    subjects: Array.from(usedSubjectsMap.entries()).map(([id, title]) => ({
      id,
      title,
    })),
    chapters: Array.from(usedChaptersMap.values()).sort((a, b) =>
      a.title.localeCompare(b.title)
    ),
    pathwayId: activePathway?.id ?? null,
    pathwaySlug: activePathway?.slug ?? "cee-mecee-bl",
    pathwayTitle: activePathway?.title ?? "CEE / MECEE-BL",
  };
}
