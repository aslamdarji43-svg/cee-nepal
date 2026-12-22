import { createServerSupabaseClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/paginate";
import type {
  AttemptAnswerRecord,
  ExamAttemptRecord,
  ExamRecord,
  PathwayRecord,
  QuestionRecord,
  StudentLessonProgressRecord,
  SubjectRecord,
} from "@/types/database";

export interface AdminPlatformAnalytics {
  totalStudents: number;
  activeStudentsLast7Days: number;
  activeStudentsLast30Days: number;
  totalAttempts: number;
  completedAttempts: number;
  averageScorePercent: number;
  mostAttemptedExams: {
    examId: string;
    title: string;
    attemptsCount: number;
    averageScorePercent: number;
  }[];
  mostAttemptedSubjects: {
    subjectId: string;
    title: string;
    pathwayTitle: string;
    questionsAnswered: number;
    averageAccuracyPercent: number;
  }[];
}

/**
 * Computes strictly aggregated, privacy-safe platform analytics for admins.
 * Does not return individual student identities or emails.
 */
export async function loadAdminPlatformAnalytics(): Promise<AdminPlatformAnalytics> {
  const empty: AdminPlatformAnalytics = {
    totalStudents: 0,
    activeStudentsLast7Days: 0,
    activeStudentsLast30Days: 0,
    totalAttempts: 0,
    completedAttempts: 0,
    averageScorePercent: 0,
    mostAttemptedExams: [],
    mostAttemptedSubjects: [],
  };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return empty;

  const now = Date.now();
  const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const [
    studentCountRes,
    attemptsRes,
    examsRes,
    subjectsRes,
    pathwaysRes,
    lessonProgressRes,
    answersRes,
    questionsRes,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "student"),
    supabase.from("exam_attempts").select("*"),
    supabase.from("exams").select("id, title"),
    supabase.from("subjects").select("id, pathway_id, title"),
    supabase.from("pathways").select("id, short_title"),
    supabase
      .from("student_lesson_progress")
      .select("user_id, last_accessed_at"),
    supabase
      .from("attempt_answers")
      .select("question_id, selected_label, is_correct")
      .not("selected_label", "is", null),
    fetchAllRows<Pick<QuestionRecord, "id" | "subject_id">>((from, to) =>
      supabase
        .from("questions")
        .select("id, subject_id")
        .order("id", { ascending: true })
        .range(from, to)
    ),
  ]);

  const attempts = !attemptsRes.error
    ? ((attemptsRes.data ?? []) as ExamAttemptRecord[])
    : [];
  const lessonProgress = !lessonProgressRes.error
    ? ((lessonProgressRes.data ?? []) as Pick<
        StudentLessonProgressRecord,
        "user_id" | "last_accessed_at"
      >[])
    : [];

  const active7Set = new Set<string>();
  const active30Set = new Set<string>();

  for (const att of attempts) {
    const ts = new Date(att.created_at).getTime();
    if (ts >= thirtyDaysAgo) active30Set.add(att.user_id);
    if (ts >= sevenDaysAgo) active7Set.add(att.user_id);
  }
  for (const lp of lessonProgress) {
    const ts = new Date(lp.last_accessed_at).getTime();
    if (ts >= thirtyDaysAgo) active30Set.add(lp.user_id);
    if (ts >= sevenDaysAgo) active7Set.add(lp.user_id);
  }

  const finalized = attempts.filter(
    (a) => a.status === "submitted" || a.status === "expired"
  );
  const avgScorePercent =
    finalized.length > 0
      ? Number(
          (
            finalized.reduce((sum, a) => {
              const pct =
                Number(a.max_marks) > 0
                  ? (Number(a.marks_obtained) / Number(a.max_marks)) * 100
                  : 0;
              return sum + pct;
            }, 0) / finalized.length
          ).toFixed(1)
        )
      : 0;

  // Most attempted examinations
  const examTitleMap = new Map(
    ((examsRes.data ?? []) as Pick<ExamRecord, "id" | "title">[]).map((e) => [
      e.id,
      e.title,
    ])
  );
  const examAgg = new Map<
    string,
    { title: string; count: number; pctSum: number; finalizedCount: number }
  >();

  for (const att of attempts) {
    if (!att.exam_id) continue;
    const title = examTitleMap.get(att.exam_id) ?? att.title;
    const bucket = examAgg.get(att.exam_id) ?? {
      title,
      count: 0,
      pctSum: 0,
      finalizedCount: 0,
    };
    bucket.count += 1;
    if (att.status !== "in_progress" && Number(att.max_marks) > 0) {
      bucket.finalizedCount += 1;
      bucket.pctSum += (Number(att.marks_obtained) / Number(att.max_marks)) * 100;
    }
    examAgg.set(att.exam_id, bucket);
  }

  const mostAttemptedExams = Array.from(examAgg.entries())
    .map(([examId, b]) => ({
      examId,
      title: b.title,
      attemptsCount: b.count,
      averageScorePercent:
        b.finalizedCount > 0
          ? Number((b.pctSum / b.finalizedCount).toFixed(1))
          : 0,
    }))
    .sort((a, b) => b.attemptsCount - a.attemptsCount)
    .slice(0, 6);

  // Most attempted subjects
  const pathwayMap = new Map(
    ((pathwaysRes.data ?? []) as Pick<PathwayRecord, "id" | "short_title">[]).map(
      (p) => [p.id, p.short_title]
    )
  );
  const subjectMap = new Map(
    ((subjectsRes.data ?? []) as Pick<SubjectRecord, "id" | "pathway_id" | "title">[]).map(
      (s) => [s.id, s]
    )
  );
  const questionSubjectMap = new Map(
    ((questionsRes.data ?? []) as Pick<QuestionRecord, "id" | "subject_id">[]).map(
      (q) => [q.id, q.subject_id]
    )
  );

  const subjectAgg = new Map<string, { answered: number; correct: number }>();
  for (const ans of (answersRes.data ?? []) as Pick<
    AttemptAnswerRecord,
    "question_id" | "selected_label" | "is_correct"
  >[]) {
    const subId = questionSubjectMap.get(ans.question_id);
    if (!subId) continue;
    const bucket = subjectAgg.get(subId) ?? { answered: 0, correct: 0 };
    bucket.answered += 1;
    if (ans.is_correct === true) bucket.correct += 1;
    subjectAgg.set(subId, bucket);
  }

  const mostAttemptedSubjects = Array.from(subjectAgg.entries())
    .map(([subjectId, b]) => {
      const sub = subjectMap.get(subjectId);
      return {
        subjectId,
        title: sub?.title ?? "Subject",
        pathwayTitle: sub ? pathwayMap.get(sub.pathway_id) ?? "" : "",
        questionsAnswered: b.answered,
        averageAccuracyPercent:
          b.answered > 0
            ? Number(((b.correct / b.answered) * 100).toFixed(1))
            : 0,
      };
    })
    .sort((a, b) => b.questionsAnswered - a.questionsAnswered)
    .slice(0, 8);

  return {
    totalStudents: studentCountRes.count ?? 0,
    activeStudentsLast7Days: active7Set.size,
    activeStudentsLast30Days: active30Set.size,
    totalAttempts: attempts.length,
    completedAttempts: finalized.length,
    averageScorePercent: avgScorePercent,
    mostAttemptedExams,
    mostAttemptedSubjects,
  };
}
