"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  CheckCircle2,
  MessageSquarePlus,
  Send,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import { AvatarBadge } from "@/components/dashboard/AvatarBadge";
import { MathText } from "@/components/math/MathText";
import {
  acceptCommunitySolutionAction,
  createCommunityReplyAction,
  createCommunityThreadAction,
  toggleHelpfulVoteAction,
} from "@/app/dashboard/ecosystem/actions";
import { triggerCeeAiAssistant } from "@/lib/ai/trigger";
import type { CommunityThreadWithMeta } from "@/lib/ecosystem/repository";

interface CommunityClientProps {
  currentUserId: string;
  isAdmin: boolean;
  defaultPathwayId: string | null;
  threads: CommunityThreadWithMeta[];
  pathways: { id: string; slug: string; short_title: string }[];
  subjects: { id: string; pathway_id: string; name: string }[];
}

export function CommunityClient({
  currentUserId,
  isAdmin,
  defaultPathwayId,
  threads,
  pathways,
  subjects,
}: CommunityClientProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filterPathway, setFilterPathway] = useState<string>("all");

  // New doubt form
  const [showComposer, setShowComposer] = useState(false);
  const [pathwayId, setPathwayId] = useState(defaultPathwayId ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  // Per-thread reply draft
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visibleThreads =
    filterPathway === "all"
      ? threads
      : threads.filter((t) => t.pathway_id === filterPathway);

  const filteredSubjects = pathwayId
    ? subjects.filter((s) => s.pathway_id === pathwayId)
    : subjects;

  function handleCreateThread(e: FormEvent) {
    e.preventDefault();
    setFeedback(null);
    startTransition(async () => {
      const res = await createCommunityThreadAction({
        pathwayId: pathwayId || null,
        subjectId: subjectId || null,
        title,
        body,
      });
      if (!res.ok) {
        setFeedback(res.error ?? "Unable to post doubt.");
      } else {
        setTitle("");
        setBody("");
        setShowComposer(false);
        setFeedback("Your doubt is live! Discussing unlocks the First Discussion badge.");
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-200">
            Peer Doubt Discussions
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
            Academic Doubt Q&A Community
          </h1>
          <p className="text-sm text-blue-100/90 mt-1">
            Ask conceptual doubts, upvote helpful explanations, accept best answers, or get instant Gemini AI walkthroughs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowComposer((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] px-4 py-2.5 text-xs font-bold shadow-sm hover:bg-blue-50 shrink-0"
        >
          <MessageSquarePlus className="h-4 w-4 text-[#1D4ED8]" />
          {showComposer ? "Close Composer" : "Ask a Doubt"}
        </button>
      </div>

      {feedback && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-xs font-medium text-blue-900 dark:text-blue-200">
          {feedback}
        </div>
      )}

      {/* Composer */}
      {showComposer && (
        <form
          onSubmit={handleCreateThread}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-sm"
        >
          <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
            Post a New Academic Doubt
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={pathwayId}
              onChange={(e) => {
                setPathwayId(e.target.value);
                setSubjectId("");
              }}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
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
              onChange={(e) => setSubjectId(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="">Any Subject</option>
              {filteredSubjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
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
            placeholder="Summarize your doubt cleanly (e.g. Why is dipole moment of NH3 higher than NF3?)"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
          <textarea
            required
            minLength={10}
            maxLength={4000}
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Describe what you tried or include LaTeX math like $E = mc^2$..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          />
          <div className="flex justify-end gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-[#1D4ED8] px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {pending ? "Posting..." : "Publish Doubt"}
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterPathway("all")}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
            filterPathway === "all"
              ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
              : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
          }`}
        >
          All Pathways ({threads.length})
        </button>
        {pathways.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setFilterPathway(p.id)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              filterPathway === p.id
                ? "bg-[#0B1F3A] text-white dark:bg-[#1D4ED8]"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
            }`}
          >
            {p.short_title}
          </button>
        ))}
      </div>

      {/* Threads */}
      {visibleThreads.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-10 text-center space-y-2">
          <p className="font-bold text-slate-800 dark:text-white">No doubt discussions yet</p>
          <p className="text-xs text-slate-500">Click &ldquo;Ask a Doubt&rdquo; to start the first peer discussion.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleThreads.map((t) => {
            const canAccept = t.user_id === currentUserId || isAdmin;
            return (
              <div
                key={t.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm space-y-4"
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
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {t.author_handle}
                        </span>
                        <span>•</span>
                        <span>{new Date(t.created_at).toLocaleDateString()}</span>
                        {t.pathway_label && (
                          <span className="rounded bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[10px] font-semibold text-[#1D4ED8] dark:text-blue-300">
                            {t.pathway_label}
                          </span>
                        )}
                        {t.subject_name && (
                          <span className="rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                            {t.subject_name}
                          </span>
                        )}
                        {t.accepted_reply_id && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Solved
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-[#0B1F3A] dark:text-white mt-1">
                        {t.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      triggerCeeAiAssistant({
                        mode: "academic",
                        prompt: `Help me understand this student doubt clearly step by step:\n\nTitle: ${t.title}\n\nDetails: ${t.body}`,
                        contextRef: `community:${t.id}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 hover:bg-blue-100 shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Help me understand this doubt
                  </button>
                </div>

                <div className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                  <MathText text={t.body} />
                </div>

                {/* Replies */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  {t.replies.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                        r.is_accepted
                          ? "border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30"
                          : "border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {r.author_handle}
                          </span>
                          {r.is_accepted && (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-bold">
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
                              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 font-semibold transition-colors ${
                                r.viewer_voted
                                  ? "bg-[#1D4ED8] text-white"
                                  : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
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
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-white dark:bg-slate-900 px-2 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Accept Solution
                            </button>
                          )}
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
                      placeholder="Write a helpful explanation..."
                      className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-xs text-slate-900 dark:text-white"
                    />
                    <button
                      type="button"
                      disabled={pending || !(replyDrafts[t.id] ?? "").trim()}
                      onClick={() => handlePostReply(t.id)}
                      className="inline-flex items-center gap-1 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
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
