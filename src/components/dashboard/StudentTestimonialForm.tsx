"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, MessageSquareHeart, Star } from "lucide-react";
import type { LearningPathwayId } from "@/types/database";

interface StudentTestimonialFormProps {
  defaultName: string;
  defaultPathway: LearningPathwayId;
  existingReview?: {
    display_name: string;
    target_batch: string;
    quote: string;
    rating: number;
    status: "pending" | "approved" | "rejected";
  } | null;
}

export function StudentTestimonialForm({
  defaultName,
  defaultPathway,
  existingReview,
}: StudentTestimonialFormProps) {
  const [displayName, setDisplayName] = useState(
    existingReview?.display_name ?? defaultName
  );
  const [targetBatch, setTargetBatch] = useState(
    existingReview?.target_batch ?? "MECEE-BL Aspirant"
  );
  const [pathway, setPathway] = useState<LearningPathwayId>(defaultPathway);
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [quote, setQuote] = useState(existingReview?.quote ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const isLockedApproved = existingReview?.status === "approved";

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setMessage(null);

    if (quote.trim().length < 20) {
      setError("Please share at least 20 characters about your genuine study experience.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/testimonials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          pathway,
          targetBatch: targetBatch.trim(),
          rating,
          quote: quote.trim(),
        }),
      });
      const data = (await res.json()) as {
        submitted?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.submitted) {
        setError(data.error ?? "Unable to save review.");
        return;
      }
      setMessage(
        data.message ??
          "Submitted! An administrator will review your feedback before publishing."
      );
    } catch {
      setError("Network error while submitting your review.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="submit-testimonial"
      className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white flex items-center gap-2">
            <MessageSquareHeart className="h-5 w-5 text-[#1D4ED8] dark:text-cyan-300" />
            Share Your Genuine CEE Nepal Review
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
            All student testimonials are reviewed by an administrator before appearing publicly on the homepage.
          </p>
        </div>
        {existingReview && (
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${
              existingReview.status === "approved"
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : existingReview.status === "rejected"
                ? "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
                : "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
            }`}
          >
            Status: {existingReview.status}
          </span>
        )}
      </div>

      {isLockedApproved ? (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-4 text-sm text-emerald-900 dark:text-emerald-200 space-y-1">
          <p className="font-bold flex items-center gap-1.5">
            <CheckCircle2 className="h-4 w-4" />
            Your verified review is live on CEE Nepal:
          </p>
          <p className="italic">&ldquo;{existingReview.quote}&rdquo;</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs sm:text-sm text-red-800 dark:text-red-300"
            >
              {error}
            </div>
          )}
          {message && (
            <div
              role="status"
              className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3.5 py-2.5 text-xs sm:text-sm text-emerald-800 dark:text-emerald-200"
            >
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Name Shown Publicly
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Exam Goal / Batch
              </label>
              <input
                type="text"
                maxLength={60}
                value={targetBatch}
                onChange={(e) => setTargetBatch(e.target.value)}
                placeholder="e.g. MECEE-BL 2027 Aspirant"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Pathway
              </label>
              <select
                value={pathway}
                onChange={(e) =>
                  setPathway(e.target.value as LearningPathwayId)
                }
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="cee-mecee-bl">CEE / MECEE-BL</option>
                <option value="neb-pcb">NEB Class 11 &amp; 12</option>
                <option value="prc">PRC Preparation</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Your Honest Rating
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              How has CEE Nepal helped your preparation? (20–500 characters)
            </label>
            <textarea
              rows={3}
              required
              minLength={20}
              maxLength={500}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Mention specific features that helped you — e.g., Botany visual diagrams, PYQ practice, or mistake notebook..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:opacity-95 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {existingReview ? "Update Pending Review" : "Submit for Admin Review"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
