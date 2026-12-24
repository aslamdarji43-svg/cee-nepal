import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const VALID_CATEGORIES = new Set([
  "login",
  "exam",
  "content",
  "study_tracker",
  "community",
  "technical",
  "other",
]);

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);

  return NextResponse.json({ tickets: data ?? [] });
}

export async function POST(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rate = checkRateLimit(`ticket:${user.id}`, 4, 300_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Please wait before submitting another support ticket." },
      { status: 429 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    category?: string;
    subject?: string;
    description?: string;
  } | null;

  const category =
    body?.category && VALID_CATEGORIES.has(body.category)
      ? body.category
      : "technical";
  const subject = (body?.subject ?? "").trim();
  const description = (body?.description ?? "").trim();

  if (subject.length < 4 || subject.length > 160) {
    return NextResponse.json(
      { error: "Subject must be between 4 and 160 characters." },
      { status: 400 }
    );
  }
  if (description.length < 10 || description.length > 3000) {
    return NextResponse.json(
      { error: "Description must be between 10 and 3000 characters." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      user_id: user.id,
      category,
      subject,
      description,
      status: "open",
    })
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ticket: data });
}
