import type {
  ChapterRecord,
  OptionLabel,
  PathwayRecord,
  ProgramLevelRecord,
  QuestionDifficulty,
  QuestionRecord,
  SubjectRecord,
  TopicRecord,
} from "@/types/database";

export const CSV_TEMPLATE_HEADER =
  "pathway_slug,class_slug,subject_slug,chapter_slug,topic_slug,question_text,option_a,option_b,option_c,option_d,correct_option,explanation,difficulty,marks,negative_marks,source,source_year,verified,publish";

export const CSV_TEMPLATE_CONTENT = [
  CSV_TEMPLATE_HEADER,
  'cee-mecee-bl,,physics,,,"[Sample CSV Question] What is the SI unit of force?","Joule ($\\text{J}$)","Newton ($\\text{N}$)","Watt ($\\text{W}$)","Pascal ($\\text{Pa}$)",B,"Force $F = ma$ has unit $\\text{kg}\\cdot\\text{m/s}^2 = \\text{N}$.",easy,1,0.25,"Original Sample",2026,true,false',
  'cee-mecee-bl,,chemistry,,,"[Sample CSV Question] What is the chemical formula of sulfuric acid?","$\\ce{HCl}$","$\\ce{HNO3}$","$\\ce{H2SO4}$","$\\ce{H3PO4}$",C,"Sulfuric acid has molecular formula $\\ce{H2SO4}$.",easy,1,0.25,"Original Sample",2026,true,false',
].join("\n");

export interface CsvEditableRowInput {
  rowNumber: number;
  pathwaySlug: string;
  classSlug: string;
  subjectSlug: string;
  chapterSlug: string;
  topicSlug: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctOption: string;
  explanation: string;
  difficulty: string;
  marks: string;
  negativeMarks: string;
  source: string;
  sourceYear: string;
  verified: string;
  publish: string;
}

export interface ParsedCsvQuestionRow {
  rowNumber: number;
  pathwayId: string;
  pathwayTitle: string;
  levelId: string | null;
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
  source: string;
  sourceYear: number | null;
  isVerified: boolean;
  isPublished: boolean;
}

export interface CsvRowValidationResult {
  rowNumber: number;
  status: "valid" | "invalid" | "duplicate";
  errors: string[];
  questionPreview: string;
  raw: CsvEditableRowInput;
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

function isTruthyCell(value: string): boolean {
  const normalized = value.toLowerCase().trim();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

export interface CsvValidationContext {
  pathways: PathwayRecord[];
  levels?: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  existingQuestions: Pick<QuestionRecord, "subject_id" | "question_text">[];
}

export function validateCsvRowObjects(
  rawRows: CsvEditableRowInput[],
  context: CsvValidationContext
): CsvRowValidationResult[] {
  const pathwayBySlug = new Map(
    context.pathways.map((p) => [p.slug.toLowerCase(), p])
  );
  const existingKeys = new Set(
    context.existingQuestions.map((q) =>
      normalizeQuestionKey(q.subject_id, q.question_text)
    )
  );
  const seenInCsv = new Set<string>();
  const levels = context.levels ?? [];

  const results: CsvRowValidationResult[] = [];

  for (const raw of rawRows) {
    const errors: string[] = [];

    const pathwaySlug = raw.pathwaySlug.toLowerCase().trim();
    const classSlug = raw.classSlug.toLowerCase().trim();
    const subjectSlug = raw.subjectSlug.toLowerCase().trim();
    const chapterSlug = raw.chapterSlug.toLowerCase().trim();
    const topicSlug = raw.topicSlug.toLowerCase().trim();
    const questionText = raw.questionText.trim();
    const optionA = raw.optionA.trim();
    const optionB = raw.optionB.trim();
    const optionC = raw.optionC.trim();
    const optionD = raw.optionD.trim();
    const correctRaw = raw.correctOption.toUpperCase().trim();
    const explanation = raw.explanation.trim();
    const difficultyRaw = (raw.difficulty || "medium").toLowerCase().trim();
    const marksRaw = raw.marks.trim() || "1";
    const negativeRaw = raw.negativeMarks.trim() || "0.25";
    const source = raw.source.trim();
    const sourceYearRaw = raw.sourceYear.trim();
    const isVerified = isTruthyCell(raw.verified);
    const wantsPublish = isTruthyCell(raw.publish);

    const pathway = pathwayBySlug.get(pathwaySlug);
    if (!pathway) {
      errors.push(`Unknown pathway_slug "${pathwaySlug || "(empty)"}"`);
    }

    let matchedLevel: ProgramLevelRecord | undefined;
    if (pathway && classSlug) {
      matchedLevel = levels.find(
        (lv) =>
          lv.pathway_id === pathway.id && lv.slug.toLowerCase() === classSlug
      );
      if (!matchedLevel) {
        errors.push(
          `Class "${classSlug}" not found in "${pathway.slug}"`
        );
      }
    }

    const subject = pathway
      ? context.subjects.find(
          (s) =>
            s.pathway_id === pathway.id &&
            s.slug.toLowerCase() === subjectSlug &&
            (!matchedLevel || s.level_id === matchedLevel.id)
        )
      : undefined;
    if (pathway && !subject) {
      errors.push(
        `Subject "${subjectSlug || "(empty)"}" not found in "${pathway.slug}"${
          matchedLevel ? ` (${matchedLevel.title})` : ""
        }`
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
      errors.push(
        "All 4 options (option_a, option_b, option_c, option_d) are required"
      );
    }
    if (!["A", "B", "C", "D"].includes(correctRaw)) {
      errors.push(
        `Invalid correct_option "${correctRaw || "(empty)"}" (must be A, B, C, or D)`
      );
    }
    if (!["easy", "medium", "hard"].includes(difficultyRaw)) {
      errors.push(
        `Invalid difficulty "${difficultyRaw}" (use easy, medium, or hard)`
      );
    }

    const marks = Number(marksRaw);
    if (!Number.isFinite(marks) || marks <= 0) {
      errors.push(`Invalid marks "${marksRaw}" (must be > 0)`);
    }

    const negativeMarks = Number(negativeRaw);
    if (!Number.isFinite(negativeMarks) || negativeMarks < 0) {
      errors.push(`Invalid negative_marks "${negativeRaw}" (must be >= 0)`);
    }

    let sourceYear: number | null = null;
    if (sourceYearRaw) {
      const parsedYear = Number(sourceYearRaw);
      if (
        !Number.isInteger(parsedYear) ||
        parsedYear < 1980 ||
        parsedYear > 2100
      ) {
        errors.push(
          `Invalid source_year "${sourceYearRaw}" (use 1980–2100 or leave empty)`
        );
      } else {
        sourceYear = parsedYear;
      }
    }

    if (wantsPublish && !isVerified) {
      errors.push(
        "Unverified questions cannot be published: set verified=true or publish=false"
      );
    }

    if (errors.length > 0 || !pathway || !subject) {
      results.push({
        rowNumber: raw.rowNumber,
        status: "invalid",
        errors,
        questionPreview: questionText || "(empty question)",
        raw,
      });
      continue;
    }

    const dedupeKey = normalizeQuestionKey(subject.id, questionText);
    if (existingKeys.has(dedupeKey) || seenInCsv.has(dedupeKey)) {
      results.push({
        rowNumber: raw.rowNumber,
        status: "duplicate",
        errors: [
          "Duplicate question already exists in question bank or earlier in CSV",
        ],
        questionPreview: questionText,
        raw,
      });
      continue;
    }
    seenInCsv.add(dedupeKey);

    results.push({
      rowNumber: raw.rowNumber,
      status: "valid",
      errors: [],
      questionPreview: questionText,
      raw,
      parsed: {
        rowNumber: raw.rowNumber,
        pathwayId: pathway.id,
        pathwayTitle: pathway.short_title,
        levelId: matchedLevel?.id ?? subject.level_id ?? null,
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
        source,
        sourceYear,
        isVerified,
        isPublished: isVerified && wantsPublish,
      },
    });
  }

  return results;
}

export function validateQuestionCsv(
  csvText: string,
  context: CsvValidationContext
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

  const rawRows: CsvEditableRowInput[] = [];
  for (let i = 1; i < matrix.length; i += 1) {
    const row = matrix[i];
    rawRows.push({
      rowNumber: i + 1,
      pathwaySlug: getCell(row, "pathway_slug"),
      classSlug: getCell(row, "class_slug"),
      subjectSlug: getCell(row, "subject_slug"),
      chapterSlug: getCell(row, "chapter_slug"),
      topicSlug: getCell(row, "topic_slug"),
      questionText: getCell(row, "question_text"),
      optionA: getCell(row, "option_a"),
      optionB: getCell(row, "option_b"),
      optionC: getCell(row, "option_c"),
      optionD: getCell(row, "option_d"),
      correctOption: getCell(row, "correct_option"),
      explanation: getCell(row, "explanation"),
      difficulty: getCell(row, "difficulty") || "medium",
      marks: getCell(row, "marks") || "1",
      negativeMarks: getCell(row, "negative_marks") || "0.25",
      source: getCell(row, "source"),
      sourceYear: getCell(row, "source_year"),
      verified: getCell(row, "verified") || "false",
      publish: getCell(row, "publish") || "false",
    });
  }

  return { rows: validateCsvRowObjects(rawRows, context) };
}
