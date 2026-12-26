import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy (Beta Draft)",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060F1E]">
      <Navbar />
      <main className="flex-1 mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-8 py-12 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <article className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 sm:p-10 shadow-sm space-y-6">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 w-fit">
            <Shield className="h-4 w-4" />
            Beta Draft for Review — Not Formal Legal Advice
          </div>

          <h1 className="text-3xl font-extrabold text-[#0B1F3A] dark:text-white">
            CEE Nepal Privacy Policy (Draft)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Last updated: December 2026</p>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              1. Information We Collect
            </h2>
            <p>
              When you register for CEE Nepal, we store your full name, email
              address, chosen learning pathway, optional profile photo, lesson
              progress, bookmarks, and examination attempts. Authentication
              credentials are handled securely by Supabase Auth and are never
              stored in plain text by our application.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              2. How Student Data Is Used
            </h2>
            <p>
              Your data is used strictly to provide your student dashboard, save
              your study progress, grade practice tests on the server, and
              display your personal performance analytics. We do not sell student
              data to third parties or share your individual exam scores with
              other students.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              3. Access Controls &amp; Security
            </h2>
            <p>
              Database Row Level Security ensures students can only access their
              own profile, bookmarks, lesson progress, and examination attempts.
              Authorized administrators only view aggregated platform metrics
              and account status tools required to support beta users.
            </p>
          </section>

          <section className="space-y-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            <h2 className="text-base font-bold text-[#0B1F3A] dark:text-white">
              4. Account Deletion &amp; Questions
            </h2>
            <p>
              During the beta period, students may request profile updates or
              account removal through our{" "}
              <Link href="/feedback" className="text-[#1D4ED8] dark:text-cyan-300 font-semibold hover:underline">
                Beta Feedback &amp; Support
              </Link>{" "}
              channel.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
