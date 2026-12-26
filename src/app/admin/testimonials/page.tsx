import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { AdminTestimonialsClient } from "@/components/admin/AdminTestimonialsClient";
import type { StudentTestimonialRecord } from "@/types/database";

export const metadata = {
  title: "Student Testimonials Moderation | Admin",
};

export default async function AdminTestimonialsPage() {
  await requireAdminProfile();
  const supabase = await createServerSupabaseClient();

  let items: StudentTestimonialRecord[] = [];
  if (supabase) {
    const { data } = await supabase
      .from("student_testimonials")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);
    items = (data ?? []) as StudentTestimonialRecord[];
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8] hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Admin Overview
        </Link>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-2">
          Genuine Student Testimonials Queue
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Only approved reviews submitted by verified student accounts appear publicly on CEE Nepal.
        </p>
      </div>

      <AdminTestimonialsClient items={items} />
    </div>
  );
}
