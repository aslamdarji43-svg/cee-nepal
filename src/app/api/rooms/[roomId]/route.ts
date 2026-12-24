import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/security/rate-limit";

export async function GET(
  _req: Request,
  context: { params: Promise<{ roomId: string }> }
) {
  const { roomId } = await context.params;
  if (!isValidUuid(roomId)) {
    return NextResponse.json({ error: "Invalid room ID" }, { status: 400 });
  }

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

  const [roomRes, membersRes, messagesRes, cardsRes] = await Promise.all([
    supabase.from("study_rooms").select("*").eq("id", roomId).maybeSingle(),
    supabase
      .from("study_room_members")
      .select("*")
      .eq("room_id", roomId)
      .order("last_seen_at", { ascending: false })
      .limit(60),
    supabase
      .from("study_room_messages")
      .select("*")
      .eq("room_id", roomId)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false })
      .limit(60),
    supabase
      .from("student_public_cards")
      .select("user_id, display_handle, avatar_url"),
  ]);

  if (!roomRes.data) {
    return NextResponse.json({ error: "Room not found" }, { status: 404 });
  }

  const cardMap = new Map(
    ((cardsRes.data ?? []) as { user_id: string; display_handle: string; avatar_url: string | null }[]).map(
      (c) => [c.user_id, c]
    )
  );

  const members = (membersRes.data ?? []).map((m) => ({
    ...m,
    display_handle: cardMap.get(m.user_id)?.display_handle ?? "Student",
    avatar_url: cardMap.get(m.user_id)?.avatar_url ?? null,
  }));

  const messages = [...(messagesRes.data ?? [])].reverse().map((msg) => ({
    ...msg,
    display_handle: cardMap.get(msg.user_id)?.display_handle ?? "Student",
    avatar_url: cardMap.get(msg.user_id)?.avatar_url ?? null,
  }));

  return NextResponse.json({
    serverNow: new Date().toISOString(),
    room: roomRes.data,
    members,
    messages,
  });
}
