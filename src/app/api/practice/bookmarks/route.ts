import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";

export async function POST(request: NextRequest) {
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

  const limit = checkRateLimit(`qbookmark:${user.id}`, 60, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many bookmark requests. Please wait a moment." },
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
    return NextResponse.json({ error: "Account suspended." }, { status: 403 });
  }

  let body: { questionId?: string; bookmarked?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const questionId = String(body.questionId ?? "").trim();
  if (!isValidUuid(questionId)) {
    return NextResponse.json(
      { error: "Invalid question identifier." },
      { status: 400 }
    );
  }

  const shouldBookmark = Boolean(body.bookmarked);

  if (shouldBookmark) {
    const { error } = await supabase.from("question_bookmarks").upsert(
      {
        user_id: user.id,
        question_id: questionId,
      },
      { onConflict: "user_id,question_id" }
    );
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ bookmarked: true });
  }

  const { error } = await supabase
    .from("question_bookmarks")
    .delete()
    .eq("user_id", user.id)
    .eq("question_id", questionId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ bookmarked: false });
}
