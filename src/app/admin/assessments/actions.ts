"use server";

import { createHash } from "crypto";
import { revalidatePath, updateTag } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import { logAdminAction } from "@/lib/admin/audit";
import type { ParsedCsvQuestionRow } from "@/lib/exams/csv";
import type {
  ExamType,
  OptionLabel,
  QuestionDifficulty,
} from "@/types/database";

export interface AdminActionResult {
  success?: string;
  error?: string;
  importedCount?: number;
  skippedDuplicates?: number;
  failedRows?: { rowNumber: number; questionPreview: string; reason: string }[];
}

const VALID_DIFFICULTIES: QuestionDifficulty[] = ["easy", "medium", "hard"];
const VALID_OPTIONS: OptionLabel[] = ["A", "B", "C", "D"];
const VALID_EXAM_TYPES: ExamType[] = [
  "topic_practice",
  "chapter_test",
  "subject_test",
  "full_mock",
];

async function getAdminContext() {
  const { userId, profile } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase || profile.role !== "admin") {
    throw new Error("Unauthorized: Administrator access is required.");
  }
  return { supabase, adminId: userId };
}

function revalidateAssessmentPaths() {
  updateTag("questions");
  updateTag("exams");
  updateTag("cee-homepage");
  revalidatePath("/");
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
    const { supabase, adminId } = await getAdminContext();

    const id = String(formData.get("id") ?? "").trim();
    const pathwayId = String(formData.get("pathwayId") ?? "").trim();
    const levelId = String(formData.get("levelId") ?? "").trim() || null;
    const subjectId = String(formData.get("subjectId") ?? "").trim();
    const chapterId = String(formData.get("chapterId") ?? "").trim() || null;
    const topicId = String(formData.get("topicId") ?? "").trim() || null;
    const microConceptId =
      String(formData.get("microConceptId") ?? "").trim() || null;
    const rawCognitive = String(
      formData.get("cognitiveLevel") ?? "recall"
    ).trim();
    const cognitiveLevel =
      rawCognitive === "understanding" || rawCognitive === "application"
        ? rawCognitive
        : "recall";
    const rawStyle = String(
      formData.get("questionStyle") ?? "conceptual"
    ).trim();
    const questionStyle =
      rawStyle === "numerical" ||
      rawStyle === "assertion_reason" ||
      rawStyle === "diagram" ||
      rawStyle === "application" ||
      rawStyle === "pyq"
        ? rawStyle
        : "conceptual";
    const questionText = String(formData.get("questionText") ?? "").trim();
    const isOfficialMecEligible =
      formData.get("isOfficialMecEligible") !== "off" &&
      !questionText.toLowerCase().startsWith("[sample question]");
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
    const source = String(formData.get("source") ?? "").trim();
    const rawSourceYear = String(formData.get("sourceYear") ?? "").trim();
    let sourceYear: number | null = null;
    if (rawSourceYear) {
      const parsedYear = Number(rawSourceYear);
      if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1980 ||
        parsedYear > 2100
      ) {
        return { error: "Year must be between 1980 and 2100 (or left blank)." };
      }
      sourceYear = parsedYear;
    }
    const isVerified = formData.get("isVerified") === "on";
    const isPublished = formData.get("isPublished") === "on";
    const isArchived = formData.get("isArchived") === "on";

    if (isPublished && !isVerified) {
      return {
        error:
          "Unverified questions cannot be published. Mark the question as Verified first or save it as Draft.",
      };
    }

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

    const normalizedForHash = questionText
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    const contentHash = createHash("md5")
      .update(normalizedForHash)
      .digest("hex");

    const questionPayload = {
      pathway_id: pathwayId,
      level_id: levelId,
      subject_id: subjectId,
      chapter_id: chapterId,
      topic_id: topicId,
      micro_concept_id: microConceptId,
      cognitive_level: cognitiveLevel,
      question_style: questionStyle,
      is_official_mec_eligible: isOfficialMecEligible,
      content_hash: contentHash,
      question_text: questionText,
      image_url: imageUrl,
      difficulty,
      question_type: "single_choice",
      marks,
      negative_marks: negativeMarks,
      source,
      source_year: sourceYear,
      is_verified: isVerified,
      verified_at: isVerified ? new Date().toISOString() : null,
      verified_by: isVerified ? adminId : null,
      is_published: isVerified ? isPublished : false,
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

    const optionExpA = String(formData.get("optionExpA") ?? "").trim();
    const optionExpB = String(formData.get("optionExpB") ?? "").trim();
    const optionExpC = String(formData.get("optionExpC") ?? "").trim();
    const optionExpD = String(formData.get("optionExpD") ?? "").trim();
    const optionExplanations: Partial<Record<OptionLabel, string>> = {};
    if (optionExpA) optionExplanations.A = optionExpA;
    if (optionExpB) optionExplanations.B = optionExpB;
    if (optionExpC) optionExplanations.C = optionExpC;
    if (optionExpD) optionExplanations.D = optionExpD;

    const { error: solError } = await supabase
      .from("question_solutions")
      .upsert(
        {
          question_id: questionId,
          correct_label: correctLabel,
          explanation,
          option_explanations: optionExplanations,
        },
        { onConflict: "question_id" }
      );
    if (solError) return { error: solError.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "question.updated" : "question.created",
      resourceType: "question",
      resourceId: questionId,
      summary: `${id ? "Updated" : "Created"} question (${difficulty}): ${questionText.slice(0, 90)}`,
    });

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

export async function importCsvQuestionsAction(
  rows: ParsedCsvQuestionRow[]
): Promise<AdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();

    if (!Array.isArray(rows) || rows.length === 0) {
      return { error: "No valid CSV rows were provided for import." };
    }

    if (rows.length > 500) {
      return { error: "Import at most 500 questions per batch." };
    }

    const { data: existingRows } = await fetchAllRows<{
      subject_id: string;
      question_text: string;
    }>((from, to) =>
      supabase
        .from("questions")
        .select("subject_id, question_text")
        .order("id", { ascending: true })
        .range(from, to)
    );

    const existingKeys = new Set(
      (existingRows ?? []).map(
        (q) =>
          `${q.subject_id}::${String(q.question_text)
            .toLowerCase()
            .replace(/\s+/g, " ")
            .trim()}`
      )
    );

    const readyRows: ParsedCsvQuestionRow[] = [];
    const failedRows: {
      rowNumber: number;
      questionPreview: string;
      reason: string;
    }[] = [];
    let skippedDuplicates = 0;

    for (const row of rows) {
      if (
        !row.pathwayId ||
        !row.subjectId ||
        row.questionText.trim().length < 4 ||
        !row.optionA.trim() ||
        !row.optionB.trim() ||
        !row.optionC.trim() ||
        !row.optionD.trim() ||
        !VALID_OPTIONS.includes(row.correctLabel)
      ) {
        failedRows.push({
          rowNumber: row.rowNumber,
          questionPreview: row.questionText?.slice(0, 80) || "(empty)",
          reason: "Missing required fields or invalid correct option.",
        });
        continue;
      }

      if (row.isPublished && !row.isVerified) {
        failedRows.push({
          rowNumber: row.rowNumber,
          questionPreview: row.questionText.slice(0, 80),
          reason: "Unverified rows cannot be published.",
        });
        continue;
      }

      const key = `${row.subjectId}::${row.questionText
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim()}`;
      if (existingKeys.has(key)) {
        skippedDuplicates += 1;
        continue;
      }
      existingKeys.add(key);
      readyRows.push(row);
    }

    let importedCount = 0;
    const CHUNK_SIZE = 50;
    const nowIso = new Date().toISOString();

    for (let start = 0; start < readyRows.length; start += CHUNK_SIZE) {
      const chunk = readyRows.slice(start, start + CHUNK_SIZE);
      const questionPayloads = chunk.map((row) => ({
        pathway_id: row.pathwayId,
        level_id: row.levelId ?? null,
        subject_id: row.subjectId,
        chapter_id: row.chapterId,
        topic_id: row.topicId,
        question_text: row.questionText.trim(),
        difficulty: VALID_DIFFICULTIES.includes(row.difficulty)
          ? row.difficulty
          : "medium",
        question_type: "single_choice",
        marks: Math.max(0.25, Number(row.marks) || 1),
        negative_marks: Math.max(0, Number(row.negativeMarks) || 0),
        source: (row.source ?? "").trim(),
        source_year: row.sourceYear ?? null,
        is_verified: Boolean(row.isVerified),
        verified_at: row.isVerified ? nowIso : null,
        verified_by: row.isVerified ? adminId : null,
        is_published: Boolean(row.isVerified && row.isPublished),
        is_archived: false,
      }));

      const { data: insertedQs, error: batchQErr } = await supabase
        .from("questions")
        .insert(questionPayloads)
        .select("id");

      if (!batchQErr && insertedQs && insertedQs.length === chunk.length) {
        const allOptions = insertedQs.flatMap((q, idx) => {
          const row = chunk[idx];
          return [
            {
              question_id: q.id,
              option_label: "A",
              option_text: row.optionA.trim(),
              display_order: 1,
            },
            {
              question_id: q.id,
              option_label: "B",
              option_text: row.optionB.trim(),
              display_order: 2,
            },
            {
              question_id: q.id,
              option_label: "C",
              option_text: row.optionC.trim(),
              display_order: 3,
            },
            {
              question_id: q.id,
              option_label: "D",
              option_text: row.optionD.trim(),
              display_order: 4,
            },
          ];
        });

        const allSolutions = insertedQs.map((q, idx) => ({
          question_id: q.id,
          correct_label: chunk[idx].correctLabel,
          explanation: (chunk[idx].explanation ?? "").trim(),
        }));

        const [optRes, solRes] = await Promise.all([
          supabase.from("question_options").insert(allOptions),
          supabase.from("question_solutions").insert(allSolutions),
        ]);

        if (!optRes.error && !solRes.error) {
          importedCount += insertedQs.length;
          continue;
        }
      }

      // Fallback row-by-row for this chunk so partial failures are isolated accurately
      for (const row of chunk) {
        const { data: singleQ, error: singleErr } = await supabase
          .from("questions")
          .insert({
            pathway_id: row.pathwayId,
            level_id: row.levelId ?? null,
            subject_id: row.subjectId,
            chapter_id: row.chapterId,
            topic_id: row.topicId,
            question_text: row.questionText.trim(),
            difficulty: VALID_DIFFICULTIES.includes(row.difficulty)
              ? row.difficulty
              : "medium",
            question_type: "single_choice",
            marks: Math.max(0.25, Number(row.marks) || 1),
            negative_marks: Math.max(0, Number(row.negativeMarks) || 0),
            source: (row.source ?? "").trim(),
            source_year: row.sourceYear ?? null,
            is_verified: Boolean(row.isVerified),
            verified_at: row.isVerified ? nowIso : null,
            verified_by: row.isVerified ? adminId : null,
            is_published: Boolean(row.isVerified && row.isPublished),
            is_archived: false,
          })
          .select("id")
          .single<{ id: string }>();

        if (singleErr || !singleQ) {
          failedRows.push({
            rowNumber: row.rowNumber,
            questionPreview: row.questionText.slice(0, 80),
            reason: singleErr?.message ?? "Insert failed.",
          });
          continue;
        }

        const [optRes, solRes] = await Promise.all([
          supabase.from("question_options").insert([
            {
              question_id: singleQ.id,
              option_label: "A",
              option_text: row.optionA.trim(),
              display_order: 1,
            },
            {
              question_id: singleQ.id,
              option_label: "B",
              option_text: row.optionB.trim(),
              display_order: 2,
            },
            {
              question_id: singleQ.id,
              option_label: "C",
              option_text: row.optionC.trim(),
              display_order: 3,
            },
            {
              question_id: singleQ.id,
              option_label: "D",
              option_text: row.optionD.trim(),
              display_order: 4,
            },
          ]),
          supabase.from("question_solutions").insert({
            question_id: singleQ.id,
            correct_label: row.correctLabel,
            explanation: (row.explanation ?? "").trim(),
          }),
        ]);

        if (optRes.error || solRes.error) {
          await supabase.from("questions").delete().eq("id", singleQ.id);
          failedRows.push({
            rowNumber: row.rowNumber,
            questionPreview: row.questionText.slice(0, 80),
            reason: optRes.error?.message ?? solRes.error?.message ?? "Option/solution save failed.",
          });
          continue;
        }

        importedCount += 1;
      }
    }

    await logAdminAction({
      supabase,
      adminId,
      action: "question.bulk_imported",
      resourceType: "question",
      summary: `Bulk imported ${importedCount} questions via CSV (${skippedDuplicates} duplicates skipped, ${failedRows.length} failed).`,
    });

    revalidateAssessmentPaths();
    if (importedCount === 0 && failedRows.length > 0) {
      return {
        error: `No questions were imported (${failedRows.length} failed, ${skippedDuplicates} duplicates).`,
        importedCount,
        skippedDuplicates,
        failedRows,
      };
    }

    return {
      success: `Imported ${importedCount} questions via CSV${
        skippedDuplicates > 0 ? ` • ${skippedDuplicates} duplicates skipped` : ""
      }${failedRows.length > 0 ? ` • ${failedRows.length} failed` : ""}.`,
      importedCount,
      skippedDuplicates,
      failedRows,
    };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Failed to import CSV.",
    };
  }
}

export async function toggleQuestionVerificationAction(
  questionId: string,
  isVerified: boolean
): Promise<AdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    const payload = isVerified
      ? {
          is_verified: true,
          verified_at: new Date().toISOString(),
          verified_by: adminId,
        }
      : {
          is_verified: false,
          verified_at: null,
          verified_by: null,
          is_published: false,
        };

    const { error } = await supabase
      .from("questions")
      .update(payload)
      .eq("id", questionId);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: isVerified ? "question.verified" : "question.unverified",
      resourceType: "question",
      resourceId: questionId,
      summary: `Marked question ${questionId.slice(0, 8)} as ${
        isVerified ? "verified" : "unverified (unpublished)"
      }.`,
    });

    revalidateAssessmentPaths();
    return {
      success: isVerified
        ? "Question marked as Verified."
        : "Question marked as Unverified and moved to Draft.",
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Failed to update verification status.",
    };
  }
}

export async function toggleQuestionFlagAction(
  questionId: string,
  field: "is_published" | "is_archived",
  value: boolean
): Promise<AdminActionResult> {
  try {
    const { supabase, adminId } = await getAdminContext();
    if (field === "is_published" && value === true) {
      const { data: q } = await supabase
        .from("questions")
        .select("is_verified")
        .eq("id", questionId)
        .maybeSingle<{ is_verified?: boolean }>();
      if (!q?.is_verified) {
        return {
          error:
            "Verify this question before publishing it for student practice or exams.",
        };
      }
    }

    const { error } = await supabase
      .from("questions")
      .update({ [field]: value })
      .eq("id", questionId);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action:
        field === "is_published"
          ? value
            ? "question.published"
            : "question.unpublished"
          : value
          ? "question.archived"
          : "question.unarchived",
      resourceType: "question",
      resourceId: questionId,
      summary: `Marked question ${questionId.slice(0, 8)} as ${field}=${value}.`,
    });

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
    const { supabase, adminId } = await getAdminContext();

    // Protect historical exam results: archive instead of deleting if referenced by attempts
    const { count } = await supabase
      .from("attempt_answers")
      .select("id", { count: "exact", head: true })
      .eq("question_id", questionId);

    if ((count ?? 0) > 0) {
      const { error: archiveError } = await supabase
        .from("questions")
        .update({ is_archived: true, is_published: false })
        .eq("id", questionId);

      if (archiveError) return { error: archiveError.message };

      await logAdminAction({
        supabase,
        adminId,
        action: "question.archived",
        resourceType: "question",
        resourceId: questionId,
        summary: `Archived question ${questionId.slice(0, 8)} instead of deleting (referenced by ${count} attempt answers).`,
      });

      revalidateAssessmentPaths();
      return {
        success:
          "Question is used in past student attempts, so it was archived instead of deleted to preserve exam history.",
      };
    }

    const { error } = await supabase
      .from("questions")
      .delete()
      .eq("id", questionId);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "question.deleted",
      resourceType: "question",
      resourceId: questionId,
      summary: `Deleted question ${questionId.slice(0, 8)}.`,
    });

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
    const { supabase, adminId } = await getAdminContext();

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

    const rawAvailableFrom = String(formData.get("availableFrom") ?? "").trim();
    const rawAvailableUntil = String(
      formData.get("availableUntil") ?? ""
    ).trim();
    const availableFrom = rawAvailableFrom
      ? new Date(rawAvailableFrom).toISOString()
      : null;
    const availableUntil = rawAvailableUntil
      ? new Date(rawAvailableUntil).toISOString()
      : null;

    if (
      availableFrom &&
      availableUntil &&
      new Date(availableFrom) >= new Date(availableUntil)
    ) {
      return { error: "Availability end time must be after start time." };
    }

    if (!pathwayId) return { error: "Select a pathway for this exam." };
    if (title.length < 2) {
      return { error: "Exam title must be at least 2 characters." };
    }

    let nextVersion = 1;
    if (id) {
      const { data: existingExam } = await supabase
        .from("exams")
        .select("version")
        .eq("id", id)
        .maybeSingle<{ version?: number }>();
      const { count: attemptCount } = await supabase
        .from("exam_attempts")
        .select("id", { count: "exact", head: true })
        .eq("exam_id", id);
      const currentVersion = existingExam?.version ?? 1;
      nextVersion = (attemptCount ?? 0) > 0 ? currentVersion + 1 : currentVersion;
    }

    const payload = {
      title,
      description,
      exam_type: examType,
      pathway_id: pathwayId,
      subject_id: primarySubjectId,
      subject_ids:
        subjectIds.length > 0
          ? subjectIds
          : primarySubjectId
          ? [primarySubjectId]
          : [],
      chapter_id: chapterId,
      topic_id: topicId,
      total_questions: totalQuestions,
      duration_minutes: durationMinutes,
      marks_per_correct: marksPerCorrect,
      negative_marks_per_wrong: negativeMarksPerWrong,
      max_marks: maxMarks,
      is_practice_mode: isPracticeMode,
      is_published: isPublished,
      available_from: availableFrom,
      available_until: availableUntil,
      version: nextVersion,
    };

    const { error } = id
      ? await supabase.from("exams").update(payload).eq("id", id)
      : await supabase.from("exams").insert(payload);

    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: id ? "exam.updated" : "exam.created",
      resourceType: "exam",
      resourceId: id || null,
      summary: `${id ? "Updated" : "Created"} exam "${title}" (v${nextVersion}).`,
    });

    revalidateAssessmentPaths();
    return {
      success: id
        ? `Updated exam "${title}" (v${nextVersion}).`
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
    const { supabase, adminId } = await getAdminContext();
    const { error } = await supabase
      .from("exams")
      .update({ is_published: nextPublished })
      .eq("id", examId);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: nextPublished ? "exam.published" : "exam.unpublished",
      resourceType: "exam",
      resourceId: examId,
      summary: `${nextPublished ? "Published" : "Unpublished"} exam ${examId.slice(0, 8)}.`,
    });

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
    const { supabase, adminId } = await getAdminContext();
    const { error } = await supabase.from("exams").delete().eq("id", examId);
    if (error) return { error: error.message };

    await logAdminAction({
      supabase,
      adminId,
      action: "exam.deleted",
      resourceType: "exam",
      resourceId: examId,
      summary: `Deleted examination ${examId.slice(0, 8)}.`,
    });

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
    const { supabase, adminId } = await getAdminContext();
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

    // Bump exam version if attempts already exist
    const { data: existingExam } = await supabase
      .from("exams")
      .select("version")
      .eq("id", examId)
      .maybeSingle<{ version?: number }>();
    const { count: attemptCount } = await supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .eq("exam_id", examId);
    if ((attemptCount ?? 0) > 0 && existingExam?.version) {
      await supabase
        .from("exams")
        .update({ version: existingExam.version + 1 })
        .eq("id", examId);
    }

    await logAdminAction({
      supabase,
      adminId,
      action: "exam.questions_updated",
      resourceType: "exam",
      resourceId: examId,
      summary: `Assigned ${uniqueIds.length} ordered questions to exam ${examId.slice(0, 8)}.`,
    });

    revalidateAssessmentPaths();
    return {
      success: `Saved ${uniqueIds.length} ordered questions for this exam.`,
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
