import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  StudyRoomsLobby,
  type StudyRoomSummary,
} from "@/components/ecosystem/StudyRoomsLobby";
import type { StudyRoomRecord } from "@/types/database";

export default async function StudyRoomsPage() {
  await requireAuthenticatedProfile("/dashboard/rooms");
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const [roomsRes, membersRes] = await Promise.all([
    supabase
      .from("study_rooms")
      .select("*")
      .eq("is_active", true)
      .order("is_private", { ascending: false })
      .order("created_at", { ascending: true })
      .limit(60),
    supabase.from("study_room_members").select("room_id"),
  ]);

  const counts = new Map<string, number>();
  for (const m of (membersRes.data ?? []) as { room_id: string }[]) {
    counts.set(m.room_id, (counts.get(m.room_id) ?? 0) + 1);
  }

  const serverNowIso = new Date().toISOString();
  const rooms: StudyRoomSummary[] = (
    (roomsRes.data ?? []) as StudyRoomRecord[]
  ).map((r) => ({
    ...r,
    member_count: counts.get(r.id) ?? 0,
  }));

  return <StudyRoomsLobby rooms={rooms} serverNowIso={serverNowIso} />;
}
