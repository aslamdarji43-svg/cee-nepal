"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Clock,
  KeyRound,
  Lock,
  Plus,
  Users,
  VolumeX,
} from "lucide-react";
import {
  createStudyRoomAction,
  joinByInviteCodeAction,
} from "@/app/dashboard/rooms/actions";
import { STUDY_ROOM_CATEGORIES } from "@/lib/ecosystem/scoring";
import type { StudyRoomCategory, StudyRoomRecord } from "@/types/database";

export interface StudyRoomSummary extends StudyRoomRecord {
  member_count: number;
}

interface StudyRoomsLobbyProps {
  rooms: StudyRoomSummary[];
  serverNowIso: string;
}

export function StudyRoomsLobby({ rooms, serverNowIso }: StudyRoomsLobbyProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [categoryFilter, setCategoryFilter] = useState<"all" | StudyRoomCategory>("all");
  const [inviteCode, setInviteCode] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Create form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<StudyRoomCategory>("cee_prep");
  const [isPrivate, setIsPrivate] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [timerMode, setTimerMode] = useState<"pomodoro" | "custom">("pomodoro");
  const [timerMinutes, setTimerMinutes] = useState(25);
  const [sharedTarget, setSharedTarget] = useState(
    STUDY_ROOM_CATEGORIES[0].defaultTarget
  );

  const visibleRooms =
    categoryFilter === "all"
      ? rooms
      : rooms.filter((r) => r.category === categoryFilter);

  function handleJoinInvite(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await joinByInviteCodeAction(inviteCode);
      if (!res.ok || !res.roomId) {
        setFeedback(res.error ?? "Invalid invite code.");
      } else {
        router.push(`/dashboard/rooms/${res.roomId}`);
      }
    });
  }

  function handleCreateRoom(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createStudyRoomAction({
        title,
        description,
        category,
        isPrivate,
        isSilent,
        sharedTarget,
        timerMode,
        timerDurationMinutes: timerMinutes,
      });
      if (!res.ok || !res.roomId) {
        setFeedback(res.error ?? "Unable to create study room.");
      } else {
        router.push(`/dashboard/rooms/${res.roomId}`);
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] via-[#123058] to-[#1D4ED8] text-white p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 flex items-center gap-1.5">
            <Users className="h-4 w-4 text-amber-300" />
            Collaborative Focus & Accountability
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Virtual Study Rooms
          </h1>
          <p className="text-sm text-blue-100/90 mt-1 max-w-2xl">
            Study side-by-side with peers using synchronized Pomodoro timers, shared study targets, subject lounges, and private invite rooms.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreate((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] px-4 py-2.5 text-xs font-bold shadow-sm hover:bg-blue-50 shrink-0"
        >
          <Plus className="h-4 w-4 text-[#1D4ED8]" />
          {showCreate ? "Close Room Builder" : "Create Study Room"}
        </button>
      </div>

      {/* Invite Code Join Bar */}
      <form
        onSubmit={handleJoinInvite}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center gap-3 shadow-sm"
      >
        <div className="flex items-center gap-2 text-xs font-bold text-[#0B1F3A] dark:text-white shrink-0">
          <KeyRound className="h-4 w-4 text-[#1D4ED8]" />
          Have a Private Room Invite Code?
        </div>
        <div className="flex flex-1 gap-2">
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
            placeholder="e.g. CEE-7K4M2P"
            className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs font-mono uppercase text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={pending || !inviteCode.trim()}
            className="rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            Join Room
          </button>
        </div>
      </form>

      {feedback && (
        <div className="rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs font-medium text-red-900 dark:text-red-200">
          {feedback}
        </div>
      )}

      {/* Create Room Form */}
      {showCreate && (
        <form
          onSubmit={handleCreateRoom}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            Create Study Room
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Room Title</label>
              <input
                required
                minLength={3}
                maxLength={100}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Evening Organic Chemistry Sprint"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => {
                  const next = e.target.value as StudyRoomCategory;
                  setCategory(next);
                  const meta = STUDY_ROOM_CATEGORIES.find((c) => c.id === next);
                  if (meta) {
                    setSharedTarget(meta.defaultTarget);
                    if (meta.isSilentDefault) setIsSilent(true);
                  }
                }}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                {STUDY_ROOM_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Timer Mode</label>
              <select
                value={timerMode}
                onChange={(e) => setTimerMode(e.target.value as "pomodoro" | "custom")}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              >
                <option value="pomodoro">Pomodoro (25/50m)</option>
                <option value="custom">Custom Duration</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">
                Duration (Minutes)
              </label>
              <input
                type="number"
                min={5}
                max={180}
                value={timerMinutes}
                onChange={(e) => setTimerMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Shared Target</label>
              <input
                type="text"
                maxLength={200}
                value={sharedTarget}
                onChange={(e) => setSharedTarget(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description (Optional)</label>
            <input
              type="text"
              maxLength={300}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Goals, rules, or chapter focus"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs">
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8]"
              />
              Private Room (Invite code required)
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
              <input
                type="checkbox"
                checked={isSilent}
                onChange={(e) => setIsSilent(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#1D4ED8]"
              />
              Silent Mode (Disable chat, timer & targets only)
            </label>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-[#1D4ED8] px-5 py-2 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {pending ? "Creating..." : "Launch Study Room"}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            categoryFilter === "all"
              ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          All Categories ({rooms.length})
        </button>
        {STUDY_ROOM_CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategoryFilter(c.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              categoryFilter === c.id
                ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            {c.shortLabel}
          </button>
        ))}
      </div>

      {/* Room Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {visibleRooms.map((room) => {
          const catMeta = STUDY_ROOM_CATEGORIES.find(
            (c) => c.id === room.category
          );
          const timerRunning = Boolean(
            room.timer_ends_at &&
              Date.parse(room.timer_ends_at) > Date.parse(serverNowIso)
          );

          return (
            <div
              key={room.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between gap-4 hover:border-[#1D4ED8] transition-colors"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 font-semibold text-[#1D4ED8] dark:text-blue-300">
                    {catMeta?.shortLabel ?? room.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {room.is_private && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 dark:bg-amber-950/60 px-2 py-0.5 font-semibold text-amber-700 dark:text-amber-300">
                        <Lock className="h-3 w-3" /> Private
                      </span>
                    )}
                    {room.is_silent && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-semibold text-slate-600 dark:text-slate-300">
                        <VolumeX className="h-3 w-3" /> Silent
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white">
                  {room.title}
                </h3>
                {room.description && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                    {room.description}
                  </p>
                )}

                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-2.5 text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-semibold text-[#0B1F3A] dark:text-white">
                    Target:{" "}
                  </span>
                  {room.shared_target}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Users className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    {room.member_count} joined
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {timerRunning ? "Active timer" : `${room.timer_duration_minutes}m`}
                  </span>
                </div>

                <Link
                  href={`/dashboard/rooms/${room.id}`}
                  className="rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3.5 py-1.5 font-semibold text-white hover:opacity-90"
                >
                  Enter Room
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
