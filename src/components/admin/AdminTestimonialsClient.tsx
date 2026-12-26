"use client";

import { CheckCircle2, Sparkles, Star, Trash2, XCircle } from "lucide-react";
import { moderateTestimonialAction } from "@/app/admin/testimonials/actions";
import type { StudentTestimonialRecord } from "@/types/database";

interface AdminTestimonialsClientProps {
  items: StudentTestimonialRecord[];
}

export function AdminTestimonialsClient({ items }: AdminTestimonialsClientProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D192B] p-10 text-center text-sm text-slate-600 dark:text-slate-300">
        No student testimonials submitted yet. Registered students can submit genuine feedback from their Profile Settings page.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <article
          key={item.id}
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
                  {item.display_name}
                </h2>
                <span className="rounded-md bg-blue-50 dark:bg-blue-950/60 px-2 py-0.5 text-[11px] font-bold text-[#1D4ED8] dark:text-cyan-300">
                  {item.pathway}
                </span>
                {item.target_batch && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {item.target_batch}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 mt-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < item.rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300 dark:text-slate-700"
                    }`}
                  />
                ))}
                <span className="text-[11px] text-slate-500 dark:text-slate-400 ml-2">
                  Submitted {new Date(item.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {item.is_featured && (
                <span className="rounded-full bg-purple-100 dark:bg-purple-950/70 px-2.5 py-0.5 text-[11px] font-bold text-purple-800 dark:text-purple-300">
                  Featured
                </span>
              )}
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                  item.status === "approved"
                    ? "bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300"
                    : item.status === "rejected"
                    ? "bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300"
                    : "bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300"
                }`}
              >
                {item.status}
              </span>
            </div>
          </div>

          <p className="rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-100 dark:border-slate-800 p-4 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            &ldquo;{item.quote}&rdquo;
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {item.status !== "approved" && (
              <form action={moderateTestimonialAction}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="decision" value="approve" />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Approve &amp; Publish
                </button>
              </form>
            )}

            <form action={moderateTestimonialAction}>
              <input type="hidden" name="id" value={item.id} />
              <input
                type="hidden"
                name="decision"
                value={item.is_featured ? "unfeature" : "feature"}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/50 px-3.5 py-1.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {item.is_featured ? "Remove Featured" : "Approve & Feature"}
              </button>
            </form>

            {item.status !== "rejected" && (
              <form action={moderateTestimonialAction}>
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="decision" value="reject" />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-3.5 py-1.5 text-xs font-bold text-amber-800 dark:text-amber-300"
                >
                  <XCircle className="h-3.5 w-3.5" />
                  Unpublish / Reject
                </button>
              </form>
            )}

            <form action={moderateTestimonialAction} className="ml-auto">
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="decision" value="delete" />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-800 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </form>
          </div>
        </article>
      ))}
    </div>
  );
}
