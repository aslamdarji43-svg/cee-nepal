import type {
  AttemptAnswerRecord,
  ChapterRecord,
  ExamAttemptRecord,
  LessonRecord,
  PathwayRecord,
  ProgramLevelRecord,
  QuestionRecord,
  StudentLessonProgressRecord,
  SubjectRecord,
  TopicRecord,
} from "../../types/database";

export const MIN_WEAK_ASSESSMENT_QUESTIONS = 3;
export const WEAK_ACCURACY_THRESHOLD = 60;
export const STRONG_ACCURACY_THRESHOLD = 75;

export type AssessmentStrength =
  | "insufficient_data"
  | "weak"
  | "developing"
  | "strong";

export type ChapterMasteryTier =
  | "unattempted"
  | "insufficient"
  | "weak"
  | "improving"
  | "strong"
  | "mastered";

export function classifyChapterMasteryTier(
  attempted: number,
  accuracyPercent: number
): ChapterMasteryTier {
  if (attempted === 0) return "unattempted";
  if (attempted < MIN_WEAK_ASSESSMENT_QUESTIONS) return "insufficient";
  if (accuracyPercent < 55) return "weak";
  if (accuracyPercent < 75) return "improving";
  if (accuracyPercent < 90 || attempted < 5) return "strong";
  return "mastered";
}

export interface ChapterMasteryHeatmapItem {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectId: string;
  subjectTitle: string;
  mecSection: string | null;
  mecWeight: number;
  questionsAttempted: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number;
  tier: ChapterMasteryTier;
  lastPracticedAt: string | null;
}

export interface StudentAnalyticsOverview {
  totalTestsAttempted: number;
  totalTestsCompleted: number;
  totalQuestionsAttempted: number;
  totalQuestionsPresented: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  overallAccuracyPercent: number;
  totalMarksObtained: number;
  totalMaxMarks: number;
  averageScorePercent: number;
  averageMarksObtained: number;
  bestScorePercent: number;
  bestScoreLabel: string;
  averageTimePerQuestionSeconds: number;
}

export interface SubjectAnalyticsItem {
  subjectId: string;
  subjectTitle: string;
  levelTitle: string | null;
  questionsAttempted: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  accuracyPercent: number;
  averageMarksPerQuestion: number;
  improvementDelta: number | null;
}

export interface GranularAnalyticsItem {
  id: string;
  title: string;
  subjectTitle: string;
  pathwaySlug: string;
  questionsAttempted: number;
  correctCount: number;
  incorrectCount: number;
  accuracyPercent: number;
  lastPracticedAt: string;
  strength: AssessmentStrength;
}

export interface TestTrendPoint {
  attemptId: string;
  label: string;
  dateLabel: string;
  title: string;
  scorePercent: number;
  accuracyPercent: number;
  marksObtained: number;
  maxMarks: number;
}

export interface SubjectTrendRow {
  label: string;
  dateLabel: string;
  [subjectTitle: string]: string | number;
}

export interface StudyRecommendation {
  id: string;
  category: "weak_subject" | "weak_topic" | "mastery_revision" | "more_practice";
  title: string;
  message: string;
  actionHref: string;
  actionLabel: string;
}

export interface LearningProgressIntegration {
  lessonsCompleted: number;
  lessonsRemaining: number;
  totalPublishedLessons: number;
  pathwayProgressPercent: number;
  chaptersCompleted: number;
  totalPublishedChapters: number;
  recentActivity: {
    lessonId: string;
    lessonTitle: string;
    subjectTitle: string;
    status: "in_progress" | "completed";
    lastAccessedAt: string;
  }[];
}

export interface QuestionSourceBreakdownItem {
  attempted: number;
  correct: number;
  incorrect: number;
  accuracyPercent: number;
}

export interface NegativeMarkingSummary {
  grossPositiveMarks: number;
  marksLostToNegatives: number;
  netMarksObtained: number;
  avgLossPerCompletedTest: number;
}

export interface RevisionEffectivenessSummary {
  reviewsCount: number;
  recallAccuracyPercent: number | null;
  masteredCount: number;
}

export interface ImprovementOverTimeSummary {
  completedTestsCount: number;
  firstHalfAvgScorePercent: number | null;
  secondHalfAvgScorePercent: number | null;
  deltaPercent: number | null;
}

export interface StudentAnalyticsReport {
  pathway: PathwayRecord | null;
  overview: StudentAnalyticsOverview;
  sourceBreakdown: {
    pyq: QuestionSourceBreakdownItem;
    model: QuestionSourceBreakdownItem;
  };
  negativeMarking: NegativeMarkingSummary;
  revisionEffectiveness: RevisionEffectivenessSummary;
  improvementOverTime: ImprovementOverTimeSummary;
  attentionRequiredAreas: Array<
    GranularAnalyticsItem & { daysSinceLastPractice: number }
  >;
  subjectAnalytics: SubjectAnalyticsItem[];
  chapterAnalytics: GranularAnalyticsItem[];
  chapterHeatmap: ChapterMasteryHeatmapItem[];
  topicAnalytics: GranularAnalyticsItem[];
  microConceptAnalytics: GranularAnalyticsItem[];
  testTrends: TestTrendPoint[];
  subjectTrends: SubjectTrendRow[];
  subjectSeriesKeys: string[];
  recommendations: StudyRecommendation[];
  learningIntegration: LearningProgressIntegration;
}

export function classifyStrength(
  questionsAttempted: number,
  accuracyPercent: number
): AssessmentStrength {
  if (questionsAttempted < MIN_WEAK_ASSESSMENT_QUESTIONS) {
    return "insufficient_data";
  }
  if (accuracyPercent < WEAK_ACCURACY_THRESHOLD) {
    return "weak";
  }
  if (accuracyPercent >= STRONG_ACCURACY_THRESHOLD) {
    return "strong";
  }
  return "developing";
}

export interface ComputeAnalyticsInput {
  activePathway: PathwayRecord | null;
  levels: ProgramLevelRecord[];
  subjects: SubjectRecord[];
  chapters: ChapterRecord[];
  topics: TopicRecord[];
  lessons: LessonRecord[];
  attempts: ExamAttemptRecord[];
  answers: AttemptAnswerRecord[];
  questions: (Pick<
    QuestionRecord,
    "id" | "pathway_id" | "subject_id" | "chapter_id" | "topic_id"
  > & {
    micro_concept_id?: string | null;
    source?: string | null;
    source_year?: number | null;
    question_style?: string | null;
  })[];
  microConcepts?: { id: string; title: string; chapter_id: string }[];
  lessonProgress: StudentLessonProgressRecord[];
  revisionStats?: RevisionEffectivenessSummary;
  referenceNowMs?: number;
}

export function computeStudentAnalytics(
  input: ComputeAnalyticsInput
): StudentAnalyticsReport {
  const pathwayId = input.activePathway?.id ?? null;
  const pathwaySlug = input.activePathway?.slug ?? "cee-mecee-bl";

  const pathwayAttempts = pathwayId
    ? input.attempts.filter((a) => a.pathway_id === pathwayId)
    : input.attempts;

  const completedAttempts = [...pathwayAttempts]
    .filter((a) => a.status === "submitted" || a.status === "expired")
    .sort(
      (a, b) =>
        new Date(a.submitted_at ?? a.created_at).getTime() -
        new Date(b.submitted_at ?? b.created_at).getTime()
    );

  const completedAttemptIds = new Set(completedAttempts.map((a) => a.id));
  const completedAnswers = input.answers.filter((ans) =>
    completedAttemptIds.has(ans.attempt_id)
  );

  let correctAnswers = 0;
  let incorrectAnswers = 0;
  let unansweredQuestions = 0;
  let totalMarksObtained = 0;
  let totalMaxMarks = 0;
  let totalSeconds = 0;
  let sumScorePercent = 0;
  let bestScorePercent = 0;
  let bestScoreLabel = "—";

  for (const att of completedAttempts) {
    correctAnswers += att.correct_count;
    incorrectAnswers += att.incorrect_count;
    unansweredQuestions += att.unanswered_count;
    totalMarksObtained += Number(att.marks_obtained);
    totalMaxMarks += Number(att.max_marks);
    totalSeconds += att.time_taken_seconds;

    const pct =
      Number(att.max_marks) > 0
        ? (Number(att.marks_obtained) / Number(att.max_marks)) * 100
        : 0;
    sumScorePercent += pct;
    if (completedAttempts.length === 1 || pct > bestScorePercent) {
      bestScorePercent = pct;
      bestScoreLabel = `${att.marks_obtained}/${att.max_marks}`;
    }
  }

  const totalQuestionsAttempted = correctAnswers + incorrectAnswers;
  const totalQuestionsPresented =
    totalQuestionsAttempted + unansweredQuestions;
  const overallAccuracyPercent =
    totalQuestionsAttempted > 0
      ? Number(((correctAnswers / totalQuestionsAttempted) * 100).toFixed(1))
      : 0;

  const averageScorePercent =
    completedAttempts.length > 0
      ? Number((sumScorePercent / completedAttempts.length).toFixed(1))
      : 0;
  const averageMarksObtained =
    completedAttempts.length > 0
      ? Number((totalMarksObtained / completedAttempts.length).toFixed(2))
      : 0;
  const averageTimePerQuestionSeconds =
    totalQuestionsAttempted > 0
      ? Math.round(totalSeconds / totalQuestionsAttempted)
      : 0;

  const levelMap = new Map(input.levels.map((l) => [l.id, l]));
  const pathwaySubjects = pathwayId
    ? input.subjects.filter((s) => s.pathway_id === pathwayId)
    : input.subjects;
  const subjectMap = new Map(pathwaySubjects.map((s) => [s.id, s]));
  const chapterMap = new Map(input.chapters.map((c) => [c.id, c]));
  const topicMap = new Map(input.topics.map((t) => [t.id, t]));
  const microConceptMap = new Map(
    (input.microConcepts ?? []).map((mc) => [mc.id, mc])
  );
  const questionMap = new Map(input.questions.map((q) => [q.id, q]));
  const attemptMap = new Map(completedAttempts.map((a) => [a.id, a]));

  const subjectBuckets = new Map<
    string,
    {
      correct: number;
      incorrect: number;
      unanswered: number;
      marksSum: number;
      perAttemptChrono: Map<string, { correct: number; attempted: number }>;
    }
  >();

  for (const sub of pathwaySubjects) {
    subjectBuckets.set(sub.id, {
      correct: 0,
      incorrect: 0,
      unanswered: 0,
      marksSum: 0,
      perAttemptChrono: new Map(),
    });
  }

  const chapterBuckets = new Map<
    string,
    {
      subjectId: string;
      correct: number;
      incorrect: number;
      lastDate: string;
    }
  >();

  const topicBuckets = new Map<
    string,
    {
      subjectId: string;
      correct: number;
      incorrect: number;
      lastDate: string;
    }
  >();

  const microConceptBuckets = new Map<
    string,
    {
      subjectId: string;
      correct: number;
      incorrect: number;
      lastDate: string;
    }
  >();

  let grossPositiveMarks = 0;
  let marksLostToNegatives = 0;

  let pyqCorrect = 0;
  let pyqIncorrect = 0;
  let modelCorrect = 0;
  let modelIncorrect = 0;

  const isQuestionPyq = (q: ComputeAnalyticsInput["questions"][number]): boolean => {
    if (q.question_style === "pyq" || (typeof q.source_year === "number" && q.source_year > 1990)) {
      return true;
    }
    const src = (q.source ?? "").toLowerCase();
    return (
      src.includes("pyq") ||
      src.includes("iom") ||
      src.includes("pahs") ||
      src.includes("bpkihs") ||
      src.includes("cee 20")
    );
  };

  for (const ans of completedAnswers) {
    const awarded = Number(ans.marks_awarded ?? 0);
    if (awarded > 0) grossPositiveMarks += awarded;
    else if (awarded < 0) marksLostToNegatives += Math.abs(awarded);

    const q = questionMap.get(ans.question_id);
    const att = attemptMap.get(ans.attempt_id);
    if (!q || !att) continue;

    if (ans.selected_label !== null) {
      if (isQuestionPyq(q)) {
        if (ans.is_correct === true) pyqCorrect += 1;
        else if (ans.is_correct === false) pyqIncorrect += 1;
      } else {
        if (ans.is_correct === true) modelCorrect += 1;
        else if (ans.is_correct === false) modelIncorrect += 1;
      }
    }

    const attDate = att.submitted_at ?? att.created_at;
    const isAnswered = ans.selected_label !== null;
    const isRight = ans.is_correct === true;
    const isWrong = ans.is_correct === false;

    const subBucket = subjectBuckets.get(q.subject_id);
    if (subBucket) {
      if (isRight) subBucket.correct += 1;
      else if (isWrong) subBucket.incorrect += 1;
      else subBucket.unanswered += 1;

      subBucket.marksSum += Number(ans.marks_awarded);

      if (isAnswered) {
        const entry = subBucket.perAttemptChrono.get(att.id) ?? {
          correct: 0,
          attempted: 0,
        };
        entry.attempted += 1;
        if (isRight) entry.correct += 1;
        subBucket.perAttemptChrono.set(att.id, entry);
      }
    }

    if (q.chapter_id && isAnswered) {
      const chapBucket = chapterBuckets.get(q.chapter_id) ?? {
        subjectId: q.subject_id,
        correct: 0,
        incorrect: 0,
        lastDate: attDate,
      };
      if (isRight) chapBucket.correct += 1;
      else if (isWrong) chapBucket.incorrect += 1;
      if (new Date(attDate).getTime() > new Date(chapBucket.lastDate).getTime()) {
        chapBucket.lastDate = attDate;
      }
      chapterBuckets.set(q.chapter_id, chapBucket);
    }

    if (q.topic_id && isAnswered) {
      const topBucket = topicBuckets.get(q.topic_id) ?? {
        subjectId: q.subject_id,
        correct: 0,
        incorrect: 0,
        lastDate: attDate,
      };
      if (isRight) topBucket.correct += 1;
      else if (isWrong) topBucket.incorrect += 1;
      if (new Date(attDate).getTime() > new Date(topBucket.lastDate).getTime()) {
        topBucket.lastDate = attDate;
      }
      topicBuckets.set(q.topic_id, topBucket);
    }

    if (q.micro_concept_id && isAnswered) {
      const mcBucket = microConceptBuckets.get(q.micro_concept_id) ?? {
        subjectId: q.subject_id,
        correct: 0,
        incorrect: 0,
        lastDate: attDate,
      };
      if (isRight) mcBucket.correct += 1;
      else if (isWrong) mcBucket.incorrect += 1;
      if (new Date(attDate).getTime() > new Date(mcBucket.lastDate).getTime()) {
        mcBucket.lastDate = attDate;
      }
      microConceptBuckets.set(q.micro_concept_id, mcBucket);
    }
  }

  const subjectAnalytics: SubjectAnalyticsItem[] = pathwaySubjects.map((sub) => {
    const bucket = subjectBuckets.get(sub.id)!;
    const attempted = bucket.correct + bucket.incorrect;
    const accuracyPercent =
      attempted > 0
        ? Number(((bucket.correct / attempted) * 100).toFixed(1))
        : 0;
    const totalQ = attempted + bucket.unanswered;
    const avgMarks =
      totalQ > 0 ? Number((bucket.marksSum / totalQ).toFixed(2)) : 0;

    const orderedTestAccuracies = completedAttempts
      .map((att) => bucket.perAttemptChrono.get(att.id))
      .filter(
        (entry): entry is { correct: number; attempted: number } =>
          Boolean(entry && entry.attempted > 0)
      )
      .map((entry) => (entry.correct / entry.attempted) * 100);

    let improvementDelta: number | null = null;
    if (orderedTestAccuracies.length >= 2) {
      const first = orderedTestAccuracies[0];
      const latest = orderedTestAccuracies[orderedTestAccuracies.length - 1];
      improvementDelta = Number((latest - first).toFixed(1));
    }

    const levelTitle = sub.level_id
      ? levelMap.get(sub.level_id)?.title ?? null
      : null;

    return {
      subjectId: sub.id,
      subjectTitle: levelTitle ? `${levelTitle} • ${sub.title}` : sub.title,
      levelTitle,
      questionsAttempted: attempted,
      correctCount: bucket.correct,
      incorrectCount: bucket.incorrect,
      unansweredCount: bucket.unanswered,
      accuracyPercent,
      averageMarksPerQuestion: avgMarks,
      improvementDelta,
    };
  });

  const chapterAnalytics: GranularAnalyticsItem[] = Array.from(
    chapterBuckets.entries()
  )
    .map(([chapterId, b]) => {
      const chap = chapterMap.get(chapterId);
      const sub = subjectMap.get(b.subjectId);
      if (!chap) return null;
      const attempted = b.correct + b.incorrect;
      const accuracyPercent =
        attempted > 0
          ? Number(((b.correct / attempted) * 100).toFixed(1))
          : 0;

      return {
        id: chapterId,
        title: chap.title,
        subjectTitle: sub?.title ?? "Subject",
        pathwaySlug,
        questionsAttempted: attempted,
        correctCount: b.correct,
        incorrectCount: b.incorrect,
        accuracyPercent,
        lastPracticedAt: b.lastDate,
        strength: classifyStrength(attempted, accuracyPercent),
      };
    })
    .filter((item): item is GranularAnalyticsItem => item !== null)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent);

  const topicAnalytics: GranularAnalyticsItem[] = Array.from(
    topicBuckets.entries()
  )
    .map(([topicId, b]) => {
      const top = topicMap.get(topicId);
      const sub = subjectMap.get(b.subjectId);
      if (!top) return null;
      const attempted = b.correct + b.incorrect;
      const accuracyPercent =
        attempted > 0
          ? Number(((b.correct / attempted) * 100).toFixed(1))
          : 0;

      return {
        id: topicId,
        title: top.title,
        subjectTitle: sub?.title ?? "Subject",
        pathwaySlug,
        questionsAttempted: attempted,
        correctCount: b.correct,
        incorrectCount: b.incorrect,
        accuracyPercent,
        lastPracticedAt: b.lastDate,
        strength: classifyStrength(attempted, accuracyPercent),
      };
    })
    .filter((item): item is GranularAnalyticsItem => item !== null)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent);

  const microConceptAnalytics: GranularAnalyticsItem[] = Array.from(
    microConceptBuckets.entries()
  )
    .map(([mcId, b]) => {
      const mc = microConceptMap.get(mcId);
      const sub = subjectMap.get(b.subjectId);
      if (!mc) return null;
      const attempted = b.correct + b.incorrect;
      const accuracyPercent =
        attempted > 0
          ? Number(((b.correct / attempted) * 100).toFixed(1))
          : 0;

      return {
        id: mcId,
        title: mc.title,
        subjectTitle: sub?.title ?? "Subject",
        pathwaySlug,
        questionsAttempted: attempted,
        correctCount: b.correct,
        incorrectCount: b.incorrect,
        accuracyPercent,
        lastPracticedAt: b.lastDate,
        strength: classifyStrength(attempted, accuracyPercent),
      };
    })
    .filter((item): item is GranularAnalyticsItem => item !== null)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent);

  const testTrends: TestTrendPoint[] = completedAttempts.map((att, idx) => {
    const scorePercent =
      Number(att.max_marks) > 0
        ? Number(
            ((Number(att.marks_obtained) / Number(att.max_marks)) * 100).toFixed(
              1
            )
          )
        : 0;
    const dateStr = new Date(
      att.submitted_at ?? att.created_at
    ).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    return {
      attemptId: att.id,
      label: `Test ${idx + 1}`,
      dateLabel: dateStr,
      title: att.title,
      scorePercent,
      accuracyPercent: Number(att.accuracy_percent),
      marksObtained: Number(att.marks_obtained),
      maxMarks: Number(att.max_marks),
    };
  });

  const activeSubjectItems = subjectAnalytics.filter(
    (s) => s.questionsAttempted > 0
  );
  const subjectSeriesKeys = activeSubjectItems.map((s) => s.subjectTitle);

  const subjectTrends: SubjectTrendRow[] = completedAttempts.map((att, idx) => {
    const row: SubjectTrendRow = {
      label: `Test ${idx + 1}`,
      dateLabel: new Date(
        att.submitted_at ?? att.created_at
      ).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };

    for (const subItem of activeSubjectItems) {
      const bucket = subjectBuckets.get(subItem.subjectId);
      const entry = bucket?.perAttemptChrono.get(att.id);
      if (entry && entry.attempted > 0) {
        row[subItem.subjectTitle] = Number(
          ((entry.correct / entry.attempted) * 100).toFixed(1)
        );
      }
    }

    return row;
  });

  const recommendations: StudyRecommendation[] = [];

  if (completedAttempts.length === 0 || totalQuestionsAttempted < 5) {
    recommendations.push({
      id: "more-practice",
      category: "more_practice",
      title: "Build a baseline with more MCQ practice",
      message:
        totalQuestionsAttempted === 0
          ? "Complete your first practice session or mock test to unlock subject and weak-topic insights."
          : `You have answered ${totalQuestionsAttempted} questions so far. Attempt at least 5–10 questions across chapters before drawing conclusions about strengths.`,
      actionHref: "/dashboard/practice",
      actionLabel: "Start Practice Session",
    });
  }

  for (const sub of subjectAnalytics) {
    if (
      sub.questionsAttempted >= MIN_WEAK_ASSESSMENT_QUESTIONS &&
      sub.accuracyPercent < WEAK_ACCURACY_THRESHOLD
    ) {
      recommendations.push({
        id: `weak-sub-${sub.subjectId}`,
        category: "weak_subject",
        title: `Focus on ${sub.subjectTitle}`,
        message: `Your accuracy in ${sub.subjectTitle} is ${sub.accuracyPercent}% across ${sub.questionsAttempted} answered questions. Review core lessons and practice targeted chapter MCQs.`,
        actionHref: `/pathways/${pathwaySlug}/subjects/${sub.subjectId}`,
        actionLabel: `Review ${sub.subjectTitle}`,
      });
    } else if (
      sub.questionsAttempted >= MIN_WEAK_ASSESSMENT_QUESTIONS &&
      sub.accuracyPercent >= 80
    ) {
      recommendations.push({
        id: `strong-sub-${sub.subjectId}`,
        category: "mastery_revision",
        title: `Maintain mastery in ${sub.subjectTitle}`,
        message: `You achieved ${sub.accuracyPercent}% accuracy in ${sub.subjectTitle}. Keep your edge with timed mixed-subject mock tests and quick formula revision.`,
        actionHref: "/dashboard/practice",
        actionLabel: "Take Mixed Practice",
      });
    }
  }

  for (const top of topicAnalytics) {
    if (top.strength === "weak") {
      recommendations.push({
        id: `weak-top-${top.id}`,
        category: "weak_topic",
        title: `Revisit topic: ${top.title}`,
        message: `Accuracy in "${top.title}" (${top.subjectTitle}) is ${top.accuracyPercent}% across ${top.questionsAttempted} questions. Re-read the lesson notes and retry this topic.`,
        actionHref: `/pathways/${pathwaySlug}/topics/${top.id}`,
        actionLabel: "Open Topic Lessons",
      });
    }
  }

  for (const mc of microConceptAnalytics) {
    if (mc.strength === "weak") {
      recommendations.push({
        id: `weak-mc-${mc.id}`,
        category: "weak_topic",
        title: `Drill micro-concept: ${mc.title}`,
        message: `Accuracy in "${mc.title}" (${mc.subjectTitle}) is ${mc.accuracyPercent}% (${mc.correctCount}/${mc.questionsAttempted}). Run a focused micro-concept drill.`,
        actionHref: `/dashboard/practice?preset=micro_concept&microConceptId=${mc.id}`,
        actionLabel: "Practice Micro-Concept",
      });
    }
  }

  const pathwaySubjectIds = new Set(pathwaySubjects.map((s) => s.id));
  const pathwayChapters = input.chapters.filter((c) =>
    pathwaySubjectIds.has(c.subject_id)
  );
  const pathwayChapterIds = new Set(pathwayChapters.map((c) => c.id));
  const pathwayTopics = input.topics.filter((t) =>
    pathwayChapterIds.has(t.chapter_id)
  );
  const pathwayTopicIds = new Set(pathwayTopics.map((t) => t.id));
  const pathwayLessons = input.lessons.filter((l) =>
    pathwayTopicIds.has(l.topic_id)
  );
  const pathwayLessonIds = new Set(pathwayLessons.map((l) => l.id));

  const chapterHeatmap: ChapterMasteryHeatmapItem[] = pathwayChapters.map((chap) => {
    const sub = subjectMap.get(chap.subject_id);
    const bucket = chapterBuckets.get(chap.id);
    const correctCount = bucket?.correct ?? 0;
    const incorrectCount = bucket?.incorrect ?? 0;
    const questionsAttempted = correctCount + incorrectCount;
    const accuracyPercent =
      questionsAttempted > 0
        ? Number(((correctCount / questionsAttempted) * 100).toFixed(1))
        : 0;
    return {
      chapterId: chap.id,
      chapterSlug: chap.slug,
      chapterTitle: chap.title,
      subjectId: chap.subject_id,
      subjectTitle: sub?.title ?? "Subject",
      mecSection: chap.mec_section ?? null,
      mecWeight: Number(chap.mec_question_weight ?? 0),
      questionsAttempted,
      correctCount,
      incorrectCount,
      accuracyPercent,
      tier: classifyChapterMasteryTier(questionsAttempted, accuracyPercent),
      lastPracticedAt: bucket?.lastDate ?? null,
    };
  });

  const pathwayLessonProgress = input.lessonProgress.filter((lp) =>
    pathwayLessonIds.has(lp.lesson_id)
  );
  const completedLessonIdSet = new Set(
    pathwayLessonProgress
      .filter((lp) => lp.status === "completed")
      .map((lp) => lp.lesson_id)
  );

  const totalPublishedLessons = pathwayLessons.length;
  const lessonsCompleted = completedLessonIdSet.size;
  const lessonsRemaining = Math.max(0, totalPublishedLessons - lessonsCompleted);
  const pathwayProgressPercent =
    totalPublishedLessons > 0
      ? Math.round((lessonsCompleted / totalPublishedLessons) * 100)
      : 0;

  let chaptersCompleted = 0;
  for (const chap of pathwayChapters) {
    const chapTopicIds = new Set(
      pathwayTopics.filter((t) => t.chapter_id === chap.id).map((t) => t.id)
    );
    const chapLessons = pathwayLessons.filter((l) =>
      chapTopicIds.has(l.topic_id)
    );
    if (
      chapLessons.length > 0 &&
      chapLessons.every((l) => completedLessonIdSet.has(l.id))
    ) {
      chaptersCompleted += 1;
    }
  }

  const lessonMap = new Map(pathwayLessons.map((l) => [l.id, l]));
  const recentActivity = [...pathwayLessonProgress]
    .sort(
      (a, b) =>
        new Date(b.last_accessed_at).getTime() -
        new Date(a.last_accessed_at).getTime()
    )
    .slice(0, 5)
    .map((lp) => ({
      lessonId: lp.lesson_id,
      lessonTitle: lessonMap.get(lp.lesson_id)?.title ?? "Lesson",
      subjectTitle: subjectMap.get(lp.subject_id)?.title ?? "Subject",
      status: lp.status,
      lastAccessedAt: lp.last_accessed_at,
    }));

  const pyqAttempted = pyqCorrect + pyqIncorrect;
  const modelAttempted = modelCorrect + modelIncorrect;

  // Improvement over time: compare real first half vs recent half when >= 2 tests exist
  let improvementOverTime: ImprovementOverTimeSummary = {
    completedTestsCount: completedAttempts.length,
    firstHalfAvgScorePercent: null,
    secondHalfAvgScorePercent: null,
    deltaPercent: null,
  };
  if (completedAttempts.length >= 2) {
    const pcts = completedAttempts.map((a) =>
      Number(a.max_marks) > 0
        ? (Number(a.marks_obtained) / Number(a.max_marks)) * 100
        : 0
    );
    const mid = Math.floor(pcts.length / 2);
    const firstSlice = pcts.slice(0, Math.max(1, mid));
    const secondSlice = pcts.slice(Math.max(1, mid));
    const firstAvg =
      firstSlice.reduce((s, v) => s + v, 0) / Math.max(1, firstSlice.length);
    const secondAvg =
      secondSlice.reduce((s, v) => s + v, 0) / Math.max(1, secondSlice.length);
    improvementOverTime = {
      completedTestsCount: completedAttempts.length,
      firstHalfAvgScorePercent: Number(firstAvg.toFixed(1)),
      secondHalfAvgScorePercent: Number(secondAvg.toFixed(1)),
      deltaPercent: Number((secondAvg - firstAvg).toFixed(1)),
    };
  }

  // Attention Required: topics/chapters not practiced in >= 10 days relative to referenceNowMs
  const refMs =
    input.referenceNowMs ??
    (completedAttempts.length > 0
      ? new Date(
          completedAttempts[completedAttempts.length - 1].submitted_at ??
            completedAttempts[completedAttempts.length - 1].created_at
        ).getTime()
      : 0);

  const attentionRequiredAreas =
    refMs > 0
      ? [...topicAnalytics, ...chapterAnalytics]
          .map((item) => {
            const daysSinceLastPractice = Math.floor(
              (refMs - new Date(item.lastPracticedAt).getTime()) / 86400000
            );
            return { ...item, daysSinceLastPractice };
          })
          .filter((item) => item.daysSinceLastPractice >= 10)
          .sort((a, b) => b.daysSinceLastPractice - a.daysSinceLastPractice)
          .slice(0, 6)
      : [];

  return {
    pathway: input.activePathway,
    overview: {
      totalTestsAttempted: pathwayAttempts.length,
      totalTestsCompleted: completedAttempts.length,
      totalQuestionsAttempted,
      totalQuestionsPresented,
      correctAnswers,
      incorrectAnswers,
      unansweredQuestions,
      overallAccuracyPercent,
      totalMarksObtained: Number(totalMarksObtained.toFixed(2)),
      totalMaxMarks: Number(totalMaxMarks.toFixed(2)),
      averageScorePercent,
      averageMarksObtained,
      bestScorePercent: Number(bestScorePercent.toFixed(1)),
      bestScoreLabel,
      averageTimePerQuestionSeconds,
    },
    sourceBreakdown: {
      pyq: {
        attempted: pyqAttempted,
        correct: pyqCorrect,
        incorrect: pyqIncorrect,
        accuracyPercent:
          pyqAttempted > 0
            ? Number(((pyqCorrect / pyqAttempted) * 100).toFixed(1))
            : 0,
      },
      model: {
        attempted: modelAttempted,
        correct: modelCorrect,
        incorrect: modelIncorrect,
        accuracyPercent:
          modelAttempted > 0
            ? Number(((modelCorrect / modelAttempted) * 100).toFixed(1))
            : 0,
      },
    },
    negativeMarking: {
      grossPositiveMarks: Number(grossPositiveMarks.toFixed(2)),
      marksLostToNegatives: Number(marksLostToNegatives.toFixed(2)),
      netMarksObtained: Number(totalMarksObtained.toFixed(2)),
      avgLossPerCompletedTest:
        completedAttempts.length > 0
          ? Number((marksLostToNegatives / completedAttempts.length).toFixed(2))
          : 0,
    },
    revisionEffectiveness: input.revisionStats ?? {
      reviewsCount: 0,
      recallAccuracyPercent: null,
      masteredCount: 0,
    },
    improvementOverTime,
    attentionRequiredAreas,
    subjectAnalytics,
    chapterAnalytics,
    chapterHeatmap,
    topicAnalytics,
    microConceptAnalytics,
    testTrends,
    subjectTrends,
    subjectSeriesKeys,
    recommendations: recommendations.slice(0, 6),
    learningIntegration: {
      lessonsCompleted,
      lessonsRemaining,
      totalPublishedLessons,
      pathwayProgressPercent,
      chaptersCompleted,
      totalPublishedChapters: pathwayChapters.length,
      recentActivity,
    },
  };
}
