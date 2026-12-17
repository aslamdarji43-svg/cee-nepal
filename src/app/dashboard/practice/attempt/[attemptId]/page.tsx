import { notFound, redirect } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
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

  return (
    <ExamRoomClient
      attempt={payload.attempt}
      initialQuestions={payload.questions}
      serverNowIso={payload.serverNow}
    />
  );
}
