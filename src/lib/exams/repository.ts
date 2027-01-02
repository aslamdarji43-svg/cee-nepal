import { cache } from "react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { resolveQuestionNoteLinks } from "@/lib/learning/note-links";
import type {
  AttemptAnswerRecord,
  ExamAttemptRecord,
  ExamQuestionRecord,
  ExamRecord,
  OptionLabel,
  QuestionOptionRecord,
  QuestionRecord,
  QuestionSolutionRecord,
  SanitizedExamQuestion,
} from "@/types/database";

export interface PracticeCatalog {
  hasExamsSchema: boolean;
  publishedExams: ExamRecord[];
  publishedQuestionMeta: Pick<
    QuestionRecord,
    | "id"
    | "pathway_id"
    | "subject_id"
    | "chapter_id"
    | "topic_id"
    | "micro_concept_id"
    | "difficulty"
    | "question_style"
    | "source"
    | "source_year"
    | "is_verified"
  >[];
}

export interface ActiveAttemptPayload {
  attempt: ExamAttemptRecord;
  questions: SanitizedExamQuestion[];
  serverNow: string;
}

export interface AttemptReviewQuestion {
  answerId: string;
  questionId: string;
  displayOrder: number;
  questionText: string;
  imageUrl: string | null;
  difficulty: QuestionRecord["difficulty"];
  chapterId: string | null;
  chapterSlug: string | null;
  matchedNoteHref: string | null;
  matchedNoteTitle: string | null;
  source: string | null;
  sourceYear: number | null;
  isVerified: boolean;
  questionStyle: NonNullable<QuestionRecord["question_style"]>;
  options: {
    id: string;
    optionLabel: OptionLabel;
    optionText: string;
  }[];
  selectedLabel: OptionLabel | null;
  correctLabel: OptionLabel;
  explanation: string;
  optionExplanations: Partial<Record<OptionLabel, string>>;
  isCorrect: boolean | null;
  marksAwarded: number;
}

export interface AttemptBreakdownItem {
  id: string;
  title: string;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercent: number;
  marksSum: number;
}

export interface AttemptResultsPayload {
  attempt: ExamAttemptRecord;
  questions: AttemptReviewQuestion[];
  subjectBreakdown: AttemptBreakdownItem[];
  chapterBreakdown: AttemptBreakdownItem[];
}

export interface AdminAssessmentsPayload {
  hasExamsSchema: boolean;
  questions: QuestionRecord[];
  options: QuestionOptionRecord[];
  solutions: QuestionSolutionRecord[];
  exams: ExamRecord[];
  examQuestions: ExamQuestionRecord[];
  attempts: ExamAttemptRecord[];
}

export const loadPracticeCatalog = cache(
  async (): Promise<PracticeCatalog> => {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return {
        hasExamsSchema: false,
        publishedExams: [],
        publishedQuestionMeta: [],
      };
    }

    const [examsRes, questionsRes] = await Promise.all([
      supabase
        .from("exams")
        .select("*")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),
      fetchAllRows<
        Pick<
          QuestionRecord,
          | "id"
          | "pathway_id"
          | "subject_id"
          | "chapter_id"
          | "topic_id"
          | "micro_concept_id"
          | "difficulty"
          | "question_style"
          | "source"
          | "source_year"
          | "is_verified"
        >
      >((from, to) =>
        supabase
          .from("questions")
          .select(
            "id, pathway_id, subject_id, chapter_id, topic_id, micro_concept_id, difficulty, question_style, source, source_year, is_verified"
          )
          .eq("is_published", true)
          .eq("is_archived", false)
          .order("id", { ascending: true })
          .range(from, to)
      ),
    ]);

    if (examsRes.error || questionsRes.error) {
      return {
        hasExamsSchema: false,
        publishedExams: [],
        publishedQuestionMeta: [],
      };
    }

    return {
      hasExamsSchema: true,
      publishedExams: (examsRes.data ?? []) as ExamRecord[],
      publishedQuestionMeta: (questionsRes.data ?? []) as Pick<
        QuestionRecord,
        | "id"
        | "pathway_id"
        | "subject_id"
        | "chapter_id"
        | "topic_id"
        | "micro_concept_id"
        | "difficulty"
        | "question_style"
        | "source"
        | "source_year"
        | "is_verified"
      >[],
    };
  }
);

/**
 * Loads an active student attempt for the CBT exam room.
 * Automatically finalizes expired attempts on the server and NEVER selects answer keys.
 */
export async function loadActiveAttemptForStudent(
  attemptId: string,
  userId: string
): Promise<ActiveAttemptPayload | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: initialAttempt, error: attemptError } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle<ExamAttemptRecord>();

  if (attemptError || !initialAttempt) return null;

  let attempt = initialAttempt;
  const nowMs = Date.now();
  const expiresMs = new Date(attempt.expires_at).getTime();

  if (attempt.status === "in_progress" && nowMs >= expiresMs) {
    const { data: finalized } = await supabase
      .rpc("finalize_exam_attempt", { p_attempt_id: attemptId })
      .single<ExamAttemptRecord>();
    if (finalized) {
      attempt = finalized;
    }
  }

  if (attempt.status !== "in_progress") {
    return {
      attempt,
      questions: [],
      serverNow: new Date().toISOString(),
    };
  }

  const { data: answerRows, error: answersError } = await supabase
    .from("attempt_answers")
    .select("*")
    .eq("attempt_id", attempt.id)
    .order("display_order", { ascending: true });

  if (answersError || !answerRows) return null;

  const answers = answerRows as AttemptAnswerRecord[];
  const questionIds = answers.map((a) => a.question_id);

  if (questionIds.length === 0) {
    return {
      attempt,
      questions: [],
      serverNow: new Date().toISOString(),
    };
  }

  const questionMap = new Map<
    string,
    Pick<
      QuestionRecord,
      | "id"
      | "question_text"
      | "image_url"
      | "difficulty"
      | "source"
      | "source_year"
      | "is_verified"
      | "question_style"
    >
  >();
  const optionsByQuestion = new Map<string, QuestionOptionRecord[]>();

  for (let i = 0; i < questionIds.length; i += 100) {
    const chunk = questionIds.slice(i, i + 100);
    const [questionsRes, optionsRes] = await Promise.all([
      supabase
        .from("questions")
        .select(
          "id, question_text, image_url, difficulty, source, source_year, is_verified, question_style"
        )
        .in("id", chunk),
      supabase
        .from("question_options")
        .select("id, question_id, option_label, option_text, display_order")
        .in("question_id", chunk)
        .order("display_order", { ascending: true }),
    ]);

    for (const q of questionsRes.data ?? []) {
      questionMap.set(
        q.id as string,
        q as Pick<
          QuestionRecord,
          | "id"
          | "question_text"
          | "image_url"
          | "difficulty"
          | "source"
          | "source_year"
          | "is_verified"
          | "question_style"
        >
      );
    }

    for (const opt of (optionsRes.data ?? []) as QuestionOptionRecord[]) {
      const list = optionsByQuestion.get(opt.question_id) ?? [];
      list.push(opt);
      optionsByQuestion.set(opt.question_id, list);
    }
  }

  const sanitizedQuestions: SanitizedExamQuestion[] = answers
    .map((ans): SanitizedExamQuestion | null => {
      const q = questionMap.get(ans.question_id);
      if (!q) return null;
      const opts = (optionsByQuestion.get(ans.question_id) ?? []).map((o) => ({
        id: o.id,
        optionLabel: o.option_label,
        optionText: o.option_text,
      }));
      return {
        answerId: ans.id,
        questionId: ans.question_id,
        displayOrder: ans.display_order,
        questionText: q.question_text,
        imageUrl: q.image_url,
        difficulty: q.difficulty,
        source: q.source ?? null,
        sourceYear: q.source_year ?? null,
        isVerified: q.is_verified,
        questionStyle: q.question_style ?? null,
        options: opts,
        selectedLabel: ans.selected_label,
        markedForReview: ans.marked_for_review,
      };
    })
    .filter((item): item is SanitizedExamQuestion => item !== null);

  return {
    attempt,
    questions: sanitizedQuestions,
    serverNow: new Date().toISOString(),
  };
}

/**
 * Loads finalized attempt score breakdown, correct answers, and explanations.
 * Auto-finalizes expired attempts before reading solutions via RLS.
 */
export async function loadAttemptResults(
  attemptId: string,
  userId: string
): Promise<AttemptResultsPayload | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: initialAttempt, error } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle<ExamAttemptRecord>();

  if (error || !initialAttempt) return null;

  let attempt = initialAttempt;
  if (
    attempt.status === "in_progress" &&
    Date.now() >= new Date(attempt.expires_at).getTime()
  ) {
    const { data: finalized } = await supabase
      .rpc("finalize_exam_attempt", { p_attempt_id: attemptId })
      .single<ExamAttemptRecord>();
    if (finalized) {
      attempt = finalized;
    }
  }

  if (attempt.status === "in_progress") {
    return {
      attempt,
      questions: [],
      subjectBreakdown: [],
      chapterBreakdown: [],
    };
  }

  const { data: answerRows } = await supabase
    .from("attempt_answers")
    .select("*")
    .eq("attempt_id", attempt.id)
    .order("display_order", { ascending: true });

  const answers = (answerRows ?? []) as AttemptAnswerRecord[];
  const questionIds = answers.map((a) => a.question_id);

  if (questionIds.length === 0) {
    return {
      attempt,
      questions: [],
      subjectBreakdown: [],
      chapterBreakdown: [],
    };
  }

  const questionMap = new Map<
    string,
    Pick<
      QuestionRecord,
      | "id"
      | "question_text"
      | "image_url"
      | "difficulty"
      | "subject_id"
      | "chapter_id"
      | "topic_id"
      | "micro_concept_id"
      | "source"
      | "source_year"
      | "is_verified"
      | "question_style"
    >
  >();
  const optionsByQuestion = new Map<string, QuestionOptionRecord[]>();
  const solutionRowsAll: Array<
    Pick<QuestionSolutionRecord, "question_id" | "correct_label" | "explanation" | "option_explanations">
  > = [];

  const [subjectsRes, chaptersRes] = await Promise.all([
    supabase.from("subjects").select("id, title"),
    supabase.from("chapters").select("id, title, slug"),
  ]);

  for (let i = 0; i < questionIds.length; i += 100) {
    const chunk = questionIds.slice(i, i + 100);
    const [questionsRes, optionsRes, solutionsRes] = await Promise.all([
      supabase
        .from("questions")
        .select(
          "id, question_text, image_url, difficulty, subject_id, chapter_id, topic_id, micro_concept_id, source, source_year, is_verified, question_style"
        )
        .in("id", chunk),
      supabase
        .from("question_options")
        .select("id, question_id, option_label, option_text, display_order")
        .in("question_id", chunk)
        .order("display_order", { ascending: true }),
      supabase
        .from("question_solutions")
        .select("question_id, correct_label, explanation, option_explanations")
        .in("question_id", chunk),
    ]);

    for (const q of questionsRes.data ?? []) {
      questionMap.set(
        q.id as string,
        q as Pick<
          QuestionRecord,
          | "id"
          | "question_text"
          | "image_url"
          | "difficulty"
          | "subject_id"
          | "chapter_id"
          | "topic_id"
          | "micro_concept_id"
          | "source"
          | "source_year"
          | "is_verified"
          | "question_style"
        >
      );
    }

    for (const opt of (optionsRes.data ?? []) as QuestionOptionRecord[]) {
      const list = optionsByQuestion.get(opt.question_id) ?? [];
      list.push(opt);
      optionsByQuestion.set(opt.question_id, list);
    }

    for (const sol of (solutionsRes.data ?? []) as Array<
      Pick<QuestionSolutionRecord, "question_id" | "correct_label" | "explanation" | "option_explanations">
    >) {
      solutionRowsAll.push(sol);
    }
  }

  const subjectTitleMap = new Map(
    (subjectsRes.data ?? []).map((s) => [s.id as string, s.title as string])
  );
  const chapterTitleMap = new Map(
    (chaptersRes.data ?? []).map((c) => [c.id as string, c.title as string])
  );
  const chapterSlugMap = new Map(
    (chaptersRes.data ?? []).map((c) => [c.id as string, c.slug as string])
  );

  const solutionMap = new Map(
    solutionRowsAll.map((s) => [
      s.question_id as string,
      s,
    ])
  );

  const noteLinksMap = await resolveQuestionNoteLinks(
    supabase,
    answers.map((ans) => {
      const q = questionMap.get(ans.question_id);
      return {
        questionId: ans.question_id,
        chapterId: q?.chapter_id ?? null,
        topicId: q?.topic_id ?? null,
        microConceptId: q?.micro_concept_id ?? null,
        questionText: q?.question_text ?? "",
      };
    })
  );

  const subjectAgg = new Map<
    string,
    { total: number; correct: number; incorrect: number; unanswered: number; marks: number }
  >();
  const chapterAgg = new Map<
    string,
    { total: number; correct: number; incorrect: number; unanswered: number; marks: number }
  >();

  const reviewQuestions: AttemptReviewQuestion[] = answers
    .map((ans): AttemptReviewQuestion | null => {
      const q = questionMap.get(ans.question_id);
      const sol = solutionMap.get(ans.question_id);
      if (!q || !sol) return null;

      // Aggregate Subject breakdown
      const subB = subjectAgg.get(q.subject_id) ?? {
        total: 0,
        correct: 0,
        incorrect: 0,
        unanswered: 0,
        marks: 0,
      };
      subB.total += 1;
      if (ans.is_correct === true) subB.correct += 1;
      else if (ans.is_correct === false) subB.incorrect += 1;
      else subB.unanswered += 1;
      subB.marks += Number(ans.marks_awarded);
      subjectAgg.set(q.subject_id, subB);

      // Aggregate Chapter breakdown
      if (q.chapter_id) {
        const chapB = chapterAgg.get(q.chapter_id) ?? {
          total: 0,
          correct: 0,
          incorrect: 0,
          unanswered: 0,
          marks: 0,
        };
        chapB.total += 1;
        if (ans.is_correct === true) chapB.correct += 1;
        else if (ans.is_correct === false) chapB.incorrect += 1;
        else chapB.unanswered += 1;
        chapB.marks += Number(ans.marks_awarded);
        chapterAgg.set(q.chapter_id, chapB);
      }

      const matchedNote = noteLinksMap.get(ans.question_id);

      return {
        answerId: ans.id,
        questionId: ans.question_id,
        displayOrder: ans.display_order,
        questionText: q.question_text,
        imageUrl: q.image_url,
        difficulty: q.difficulty,
        chapterId: q.chapter_id ?? null,
        chapterSlug: q.chapter_id ? (chapterSlugMap.get(q.chapter_id) ?? null) : null,
        matchedNoteHref: matchedNote?.href ?? null,
        matchedNoteTitle: matchedNote?.sectionTitle ?? null,
        source: q.source ?? null,
        sourceYear: q.source_year ?? null,
        isVerified: q.is_verified !== false,
        questionStyle: (q.question_style ?? "conceptual") as NonNullable<
          QuestionRecord["question_style"]
        >,
        options: (optionsByQuestion.get(ans.question_id) ?? []).map((o) => ({
          id: o.id,
          optionLabel: o.option_label,
          optionText: o.option_text,
        })),
        selectedLabel: ans.selected_label,
        correctLabel: sol.correct_label,
        explanation: sol.explanation,
        optionExplanations: (sol.option_explanations ?? {}) as Partial<
          Record<OptionLabel, string>
        >,
        isCorrect: ans.is_correct,
        marksAwarded: Number(ans.marks_awarded),
      };
    })
    .filter((item): item is AttemptReviewQuestion => item !== null);

  const toBreakdownList = (
    agg: Map<
      string,
      { total: number; correct: number; incorrect: number; unanswered: number; marks: number }
    >,
    titleMap: Map<string, string>,
    fallbackTitle: string
  ): AttemptBreakdownItem[] =>
    Array.from(agg.entries()).map(([id, b]) => {
      const answered = b.correct + b.incorrect;
      return {
        id,
        title: titleMap.get(id) ?? fallbackTitle,
        totalQuestions: b.total,
        correctCount: b.correct,
        incorrectCount: b.incorrect,
        unansweredCount: b.unanswered,
        accuracyPercent:
          answered > 0 ? Number(((b.correct / answered) * 100).toFixed(1)) : 0,
        marksSum: Number(b.marks.toFixed(2)),
      };
    });

  return {
    attempt,
    questions: reviewQuestions,
    subjectBreakdown: toBreakdownList(subjectAgg, subjectTitleMap, "Subject"),
    chapterBreakdown: toBreakdownList(chapterAgg, chapterTitleMap, "Chapter"),
  };
}

export const loadStudentTestHistory = cache(
  async (userId: string): Promise<ExamAttemptRecord[]> => {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("exam_attempts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as ExamAttemptRecord[];
  }
);

export async function loadAdminAssessments(): Promise<AdminAssessmentsPayload> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      hasExamsSchema: false,
      questions: [],
      options: [],
      solutions: [],
      exams: [],
      examQuestions: [],
      attempts: [],
    };
  }

  const [qRes, optRes, solRes, examRes, eqRes, attRes] = await Promise.all([
    fetchAllRows<QuestionRecord>((from, to) =>
      supabase
        .from("questions")
        .select("*")
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<QuestionOptionRecord>((from, to) =>
      supabase
        .from("question_options")
        .select("*")
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to)
    ),
    fetchAllRows<QuestionSolutionRecord>((from, to) =>
      supabase
        .from("question_solutions")
        .select("*")
        .order("question_id", { ascending: true })
        .range(from, to)
    ),
    supabase
      .from("exams")
      .select("*")
      .order("created_at", { ascending: false }),
    fetchAllRows<ExamQuestionRecord>((from, to) =>
      supabase
        .from("exam_questions")
        .select("*")
        .order("display_order", { ascending: true })
        .order("id", { ascending: true })
        .range(from, to)
    ),
    supabase
      .from("exam_attempts")
      .select("*")
      .order("created_at", { ascending: false }),
  ]);

  if (qRes.error || optRes.error || solRes.error || examRes.error || eqRes.error) {
    return {
      hasExamsSchema: false,
      questions: [],
      options: [],
      solutions: [],
      exams: [],
      examQuestions: [],
      attempts: [],
    };
  }

  return {
    hasExamsSchema: true,
    questions: (qRes.data ?? []) as QuestionRecord[],
    options: (optRes.data ?? []) as QuestionOptionRecord[],
    solutions: (solRes.data ?? []) as QuestionSolutionRecord[],
    exams: (examRes.data ?? []) as ExamRecord[],
    examQuestions: (eqRes.data ?? []) as ExamQuestionRecord[],
    attempts: !attRes.error ? ((attRes.data ?? []) as ExamAttemptRecord[]) : [],
  };
}
