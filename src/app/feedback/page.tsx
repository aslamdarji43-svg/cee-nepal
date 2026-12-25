import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail, MessageCircle, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { SUPPORT_CONTACTS } from "@/data/support";
import { SupportTicketForm } from "@/components/ui/SupportTicketForm";

export const metadata = {
  title: "Support, Feedback & Bug Reporting | CEE Nepal",
  description:
    "Contact official CEE Nepal support via WhatsApp or Email, or report MCQ, Smart Notes, CBT/OMR, and technical issues.",
};

export default async function FeedbackPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const supabase = await createServerSupabaseClient();
  const [userRes, sp] = await Promise.all([
    supabase ? supabase.auth.getUser() : Promise.resolve({ data: { user: null } }),
    searchParams,
  ]);
  const isAuthenticated = Boolean(userRes.data.user);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#060F1E] text-slate-900 dark:text-slate-100">
      <Navbar />
      <main className="flex-1 mx-auto max-w-4xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {/* Official Contact Header */}
        <section className="rounded-2xl bg-gradient-to-br from-[#071426] via-[#0B1F3A] to-[#123058] text-white p-6 sm:p-8 shadow-md space-y-5">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-bold text-cyan-200">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              Official CEE Nepal Support &amp; Beta QA Desk
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Contact Support, Report Errors &amp; Beta Feedback
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 max-w-2xl leading-relaxed">
              Reach us directly on WhatsApp or Email for account help, MCQ/PYQ verification
              reports, Smart Notes feedback, or technical issues.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={SUPPORT_CONTACTS.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-3 text-sm font-bold text-white shadow-sm transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support ({SUPPORT_CONTACTS.whatsappRaw})
            </a>
            <a
              href={SUPPORT_CONTACTS.mailtoHref}
              className="inline-flex items-center gap-2 rounded-xl bg-white text-[#0B1F3A] hover:bg-blue-50 px-5 py-3 text-sm font-bold shadow-sm transition-colors"
            >
              <Mail className="h-4 w-4 text-[#1D4ED8]" />
              Email Support ({SUPPORT_CONTACTS.email})
            </a>
          </div>
        </section>

        {/* Structured Bug, Content Correction & Suggestion Form */}
        <SupportTicketForm
          isAuthenticated={isAuthenticated}
          initialCategory={sp.category ?? "technical"}
        />

        {/* Quick Beta QA Verification Guide */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D192B] p-6 shadow-sm space-y-3">
          <h2 className="text-base font-extrabold text-[#0B1F3A] dark:text-white">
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
