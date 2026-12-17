import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import type { ExamAttemptRecord, OptionLabel } from "@/types/database";

const VALID_LABELS: OptionLabel[] = ["A", "B", "C", "D"];

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ attemptId: string }> }
) {
  const { attemptId } = await params;
  if (!isValidUuid(attemptId)) {
    return NextResponse.json(
      { error: "Invalid examination attempt identifier." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required." },
      { status: 401 }
    );
  }

  const limit = checkRateLimit(`autosave:${user.id}:${attemptId}`, 120, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many autosave requests. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("is_suspended")
    .eq("id", user.id)
    .maybeSingle<{ is_suspended?: boolean }>();

  if (profile?.is_suspended) {
    return NextResponse.json(
      { error: "Account suspended." },
      { status: 403 }
    );
  }

  let body: {
    questionId?: string;
    selectedLabel?: OptionLabel | null;
    markedForReview?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const questionId = String(body.questionId ?? "").trim();
  if (!isValidUuid(questionId)) {
    return NextResponse.json(
      { error: "Invalid or missing questionId." },
      { status: 400 }
    );
  }

  const selectedLabel =
    body.selectedLabel === null || body.selectedLabel === undefined
      ? null
      : VALID_LABELS.includes(body.selectedLabel)
      ? body.selectedLabel
      : undefined;

  if (selectedLabel === undefined) {
    return NextResponse.json(
      { error: "Invalid answer option." },
      { status: 400 }
    );
  }

  const { data: attempt, error: attemptError } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("id", attemptId)
    .eq("user_id", user.id)
    .maybeSingle<ExamAttemptRecord>();

  if (attemptError || !attempt) {
    return NextResponse.json(
      { error: "Examination attempt not found." },
      { status: 404 }
    );
  }

  if (attempt.status !== "in_progress") {
    return NextResponse.json(
      { error: "This examination has already been submitted.", finalized: true },
      { status: 409 }
    );
  }

  if (Date.now() > new Date(attempt.expires_at).getTime() + 10_000) {
    await supabase.rpc("finalize_exam_attempt", { p_attempt_id: attemptId });
    return NextResponse.json(
      {
        error: "Time expired. Your examination has been finalized automatically.",
        finalized: true,
      },
      { status: 409 }
    );
  }

  const updates: {
    selected_label?: OptionLabel | null;
    marked_for_review?: boolean;
  } = {};

  if ("selectedLabel" in body) {
    updates.selected_label = selectedLabel;
  }
  if (typeof body.markedForReview === "boolean") {
    updates.marked_for_review = body.markedForReview;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ saved: true });
  }

  const { error: updateError } = await supabase
    .from("attempt_answers")
    .update(updates)
    .eq("attempt_id", attemptId)
    .eq("question_id", questionId);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  return NextResponse.json({ saved: true });
}
