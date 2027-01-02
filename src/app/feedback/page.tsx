import { Suspense } from "react";
import { cookies } from "next/headers";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SUPPORT_CONTACTS } from "@/data/support";
import { SupportTicketForm } from "@/components/ui/SupportTicketForm";

export const metadata = {
  title: "Support, Feedback & Bug Reporting",
  description:
    "Contact official CEE Nepal support via WhatsApp or Email, or report MCQ, Smart Notes, CBT/OMR, and technical issues.",
};

async function FeedbackSupportFormSlot({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const [cookieStore, sp] = await Promise.all([cookies(), searchParams]);
  const hasAuthCookie = cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-"));
  let isAuthenticated = false;
  if (hasAuthCookie) {
    const supabase = await createServerSupabaseClient();
    const userRes = supabase ? await supabase.auth.getUser() : null;
    isAuthenticated = Boolean(userRes?.data.user);
  }

  return (
    <SupportTicketForm
      isAuthenticated={isAuthenticated}
      initialCategory={sp.category ?? "technical"}
    />
  );
}

export default function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-[#0B121D] text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4E89] dark:text-emerald-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {/* Official Contact Header */}
        <section className="rounded-xl bg-[#0F294A] border border-[#183B66] text-white p-6 sm:p-8 shadow-xs space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-md bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-semibold text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Official CEE Nepal Support &amp; QA Desk
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              Contact Support, Report Errors &amp; Platform Feedback
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl leading-relaxed">
              Reach us directly on WhatsApp or Email for account help, MCQ/PYQ verification
              reports, Smart Notes feedback, or technical issues.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={SUPPORT_CONTACTS.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B52] hover:bg-[#155742] px-4 py-2.5 text-sm font-semibold text-white transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support ({SUPPORT_CONTACTS.whatsappRaw})
            </a>
            <a
              href={SUPPORT_CONTACTS.mailtoHref}
              className="inline-flex items-center gap-2 rounded-lg bg-white text-[#0F294A] hover:bg-slate-100 px-4 py-2.5 text-sm font-semibold transition-colors"
            >
              <Mail className="h-4 w-4 text-[#1B6B52]" />
              Email Support ({SUPPORT_CONTACTS.email})
            </a>
          </div>
        </section>

        {/* Structured Bug, Content Correction & Suggestion Form */}
        <Suspense fallback={<div className="h-64 rounded-lg border border-slate-200 bg-white dark:bg-slate-900" />}>
          <FeedbackSupportFormSlot searchParams={searchParams} />
        </Suspense>

        {/* Quick Beta QA Verification Guide */}
        <section className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-6 shadow-xs space-y-3">
          <h2 className="font-display text-base font-bold text-[#0F294A] dark:text-white">
            What You Can Report Here
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 dark:text-slate-300">
            {[
              "Report a Bug (layout, mobile, login, or timer issue)",
              "Suggest an Improvement (Smart Notes, Diagrams, or UI)",
              "Report an Incorrect Question / PYQ source or option key",
              "Report Incorrect Study Notes, formulas, or diagram labels",
            ].map((item) => (
              <div
                key={item}
                className="rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 p-3 flex items-start gap-2"
              >
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
