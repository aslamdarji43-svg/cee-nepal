"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  Send,
} from "lucide-react";
import { SUPPORT_CATEGORIES, SUPPORT_CONTACTS } from "@/data/support";

export function SupportTicketForm({
  isAuthenticated,
  initialCategory = "technical",
}: {
  isAuthenticated: boolean;
  initialCategory?: string;
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState(initialCategory);
  const [affectedPage, setAffectedPage] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [stepsToReproduce, setStepsToReproduce] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedLabel =
    SUPPORT_CATEGORIES.find((c) => c.id === selectedCategoryId)?.label ??
    "General Support";

  const apiCategory =
    selectedCategoryId === "content_mcq" ? "content" : selectedCategoryId;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg(null);
    setErrorMsg(null);

    if (!isAuthenticated) {
      setErrorMsg(
        "Please sign in first to save a support ticket in your account, or contact us directly via WhatsApp or Email below."
      );
      return;
    }

    if (subject.trim().length < 4) {
      setErrorMsg("Please enter a short summary subject (4+ characters).");
      return;
    }

    if (description.trim().length < 10) {
      setErrorMsg("Please provide a clear description (10+ characters).");
      return;
    }

    if (screenshotFile && screenshotFile.size > 3 * 1024 * 1024) {
      setErrorMsg("Screenshot must be 3 MB or smaller (PNG, JPG, or WEBP).");
      return;
    }

    setSubmitting(true);
    const fullDescription = [
      `Category: ${selectedLabel}`,
      affectedPage.trim() ? `Affected Page / Feature: ${affectedPage.trim()}` : null,
      "",
      "Description:",
      description.trim(),
      stepsToReproduce.trim()
        ? `\nSteps to Reproduce:\n${stepsToReproduce.trim()}`
        : null,
    ]
      .filter((x) => x !== null)
      .join("\n")
      .slice(0, 2950);

    try {
      const formData = new FormData();
      formData.set("category", apiCategory);
      formData.set("subject", `[${selectedLabel}] ${subject.trim()}`.slice(0, 155));
      formData.set("description", fullDescription);
      if (affectedPage.trim()) {
        formData.set("affectedPage", affectedPage.trim().slice(0, 200));
      }
      if (screenshotFile) {
        formData.set("screenshot", screenshotFile);
      }

      const res = await fetch("/api/support/tickets", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json().catch(() => null)) as {
        error?: string;
        ticket?: { id?: string; attachment_path?: string | null };
      } | null;

      if (!res.ok) {
        setErrorMsg(
          data?.error ??
            "Could not save your ticket on the server. Please use WhatsApp or Email support below so your issue isn't missed."
        );
      } else {
        const refId = data?.ticket?.id?.slice(0, 8) ?? "confirmed";
        const attText = data?.ticket?.attachment_path
          ? " with screenshot attached"
          : "";
        setSuccessMsg(
          `Support ticket #${refId} saved${attText} for Admin review. Thank you for helping improve CEE Nepal!`
        );
        setSubject("");
        setAffectedPage("");
        setDescription("");
        setStepsToReproduce("");
        setScreenshotFile(null);
      }
    } catch {
      setErrorMsg(
        "Network error while submitting ticket. Please reach us directly via WhatsApp (+9779817452019) or Email (aslamdarji43@gmail.com)."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 sm:p-8 space-y-5"
    >
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold text-[#0F294A] dark:text-white">
          Structured Support, Content Correction &amp; Bug Form
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {isAuthenticated
            ? "Reports (plus optional screenshots) are stored securely in PostgreSQL for Admin review."
            : "Sign in to submit directly into the database queue, or use WhatsApp/Email below without signing in."}
        </p>
      </div>

      {!isAuthenticated && (
        <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            You are browsing as a guest. Sign in to submit tickets in-app, or reach support immediately via WhatsApp / Email.
          </span>
          <Link
            href="/login?next=/feedback"
            className="rounded-lg bg-[#0F294A] px-3 py-1.5 font-semibold text-white shrink-0"
          >
            Sign In
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="support-category"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Issue Category
          </label>
          <select
            id="support-category"
            value={selectedCategoryId}
            onChange={(e) => setSelectedCategoryId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
          >
            {SUPPORT_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="support-page"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Page or Feature Affected
          </label>
          <input
            id="support-page"
            type="text"
            value={affectedPage}
            onChange={(e) => setAffectedPage(e.target.value)}
            placeholder="e.g. /dashboard/notes/mechanics or OMR Sheet"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="support-subject"
          className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Short Summary Subject
        </label>
        <input
          id="support-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
          minLength={4}
          maxLength={140}
          placeholder="e.g. Capacitor formula diagram label typo / PYQ #14 answer check"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
        />
      </div>

      <div>
        <label
          htmlFor="support-description"
          className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
        >
          Detailed Description
        </label>
        <textarea
          id="support-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          minLength={10}
          maxLength={2400}
          placeholder="Describe what happened, what question/chapter was involved, or what improvement you suggest..."
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2.5 text-sm text-[#0B1F3A] dark:text-white"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="support-steps"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Steps to Reproduce (Optional)
          </label>
          <textarea
            id="support-steps"
            rows={2}
            value={stepsToReproduce}
            onChange={(e) => setStepsToReproduce(e.target.value)}
            placeholder="1. Open... 2. Tap... 3. See..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs sm:text-sm text-[#0B1F3A] dark:text-white"
          />
        </div>

        <div>
          <label
            htmlFor="support-screenshot"
            className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5"
          >
            Screenshot Upload (Optional PNG/JPG/WEBP ≤ 3 MB)
          </label>
          <input
            id="support-screenshot"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null;
              setScreenshotFile(file);
            }}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-xs text-slate-600 dark:text-slate-300"
          />
          {screenshotFile && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-300 mt-1">
              Ready to upload: {screenshotFile.name} (
              {Math.max(1, Math.round(screenshotFile.size / 1024))} KB)
            </p>
          )}
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3.5 text-xs text-rose-800 dark:text-rose-200 space-y-2"
        >
          <p className="flex items-start gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </p>
          <div className="flex flex-wrap gap-2 pl-6">
            <a
              href={SUPPORT_CONTACTS.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
            >
              <MessageCircle className="h-3 w-3" />
              WhatsApp {SUPPORT_CONTACTS.whatsappRaw}
            </a>
            <a
              href={SUPPORT_CONTACTS.mailtoHref}
              className="inline-flex items-center gap-1 rounded-lg bg-[#0B1F3A] px-2.5 py-1 text-[11px] font-bold text-white"
            >
              <Mail className="h-3 w-3" />
              Email {SUPPORT_CONTACTS.email}
            </a>
          </div>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-3.5 text-xs text-emerald-900 dark:text-emerald-200 flex items-center gap-2 font-semibold"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          Need urgent help? WhatsApp {SUPPORT_CONTACTS.whatsappRaw}
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] hover:bg-blue-700 disabled:opacity-60 px-5 py-2.5 text-sm font-bold text-white"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {submitting ? "Submitting Report..." : "Submit Report"}
        </button>
      </div>
    </form>
  );
}
