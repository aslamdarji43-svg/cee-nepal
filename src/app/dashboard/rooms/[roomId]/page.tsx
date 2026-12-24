import { notFound } from "next/navigation";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidUuid } from "@/lib/security/rate-limit";
import {
  StudyRoomClient,
  type MemberWithCard,
  type MessageWithCard,
} from "@/components/ecosystem/StudyRoomClient";
import type {
  StudyRoomMemberRecord,
  StudyRoomMessageRecord,
  StudyRoomRecord,
} from "@/types/database";

export default async function StudyRoomDetailPage({
  params,
}: {
  params: Promise<{ roomId: string }>;
}) {
  const { roomId } = await params;
  if (!isValidUuid(roomId)) {
    notFound();
  }

  const { userId, profile } = await requireAuthenticatedProfile(
    `/dashboard/rooms/${roomId}`
  );
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: roomData } = await supabase
    .from("study_rooms")
    .select("*")
    .eq("id", roomId)
    .maybeSingle();

  const room = roomData as StudyRoomRecord | null;
  if (!room || !room.is_active) {
    notFound();
  }

  // Ensure student is enrolled as participant (allowed automatically for public rooms; private rooms require prior invite join)
  const { data: existingMember } = await supabase
    .from("study_room_members")
    .select("id")
    .eq("room_id", roomId)
    .eq("user_id", userId)
    .maybeSingle();

  if (!existingMember && !room.is_private) {
    await supabase.from("study_room_members").insert({
      room_id: roomId,
      user_id: userId,
      role: "member",
    });
  } else if (existingMember) {
    await supabase
      .from("study_room_members")
      .update({ last_seen_at: new Date().toISOString() })
      .eq("id", existingMember.id);
  }

  const [membersRes, messagesRes, cardsRes] = await Promise.all([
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

  const cardMap = new Map(
    ((cardsRes.data ?? []) as {
      user_id: string;
      display_handle: string;
      avatar_url: string | null;
    }[]).map((c) => [c.user_id, c])
  );

  const members: MemberWithCard[] = (
    (membersRes.data ?? []) as StudyRoomMemberRecord[]
  ).map((m) => ({
    ...m,
    display_handle: cardMap.get(m.user_id)?.display_handle ?? "Student",
    avatar_url: cardMap.get(m.user_id)?.avatar_url ?? null,
  }));

  const messages: MessageWithCard[] = [
    ...((messagesRes.data ?? []) as StudyRoomMessageRecord[]),
  ]
    .reverse()
    .map((msg) => ({
      ...msg,
      display_handle: cardMap.get(msg.user_id)?.display_handle ?? "Student",
      avatar_url: cardMap.get(msg.user_id)?.avatar_url ?? null,
    }));

  return (
    <StudyRoomClient
      currentUserId={userId}
      isAdmin={profile.role === "admin"}
      initialRoom={room}
      initialMembers={members}
      initialMessages={messages}
    />
  );
}
