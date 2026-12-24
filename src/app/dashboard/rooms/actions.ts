"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import type { StudyRoomCategory } from "@/types/database";

async function requireDb() {
  const client = await createServerSupabaseClient();
  if (!client) throw new Error("Supabase is not configured.");
  return client;
}

function makeInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "CEE-";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createStudyRoomAction(input: {
  title: string;
  description: string;
  category: StudyRoomCategory;
  isPrivate: boolean;
  isSilent: boolean;
  sharedTarget: string;
  timerMode: "pomodoro" | "custom";
  timerDurationMinutes: number;
}) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/rooms");
  const rate = checkRateLimit(`create-room:${userId}`, 5, 120_000);
  if (!rate.allowed) {
    return { ok: false, error: "Please wait a moment before creating another room." };
  }

  const title = (input.title ?? "").trim();
  if (title.length < 3 || title.length > 100) {
    return { ok: false, error: "Room title must be 3 to 100 characters." };
  }

  const duration = Math.min(
    180,
    Math.max(5, Math.round(Number(input.timerDurationMinutes) || 25))
  );
  const inviteCode = input.isPrivate ? makeInviteCode() : null;

  const supabase = await requireDb();
  const { data: room, error } = await supabase
    .from("study_rooms")
    .insert({
      title,
      description: (input.description ?? "").trim().slice(0, 300),
      category: input.category,
      is_private: Boolean(input.isPrivate),
      is_silent: Boolean(input.isSilent || input.category === "silent"),
      invite_code: inviteCode,
      created_by: userId,
      shared_target:
        (input.sharedTarget ?? "").trim().slice(0, 200) ||
        "Complete 1 focused Pomodoro sprint together",
      timer_mode: input.timerMode,
      timer_duration_minutes: duration,
      is_active: true,
    })
    .select("id")
    .single();

  if (error || !room) {
    return { ok: false, error: error?.message ?? "Unable to create study room." };
  }

  await supabase.from("study_room_members").insert({
    room_id: room.id,
    user_id: userId,
    role: "moderator",
  });

  revalidatePath("/dashboard/rooms");
  return { ok: true, roomId: room.id, inviteCode };
}

export async function joinByInviteCodeAction(inviteCode: string) {
  await requireAuthenticatedProfile("/dashboard/rooms");
  const clean = (inviteCode ?? "").trim().toUpperCase();
  if (clean.length < 4) {
    return { ok: false, error: "Please enter a valid invite code." };
  }

  const supabase = await requireDb();
  const { data, error } = await supabase.rpc("join_study_room_by_invite", {
    p_invite_code: clean,
  });

  if (error || !data) {
    return { ok: false, error: error?.message ?? "Invite code not found." };
  }

  revalidatePath("/dashboard/rooms");
  return { ok: true, roomId: String(data) };
}

export async function startOrResetRoomTimerAction(
  roomId: string,
  actionType: "start" | "reset",
  durationMinutes?: number,
  sharedTarget?: string
) {
  const { userId } = await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId)) return { ok: false, error: "Invalid room ID." };

  const supabase = await requireDb();
  const { data: room } = await supabase
    .from("study_rooms")
    .select("id, timer_duration_minutes, shared_target")
    .eq("id", roomId)
    .single();

  if (!room) return { ok: false, error: "Room not found." };

  const mins = Math.min(
    180,
    Math.max(5, Math.round(durationMinutes ?? room.timer_duration_minutes))
  );

  const now = new Date();
  const endsAt = new Date(now.getTime() + mins * 60_000);

  const payload =
    actionType === "start"
      ? {
          timer_duration_minutes: mins,
          shared_target: sharedTarget?.trim() || room.shared_target,
          timer_started_at: now.toISOString(),
          timer_ends_at: endsAt.toISOString(),
          timer_started_by: userId,
        }
      : {
          timer_duration_minutes: mins,
          shared_target: sharedTarget?.trim() || room.shared_target,
          timer_started_at: null,
          timer_ends_at: null,
          timer_started_by: null,
        };

  const { error } = await supabase
    .from("study_rooms")
    .update(payload)
    .eq("id", roomId);

  if (error) return { ok: false, error: error.message };
  revalidatePath(`/dashboard/rooms/${roomId}`);
  return { ok: true };
}

export async function completeRoomSessionAction(roomId: string) {
  await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId)) return { ok: false, error: "Invalid room ID." };

  const supabase = await requireDb();
  const { data, error } = await supabase.rpc("complete_study_room_timer", {
    p_room_id: roomId,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath(`/dashboard/rooms/${roomId}`);
  revalidatePath("/dashboard/study-tracker");
  revalidatePath("/dashboard/achievements");
  revalidatePath("/dashboard/leaderboard");
  return { ok: true, result: data };
}

export async function updatePersonalTargetAction(
  roomId: string,
  personalTarget: string,
  progressPercent: number
) {
  const { userId } = await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId)) return { ok: false, error: "Invalid room ID." };

  const pct = Math.min(100, Math.max(0, Math.round(progressPercent)));
  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_room_members")
    .update({
      personal_target: personalTarget.trim().slice(0, 160),
      personal_progress_percent: pct,
      last_seen_at: new Date().toISOString(),
    })
    .eq("room_id", roomId)
    .eq("user_id", userId);

  if (error) return { ok: false, error: error.message };
  revalidatePath(`/dashboard/rooms/${roomId}`);
  return { ok: true };
}

export async function leaveStudyRoomAction(roomId: string) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/rooms");
  if (!isValidUuid(roomId)) return { ok: false, error: "Invalid room ID." };

  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_room_members")
    .delete()
    .eq("room_id", roomId)
    .eq("user_id", userId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/rooms");
  return { ok: true };
}

export async function postRoomMessageAction(roomId: string, text: string) {
  const { userId } = await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId)) return { ok: false, error: "Invalid room ID." };

  const rate = checkRateLimit(`room-chat:${userId}:${roomId}`, 8, 20_000);
  if (!rate.allowed) {
    return {
      ok: false,
      error: "Slow down a little — anti-spam protection limits rapid messages.",
    };
  }

  const cleaned = (text ?? "").trim();
  if (cleaned.length < 1 || cleaned.length > 600) {
    return { ok: false, error: "Message must be between 1 and 600 characters." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("study_room_messages").insert({
    room_id: roomId,
    user_id: userId,
    message: cleaned,
  });

  if (error) return { ok: false, error: error.message };
  await supabase
    .from("study_room_members")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("room_id", roomId)
    .eq("user_id", userId);

  return { ok: true };
}

export async function moderateRoomDeleteMessageAction(
  roomId: string,
  messageId: string
) {
  await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId) || !isValidUuid(messageId)) {
    return { ok: false, error: "Invalid ID." };
  }
  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_room_messages")
    .update({ is_deleted: true })
    .eq("id", messageId)
    .eq("room_id", roomId);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function moderateToggleMuteMemberAction(
  roomId: string,
  targetUserId: string,
  nextMuted: boolean
) {
  await requireAuthenticatedProfile(`/dashboard/rooms/${roomId}`);
  if (!isValidUuid(roomId) || !isValidUuid(targetUserId)) {
    return { ok: false, error: "Invalid ID." };
  }
  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_room_members")
    .update({ is_muted: nextMuted })
    .eq("room_id", roomId)
    .eq("user_id", targetUserId);

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function submitRoomReportAction(input: {
  roomId: string;
  messageId: string | null;
  reportedUserId: string | null;
  reason: string;
}) {
  const { userId } = await requireAuthenticatedProfile(`/dashboard/rooms/${input.roomId}`);
  if (!isValidUuid(input.roomId)) return { ok: false, error: "Invalid room ID." };

  const reason = (input.reason ?? "").trim();
  if (reason.length < 4 || reason.length > 500) {
    return { ok: false, error: "Please provide a clear reason (4–500 chars)." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("study_room_reports").insert({
    room_id: input.roomId,
    message_id:
      input.messageId && isValidUuid(input.messageId) ? input.messageId : null,
    reported_user_id:
      input.reportedUserId && isValidUuid(input.reportedUserId)
        ? input.reportedUserId
        : null,
    reporter_id: userId,
    reason,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
