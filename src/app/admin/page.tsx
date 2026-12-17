import { BookOpen, ClipboardList, ShieldCheck, Users } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";

export const metadata = {
  title: "Admin Portal",
};

export default async function AdminPage() {
  const { profile } = await requireAdminProfile();

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0B1F3A] text-white p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-xs font-bold text-amber-200">
            <ShieldCheck className="h-3.5 w-3.5" />
            Server-Verified Admin Access
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-3">
            CEE Nepal Admin Portal
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Signed in as {profile.full_name} ({profile.email}).
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <BookOpen className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3">
            Pathways &amp; Notes
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Content authoring for subjects, chapters, and verified notes will be
            enabled in a future milestone.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <ClipboardList className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3">
            MCQ Question Bank
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Admin-only question &amp; explanation management will connect here in
            the MCQ milestone.
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
          <Users className="h-6 w-6 text-[#1D4ED8]" />
          <h2 className="text-base font-bold text-[#0B1F3A] mt-3">
            Role Security Active
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Public registration always assigns the student role. Admin roles
            must be granted directly in PostgreSQL / Supabase Dashboard.
          </p>
        </div>
      </div>
    </div>
  );
}
