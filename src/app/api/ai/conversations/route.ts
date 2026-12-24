import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId");

  const [convsRes, messagesRes] = await Promise.all([
    supabase
      .from("ai_conversations")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false })
      .limit(30),
    conversationId && isValidUuid(conversationId)
      ? supabase
          .from("ai_messages")
          .select("*")
          .eq("conversation_id", conversationId)
          .eq("user_id", user.id)
          .order("created_at", { ascending: true })
          .limit(100)
      : Promise.resolve({ data: [] }),
  ]);

  return NextResponse.json({
    conversations: convsRes.data ?? [],
    messages: messagesRes.data ?? [],
  });
}

export async function DELETE(request: Request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const conversationId = searchParams.get("conversationId");
  const clearOnly = searchParams.get("clearOnly") === "true";

  if (!conversationId || !isValidUuid(conversationId)) {
    return NextResponse.json({ error: "Valid conversationId required." }, { status: 400 });
  }

  if (clearOnly) {
    const { error } = await supabase
      .from("ai_messages")
      .delete()
      .eq("conversation_id", conversationId)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  } else {
    const { error } = await supabase
      .from("ai_conversations")
      .delete()
      .eq("id", conversationId)
      .eq("user_id", user.id);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
