export interface WeeklySubjectSummary {
  subjectId: string;
  subjectTitle: string;
  mcqsAttempted: number;
  correctCount: number;
  accuracyPercent: number;
}

export interface WeeklyChapterSummary {
  chapterId: string;
  chapterSlug: string;
  chapterTitle: string;
  subjectTitle: string;
  mcqsAttempted: number;
  accuracyPercent: number;
}

export interface WeeklyPerformanceReport {
  weekOffset: number;
  weekStartNpt: string;
  weekEndNpt: string;
  pathwaySlug: string;
  pathwayTitle: string;
  studyMinutes: number;
  targetWeeklyMinutes: number;
  studyTargetPercent: number;
  lessonsCompletedCount: number;
  chaptersCompletedThisWeekCount: number;
  mcqsAttempted: number;
  pyqsAttempted: number;
  targetWeeklyMcqs: number;
  mcqTargetPercent: number;
  practiceAccuracyPercent: number;
  mockTestsCompleted: number;
  mockAveragePercent: number | null;
  negativeMarksLost: number;
  revisionsCompleted: number;
  revisionRecallAccuracyPercent: number | null;
  strongestSubjects: WeeklySubjectSummary[];
  weakestChapters: WeeklyChapterSummary[];
  honestSummary: string;
  nextWeekPriorities: string[];
}

function toNptDateStr(date: Date): string {
  const nptMs = date.getTime() + (5 * 60 + 45) * 60 * 1000;
  return new Date(nptMs).toISOString().slice(0, 10);
}

export function addDaysNpt(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, (d || 1) + days))
    .toISOString()
    .slice(0, 10);
}

export function getNptWeekWindow(todayNpt: string, weekOffset = 0): {
  weekStartNpt: string;
  weekEndNpt: string;
} {
  const [y, m, d] = todayNpt.split("-").map(Number);
  const utc = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  const day = utc.getUTCDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const currentMon = new Date(utc.getTime() + diffToMon * 86400000)
    .toISOString()
    .slice(0, 10);
  const targetMon = addDaysNpt(currentMon, weekOffset * 7);
  return {
    weekStartNpt: targetMon,
    weekEndNpt: addDaysNpt(targetMon, 6),
  };
}

/**
 * Pure deterministic Weekly Performance Report builder (Node test runner compatible).
 */
export function buildWeeklyPerformanceReport(params: {
  weekOffset: number;
  weekStartNpt: string;
  weekEndNpt: string;
  pathwaySlug: string;
  pathwayTitle: string;
  targetWeeklyHours: number;
  dailyMcqTarget: number;
  activeStudyDaysCount: number;
  sessions: Array<{ npt_date: string; duration_minutes: number }>;
  lessonProgress: Array<{
    lesson_id: string;
    status: string;
    completed_at: string | null;
  }>;
  lessons: Array<{ id: string; topic_id: string }>;
  topics: Array<{ id: string; chapter_id: string }>;
  chapters: Array<{ id: string; slug: string; title: string; subject_id: string }>;
  subjects: Array<{ id: string; title: string }>;
  attempts: Array<{
    id: string;
    attempt_mode: string;
    status: string;
    marks_obtained: number;
    max_marks: number;
    submitted_at: string | null;
    created_at: string;
  }>;
  answers: Array<{
    attempt_id: string;
    question_id: string;
    selected_label: string | null;
    is_correct: boolean | null;
    marks_awarded: number;
  }>;
  questions: Array<{
    id: string;
    subject_id: string;
    chapter_id: string | null;
    source: string | null;
    source_year: number | null;
    question_style: string | null;
  }>;
  revisionLogs: Array<{ npt_date: string; recall_correct: boolean }>;
}): WeeklyPerformanceReport {
  const {
    weekOffset,
    weekStartNpt,
    weekEndNpt,
    pathwaySlug,
    pathwayTitle,
    targetWeeklyHours,
    dailyMcqTarget,
    activeStudyDaysCount,
    sessions,
    lessonProgress,
    lessons,
    topics,
    chapters,
    subjects,
    attempts,
    answers,
    questions,
    revisionLogs,
  } = params;

  const studyMinutes = sessions
    .filter((s) => s.npt_date >= weekStartNpt && s.npt_date <= weekEndNpt)
    .reduce((sum, s) => sum + Number(s.duration_minutes ?? 0), 0);
  const targetWeeklyMinutes = Math.max(60, Math.round(targetWeeklyHours * 60));
  const studyTargetPercent = Math.min(
    100,
    Math.round((studyMinutes / targetWeeklyMinutes) * 100)
  );

  const completedInWeekLessonIds = new Set<string>();
  const allCompletedLessonIds = new Set<string>();
  for (const lp of lessonProgress) {
    if (lp.status === "completed") {
      allCompletedLessonIds.add(lp.lesson_id);
      if (lp.completed_at) {
        const dStr = toNptDateStr(new Date(lp.completed_at));
        if (dStr >= weekStartNpt && dStr <= weekEndNpt) {
          completedInWeekLessonIds.add(lp.lesson_id);
        }
      }
    }
  }

  const topicMap = new Map(topics.map((t) => [t.id, t]));
  const lessonsByChapter = new Map<string, string[]>();
  for (const l of lessons) {
    const chId = topicMap.get(l.topic_id)?.chapter_id;
    if (!chId) continue;
    const arr = lessonsByChapter.get(chId) ?? [];
    arr.push(l.id);
    lessonsByChapter.set(chId, arr);
  }

  let chaptersCompletedThisWeekCount = 0;
  for (const ch of chapters) {
    const lIds = lessonsByChapter.get(ch.id) ?? [];
    if (
      lIds.length > 0 &&
      lIds.every((id) => allCompletedLessonIds.has(id)) &&
      lIds.some((id) => completedInWeekLessonIds.has(id))
    ) {
      chaptersCompletedThisWeekCount += 1;
    }
  }

  const weekAttempts = attempts.filter((a) => {
    if (a.status !== "submitted" && a.status !== "expired") return false;
    const dStr = toNptDateStr(new Date(a.submitted_at ?? a.created_at));
    return dStr >= weekStartNpt && dStr <= weekEndNpt;
  });
  const weekAttemptIds = new Set(weekAttempts.map((a) => a.id));
  const weekAnswers = answers.filter((ans) => weekAttemptIds.has(ans.attempt_id));

  const qMap = new Map(questions.map((q) => [q.id, q]));
  const subTitleMap = new Map(subjects.map((s) => [s.id, s.title]));
  const chapMap = new Map(chapters.map((c) => [c.id, c]));

  let mcqsAttempted = 0;
  let mcqsCorrect = 0;
  let pyqsAttempted = 0;
  let negativeMarksLost = 0;

  const subAgg = new Map<string, { attempted: number; correct: number }>();
  const chapAgg = new Map<
    string,
    { subjectTitle: string; attempted: number; correct: number }
  >();

  for (const ans of weekAnswers) {
    const awarded = Number(ans.marks_awarded ?? 0);
    if (awarded < 0) negativeMarksLost += Math.abs(awarded);
    if (ans.selected_label === null) continue;

    mcqsAttempted += 1;
    const isRight = ans.is_correct === true;
    if (isRight) mcqsCorrect += 1;

    const q = qMap.get(ans.question_id);
    if (!q) continue;

    const isPyq =
      q.question_style === "pyq" ||
      (typeof q.source_year === "number" && q.source_year > 1990) ||
      (q.source ?? "").toLowerCase().includes("pyq");
    if (isPyq) pyqsAttempted += 1;

    const sb = subAgg.get(q.subject_id) ?? { attempted: 0, correct: 0 };
    sb.attempted += 1;
    if (isRight) sb.correct += 1;
    subAgg.set(q.subject_id, sb);

    if (q.chapter_id) {
      const ch = chapMap.get(q.chapter_id);
      if (ch) {
        const cb = chapAgg.get(ch.id) ?? {
          subjectTitle: subTitleMap.get(ch.subject_id) ?? "Subject",
          attempted: 0,
          correct: 0,
        };
        cb.attempted += 1;
        if (isRight) cb.correct += 1;
        chapAgg.set(ch.id, cb);
      }
    }
  }

  const targetWeeklyMcqs = Math.max(
    10,
    dailyMcqTarget * Math.max(1, activeStudyDaysCount)
  );
  const mcqTargetPercent = Math.min(
    100,
    Math.round((mcqsAttempted / targetWeeklyMcqs) * 100)
  );
  const practiceAccuracyPercent =
    mcqsAttempted > 0
      ? Number(((mcqsCorrect / mcqsAttempted) * 100).toFixed(1))
      : 0;

  const mockAttempts = weekAttempts.filter(
    (a) =>
      a.attempt_mode === "cee_simulator" ||
      a.attempt_mode === "configured_exam"
  );
  const mockAveragePercent =
    mockAttempts.length > 0
      ? Number(
          (
            mockAttempts.reduce(
              (s, a) =>
                s +
                (Number(a.max_marks) > 0
                  ? (Number(a.marks_obtained) / Number(a.max_marks)) * 100
                  : 0),
              0
            ) / mockAttempts.length
          ).toFixed(1)
        )
      : null;

  const weekRevLogs = revisionLogs.filter(
    (l) => l.npt_date >= weekStartNpt && l.npt_date <= weekEndNpt
  );
  const revisionsCompleted = weekRevLogs.length;
  const revisionRecallAccuracyPercent =
    revisionsCompleted > 0
      ? Number(
          (
            (weekRevLogs.filter((r) => r.recall_correct).length /
              revisionsCompleted) *
            100
          ).toFixed(1)
        )
      : null;

  const strongestSubjects: WeeklySubjectSummary[] = Array.from(subAgg.entries())
    .map(([subjectId, v]) => ({
      subjectId,
      subjectTitle: subTitleMap.get(subjectId) ?? "Subject",
      mcqsAttempted: v.attempted,
      correctCount: v.correct,
      accuracyPercent: Number(((v.correct / Math.max(1, v.attempted)) * 100).toFixed(1)),
    }))
    .filter((s) => s.mcqsAttempted >= 3)
    .sort((a, b) => b.accuracyPercent - a.accuracyPercent)
    .slice(0, 3);

  const weakestChapters: WeeklyChapterSummary[] = Array.from(chapAgg.entries())
    .map(([chapterId, v]) => {
      const ch = chapMap.get(chapterId)!;
      return {
        chapterId,
        chapterSlug: ch.slug,
        chapterTitle: ch.title,
        subjectTitle: v.subjectTitle,
        mcqsAttempted: v.attempted,
        accuracyPercent: Number(
          ((v.correct / Math.max(1, v.attempted)) * 100).toFixed(1)
        ),
      };
    })
    .filter((c) => c.mcqsAttempted >= 2 && c.accuracyPercent < 75)
    .sort((a, b) => a.accuracyPercent - b.accuracyPercent)
    .slice(0, 5);

  let honestSummary = "";
  if (studyMinutes === 0 && mcqsAttempted === 0 && completedInWeekLessonIds.size === 0) {
    honestSummary =
      "No study sessions, lessons, or MCQ attempts were recorded in this week yet. Start with one small chapter lesson and a 15-question practice set to establish momentum.";
  } else if (studyTargetPercent >= 80 && mcqTargetPercent >= 80 && practiceAccuracyPercent >= 70) {
    honestSummary = `Strong week: you hit ${studyTargetPercent}% of your study hours target and solved ${mcqsAttempted} MCQs at ${practiceAccuracyPercent}% accuracy. Keep guarding negative marks.`;
  } else if (mcqsAttempted > 0 && practiceAccuracyPercent < 55) {
    honestSummary = `You practiced ${mcqsAttempted} MCQs this week, but accuracy (${practiceAccuracyPercent}%) dropped below 55% and negative marking cost ${negativeMarksLost.toFixed(2)} marks. Slow down on unfamiliar stems and review lessons before retesting.`;
  } else {
    honestSummary = `Steady effort (${Math.round((studyMinutes / 60) * 10) / 10}h studied, ${mcqsAttempted} MCQs, ${revisionsCompleted} revisions). Closing the gap to your ${targetWeeklyHours}h / ${targetWeeklyMcqs}-MCQ target requires tighter daily consistency.`;
  }

  const nextWeekPriorities: string[] = [];
  if (weakestChapters[0]) {
    nextWeekPriorities.push(
      `Re-study "${weakestChapters[0].chapterTitle}" (${weakestChapters[0].accuracyPercent}% this week) and clear its Mistake Notebook entries.`
    );
  }
  if (pyqsAttempted < 20) {
    nextWeekPriorities.push(
      "Solve at least 30 verified Past Year Questions (PYQs) to calibrate exam wording and speed."
    );
  }
  if (revisionsCompleted < 5) {
    nextWeekPriorities.push(
      "Clear your D1–D30 Smart Revision queue daily before starting new chapters."
    );
  }
  if (mockAttempts.length === 0) {
    nextWeekPriorities.push(
      "Schedule one timed 100-Q or 200-Q CEE Simulator test this weekend to benchmark exam stamina."
    );
  }

  return {
    weekOffset,
    weekStartNpt,
    weekEndNpt,
    pathwaySlug,
    pathwayTitle,
    studyMinutes,
    targetWeeklyMinutes,
    studyTargetPercent,
    lessonsCompletedCount: completedInWeekLessonIds.size,
    chaptersCompletedThisWeekCount,
    mcqsAttempted,
    pyqsAttempted,
    targetWeeklyMcqs,
    mcqTargetPercent,
    practiceAccuracyPercent,
    mockTestsCompleted: mockAttempts.length,
    mockAveragePercent,
    negativeMarksLost: Number(negativeMarksLost.toFixed(2)),
    revisionsCompleted,
    revisionRecallAccuracyPercent,
    strongestSubjects,
    weakestChapters,
    honestSummary,
    nextWeekPriorities: nextWeekPriorities.slice(0, 4),
  };
}
