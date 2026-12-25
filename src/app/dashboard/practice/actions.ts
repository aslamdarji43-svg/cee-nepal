"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { pickUniqueRandomItems } from "@/lib/exams/scoring";
import type {
  ExamAttemptRecord,
  ExamQuestionRecord,
  ExamRecord,
  QuestionDifficulty,
} from "@/types/database";

export interface PracticeStartResult {
  error?: string;
}

export async function startCustomPracticeAction(
  _prevState: PracticeStartResult,
  formData: FormData
): Promise<PracticeStartResult> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/practice");
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { error: "Supabase is not configured yet." };
  }

  const pathwayId = String(formData.get("pathwayId") ?? "").trim();
  const subjectId = String(formData.get("subjectId") ?? "").trim();
  const chapterId = String(formData.get("chapterId") ?? "").trim();
  const multiChapterRaw = formData
    .getAll("chapterIds")
    .flatMap((v) => String(v).split(","))
    .map((s) => s.trim())
    .filter(Boolean);
  const topicId = String(formData.get("topicId") ?? "").trim();
  const microConceptId = String(formData.get("microConceptId") ?? "").trim();
  const difficulty = String(formData.get("difficulty") ?? "all").trim();
  const preset = String(formData.get("preset") ?? "custom").trim();
  const sourceFilter = String(formData.get("sourceFilter") ?? "all").trim();
  const sourceYearRaw = String(formData.get("sourceYear") ?? "all").trim();
  const sourceYear = /^\d{4}$/.test(sourceYearRaw) ? Number(sourceYearRaw) : null;
  const viewMode = String(formData.get("viewMode") ?? "cbt").trim();
  const requestedCount = Math.min(
    100,
    Math.max(1, Number(formData.get("questionCount") ?? 10) || 10)
  );
  const negativeMarking =
    formData.get("negativeMarking") === "off" ? 0 : 0.25;

  if (!pathwayId) {
    return { error: "Please select a learning pathway." };
  }

  // Optional user-specific subsets (Mistakes or Bookmarks)
  let restrictQuestionIds: string[] | null = null;
  if (sourceFilter === "incorrect_only") {
    const { data: mistakeRows } = await supabase
      .from("mistake_notebook_entries")
      .select("question_id")
      .eq("user_id", userId)
      .eq("is_mastered", false);
    restrictQuestionIds = Array.from(
      new Set(((mistakeRows ?? []) as Array<{ question_id: string }>).map((r) => r.question_id))
    );
    if (restrictQuestionIds.length === 0) {
      return {
        error:
          "You have no unmastered incorrect questions in your Mistake Notebook matching this mode.",
      };
    }
  } else if (sourceFilter === "bookmarked_only") {
    const { data: bookmarkRows } = await supabase
      .from("question_bookmarks")
      .select("question_id")
      .eq("user_id", userId);
    restrictQuestionIds = Array.from(
      new Set(((bookmarkRows ?? []) as Array<{ question_id: string }>).map((r) => r.question_id))
    );
    if (restrictQuestionIds.length === 0) {
      return {
        error:
          "You haven't bookmarked any MCQs yet. Bookmark questions during review to practice them here.",
      };
    }
  }

  // Combined PCB or MAT shortcut subject lookup
  let combinedSubjectIds: string[] | null = null;
  if (preset === "combined_pcb" || preset === "mat_practice") {
    const { data: pwSubjects } = await supabase
      .from("subjects")
      .select("id, slug, title")
      .eq("pathway_id", pathwayId);
    const subjList = (pwSubjects ?? []) as Array<{
      id: string;
      slug: string;
      title: string;
    }>;
    if (preset === "combined_pcb") {
      combinedSubjectIds = subjList
        .filter((s) => {
          const k = `${s.slug} ${s.title}`.toLowerCase();
          return (
            k.includes("physics") ||
            k.includes("chemistry") ||
            k.includes("biology") ||
            k.includes("botany") ||
            k.includes("zoology")
          );
        })
        .map((s) => s.id);
    } else {
      combinedSubjectIds = subjList
        .filter((s) => {
          const k = `${s.slug} ${s.title}`.toLowerCase();
          return k.includes("mat") || k.includes("mental");
        })
        .map((s) => s.id);
    }
  }

  const { data: candidateRows, error: qError } = await fetchAllRows<{ id: string }>(
    (from, to) => {
      let query = supabase
        .from("questions")
        .select("id")
        .eq("pathway_id", pathwayId)
        .eq("is_published", true)
        .eq("is_archived", false);

      if (combinedSubjectIds && combinedSubjectIds.length > 0) {
        query = query.in("subject_id", combinedSubjectIds);
      } else if (subjectId) {
        query = query.eq("subject_id", subjectId);
      }

      if (multiChapterRaw.length > 0) {
        query = query.in("chapter_id", multiChapterRaw);
      } else if (chapterId) {
        query = query.eq("chapter_id", chapterId);
      }

      if (topicId) query = query.eq("topic_id", topicId);
      if (microConceptId) query = query.eq("micro_concept_id", microConceptId);

      if (
        difficulty === "easy" ||
        difficulty === "medium" ||
        difficulty === "hard"
      ) {
        query = query.eq("difficulty", difficulty as QuestionDifficulty);
      }

      if (sourceFilter === "numerical_only") {
        query = query.eq("question_style", "numerical");
      } else if (sourceFilter === "pyq_only") {
        query = query.or(
          "question_style.eq.pyq,source_year.not.is.null,source.ilike.%CEE%,source.ilike.%IOM%,source.ilike.%PAHS%,source.ilike.%BPKIHS%,source.ilike.%PYQ%"
        );
      } else if (sourceFilter === "model_only") {
        query = query.neq("question_style", "pyq").is("source_year", null);
      }

      if (sourceYear) {
        query = query.eq("source_year", sourceYear);
      }

      if (restrictQuestionIds && restrictQuestionIds.length > 0) {
        query = query.in("id", restrictQuestionIds);
      }

      return query.order("id", { ascending: true }).range(from, to);
    }
  );
  if (qError) {
    return { error: qError.message };
  }

  const candidateIds = (candidateRows ?? []).map((r) => r.id as string);
  if (candidateIds.length === 0) {
    return {
      error:
        "No published questions match your selected filters yet. Try broadening Subject/Chapter/Difficulty or Micro-Concept.",
    };
  }

  const chosenIds = pickUniqueRandomItems(candidateIds, requestedCount);
  const totalQuestions = chosenIds.length;
  const durationMinutes = Math.max(5, totalQuestions * 1);
  const marksPerCorrect = 1;
  const maxMarks = totalQuestions * marksPerCorrect;

  const PRESET_LABELS: Record<string, string> = {
    chapterwise: "Chapterwise Practice",
    topicwise: "Topicwise Practice",
    micro_concept: "Micro-Concept Drill",
    subjectwise: "Subjectwise Practice",
    multi_chapter: "Multi-Chapter Practice",
    combined_pcb: "Combined PCB Practice",
    mat_practice: "MAT Practice Drill",
    custom: "Practice Session",
  };
  const sessionLabel = PRESET_LABELS[preset] ?? "Practice Session";

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + durationMinutes * 60 * 1000);

  const { data: attempt, error: attemptError } = await supabase
    .from("exam_attempts")
    .insert({
      user_id: userId,
      exam_id: null,
      attempt_mode: "custom_practice",
      title: `${sessionLabel} (${totalQuestions} Qs)`,
      pathway_id: pathwayId,
      subject_id: subjectId || null,
      chapter_id: chapterId || (multiChapterRaw[0] ?? null),
      topic_id: topicId || null,
      status: "in_progress",
      total_questions: totalQuestions,
      duration_minutes: durationMinutes,
      marks_per_correct: marksPerCorrect,
      negative_marks_per_wrong: negativeMarking,
      max_marks: maxMarks,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single<{ id: string }>();

  if (attemptError || !attempt) {
    return {
      error: attemptError?.message ?? "Unable to start practice session.",
    };
  }

  const answerSlots = chosenIds.map((qId, idx) => ({
    attempt_id: attempt.id,
    question_id: qId,
    display_order: idx + 1,
  }));

  const { error: slotsError } = await supabase
    .from("attempt_answers")
    .insert(answerSlots);

  if (slotsError) {
    return { error: slotsError.message };
  }

  redirect(
    viewMode === "omr"
      ? `/dashboard/practice/attempt/${attempt.id}?view=omr`
      : `/dashboard/practice/attempt/${attempt.id}`
  );
}

export async function startConfiguredExamAction(formData: FormData) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/practice");
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect("/dashboard/practice");
  }

  const examId = String(formData.get("examId") ?? "").trim();
  if (!examId) redirect("/dashboard/practice");

  // Check for an existing active attempt to resume instead of duplicating
  const { data: existingAttempt } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("user_id", userId)
    .eq("exam_id", examId)
    .eq("status", "in_progress")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<ExamAttemptRecord>();

  if (existingAttempt) {
    if (Date.now() < new Date(existingAttempt.expires_at).getTime()) {
      redirect(`/dashboard/practice/attempt/${existingAttempt.id}`);
    }
    await supabase.rpc("finalize_exam_attempt", {
      p_attempt_id: existingAttempt.id,
    });
  }

  const { data: exam } = await supabase
    .from("exams")
    .select("*")
    .eq("id", examId)
    .eq("is_published", true)
    .maybeSingle<ExamRecord>();

  if (!exam) {
    redirect(
      `/dashboard/practice?error=${encodeURIComponent(
        "This examination is unavailable."
      )}`
    );
  }

  // Prefer pinned exam_questions; otherwise draw randomly from configured scope
  const { data: pinnedRows } = await supabase
    .from("exam_questions")
    .select("question_id, display_order")
    .eq("exam_id", exam.id)
    .order("display_order", { ascending: true });

  let chosenIds = ((pinnedRows ?? []) as Pick<ExamQuestionRecord, "question_id">[]).map(
    (r) => r.question_id
  );

  if (chosenIds.length === 0) {
    let qQuery = supabase
      .from("questions")
      .select("id")
      .eq("pathway_id", exam.pathway_id)
      .eq("is_published", true)
      .eq("is_archived", false);

    if (exam.subject_ids.length > 0) {
      qQuery = qQuery.in("subject_id", exam.subject_ids);
    } else if (exam.subject_id) {
      qQuery = qQuery.eq("subject_id", exam.subject_id);
    }
    if (exam.chapter_id) qQuery = qQuery.eq("chapter_id", exam.chapter_id);
    if (exam.topic_id) qQuery = qQuery.eq("topic_id", exam.topic_id);

    const { data: pool } = await qQuery;
    chosenIds = pickUniqueRandomItems(
      (pool ?? []).map((p) => p.id as string),
      exam.total_questions
    );
  }

  if (chosenIds.length === 0) {
    redirect(
      `/dashboard/practice?error=${encodeURIComponent(
        "This exam does not have published questions assigned yet."
      )}`
    );
  }

  const totalQuestions = chosenIds.length;
  const maxMarks = Number((totalQuestions * Number(exam.marks_per_correct)).toFixed(2));
  const startedAt = new Date();
  const expiresAt = new Date(
    startedAt.getTime() + exam.duration_minutes * 60 * 1000
  );

  const { data: attempt, error: insertError } = await supabase
    .from("exam_attempts")
    .insert({
      user_id: userId,
      exam_id: exam.id,
      attempt_mode: "configured_exam",
      title: exam.title,
      pathway_id: exam.pathway_id,
      subject_id: exam.subject_id,
      chapter_id: exam.chapter_id,
      topic_id: exam.topic_id,
      status: "in_progress",
      total_questions: totalQuestions,
      duration_minutes: exam.duration_minutes,
      marks_per_correct: Number(exam.marks_per_correct),
      negative_marks_per_wrong: Number(exam.negative_marks_per_wrong),
      max_marks: maxMarks,
      exam_version: exam.version ?? 1,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
    })
    .select("id")
    .single<{ id: string }>();

  if (insertError || !attempt) {
    redirect(
      `/dashboard/practice?error=${encodeURIComponent(
        insertError?.message ?? "Could not start examination."
      )}`
    );
  }

  await supabase.from("attempt_answers").insert(
    chosenIds.map((qId, idx) => ({
      attempt_id: attempt.id,
      question_id: qId,
      display_order: idx + 1,
    }))
  );

  redirect(`/dashboard/practice/attempt/${attempt.id}`);
}

export async function finalizeExamAttemptAction(
  attemptId: string
): Promise<{ error?: string; redirectTo?: string }> {
  const { userId } = await requireAuthenticatedProfile("/dashboard/practice");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { error: "Supabase is not configured." };

  const { data: owned } = await supabase
    .from("exam_attempts")
    .select("id")
    .eq("id", attemptId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!owned) {
    return { error: "Examination attempt not found." };
  }

  const { error } = await supabase.rpc("finalize_exam_attempt", {
    p_attempt_id: attemptId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/results");
  revalidatePath("/dashboard/practice");
  revalidatePath("/dashboard/mistakes");
  revalidatePath("/dashboard/analytics");
  revalidatePath("/dashboard/roadmap");
  return { redirectTo: `/dashboard/results/${attemptId}` };
}
