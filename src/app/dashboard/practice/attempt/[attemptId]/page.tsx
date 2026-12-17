import { notFound, redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { loadActiveAttemptForStudent } from "@/lib/exams/repository";
import { ExamRoomClient } from "@/components/practice/ExamRoomClient";

export const metadata = {
  title: "Examination Room",
};

export default async function AttemptExamPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const [{ userId }, { attemptId }] = await Promise.all([
    requireAuthenticatedProfile("/dashboard/practice"),
    params,
  ]);

  const payload = await loadActiveAttemptForStudent(attemptId, userId);
  if (!payload) {
    notFound();
  }

  if (payload.attempt.status !== "in_progress") {
    redirect(`/dashboard/results/${payload.attempt.id}`);
  }

  const supabase = await createServerSupabaseClient();
  const questionIds = payload.questions.map((q) => q.questionId);
  const { data: bookmarkRows } =
    supabase && questionIds.length > 0
      ? await supabase
          .from("question_bookmarks")
          .select("question_id")
          .eq("user_id", userId)
          .in("question_id", questionIds)
      : { data: [] };

  const initialBookmarkedIds = (bookmarkRows ?? []).map(
    (b) => b.question_id as string
  );

  return (
    <ExamRoomClient
      attempt={payload.attempt}
      initialQuestions={payload.questions}
      initialBookmarkedIds={initialBookmarkedIds}
      serverNowIso={payload.serverNow}
    />
  );
}
