import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  QotdManager,
  type AdminQotdRow,
  type SourceQuestionSnippet,
} from "@/components/admin/QotdManager";
import type { DailyQuestionRecord, OptionLabel, QuestionDifficulty } from "@/types/database";

export default async function AdminQotdPage() {
  await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return null;
  }

  const [pathwaysRes, subjectsRes, dqsRes, solsRes, subsRes, bankRes] =
    await Promise.all([
      supabase
        .from("pathways")
        .select("id, slug, short_title")
        .order("display_order", { ascending: true }),
      supabase
        .from("subjects")
        .select("id, pathway_id, name")
        .order("display_order", { ascending: true }),
      supabase
        .from("daily_questions")
        .select("*")
        .order("scheduled_date", { ascending: false })
        .limit(50),
      supabase
        .from("daily_question_solutions")
        .select("daily_question_id, correct_label, explanation"),
      supabase
        .from("qotd_submissions")
        .select("daily_question_id, is_correct"),
      supabase
        .from("questions")
        .select("id, pathway_id, subject_id, question_text, difficulty, image_url, question_options(option_label, option_text), question_solutions(correct_label, explanation)")
        .eq("is_published", true)
        .eq("is_archived", false)
        .order("created_at", { ascending: false })
        .limit(60),
    ]);

  const pathways = (pathwaysRes.data ?? []) as {
    id: string;
    slug: string;
    short_title: string;
  }[];
  const pathwayMap = new Map(pathways.map((p) => [p.id, p.short_title]));

  const solMap = new Map<string, { correct_label: OptionLabel; explanation: string }>();
  for (const s of (solsRes.data ?? []) as {
    daily_question_id: string;
    correct_label: OptionLabel;
    explanation: string;
  }[]) {
    solMap.set(s.daily_question_id, s);
  }

  const countsMap = new Map<string, { total: number; correct: number }>();
  for (const sub of (subsRes.data ?? []) as {
    daily_question_id: string;
    is_correct: boolean;
  }[]) {
    const prev = countsMap.get(sub.daily_question_id) ?? { total: 0, correct: 0 };
    prev.total += 1;
    if (sub.is_correct) prev.correct += 1;
    countsMap.set(sub.daily_question_id, prev);
  }

  const scheduledRows: AdminQotdRow[] = (
    (dqsRes.data ?? []) as DailyQuestionRecord[]
  ).map((dq) => {
    const sol = solMap.get(dq.id);
    const cnt = countsMap.get(dq.id) ?? { total: 0, correct: 0 };
    return {
      ...dq,
      correct_label: sol?.correct_label ?? "A",
      explanation: sol?.explanation ?? "",
      pathway_label: pathwayMap.get(dq.pathway_id) ?? "Pathway",
      submission_count: cnt.total,
      correct_count: cnt.correct,
    };
  });

  const bankQuestions: SourceQuestionSnippet[] = (
    (bankRes.data ?? []) as {
      id: string;
      pathway_id: string;
      subject_id: string;
      question_text: string;
      difficulty: QuestionDifficulty;
      image_url: string | null;
      question_options?: { option_label: OptionLabel; option_text: string }[];
      question_solutions?: { correct_label: OptionLabel; explanation: string }[] | { correct_label: OptionLabel; explanation: string } | null;
    }[]
  ).map((q) => {
    const opts = new Map(
      (q.question_options ?? []).map((o) => [o.option_label, o.option_text])
    );
    const solObj = Array.isArray(q.question_solutions)
      ? q.question_solutions[0]
      : q.question_solutions;
    return {
      id: q.id,
      pathway_id: q.pathway_id,
      subject_id: q.subject_id,
      question_text: q.question_text,
      difficulty: q.difficulty,
      image_url: q.image_url,
      optionA: opts.get("A") ?? "",
      optionB: opts.get("B") ?? "",
      optionC: opts.get("C") ?? "",
      optionD: opts.get("D") ?? "",
      correctLabel: solObj?.correct_label ?? "A",
      explanation: solObj?.explanation ?? "",
    };
  });

  return (
    <QotdManager
      pathways={pathways}
      subjects={
        (subjectsRes.data ?? []) as {
          id: string;
          pathway_id: string;
          name: string;
        }[]
      }
      scheduledRows={scheduledRows}
      bankQuestions={bankQuestions}
    />
  );
}
