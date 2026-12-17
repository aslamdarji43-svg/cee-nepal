import type {
  ChapterRecord,
  OptionLabel,
  PathwayRecord,
  QuestionDifficulty,
  QuestionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export const CSV_TEMPLATE_HEADER =
  "pathway_slug,subject_slug,chapter_slug,topic_slug,question_text,option_a,option_b,option_c,option_d,correct_option,explanation,difficulty,marks,negative_marks,publish";

export const CSV_TEMPLATE_CONTENT = [
  CSV_TEMPLATE_HEADER,
  'cee-mecee-bl,physics,,,"[Sample CSV Question] What is the SI unit of force?","Joule ($\\text{J}$)","Newton ($\\text{N}$)","Watt ($\\text{W}$)","Pascal ($\\text{Pa}$)",B,"Force $F = ma$ has unit $\\text{kg}\\cdot\\text{m/s}^2 = \\text{N}$.",easy,1,0.25,false',
  'cee-mecee-bl,chemistry,,,"[Sample CSV Question] What is the chemical formula of sulfuric acid?","$\\ce{HCl}$","$\\ce{HNO3}$","$\\ce{H2SO4}$","$\\ce{H3PO4}$",C,"Sulfuric acid has molecular formula $\\ce{H2SO4}$.",easy,1,0.25,false',
].join("\n");

export interface ParsedCsvQuestionRow {
  rowNumber: number;
  pathwayId: string;
  pathwayTitle: string;
  subjectId: string;
  subjectTitle: string;
  chapterId: string | null;
  topicId: string | null;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctLabel: OptionLabel;
  explanation: string;
  difficulty: QuestionDifficulty;
  marks: number;
  negativeMarks: number;
  isPublished: boolean;
}

export interface CsvRowValidationResult {
  rowNumber: number;
  status: "valid" | "invalid" | "duplicate";
  errors: string[];
  questionPreview: string;
  parsed?: ParsedCsvQuestionRow;
}

/**
 * RFC-4180 compliant CSV parser handling quoted commas, newlines, and escaped quotes.
 */
export function parseCsvMatrix(csvText: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  const clean = csvText.replace(/^\uFEFF/, "");

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        currentCell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (ch === "\r" && next === "\n") {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
      i += 1;
    } else if (ch === "\n" || ch === "\r") {
      currentRow.push(currentCell.trim());
      rows.push(currentRow);
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    rows.push(currentRow);
  }

  return rows.filter((r) => r.some((cell) => cell !== ""));
}

function normalizeQuestionKey(subjectId: string, text: string): string {
  return `${subjectId}::${text.toLowerCase().replace(/\s+/g, " ").trim()}`;
}

export function validateQuestionCsv(
  csvText: string,
  context: {
    pathways: PathwayRecord[];
    subjects: SubjectRecord[];
    chapters: ChapterRecord[];
    topics: TopicRecord[];
    existingQuestions: Pick<QuestionRecord, "subject_id" | "question_text">[];
  }
): {
  headerError?: string;
  rows: CsvRowValidationResult[];
} {
  const matrix = parseCsvMatrix(csvText);
  if (matrix.length < 2) {
    return {
      headerError:
        "CSV must include the header row and at least one question row.",
      rows: [],
    };
  }

  const headers = matrix[0].map((h) => h.toLowerCase().trim());
  const requiredHeaders = [
    "pathway_slug",
    "subject_slug",
    "question_text",
    "option_a",
    "option_b",
    "option_c",
    "option_d",
    "correct_option",
  ];

  const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));
  if (missingHeaders.length > 0) {
    return {
      headerError: `Missing required CSV columns: ${missingHeaders.join(", ")}`,
      rows: [],
    };
  }

  const colIndex = new Map(headers.map((h, idx) => [h, idx]));
  const getCell = (row: string[], name: string): string => {
    const idx = colIndex.get(name);
    return idx === undefined ? "" : (row[idx] ?? "").trim();
  };

  const pathwayBySlug = new Map(
    context.pathways.map((p) => [p.slug.toLowerCase(), p])
  );
  const existingKeys = new Set(
    context.existingQuestions.map((q) =>
      normalizeQuestionKey(q.subject_id, q.question_text)
    )
  );
  const seenInCsv = new Set<string>();

  const results: CsvRowValidationResult[] = [];

  for (let i = 1; i < matrix.length; i += 1) {
    const row = matrix[i];
    const rowNumber = i + 1;
    const errors: string[] = [];

    const pathwaySlug = getCell(row, "pathway_slug").toLowerCase();
    const subjectSlug = getCell(row, "subject_slug").toLowerCase();
    const chapterSlug = getCell(row, "chapter_slug").toLowerCase();
    const topicSlug = getCell(row, "topic_slug").toLowerCase();
    const questionText = getCell(row, "question_text");
    const optionA = getCell(row, "option_a");
    const optionB = getCell(row, "option_b");
    const optionC = getCell(row, "option_c");
    const optionD = getCell(row, "option_d");
    const correctRaw = getCell(row, "correct_option").toUpperCase();
    const explanation = getCell(row, "explanation");
    const difficultyRaw = (getCell(row, "difficulty") || "medium").toLowerCase();
    const marksRaw = getCell(row, "marks") || "1";
    const negativeRaw = getCell(row, "negative_marks") || "0.25";
    const publishRaw = (getCell(row, "publish") || "false").toLowerCase();

    const pathway = pathwayBySlug.get(pathwaySlug);
    if (!pathway) {
      errors.push(`Unknown pathway_slug "${pathwaySlug || "(empty)"}"`);
    }

    const subject = pathway
      ? context.subjects.find(
          (s) =>
            s.pathway_id === pathway.id && s.slug.toLowerCase() === subjectSlug
        )
      : undefined;
    if (pathway && !subject) {
      errors.push(
        `Subject "${subjectSlug || "(empty)"}" not found in "${pathway.slug}"`
      );
    }

    let chapterId: string | null = null;
    if (subject && chapterSlug) {
      const chapter = context.chapters.find(
        (c) =>
          c.subject_id === subject.id && c.slug.toLowerCase() === chapterSlug
      );
      if (!chapter) {
        errors.push(`Chapter "${chapterSlug}" not found in "${subject.slug}"`);
      } else {
        chapterId = chapter.id;
      }
    }

    let topicId: string | null = null;
    if (chapterId && topicSlug) {
      const topic = context.topics.find(
        (t) => t.chapter_id === chapterId && t.slug.toLowerCase() === topicSlug
      );
      if (!topic) {
        errors.push(`Topic "${topicSlug}" not found in chapter "${chapterSlug}"`);
      } else {
        topicId = topic.id;
      }
    } else if (!chapterId && topicSlug) {
      errors.push("topic_slug requires a valid chapter_slug");
    }

    if (questionText.length < 4) {
      errors.push("question_text must be at least 4 characters");
    }
    if (!optionA || !optionB || !optionC || !optionD) {
      errors.push("All 4 options (option_a, option_b, option_c, option_d) are required");
    }
    if (!["A", "B", "C", "D"].includes(correctRaw)) {
      errors.push(`Invalid correct_option "${correctRaw || "(empty)"}" (must be A, B, C, or D)`);
    }
    if (!["easy", "medium", "hard"].includes(difficultyRaw)) {
      errors.push(`Invalid difficulty "${difficultyRaw}" (use easy, medium, or hard)`);
    }

    const marks = Number(marksRaw);
    if (!Number.isFinite(marks) || marks <= 0) {
      errors.push(`Invalid marks "${marksRaw}" (must be > 0)`);
    }

    const negativeMarks = Number(negativeRaw);
    if (!Number.isFinite(negativeMarks) || negativeMarks < 0) {
      errors.push(`Invalid negative_marks "${negativeRaw}" (must be >= 0)`);
    }

    if (errors.length > 0 || !pathway || !subject) {
      results.push({
        rowNumber,
        status: "invalid",
        errors,
        questionPreview: questionText || "(empty question)",
      });
      continue;
    }

    const dedupeKey = normalizeQuestionKey(subject.id, questionText);
    if (existingKeys.has(dedupeKey) || seenInCsv.has(dedupeKey)) {
      results.push({
        rowNumber,
        status: "duplicate",
        errors: ["Duplicate question already exists in question bank or earlier in CSV"],
        questionPreview: questionText,
      });
      continue;
    }
    seenInCsv.add(dedupeKey);

    results.push({
      rowNumber,
      status: "valid",
      errors: [],
      questionPreview: questionText,
      parsed: {
        rowNumber,
        pathwayId: pathway.id,
        pathwayTitle: pathway.short_title,
        subjectId: subject.id,
        subjectTitle: subject.title,
        chapterId,
        topicId,
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctLabel: correctRaw as OptionLabel,
        explanation,
        difficulty: difficultyRaw as QuestionDifficulty,
        marks,
        negativeMarks,
        isPublished: publishRaw === "true" || publishRaw === "1" || publishRaw === "yes",
      },
    });
  }

  return { rows: results };
}
