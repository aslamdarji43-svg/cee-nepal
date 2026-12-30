"use client";

import { useCallback, useEffect, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Flag,
  LogOut,
  Play,
  RotateCcw,
  Send,
  Shield,
  Trash2,
  Users,
  VolumeX,
} from "lucide-react";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import {
  completeRoomSessionAction,
  leaveStudyRoomAction,
  moderateRoomDeleteMessageAction,
  moderateToggleMuteMemberAction,
  postRoomMessageAction,
  startOrResetRoomTimerAction,
  submitRoomReportAction,
  updatePersonalTargetAction,
} from "@/app/dashboard/rooms/actions";
import type {
  StudyRoomMemberRecord,
  StudyRoomMessageRecord,
  StudyRoomRecord,
} from "@/types/database";

export interface MemberWithCard extends StudyRoomMemberRecord {
  display_handle: string;
  avatar_url: string | null;
}

export interface MessageWithCard extends StudyRoomMessageRecord {
  display_handle: string;
  avatar_url: string | null;
}

interface StudyRoomClientProps {
  currentUserId: string;
  isAdmin: boolean;
  initialRoom: StudyRoomRecord;
  initialMembers: MemberWithCard[];
  initialMessages: MessageWithCard[];
}

export function StudyRoomClient({
  currentUserId,
  isAdmin,
  initialRoom,
  initialMembers,
  initialMessages,
}: StudyRoomClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const [room, setRoom] = useState<StudyRoomRecord>(initialRoom);
  const [members, setMembers] = useState<MemberWithCard[]>(initialMembers);
  const [messages, setMessages] = useState<MessageWithCard[]>(initialMessages);
  const [secondsLeft, setSecondsLeft] = useState<number>(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const me = members.find((m) => m.user_id === currentUserId);
  const isModerator =
    isAdmin || room.created_by === currentUserId || me?.role === "moderator" || !room.is_private;

  const [sharedTargetInput, setSharedTargetInput] = useState(initialRoom.shared_target);
  const [durationInput, setDurationInput] = useState(initialRoom.timer_duration_minutes);
  const [personalTarget, setPersonalTarget] = useState(me?.personal_target ?? "");
  const [personalProgress, setPersonalProgress] = useState(
    me?.personal_progress_percent ?? 0
  );
  const [chatText, setChatText] = useState("");
  const [reportTarget, setReportTarget] = useState<{
    messageId: string | null;
    reportedUserId: string | null;
    label: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState("");

  const refreshRoom = useCallback(async () => {
    try {
      const res = await fetch(`/api/rooms/${room.id}`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (data.room) setRoom(data.room);
      if (Array.isArray(data.members)) setMembers(data.members);
      if (Array.isArray(data.messages)) setMessages(data.messages);
    } catch {
      // Ignore transient poll errors
    }
  }, [room.id]);

  // Poll live messages, timer state, and participants every 5s
  useEffect(() => {
    const id = window.setInterval(() => {
      void refreshRoom();
    }, 5000);
    return () => window.clearInterval(id);
  }, [refreshRoom]);

  // Live countdown synchronized to server timestamps
  useEffect(() => {
    function computeRemaining() {
      if (!room.timer_started_at || !room.timer_ends_at) {
        setSecondsLeft(room.timer_duration_minutes * 60);
        return;
      }
      const endMs = new Date(room.timer_ends_at).getTime();
      const diff = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
      setSecondsLeft(diff);
    }
    computeRemaining();
    const id = window.setInterval(computeRemaining, 1000);
    return () => window.clearInterval(id);
  }, [room.timer_started_at, room.timer_ends_at, room.timer_duration_minutes]);

  const minsDisplay = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secsDisplay = String(secondsLeft % 60).padStart(2, "0");
  const timerRunning = Boolean(room.timer_started_at && room.timer_ends_at);
  const timerFinished = timerRunning && secondsLeft === 0;

  function handleSendChat(e: FormEvent) {
    e.preventDefault();
    if (!chatText.trim()) return;
    setFeedback(null);
    const outgoing = chatText;
    setChatText("");
    startTransition(async () => {
      const res = await postRoomMessageAction(room.id, outgoing);
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to send message.");
        setChatText(outgoing);
      } else {
        await refreshRoom();
      }
    });
  }

  function handleSubmitReport(e: FormEvent) {
    e.preventDefault();
    if (!reportTarget) return;
    startTransition(async () => {
      const res = await submitRoomReportAction({
        roomId: room.id,
        messageId: reportTarget.messageId,
        reportedUserId: reportTarget.reportedUserId,
        reason: reportReason,
      });
      if (!res.ok) {
        setFeedback(res.error ?? "Could not submit report.");
      } else {
        setReportTarget(null);
        setReportReason("");
        setFeedback("Report submitted safely to platform administrators.");
      }
    });
  }

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/rooms"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Study Rooms
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          {room.invite_code && (
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(room.invite_code ?? "");
                setFeedback(`Copied invite code: ${room.invite_code}`);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-mono font-bold text-[#1D4ED8] dark:text-blue-300"
            >
              <Copy className="h-3.5 w-3.5" />
              Invite: {room.invite_code}
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await leaveStudyRoomAction(room.id);
                router.push("/dashboard/rooms");
              })
            }
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-900/60 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/30"
          >
            <LogOut className="h-3.5 w-3.5" />
            Leave Room
          </button>
        </div>
      </div>

      {/* Room Hero + Synced Timer */}
      <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
          <div className="lg:col-span-2 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-md bg-[#163760] border border-[#244D80] px-3 py-1 font-semibold">
                {members.length} Active Participant{members.length === 1 ? "" : "s"}
              </span>
              {room.is_silent && (
                <span className="inline-flex items-center gap-1 rounded-md bg-amber-950/60 border border-amber-500/40 text-amber-200 px-3 py-1 font-semibold">
                  <VolumeX className="h-3.5 w-3.5" /> Silent Focus Mode
                </span>
              )}
            </div>
            <h1 className="font-display text-2xl font-bold tracking-tight">{room.title}</h1>
            <p className="text-sm text-slate-200">
              Shared Room Target: <strong>{room.shared_target}</strong>
            </p>
          </div>

          <div className="rounded-xl bg-[#163760] border border-[#244D80] p-5 text-center space-y-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-300 flex items-center justify-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Synchronized Room Timer
            </p>
            <p className="text-4xl font-mono font-bold tracking-wider tabular-nums">
              {minsDisplay}:{secsDisplay}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {isModerator && (
                <>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await startOrResetRoomTimerAction(
                          room.id,
                          "start",
                          durationInput,
                          sharedTargetInput
                        );
                        await refreshRoom();
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-white text-[#0B1F3A] px-3.5 py-1.5 text-xs font-bold hover:bg-blue-50"
                  >
                    <Play className="h-3.5 w-3.5" />
                    {timerRunning ? "Restart" : "Start Timer"}
                  </button>
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(async () => {
                        await startOrResetRoomTimerAction(
                          room.id,
                          "reset",
                          durationInput,
                          sharedTargetInput
                        );
                        await refreshRoom();
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-white/15 text-white px-3 py-1.5 text-xs font-semibold hover:bg-white/25"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </>
              )}
              {timerRunning && (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await completeRoomSessionAction(room.id);
                      if (!res.ok) setFeedback(res.error ?? "Could not log session.");
                      else {
                        const r = res.result as { alreadyLogged?: boolean; minutesLogged?: number } | null;
                        setFeedback(
                          r?.alreadyLogged
                            ? "You already logged this timer cycle!"
                            : `Logged ${r?.minutesLogged ?? 0} focused minutes to your Study Tracker!`
                        );
                        await refreshRoom();
                      }
                    })
                  }
                  className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    timerFinished
                      ? "bg-emerald-500 text-white animate-pulse"
                      : "bg-emerald-600/80 text-white hover:bg-emerald-500"
                  }`}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Log Completed Session
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-2.5 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Moderator Settings Bar */}
      {isModerator && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-end gap-3 text-xs">
          <div className="flex-1 min-w-52">
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Update Shared Room Target
            </label>
            <input
              type="text"
              maxLength={200}
              value={sharedTargetInput}
              onChange={(e) => setSharedTargetInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5"
            />
          </div>
          <div className="w-28">
            <label className="block font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Timer (min)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              value={durationInput}
              onChange={(e) => setDurationInput(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5"
            />
          </div>
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await startOrResetRoomTimerAction(
                  room.id,
                  "reset",
                  durationInput,
                  sharedTargetInput
                );
                await refreshRoom();
                setFeedback("Updated room timer & shared goal.");
              })
            }
            className="rounded-lg bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3.5 py-2 font-semibold text-white"
          >
            Save Room Settings
          </button>
        </div>
      )}

      {/* Main Grid: Accountability & Participants (Left) + Chat (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          {/* My Personal Target */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
            <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              My Accountability Target
            </h2>
            <input
              type="text"
              maxLength={160}
              value={personalTarget}
              onChange={(e) => setPersonalTarget(e.target.value)}
              placeholder="e.g. Solve 25 Optics MCQs"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-500">Progress</span>
                <span className="font-bold text-[#1D4ED8]">{personalProgress}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={personalProgress}
                onChange={(e) => setPersonalProgress(Number(e.target.value))}
                className="w-full accent-[#1D4ED8]"
              />
            </div>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await updatePersonalTargetAction(
                    room.id,
                    personalTarget,
                    personalProgress
                  );
                  await refreshRoom();
                })
              }
              className="w-full rounded-xl bg-[#1D4ED8] py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Update My Progress
            </button>
          </div>

          {/* Participants */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
            <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Users className="h-4 w-4 text-[#1D4ED8]" />
              Participants ({members.length})
            </h2>
            <div className="space-y-2.5 max-h-96 overflow-y-auto">
              {members.map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 p-3 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <AvatarBadge
                        fullName={m.display_handle}
                        avatarUrl={m.avatar_url}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white truncate flex items-center gap-1">
                          {m.display_handle}
                          {m.role === "moderator" && (
                            <Shield className="h-3 w-3 text-[#1D4ED8] shrink-0" />
                          )}
                        </p>
                        <p className="text-[10px] text-slate-500">
                          {m.completed_sessions} sessions • {m.personal_progress_percent}%
                        </p>
                      </div>
                    </div>

                    {m.user_id !== currentUserId && (
                      <div className="flex items-center gap-1">
                        {isModerator && (
                          <button
                            type="button"
                            onClick={() =>
                              startTransition(async () => {
                                await moderateToggleMuteMemberAction(
                                  room.id,
                                  m.user_id,
                                  !m.is_muted
                                );
                                await refreshRoom();
                              })
                            }
                            className="rounded px-2 py-0.5 text-[10px] font-semibold border border-slate-300 dark:border-slate-700"
                          >
                            {m.is_muted ? "Unmute" : "Mute"}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            setReportTarget({
                              messageId: null,
                              reportedUserId: m.user_id,
                              label: m.display_handle,
                            })
                          }
                          title="Report user"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Flag className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  {m.personal_target && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      Goal: {m.personal_target}
                    </p>
                  )}
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-[#1D4ED8]"
                      style={{ width: `${m.personal_progress_percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-[460px] shadow-sm overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Room Study Chat
            </h2>
            <span className="text-[11px] text-slate-400">
              Respectful academic discussion only • Anti-spam protected
            </span>
          </div>

          {room.is_silent ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-2">
              <VolumeX className="h-10 w-10 text-slate-400" />
              <p className="font-bold text-slate-800 dark:text-white">
                Silent Study Room — Chat Disabled
              </p>
              <p className="text-xs text-slate-500 max-w-sm">
                This room is dedicated to uninterrupted deep focus using the shared timer and personal accountability targets.
              </p>
            </div>
          ) : (
            <>
              <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[420px]">
                {messages.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No messages yet. Say hi and share what chapter you are studying!
                  </p>
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="flex items-start justify-between gap-2 group"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <AvatarBadge
                          fullName={msg.display_handle}
                          avatarUrl={msg.avatar_url}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-[11px]">
                            <span className="font-bold text-[#0B1F3A] dark:text-white">
                              {msg.display_handle}
                            </span>
                            <span className="text-slate-400">
                              {new Date(msg.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words">
                            {msg.message}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        {(msg.user_id === currentUserId || isModerator) && (
                          <button
                            type="button"
                            onClick={() =>
                              startTransition(async () => {
                                await moderateRoomDeleteMessageAction(
                                  room.id,
                                  msg.id
                                );
                                await refreshRoom();
                              })
                            }
                            className="p-1 text-slate-400 hover:text-red-600"
                            title="Delete message"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {msg.user_id !== currentUserId && (
                          <button
                            type="button"
                            onClick={() =>
                              setReportTarget({
                                messageId: msg.id,
                                reportedUserId: msg.user_id,
                                label: msg.display_handle,
                              })
                            }
                            className="p-1 text-slate-400 hover:text-amber-600"
                            title="Report message"
                          >
                            <Flag className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {me?.is_muted ? (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border-t border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 text-center">
                  You have been muted in this room by a moderator.
                </div>
              ) : (
                <form
                  onSubmit={handleSendChat}
                  className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2"
                >
                  <input
                    type="text"
                    maxLength={600}
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Share a quick check-in or study update..."
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs text-slate-900 dark:text-white"
                  />
                  <button
                    type="submit"
                    disabled={pending || !chatText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>

      {/* Report Modal */}
      {reportTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <form
            onSubmit={handleSubmitReport}
            className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 shadow-xl"
          >
            <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white flex items-center gap-2">
              <Flag className="h-4 w-4 text-red-600" />
              Report Behaviour ({reportTarget.label})
            </h3>
            <textarea
              required
              minLength={4}
              maxLength={500}
              rows={3}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Explain what happened..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={pending}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
