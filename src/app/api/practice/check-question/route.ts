import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";

const VALID_LABELS = new Set(["A", "B", "C", "D"]);

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service unavailable." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in to check lesson practice answers." },
      { status: 401 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const questionId =
    typeof body.questionId === "string" ? body.questionId.trim() : "";
  const selectedLabel =
    typeof body.selectedLabel === "string"
      ? body.selectedLabel.trim().toUpperCase()
      : "";

  if (!isValidUuid(questionId) || !VALID_LABELS.has(selectedLabel)) {
    return NextResponse.json(
      { error: "Invalid question or option selection." },
      { status: 400 }
    );
  }

  const limit = checkRateLimit(`practice:check-q:${user.id}`, 90, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many answer checks. Please wait ${limit.retryAfterSeconds}s.`,
      },
      { status: 429 }
    );
  }

  const { data, error } = await supabase.rpc("check_lesson_practice_mcq", {
    p_question_id: questionId,
    p_selected_label: selectedLabel,
  });

  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) {
    return NextResponse.json(
      { error: "Question not found or unavailable." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    questionId: String(row.question_id),
    isCorrect: Boolean(row.is_correct),
    correctLabel: String(row.correct_label),
    explanation: String(row.explanation ?? ""),
    optionExplanations:
      (row.option_explanations as Record<string, string>) ?? {},
  });
}
