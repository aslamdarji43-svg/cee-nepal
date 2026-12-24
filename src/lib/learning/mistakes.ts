import { createServerSupabaseClient } from "@/lib/supabase/server";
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
  options: Array<{ optionLabel: OptionLabel; optionText: string }>;
  correctLabel: OptionLabel;
  explanation: string;
  pathwayTitle: string;
  subjectTitle: string;
  chapterTitle: string | null;
  topicTitle: string | null;
  hasRevisionCard: boolean;
}

export interface MistakeNotebookPayload {
  entries: HydratedMistakeEntry[];
  summary: MistakeSummary;
  subjects: Array<{ id: string; title: string }>;
  pathwayId: string | null;
  pathwayTitle: string;
}

/**
 * Loads the authenticated student's Personal Mistake Notebook entries with
 * official solutions (only allowed because every entry is an already-submitted wrong answer).
 */
export async function loadMistakeNotebookData(
  userId: string,
  preferredPathwaySlug?: string
): Promise<MistakeNotebookPayload> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      entries: [],
      summary: summarizeMistakeEntries([]),
      subjects: [],
      pathwayId: null,
      pathwayTitle: "CEE / MECEE-BL",
    };
  }

  const [entriesRes, pathwaysRes, subjectsRes, chaptersRes, topicsRes, cardsRes] =
    await Promise.all([
      supabase
        .from("mistake_notebook_entries")
        .select("*")
        .eq("user_id", userId)
        .order("last_wrong_at", { ascending: false })
        .limit(400),
      supabase
        .from("pathways")
        .select("id, slug, title")
        .order("display_order", { ascending: true }),
      supabase
        .from("subjects")
        .select("id, title, pathway_id")
        .order("display_order", { ascending: true }),
      supabase.from("chapters").select("id, title"),
      supabase.from("topics").select("id, title"),
      supabase
        .from("revision_cards")
        .select("source_question_id")
        .eq("user_id", userId)
        .not("source_question_id", "is", null),
    ]);

  const rawEntries = (entriesRes.data ?? []) as MistakeNotebookEntry[];
  const pathways = (pathwaysRes.data ?? []) as Array<{
    id: string;
    slug: string;
    title: string;
  }>;
  const activePathway =
    pathways.find((p) => p.slug === preferredPathwaySlug) ?? pathways[0] ?? null;

  const pathwayMap = new Map(pathways.map((p) => [p.id, p.title]));
  const subjectsList = (subjectsRes.data ?? []) as Array<{
    id: string;
    title: string;
    pathway_id: string;
  }>;
  const subjectMap = new Map(subjectsList.map((s) => [s.id, s.title]));
  const chapterMap = new Map(
    ((chaptersRes.data ?? []) as Array<{ id: string; title: string }>).map((c) => [
      c.id,
      c.title,
    ])
  );
  const topicMap = new Map(
    ((topicsRes.data ?? []) as Array<{ id: string; title: string }>).map((t) => [
      t.id,
      t.title,
    ])
  );

  const cardQuestionIds = new Set(
    ((cardsRes.data ?? []) as Array<{ source_question_id: string | null }>)
      .map((c) => c.source_question_id)
      .filter((v): v is string => Boolean(v))
  );

  const questionIds = Array.from(new Set(rawEntries.map((e) => e.question_id)));
  const questionMap = new Map<
    string,
    { question_text: string; image_url: string | null; difficulty: QuestionDifficulty }
  >();
  const optionsMap = new Map<
    string,
    Array<{ optionLabel: OptionLabel; optionText: string }>
  >();
  const solutionMap = new Map<
    string,
    { correctLabel: OptionLabel; explanation: string }
  >();

  // Query question stems, options, and solutions in clean chunks
  for (let i = 0; i < questionIds.length; i += 100) {
    const chunk = questionIds.slice(i, i + 100);
    const [qRes, optRes, solRes] = await Promise.all([
      supabase
        .from("questions")
        .select("id, question_text, image_url, difficulty")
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

  for (const entry of rawEntries) {
    const q = questionMap.get(entry.question_id);
    if (!q) continue;
    const sol = solutionMap.get(entry.question_id);
    const subjTitle = entry.subject_id
      ? subjectMap.get(entry.subject_id) ?? "General"
      : "General";
    if (entry.subject_id) {
      usedSubjectsMap.set(entry.subject_id, subjTitle);
    }

    hydrated.push({
      entry,
      questionText: q.question_text,
      imageUrl: q.image_url,
      difficulty: q.difficulty,
      options: optionsMap.get(entry.question_id) ?? [],
      correctLabel: sol?.correctLabel ?? "A",
      explanation: sol?.explanation ?? "",
      pathwayTitle: pathwayMap.get(entry.pathway_id) ?? "CEE",
      subjectTitle: subjTitle,
      chapterTitle: entry.chapter_id ? chapterMap.get(entry.chapter_id) ?? null : null,
      topicTitle: entry.topic_id ? topicMap.get(entry.topic_id) ?? null : null,
      hasRevisionCard: cardQuestionIds.has(entry.question_id),
    });
  }

  return {
    entries: hydrated,
    summary: summarizeMistakeEntries(rawEntries),
    subjects: Array.from(usedSubjectsMap.entries()).map(([id, title]) => ({
      id,
      title,
    })),
    pathwayId: activePathway?.id ?? null,
    pathwayTitle: activePathway?.title ?? "CEE / MECEE-BL",
  };
}
