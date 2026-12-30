"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit, isValidUuid } from "@/lib/security/rate-limit";
import type {
  CommunityThreadCategory,
  LeaderboardPeriod,
  LeaderboardScope,
  StudySessionType,
} from "@/types/database";

async function requireDb() {
  const client = await createServerSupabaseClient();
  if (!client) throw new Error("Supabase is not configured.");
  return client;
}

export async function updateBadgeShowcaseAction(slugs: string[]) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/achievements");
  const cleanSlugs = Array.from(
    new Set(slugs.map((s) => s.trim()).filter((s) => s.length > 0))
  ).slice(0, 5);

  const supabase = await requireDb();
  // Verify user actually unlocked those badges
  if (cleanSlugs.length > 0) {
    const { data: unlocked } = await supabase
      .from("student_achievements")
      .select("achievement_slug")
      .eq("user_id", userId)
      .in("achievement_slug", cleanSlugs);

    const unlockedSet = new Set(
      (unlocked ?? []).map((u: { achievement_slug: string }) => u.achievement_slug)
    );
    const verified = cleanSlugs.filter((s) => unlockedSet.has(s));

    const { error } = await supabase
      .from("profiles")
      .update({ showcased_badge_slugs: verified })
      .eq("id", userId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await supabase
      .from("profiles")
      .update({ showcased_badge_slugs: [] })
      .eq("id", userId);
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/achievements");
  revalidatePath("/dashboard/leaderboard");
  revalidatePath("/dashboard/profile");
  return { ok: true };
}

export async function captureSnapshotAction(
  scope: LeaderboardScope,
  period: Exclude<LeaderboardPeriod, "all_time">
) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/leaderboard");
  const rate = checkRateLimit(`snapshot:${userId}`, 6, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "Please wait a moment before archiving another snapshot." };
  }

  const supabase = await requireDb();
  const { data, error } = await supabase.rpc(
    "capture_previous_leaderboard_snapshot",
    {
      p_scope: scope,
      p_period: period,
    }
  );
  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/leaderboard");
  return { ok: true, periodKey: String(data) };
}

export async function logStudySessionAction(input: {
  pathwayId: string | null;
  subjectId: string | null;
  sessionType: StudySessionType;
  durationMinutes: number;
  notes: string;
}) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/study-tracker");
  const rate = checkRateLimit(`study-session:${userId}`, 12, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "Rate limit reached. Please wait a minute." };
  }

  const mins = Math.round(Number(input.durationMinutes));
  if (!Number.isFinite(mins) || mins < 1 || mins > 360) {
    return { ok: false, error: "Duration must be between 1 and 360 minutes." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("study_sessions").insert({
    user_id: userId,
    pathway_id: input.pathwayId && isValidUuid(input.pathwayId) ? input.pathwayId : null,
    subject_id: input.subjectId && isValidUuid(input.subjectId) ? input.subjectId : null,
    session_type: input.sessionType,
    duration_minutes: mins,
    notes: (input.notes ?? "").trim().slice(0, 500),
  });

  if (error) return { ok: false, error: error.message };

  await supabase.rpc("evaluate_my_achievements");
  revalidatePath("/dashboard/study-tracker");
  revalidatePath("/dashboard/achievements");
  revalidatePath("/dashboard/leaderboard");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteStudySessionAction(sessionId: string) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/study-tracker");
  if (!isValidUuid(sessionId)) return { ok: false, error: "Invalid session ID." };

  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_sessions")
    .delete()
    .eq("id", sessionId)
    .eq("user_id", userId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/study-tracker");
  return { ok: true };
}

export async function createStudyGoalAction(input: {
  pathwayId: string | null;
  title: string;
  period: "daily" | "weekly";
  targetMinutes: number;
}) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/study-tracker");
  const title = (input.title ?? "").trim();
  if (title.length < 2 || title.length > 160) {
    return { ok: false, error: "Goal title must be 2 to 160 characters." };
  }
  const mins = Math.round(Number(input.targetMinutes));
  if (!Number.isFinite(mins) || mins < 5 || mins > 3000) {
    return { ok: false, error: "Target must be between 5 and 3000 minutes." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("study_goals").insert({
    user_id: userId,
    pathway_id: input.pathwayId && isValidUuid(input.pathwayId) ? input.pathwayId : null,
    title,
    period: input.period,
    target_minutes: mins,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/study-tracker");
  return { ok: true };
}

export async function toggleStudyGoalAction(goalId: string, nextCompleted: boolean) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/study-tracker");
  if (!isValidUuid(goalId)) return { ok: false, error: "Invalid goal ID." };

  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_goals")
    .update({
      is_completed: nextCompleted,
      completed_at: nextCompleted ? new Date().toISOString() : null,
    })
    .eq("id", goalId)
    .eq("user_id", userId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/study-tracker");
  revalidatePath("/dashboard/leaderboard");
  return { ok: true };
}

export async function deleteStudyGoalAction(goalId: string) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/study-tracker");
  if (!isValidUuid(goalId)) return { ok: false, error: "Invalid goal ID." };

  const supabase = await requireDb();
  const { error } = await supabase
    .from("study_goals")
    .delete()
    .eq("id", goalId)
    .eq("user_id", userId);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/study-tracker");
  return { ok: true };
}

const VALID_CATEGORIES = new Set<CommunityThreadCategory>([
  "chapter_doubt",
  "subject_discussion",
  "study_partner",
  "daily_question",
]);

export async function createCommunityThreadAction(input: {
  pathwayId: string | null;
  subjectId: string | null;
  chapterId?: string | null;
  threadCategory?: CommunityThreadCategory;
  title: string;
  body: string;
}) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/community");
  const rate = checkRateLimit(`thread:${userId}`, 6, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "Please wait a moment before posting another question." };
  }

  const title = (input.title ?? "").trim();
  const body = (input.body ?? "").trim();
  if (title.length < 5 || title.length > 180) {
    return { ok: false, error: "Title must be between 5 and 180 characters." };
  }
  if (body.length < 10 || body.length > 4000) {
    return { ok: false, error: "Details must be between 10 and 4000 characters." };
  }

  const category: CommunityThreadCategory =
    input.threadCategory && VALID_CATEGORIES.has(input.threadCategory)
      ? input.threadCategory
      : "chapter_doubt";

  const supabase = await requireDb();
  const { error } = await supabase.from("community_threads").insert({
    user_id: userId,
    pathway_id: input.pathwayId && isValidUuid(input.pathwayId) ? input.pathwayId : null,
    subject_id: input.subjectId && isValidUuid(input.subjectId) ? input.subjectId : null,
    chapter_id: input.chapterId && isValidUuid(input.chapterId) ? input.chapterId : null,
    thread_category: category,
    title,
    body,
  });

  if (error) return { ok: false, error: error.message };
  await supabase.rpc("evaluate_my_achievements");
  revalidatePath("/dashboard/community");
  revalidatePath("/dashboard/achievements");
  return { ok: true };
}

export async function reportCommunityPostAction(input: {
  threadId?: string | null;
  replyId?: string | null;
  reason: string;
}) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/community");
  const rate = checkRateLimit(`comm-report:${userId}`, 6, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "Rate limit reached. Please wait a moment." };
  }
  const reason = (input.reason ?? "").trim();
  if (reason.length < 5 || reason.length > 600) {
    return { ok: false, error: "Please provide a brief reason (5-600 chars)." };
  }
  const tId = input.threadId && isValidUuid(input.threadId) ? input.threadId : null;
  const rId = input.replyId && isValidUuid(input.replyId) ? input.replyId : null;
  if (!tId && !rId) {
    return { ok: false, error: "Invalid post reference." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("community_reports").insert({
    reporter_id: userId,
    thread_id: tId,
    reply_id: rId,
    reason,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function createCommunityReplyAction(threadId: string, bodyText: string) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/community");
  if (!isValidUuid(threadId)) return { ok: false, error: "Invalid thread ID." };

  const rate = checkRateLimit(`reply:${userId}`, 10, 60_000);
  if (!rate.allowed) {
    return { ok: false, error: "You are replying too quickly. Please wait a few seconds." };
  }

  const body = (bodyText ?? "").trim();
  if (body.length < 2 || body.length > 3000) {
    return { ok: false, error: "Reply must be between 2 and 3000 characters." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.from("community_replies").insert({
    thread_id: threadId,
    user_id: userId,
    body,
  });

  if (error) return { ok: false, error: error.message };
  await supabase.rpc("evaluate_my_achievements");
  revalidatePath("/dashboard/community");
  revalidatePath("/dashboard/achievements");
  return { ok: true };
}

export async function toggleHelpfulVoteAction(
  replyId: string,
  currentlyVoted: boolean
) {
  const { userId } = await requireAuthenticatedProfile("/dashboard/community");
  if (!isValidUuid(replyId)) return { ok: false, error: "Invalid reply ID." };

  const supabase = await requireDb();
  if (currentlyVoted) {
    const { error } = await supabase
      .from("community_helpful_votes")
      .delete()
      .eq("reply_id", replyId)
      .eq("user_id", userId);
    if (error) return { ok: false, error: error.message };
  } else {
    const { error } = await supabase.from("community_helpful_votes").insert({
      reply_id: replyId,
      user_id: userId,
    });
    if (error) return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard/community");
  return { ok: true };
}

export async function acceptCommunitySolutionAction(
  threadId: string,
  replyId: string
) {
  await requireAuthenticatedProfile("/dashboard/community");
  if (!isValidUuid(threadId) || !isValidUuid(replyId)) {
    return { ok: false, error: "Invalid thread or reply ID." };
  }

  const supabase = await requireDb();
  const { error } = await supabase.rpc("accept_community_solution", {
    p_thread_id: threadId,
    p_reply_id: replyId,
  });

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/community");
  revalidatePath("/dashboard/achievements");
  return { ok: true };
}
