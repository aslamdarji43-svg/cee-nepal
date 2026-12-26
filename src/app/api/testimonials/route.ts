import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { VALID_LEARNING_PATHWAYS } from "@/lib/auth/otp-validation";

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

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Database service unavailable." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Please sign in as a verified student to submit a review." },
      { status: 401 }
    );
  }

  const rate = checkRateLimit(`testimonial:${user.id}`, 5, 60 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Please wait ${rate.retryAfterSeconds} seconds before updating your review again.`,
      },
      { status: 429 }
    );
  }

  const displayName =
    typeof body.displayName === "string" ? body.displayName.trim() : "";
  const targetBatch =
    typeof body.targetBatch === "string" ? body.targetBatch.trim() : "";
  const quote = typeof body.quote === "string" ? body.quote.trim() : "";
  const pathway =
    typeof body.pathway === "string" ? body.pathway.trim() : "cee-mecee-bl";
  const rating = Number(body.rating);

  if (displayName.length < 2 || displayName.length > 80) {
    return NextResponse.json(
      { error: "Display name must be between 2 and 80 characters." },
      { status: 400 }
    );
  }

  if (targetBatch.length > 60) {
    return NextResponse.json(
      { error: "Exam batch/label must be 60 characters or fewer." },
      { status: 400 }
    );
  }

  if (quote.length < 20 || quote.length > 500) {
    return NextResponse.json(
      { error: "Please write 20 to 500 characters sharing your honest experience." },
      { status: 400 }
    );
  }

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return NextResponse.json(
      { error: "Rating must be a whole number from 1 to 5." },
      { status: 400 }
    );
  }

  if (
    !VALID_LEARNING_PATHWAYS.includes(
      pathway as (typeof VALID_LEARNING_PATHWAYS)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Invalid learning pathway." },
      { status: 400 }
    );
  }

  const { data: existing } = await supabase
    .from("student_testimonials")
    .select("id, status")
    .eq("user_id", user.id)
    .maybeSingle<{ id: string; status: string }>();

  if (existing && existing.status === "approved") {
    return NextResponse.json(
      {
        error:
          "Your review is already published! Contact support if you would like an administrator to edit or remove it.",
      },
      { status: 409 }
    );
  }

  if (existing) {
    const { error: updateErr } = await supabase
      .from("student_testimonials")
      .update({
        display_name: displayName,
        pathway,
        target_batch: targetBatch,
        quote,
        rating,
      })
      .eq("id", existing.id)
      .eq("user_id", user.id)
      .eq("status", "pending");

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }
    return NextResponse.json({
      submitted: true,
      status: "pending",
      message:
        "Your review was updated and remains in the moderation queue for administrator approval before publication.",
    });
  }

  const { error: insertErr } = await supabase
    .from("student_testimonials")
    .insert({
      user_id: user.id,
      display_name: displayName,
      pathway,
      target_batch: targetBatch,
      quote,
      rating,
      status: "pending",
      is_featured: false,
    });

  if (insertErr) {
    return NextResponse.json({ error: insertErr.message }, { status: 400 });
  }

  return NextResponse.json(
    {
      submitted: true,
      status: "pending",
      message:
        "Thank you! Your genuine review has been submitted for administrator review before public display.",
    },
    { status: 201 }
  );
}
