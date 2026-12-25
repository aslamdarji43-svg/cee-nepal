"use client";

import { useState } from "react";
import { CheckCircle2, Flag, Loader2, X } from "lucide-react";

interface ReportContentErrorButtonProps {
  resourceLabel: string;
  contextRef: string;
  compact?: boolean;
}

/**
 * Lets students report question key errors, diagram typos, numerical mistakes,
 * or broken explanations directly into `support_tickets` (`category: "content"`).
 */
export function ReportContentErrorButton({
  resourceLabel,
  contextRef,
  compact = true,
}: ReportContentErrorButtonProps) {
  const [open, setOpen] = useState(false);
  const [issueType, setIssueType] = useState("Incorrect answer key");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (details.trim().length < 10) {
      setErrorMsg("Please describe the issue in at least 10 characters.");
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/support/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: "content",
          subject: `[Content Report] ${issueType}: ${resourceLabel}`.slice(0, 155),
          description: `Reference: ${contextRef}\nIssue Type: ${issueType}\n\nDetails:\n${details.trim()}`,
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        error?: string;
      } | null;
      if (!res.ok) {
        setErrorMsg(json?.error ?? "Could not submit report right now.");
      } else {
        setSubmitted(true);
        setDetails("");
      }
    } catch {
      setErrorMsg("Network error while sending report.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          setSubmitted(false);
          setErrorMsg(null);
        }}
        className={`inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-rose-300 dark:hover:border-rose-700 hover:text-rose-600 dark:hover:text-rose-300 transition-colors print:hidden ${
          compact
            ? "px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
            : "px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-200"
        }`}
        title={`Report an error in ${resourceLabel}`}
      >
        <Flag className="h-3 w-3" />
        Report Error
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Report error in ${resourceLabel}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                  Report Content Issue
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate max-w-[280px]">
                  {resourceLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close report modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 space-y-2 text-xs text-emerald-900 dark:text-emerald-200">
                <p className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Thank you! Content report logged for review.
                </p>
                <p>
                  Our academic team will verify this reference (
                  <code>{contextRef}</code>) and update the question bank or note.
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Issue Category
                  </label>
                  <select
                    value={issueType}
                    onChange={(e) => setIssueType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
                  >
                    <option value="Incorrect answer key">Incorrect answer key</option>
                    <option value="Formula, diagram, or reaction typo">
                      Formula, diagram, or reaction typo
                    </option>
                    <option value="Unclear or missing explanation">
                      Unclear or missing explanation
                    </option>
                    <option value="Wrong syllabus or PYQ year label">
                      Wrong syllabus or PYQ year label
                    </option>
                    <option value="Other error">Other error</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    What needs correction?
                  </label>
                  <textarea
                    rows={4}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Please explain the exact discrepancy (at least 10 characters)..."
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-white"
                    required
                  />
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {errorMsg}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 disabled:opacity-60 px-4 py-2 text-xs font-bold text-white"
                  >
                    {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Submit Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
