"use client";

import { useMemo, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  Flag,
  MessageSquarePlus,
  Send,
  Sparkles,
  ThumbsUp,
  Users,
  Video,
} from "lucide-react";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import { MathText } from "@/components/math/MathText";
import {
  acceptCommunitySolutionAction,
  createCommunityReplyAction,
  createCommunityThreadAction,
  reportCommunityPostAction,
  toggleHelpfulVoteAction,
} from "@/app/dashboard/ecosystem/actions";
import { triggerCeeAiAssistant } from "@/lib/ai/trigger";
import type {
  CommunityRoomLinkItem,
  CommunityThreadWithMeta,
  StudyPartnerCard,
} from "@/lib/ecosystem/repository";
import type { CommunityThreadCategory } from "@/types/database";

const CATEGORY_META: Record<
  CommunityThreadCategory,
  { label: string; short: string; pillClass: string }
> = {
  chapter_doubt: {
    label: "Chapter Doubt",
    short: "Chapter Doubts",
    pillClass:
      "bg-[#EEF3F9] text-[#0F294A] border-[#D8E1EE] dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700",
  },
  subject_discussion: {
    label: "Subject Discussion",
    short: "Subjects",
    pillClass:
      "bg-[#EDF6F2] text-[#155742] border-[#C7E2D6] dark:bg-[#0E2B22] dark:text-emerald-300 dark:border-emerald-800",
  },
  study_partner: {
    label: "Study Partner",
    short: "Study Partners",
    pillClass:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800",
  },
  daily_question: {
    label: "Daily Question",
    short: "QOTD Discussions",
    pillClass:
      "bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800",
  },
};

interface CommunityClientProps {
  currentUserId: string;
  isAdmin: boolean;
  defaultPathwayId: string | null;
  initialCategory?: "all" | CommunityThreadCategory;
  initialChapterId?: string;
  threads: CommunityThreadWithMeta[];
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
  chapters: { id: string; subject_id: string; title: string }[];
  partners: StudyPartnerCard[];
  activeRooms: CommunityRoomLinkItem[];
}

export function CommunityClient({
  currentUserId,
  isAdmin,
  defaultPathwayId,
  initialCategory = "all",
  initialChapterId = "all",
  threads,
  pathways,
  subjects,
  chapters,
  partners,
  activeRooms,
}: CommunityClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filterPathway, setFilterPathway] = useState<string>("all");
  const [filterCategory, setFilterCategory] = useState<
    "all" | CommunityThreadCategory
  >(initialCategory);
  const [filterSubject, setFilterSubject] = useState<string>("all");
  const [filterChapter, setFilterChapter] = useState<string>(initialChapterId);

  // New doubt / partner post composer
  const [showComposer, setShowComposer] = useState(false);
  const [threadCategory, setThreadCategory] =
    useState<CommunityThreadCategory>("chapter_doubt");
  const [pathwayId, setPathwayId] = useState(defaultPathwayId ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [chapterId, setChapterId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // Reply drafts & moderation reporting
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [reportTarget, setReportTarget] = useState<{
    threadId?: string;
    replyId?: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState("");

  const visibleThreads = useMemo(
    () =>
      threads.filter((t) => {
        if (filterPathway !== "all" && t.pathway_id !== filterPathway) return false;
        if (filterCategory !== "all" && t.thread_category !== filterCategory)
          return false;
        if (filterSubject !== "all" && t.subject_id !== filterSubject) return false;
        if (filterChapter !== "all" && t.chapter_id !== filterChapter) return false;
        return true;
      }),
    [threads, filterPathway, filterCategory, filterSubject, filterChapter]
  );

  const composerSubjects = pathwayId
    ? subjects.filter((s) => s.pathway_id === pathwayId)
    : subjects;
  const composerChapters = subjectId
    ? chapters.filter((c) => c.subject_id === subjectId)
    : [];

  const filterSubjects =
    filterPathway === "all"
      ? subjects
      : subjects.filter((s) => s.pathway_id === filterPathway);
  const filterChapters =
    filterSubject === "all"
      ? []
      : chapters.filter((c) => c.subject_id === filterSubject);

  function handleCreateThread(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createCommunityThreadAction({
        pathwayId: pathwayId || null,
        subjectId: subjectId || null,
        chapterId: chapterId || null,
        threadCategory,
        title,
        body,
      });
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to post doubt.");
      } else {
        setTitle("");
        setBody("");
        setChapterId("");
        setShowComposer(false);
        setFeedback("Your discussion is live.");
        router.refresh();
      }
    });
  }

  function handlePostReply(threadId: string) {
    const draft = (replyDrafts[threadId] ?? "").trim();
    if (!draft) return;
    setFeedback(null);
    startTransition(async () => {
      const res = await createCommunityReplyAction(threadId, draft);
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to post reply.");
      } else {
        setReplyDrafts((prev) => ({ ...prev, [threadId]: "" }));
        router.refresh();
      }
    });
  }

  function handleSubmitReport(e: FormEvent) {
    e.preventDefault();
    if (!reportTarget) return;
    startTransition(async () => {
      const res = await reportCommunityPostAction({
        threadId: reportTarget.threadId,
        replyId: reportTarget.replyId,
        reason: reportReason,
      });
      if (res.ok) {
        setReportTarget(null);
        setReportReason("");
        setFeedback("Post reported cleanly for moderator review.");
      } else {
        setFeedback(res.error ?? "Could not submit report.");
      }
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
            Connected Study Community
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            Chapter Doubts, Study Partners &amp; Group Sessions
          </h1>
          <p className="text-sm text-slate-200 mt-1 max-w-2xl">
            Ask chapter-specific doubts, discuss Daily Questions, find serious peers in your pathway, or join live Study Rooms.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            href="/dashboard/rooms"
            className="inline-flex items-center gap-2 rounded-lg bg-[#163760] border border-[#244D80] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E467A]"
          >
            <Video className="h-4 w-4 text-emerald-300" />
            Study Rooms ({activeRooms.length})
          </Link>
          <button
            type="button"
            onClick={() => setShowComposer((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0F294A] px-4 py-2 text-xs font-bold hover:bg-slate-100"
          >
            <MessageSquarePlus className="h-4 w-4 text-[#1B6B52]" />
            {showComposer ? "Close Composer" : "Ask Doubt / Find Partner"}
          </button>
        </div>
      </div>

      {feedback && (
        <div className="rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-4 py-3 text-xs font-medium text-[#155742] dark:text-emerald-200">
          {feedback}
        </div>
      )}

      {/* Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreateThread}
          className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-[#0F294A] dark:text-white">
            Start a Connected Learning Discussion
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={threadCategory}
              onChange={(e) =>
                setThreadCategory(e.target.value as CommunityThreadCategory)
              }
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
            >
              <option value="chapter_doubt">Chapter-Wise Doubt</option>
              <option value="subject_discussion">Subject Concept Discussion</option>
              <option value="study_partner">Find Study Partner / Group</option>
              <option value="daily_question">Daily Question Discussion</option>
            </select>
            <select
              value={pathwayId}
              onChange={(e) => {
                setPathwayId(e.target.value);
                setSubjectId("");
                setChapterId("");
              }}
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
            >
              <option value="">Any Pathway</option>
              {pathways.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.short_title}
                </option>
              ))}
            </select>
            <select
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value);
                setChapterId("");
              }}
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
            >
              <option value="">Any Subject</option>
              {composerSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={chapterId}
              onChange={(e) => setChapterId(e.target.value)}
              disabled={!subjectId}
              className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white disabled:opacity-50"
            >
              <option value="">
                {subjectId ? "Any Chapter" : "Pick subject for chapter"}
              </option>
              {composerChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <input
            type="text"
            required
            minLength={5}
            maxLength={180}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              threadCategory === "study_partner"
                ? "e.g., Looking for CEE daily mock review partner (8–10 PM NPT)"
                : "Summarize your chapter doubt cleanly..."
            }
            className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#0F294A] dark:text-white"
          />
          <textarea
            required
            minLength={10}
            maxLength={4000}
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe what you tried, reference the formula/step, or share your study group timing ($E = mc^2$ supported)..."
            className="w-full rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3.5 py-2.5 text-sm text-[#0F294A] dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-60"
            >
              {pending ? "Posting..." : "Publish Discussion"}
            </button>
          </div>
        </form>
      )}

      {/* Study Partner & Live Group Study Panel when Study Partners tab is selected */}
      {filterCategory === "study_partner" && (
        <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-bold text-[#0F294A] dark:text-white flex items-center gap-2">
                <Users className="h-4 w-4 text-[#1B6B52]" />
                Study Partner Discovery &amp; Live Focus Rooms
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Active peers opting into public community profiles (no private contact details shown) &amp; synchronized Pomodoro rooms.
              </p>
            </div>
            <Link
              href="/dashboard/rooms"
              className="rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3 py-1.5 text-xs font-semibold text-white"
            >
              Join or Create Room →
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Peers Preparing in Platform ({partners.length})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {partners.slice(0, 6).map((p) => (
                  <div
                    key={p.user_id}
                    className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-3 flex items-center gap-2.5"
                  >
                    <AvatarBadge
                      fullName={p.display_handle}
                      avatarUrl={p.avatar_url}
                      size="sm"
                    />
                    <div className="min-w-0 text-xs">
                      <p className="font-bold text-[#0F294A] dark:text-white truncate">
                        {p.display_handle}
                      </p>
                      <p className="text-[11px] text-slate-500 uppercase">
                        {p.learning_pathway}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Active Public Study Rooms ({activeRooms.length})
              </p>
              {activeRooms.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No active public study rooms right now — open Study Rooms to launch one.
                </p>
              ) : (
                <div className="space-y-2">
                  {activeRooms.slice(0, 4).map((rm) => (
                    <Link
                      key={rm.id}
                      href={`/dashboard/rooms/${rm.id}`}
                      className="rounded-lg border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-3 flex items-center justify-between gap-2 hover:border-[#1B6B52]"
                    >
                      <div className="min-w-0 text-xs">
                        <p className="font-bold text-[#0F294A] dark:text-white truncate">
                          {rm.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          Target: {rm.shared_target}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-[#155742] dark:text-emerald-300 shrink-0">
                        Join →
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Multi-Facet Filter Bar */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 space-y-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All Topics (${threads.length})` },
              { id: "chapter_doubt", label: "Chapter Doubts" },
              { id: "subject_discussion", label: "Subject Discussions" },
              { id: "study_partner", label: "Study Partners & Groups" },
              { id: "daily_question", label: "Daily Question (QOTD)" },
            ] as Array<{ id: "all" | CommunityThreadCategory; label: string }>
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilterCategory(cat.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterCategory === cat.id
                  ? "bg-[#0F294A] dark:bg-[#1B6B52] text-white"
                  : "bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E2DA] dark:border-slate-700 text-slate-700 dark:text-slate-300"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            value={filterPathway}
            onChange={(e) => {
              setFilterPathway(e.target.value);
              setFilterSubject("all");
              setFilterChapter("all");
            }}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
          >
            <option value="all">All Pathways</option>
            {pathways.map((p) => (
              <option key={p.id} value={p.id}>
                {p.short_title}
              </option>
            ))}
          </select>

          <select
            value={filterSubject}
            onChange={(e) => {
              setFilterSubject(e.target.value);
              setFilterChapter("all");
            }}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white"
          >
            <option value="all">All Subjects</option>
            {filterSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={filterChapter}
            onChange={(e) => setFilterChapter(e.target.value)}
            disabled={filterSubject === "all"}
            className="rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0F294A] dark:text-white disabled:opacity-50"
          >
            <option value="all">
              {filterSubject === "all" ? "Select subject to filter chapters" : "All Chapters"}
            </option>
            {filterChapters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Report Modal Banner */}
      {reportTarget && (
        <form
          onSubmit={handleSubmitReport}
          className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30 p-4 space-y-2.5"
        >
          <p className="text-xs font-bold text-rose-900 dark:text-rose-200">
            Report Inappropriate Content or Spam to Moderators
          </p>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              required
              minLength={5}
              maxLength={600}
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Briefly explain why this post needs moderation review..."
              className="flex-1 rounded-lg border border-rose-200 dark:border-rose-800 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={pending}
                className="rounded-lg bg-rose-700 px-3.5 py-2 text-xs font-bold text-white"
              >
                Submit Report
              </button>
              <button
                type="button"
                onClick={() => {
                  setReportTarget(null);
                  setReportReason("");
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Threads */}
      {visibleThreads.length === 0 ? (
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-10 text-center space-y-2">
          <p className="font-bold text-[#0F294A] dark:text-white">
            No discussions match these filters yet
          </p>
          <p className="text-xs text-slate-500">
            Click &ldquo;Ask Doubt / Find Partner&rdquo; above to start the conversation.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleThreads.map((t) => {
            const canAccept = t.user_id === currentUserId || isAdmin;
            const catMeta =
              CATEGORY_META[t.thread_category] ?? CATEGORY_META.chapter_doubt;

            return (
              <div
                key={t.id}
                className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <AvatarBadge
                      fullName={t.author_handle}
                      avatarUrl={t.author_avatar}
                      size="sm"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#0F294A] dark:text-slate-200">
                          {t.author_handle}
                        </span>
                        <span>•</span>
                        <span>{new Date(t.created_at).toLocaleDateString()}</span>
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-bold ${catMeta.pillClass}`}
                        >
                          {catMeta.label}
                        </span>
                        {t.pathway_label && (
                          <span className="rounded bg-[#FAF9F6] dark:bg-slate-800 border border-[#E5E2DA] dark:border-slate-700 px-2 py-0.5 text-[10px] font-semibold">
                            {t.pathway_label}
                          </span>
                        )}
                        {t.subject_name && (
                          <span className="rounded bg-[#FAF9F6] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold">
                            {t.subject_name}
                          </span>
                        )}
                        {t.chapter_title && (
                          <span className="rounded bg-[#EDF6F2] dark:bg-[#0E2B22] px-2 py-0.5 text-[10px] font-semibold text-[#155742] dark:text-emerald-300">
                            {t.chapter_title}
                          </span>
                        )}
                        {t.accepted_reply_id && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Solved
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0F294A] dark:text-white mt-1">
                        {t.title}
                      </h3>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        triggerCeeAiAssistant({
                          mode: "academic",
                          prompt: `Help me understand this student doubt clearly step by step:\n\nTitle: ${t.title}\n\nDetails: ${t.body}`,
                          contextRef: `community:${t.id}`,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#C7E2D6] dark:border-emerald-800 bg-[#EDF6F2] dark:bg-[#0E2B22] px-3 py-1.5 text-xs font-semibold text-[#155742] dark:text-emerald-300 hover:opacity-90"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      AI Walkthrough
                    </button>
                    <button
                      type="button"
                      onClick={() => setReportTarget({ threadId: t.id })}
                      aria-label="Report thread"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-rose-600"
                    >
                      <Flag className="h-3 w-3" />
                      Report
                    </button>
                  </div>
                </div>

                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  <MathText text={t.body} />
                </div>

                {/* Replies */}
                <div className="pt-3 border-t border-[#ECEAE4] dark:border-slate-800 space-y-2.5">
                  {t.replies.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-lg border p-3.5 text-xs space-y-2 ${
                        r.is_accepted
                          ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                          : "border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#0F294A] dark:text-white">
                            {r.author_handle}
                          </span>
                          {r.is_accepted && (
                            <span className="inline-flex items-center gap-1 rounded bg-[#1B6B52] text-white px-2 py-0.5 text-[10px] font-bold">
                              <BadgeCheck className="h-3 w-3" />
                              Accepted Solution
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {r.user_id !== currentUserId && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                startTransition(async () => {
                                  await toggleHelpfulVoteAction(r.id, r.viewer_voted);
                                  router.refresh();
                                })
                              }
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition-colors ${
                                r.viewer_voted
                                  ? "bg-[#0F294A] text-white"
                                  : "bg-white dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-700 text-slate-600 dark:text-slate-300"
                              }`}
                            >
                              <ThumbsUp className="h-3 w-3" />
                              Helpful ({r.helpful_count})
                            </button>
                          )}
                          {r.user_id === currentUserId && (
                            <span className="text-[11px] text-slate-400">
                              {r.helpful_count} helpful votes
                            </span>
                          )}
                          {canAccept && !r.is_accepted && (
                            <button
                              type="button"
                              disabled={pending}
                              onClick={() =>
                                startTransition(async () => {
                                  await acceptCommunitySolutionAction(t.id, r.id);
                                  router.refresh();
                                })
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-[#C7E2D6] bg-white dark:bg-slate-950 px-2 py-1 text-[11px] font-semibold text-[#155742] dark:text-emerald-300 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Accept Solution
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setReportTarget({ replyId: r.id })}
                            aria-label="Report reply"
                            className="text-slate-400 hover:text-rose-600 p-1"
                          >
                            <Flag className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                        <MathText text={r.body} />
                      </div>
                    </div>
                  ))}

                  {/* Quick reply box */}
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      maxLength={3000}
                      value={replyDrafts[t.id] ?? ""}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({
                          ...prev,
                          [t.id]: e.target.value,
                        }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handlePostReply(t.id);
                        }
                      }}
                      placeholder="Write a peer explanation or answer..."
                      className="flex-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 px-3 py-2 text-xs text-[#0F294A] dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={pending || !(replyDrafts[t.id] ?? "").trim()}
                      onClick={() => handlePostReply(t.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
