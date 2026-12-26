import { NextResponse } from "next/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import { getClientIp } from "@/lib/auth/otp-validation";

const VALID_LABELS = new Set(["A", "B", "C", "D"]);

export async function POST(request: Request) {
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
      { error: "Invalid sample question or option choice." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`public:sample-mcq:${ip}`, 40, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${limit.retryAfterSeconds} seconds.`,
      },
      { status: 429 }
    );
  }

  const supabase = createPublicSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Sample question service unavailable right now." },
      { status: 503 }
    );
  }

  const { data, error } = await supabase.rpc("check_public_sample_mcq", {
    p_question_id: questionId,
    p_selected_label: selectedLabel,
  });

  const row = Array.isArray(data) ? data[0] : data;
  if (error || !row) {
    return NextResponse.json(
      { error: "This question is not available in the public sample pool." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    questionId: row.question_id,
    isCorrect: Boolean(row.is_correct),
    correctLabel: String(row.correct_label),
    explanation: String(row.explanation ?? ""),
    optionExplanations:
      (row.option_explanations as Record<string, string>) ?? {},
  });
}
