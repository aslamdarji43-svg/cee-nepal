"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type {
  ExamType,
  OptionLabel,
  QuestionDifficulty,
} from "@/types/database";

export interface AdminActionResult {
  success?: string;
  error?: string;
}

const VALID_DIFFICULTIES: QuestionDifficulty[] = ["easy", "medium", "hard"];
const VALID_OPTIONS: OptionLabel[] = ["A", "B", "C", "D"];
const VALID_EXAM_TYPES: ExamType[] = [
  "topic_practice",
  "chapter_test",
  "subject_test",
  "full_mock",
];

async function getAdminSupabase() {
  const { profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access is required.");
  }
  return supabase;
}

function revalidateAssessmentPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/assessments");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/practice");
  revalidatePath("/dashboard/results");
}

export async function saveQuestionAction(
  formData: FormData
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();

    const id = String(formData.get("id") ?? "").trim();
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const subjectId = String(formData.get("subjectId") ?? "").trim();
    const chapterId = String(formData.get("chapterId") ?? "").trim() || null;
    const topicId = String(formData.get("topicId") ?? "").trim() || null;
    const questionText = String(formData.get("questionText") ?? "").trim();
    const rawDifficulty = String(formData.get("difficulty") ?? "medium").trim();
    const difficulty: QuestionDifficulty = VALID_DIFFICULTIES.includes(
      rawDifficulty as QuestionDifficulty
    )
      ? (rawDifficulty as QuestionDifficulty)
      : "medium";
    const marks = Math.max(0.25, Number(formData.get("marks") ?? 1) || 1);
    const negativeMarks = Math.max(
      0,
      Number(formData.get("negativeMarks") ?? 0.25) || 0
    );
    const rawCorrect = String(formData.get("correctLabel") ?? "A").trim();
    const correctLabel: OptionLabel = VALID_OPTIONS.includes(
      rawCorrect as OptionLabel
    )
      ? (rawCorrect as OptionLabel)
      : "A";
    const explanation = String(formData.get("explanation") ?? "").trim();
    const isPublished = formData.get("isPublished") === "on";
    const isArchived = formData.get("isArchived") === "on";

    const optionA = String(formData.get("optionA") ?? "").trim();
    const optionB = String(formData.get("optionB") ?? "").trim();
    const optionC = String(formData.get("optionC") ?? "").trim();
    const optionD = String(formData.get("optionD") ?? "").trim();

    let imageUrl = String(formData.get("imageUrl") ?? "").trim() || null;
    if (imageUrl && !imageUrl.startsWith("https://")) {
      return { error: "Image URL must start with https://." };
    }

    if (!pathwayId || !subjectId) {
      return { error: "Pathway and Subject are required." };
    }
    if (questionText.length < 4) {
      return { error: "Question text must be at least 4 characters." };
    }
    if (!optionA || !optionB || !optionC || !optionD) {
      return { error: "All four answer options (A, B, C, D) are required." };
    }

    // Optional question diagram image upload
    const imageFile = formData.get("imageFile");
    if (imageFile instanceof File && imageFile.size > 0) {
      if (imageFile.size > 5 * 1024 * 1024) {
        return { error: "Question image must be 5 MB or smaller." };
      }
      if (!imageFile.type.startsWith("image/")) {
        return { error: "Question attachment must be a valid image." };
      }
      const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `questions/${Date.now()}-${safeName}`;
      const buffer = Buffer.from(await imageFile.arrayBuffer());
      const { error: uploadError } = await supabase.storage
        .from("question-images")
        .upload(storagePath, buffer, {
          contentType: imageFile.type,
          upsert: false,
        });
      if (uploadError) {
        return { error: `Image upload failed: ${uploadError.message}` };
      }
      const {
        data: { publicUrl },
      } = supabase.storage.from("question-images").getPublicUrl(storagePath);
      imageUrl = publicUrl;
    }

    const questionPayload = {
      pathway_id: pathwayId,
      subject_id: subjectId,
      chapter_id: chapterId,
      topic_id: topicId,
      question_text: questionText,
      image_url: imageUrl,
      difficulty,
      question_type: "single_choice",
      marks,
      negative_marks: negativeMarks,
      is_published: isPublished,
      is_archived: isArchived,
    };

    let questionId = id;
    if (id) {
      const { error } = await supabase
        .from("questions")
        .update(questionPayload)
        .eq("id", id);
      if (error) return { error: error.message };
    } else {
      const { data: inserted, error } = await supabase
        .from("questions")
        .insert(questionPayload)
        .select("id")
        .single<{ id: string }>();
      if (error || !inserted) {
        return { error: error?.message ?? "Failed to create question." };
      }
      questionId = inserted.id;
    }

    const optionRows = [
      {
        question_id: questionId,
        option_label: "A",
        option_text: optionA,
        display_order: 1,
      },
      {
        question_id: questionId,
        option_label: "B",
        option_text: optionB,
        display_order: 2,
      },
      {
        question_id: questionId,
        option_label: "C",
        option_text: optionC,
        display_order: 3,
      },
      {
        question_id: questionId,
        option_label: "D",
        option_text: optionD,
        display_order: 4,
      },
    ];

    const { error: optError } = await supabase
      .from("question_options")
      .upsert(optionRows, { onConflict: "question_id,option_label" });
    if (optError) return { error: optError.message };

    const { error: solError } = await supabase
      .from("question_solutions")
      .upsert(
        {
          question_id: questionId,
          correct_label: correctLabel,
          explanation,
        },
        { onConflict: "question_id" }
      );
    if (solError) return { error: solError.message };

    revalidateAssessmentPaths();
    return {
      success: id
        ? "Question updated cleanly."
        : "Question added to question bank.",
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save question.",
    };
  }
}

export async function toggleQuestionFlagAction(
  questionId: string,
  field: "is_published" | "is_archived",
  value: boolean
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();
    const { error } = await supabase
      .from("questions")
      .update({ [field]: value })
      .eq("id", questionId);
    if (error) return { error: error.message };

    revalidateAssessmentPaths();
    return { success: "Question status updated." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to update question.",
    };
  }
}

export async function deleteQuestionAction(
  questionId: string
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();
    const { error } = await supabase
      .from("questions")
      .delete()
      .eq("id", questionId);
    if (error) return { error: error.message };

    revalidateAssessmentPaths();
    return { success: "Question deleted." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to delete question.",
    };
  }
}

export async function saveExamAction(
  formData: FormData
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();

    const id = String(formData.get("id") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const rawType = String(formData.get("examType") ?? "chapter_test").trim();
    const examType: ExamType = VALID_EXAM_TYPES.includes(rawType as ExamType)
      ? (rawType as ExamType)
      : "chapter_test";
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const subjectIds = formData
      .getAll("subjectIds")
      .map((v) => String(v).trim())
      .filter(Boolean);
    const primarySubjectId =
      String(formData.get("subjectId") ?? "").trim() || subjectIds[0] || null;
    const chapterId = String(formData.get("chapterId") ?? "").trim() || null;
    const topicId = String(formData.get("topicId") ?? "").trim() || null;
    const totalQuestions = Math.max(
      1,
      Math.floor(Number(formData.get("totalQuestions") ?? 10) || 10)
    );
    const durationMinutes = Math.max(
      1,
      Math.floor(Number(formData.get("durationMinutes") ?? 15) || 15)
    );
    const marksPerCorrect = Math.max(
      0.25,
      Number(formData.get("marksPerCorrect") ?? 1) || 1
    );
    const negativeMarksPerWrong = Math.max(
      0,
      Number(formData.get("negativeMarksPerWrong") ?? 0.25) || 0
    );
    const rawMaxMarks = Number(formData.get("maxMarks") ?? 0);
    const maxMarks =
      rawMaxMarks > 0
        ? rawMaxMarks
        : Number((totalQuestions * marksPerCorrect).toFixed(2));
    const isPracticeMode = formData.get("isPracticeMode") === "on";
    const isPublished = formData.get("isPublished") === "on";

    if (!pathwayId) return { error: "Select a pathway for this exam." };
    if (title.length < 2) {
      return { error: "Exam title must be at least 2 characters." };
    }

    const payload = {
      title,
      description,
      exam_type: examType,
      pathway_id: pathwayId,
      subject_id: primarySubjectId,
      subject_ids: subjectIds.length > 0 ? subjectIds : primarySubjectId ? [primarySubjectId] : [],
      chapter_id: chapterId,
      topic_id: topicId,
      total_questions: totalQuestions,
      duration_minutes: durationMinutes,
      marks_per_correct: marksPerCorrect,
      negative_marks_per_wrong: negativeMarksPerWrong,
      max_marks: maxMarks,
      is_practice_mode: isPracticeMode,
      is_published: isPublished,
    };

    const { error } = id
      ? await supabase.from("exams").update(payload).eq("id", id)
      : await supabase.from("exams").insert(payload);

    if (error) return { error: error.message };

    revalidateAssessmentPaths();
    return {
      success: id
        ? `Updated exam "${title}".`
        : `Created exam "${title}".`,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to save exam.",
    };
  }
}

export async function toggleExamPublishAction(
  examId: string,
  nextPublished: boolean
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();
    const { error } = await supabase
      .from("exams")
      .update({ is_published: nextPublished })
      .eq("id", examId);
    if (error) return { error: error.message };

    revalidateAssessmentPaths();
    return {
      success: nextPublished ? "Exam published." : "Exam unpublished.",
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to update exam.",
    };
  }
}

export async function deleteExamAction(
  examId: string
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();
    const { error } = await supabase.from("exams").delete().eq("id", examId);
    if (error) return { error: error.message };

    revalidateAssessmentPaths();
    return { success: "Examination deleted." };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to delete exam.",
    };
  }
}

export async function setExamQuestionsAction(
  examId: string,
  questionIds: string[]
): Promise<AdminActionResult> {
  try {
    const supabase = await getAdminSupabase();
    if (!examId) return { error: "Missing exam ID." };

    const { error: delError } = await supabase
      .from("exam_questions")
      .delete()
      .eq("exam_id", examId);
    if (delError) return { error: delError.message };

    const uniqueIds = Array.from(new Set(questionIds.filter(Boolean)));
    if (uniqueIds.length > 0) {
      const rows = uniqueIds.map((qId, idx) => ({
        exam_id: examId,
        question_id: qId,
        display_order: idx + 1,
      }));
      const { error: insError } = await supabase
        .from("exam_questions")
        .insert(rows);
      if (insError) return { error: insError.message };
    }

    revalidateAssessmentPaths();
    return {
      success: `Saved ${uniqueIds.length} assigned questions for this exam.`,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to update exam questions.",
    };
  }
}
