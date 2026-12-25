"use client";

import { useMemo, useState, useTransition } from "react";
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { updateSupportTicketStatusAction } from "@/app/admin/support/actions";

export interface AdminSupportTicketItem {
  id: string;
  userId: string;
  submitterName: string;
  submitterEmail: string;
  category: string;
  subject: string;
  description: string;
  affectedPage: string | null;
  attachmentSignedUrl: string | null;
  status: string;
  adminNote: string;
  createdAt: string;
}

export function AdminSupportClient({
  initialTickets,
}: {
  initialTickets: AdminSupportTicketItem[];
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const t of initialTickets) map[t.id] = t.adminNote;
    return map;
  });
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      if (statusFilter !== "all" && t.status !== statusFilter) return false;
      if (categoryFilter !== "all" && t.category !== categoryFilter) return false;
      return true;
    });
  }, [tickets, statusFilter, categoryFilter]);

  function handleStatusChange(
    ticketId: string,
    status: "open" | "in_review" | "resolved"
  ) {
    setPendingId(ticketId);
    setFeedbackMsg(null);
    const adminNote = draftNotes[ticketId] ?? "";

    startTransition(async () => {
      const res = await updateSupportTicketStatusAction({
        ticketId,
        status,
        adminNote,
      });
      setPendingId(null);
      if (!res.ok) {
        setFeedbackMsg(res.error ?? "Failed to update ticket.");
        return;
      }
      setTickets((prev) =>
        prev.map((t) =>
          t.id === ticketId ? { ...t, status, adminNote } : t
        )
      );
      setFeedbackMsg(`Ticket #${ticketId.slice(0, 8)} marked ${status}.`);
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Filter className="h-4 w-4 text-slate-400 mr-1" />
          {(["all", "open", "in_review", "resolved"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 font-bold capitalize transition-colors ${
                statusFilter === st
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
              }`}
            >
              {st.replace("_", " ")} (
              {st === "all"
                ? tickets.length
                : tickets.filter((t) => t.status === st).length}
              )
            </button>
          ))}
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-white"
        >
          <option value="all">All Categories</option>
          <option value="content">Content / MCQ / Notes</option>
          <option value="exam">Exam / OMR</option>
          <option value="login">Login &amp; Account</option>
          <option value="technical">Technical Bug</option>
          <option value="other">Other / Suggestion</option>
        </select>
      </div>

      {feedbackMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs font-bold text-emerald-800 dark:text-emerald-200"
        >
          {feedbackMsg}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-10 text-center space-y-2">
          <MessageSquare className="h-8 w-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-[#0B1F3A] dark:text-white">
            No support tickets match this filter
          </p>
          <p className="text-xs text-slate-500">
            Student bug reports, MCQ error flags, and feedback from `/feedback` appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((t) => {
            const busy = pendingId === t.id;
            return (
              <article
                key={t.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                      <span
                        className={`rounded-full px-2.5 py-0.5 uppercase ${
                          t.status === "resolved"
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                            : t.status === "in_review"
                              ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                              : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300"
                        }`}
                      >
                        {t.status.replace("_", " ")}
                      </span>
                      <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 uppercase text-slate-700 dark:text-slate-300">
                        {t.category}
                      </span>
                      <span className="text-slate-500 flex items-center gap-1 font-medium">
                        <Clock className="h-3 w-3" />
                        {new Date(t.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                      {t.subject}
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      From: <strong>{t.submitterName}</strong> ({t.submitterEmail})
                      {t.affectedPage ? ` • Page: ${t.affectedPage}` : ""}
                    </p>
                  </div>

                  {t.attachmentSignedUrl && (
                    <a
                      href={t.attachmentSignedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 px-3 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300"
                    >
                      View Screenshot
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <pre className="whitespace-pre-wrap font-sans text-xs sm:text-sm text-slate-700 dark:text-slate-200 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 p-3.5">
                  {t.description}
                </pre>

                <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <input
                    type="text"
                    value={draftNotes[t.id] ?? ""}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({ ...prev, [t.id]: e.target.value }))
                    }
                    placeholder="Admin resolution note (internal audit)..."
                    className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
                  />
                  <div className="flex flex-wrap gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusChange(t.id, "in_review")}
                      className="inline-flex items-center gap-1 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-800"
                    >
                      {busy && <Loader2 className="h-3 w-3 animate-spin" />}
                      Mark In Review
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStatusChange(t.id, "resolved")}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
