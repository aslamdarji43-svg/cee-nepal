import Link from "next/link";
import { Bug, Mail, MessageCircle } from "lucide-react";
import { SUPPORT_CONTACTS } from "@/data/support";

export function SupportContactStrip({
  compact = false,
}: {
  compact?: boolean;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
          Official CEE Nepal Support
        </p>
        <h2
          className={
            compact
              ? "text-base font-extrabold text-[#0B1F3A] dark:text-white"
              : "text-lg font-extrabold text-[#0B1F3A] dark:text-white"
          }
        >
          Need Help, Content Corrections, or Technical Support?
        </h2>
        <p className="text-xs text-slate-600 dark:text-slate-300">
          WhatsApp: <strong>{SUPPORT_CONTACTS.whatsappRaw}</strong> • Email:{" "}
          <strong>{SUPPORT_CONTACTS.email}</strong>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        <a
          href={SUPPORT_CONTACTS.whatsappHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2 text-xs font-bold text-white transition-colors"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp Support
        </a>
        <a
          href={SUPPORT_CONTACTS.mailtoHref}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-[#1D4ED8] hover:opacity-95 px-3.5 py-2 text-xs font-bold text-white transition-opacity"
        >
          <Mail className="h-4 w-4" />
          Email Support
        </a>
        <Link
          href="/feedback"
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-bold text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
        >
          <Bug className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300" />
          Report Bug / Question
        </Link>
      </div>
    </section>
  );
}
