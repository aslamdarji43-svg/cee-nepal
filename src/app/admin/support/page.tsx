import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  AdminSupportClient,
  type AdminSupportTicketItem,
} from "@/components/admin/AdminSupportClient";

export const metadata = {
  title: "Support & Bug Queue | Admin",
};

export default async function AdminSupportPage() {
  await requireAdminProfile();
  const supabase = await createServerSupabaseClient();

  let items: AdminSupportTicketItem[] = [];

  if (supabase) {
    const { data: ticketRows } = await supabase
      .from("support_tickets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    const rows = (ticketRows ?? []) as Array<{
      id: string;
      user_id: string;
      category: string;
      subject: string;
      description: string;
      affected_page: string | null;
      attachment_path: string | null;
      status: string;
      admin_note: string | null;
      created_at: string;
    }>;

    const userIds = Array.from(new Set(rows.map((r) => r.user_id)));
    const { data: profileRows } =
      userIds.length > 0
        ? await supabase
            .from("profiles")
            .select("id, full_name, email")
            .in("id", userIds)
        : { data: [] };

    const profileMap = new Map(
      ((profileRows ?? []) as Array<{ id: string; full_name: string; email: string }>).map(
        (p) => [p.id, p]
      )
    );

    items = await Promise.all(
      rows.map(async (r) => {
        const sub = profileMap.get(r.user_id);
        let attachmentSignedUrl: string | null = null;
        if (r.attachment_path) {
          const { data: signed } = await supabase.storage
            .from("support-attachments")
            .createSignedUrl(r.attachment_path, 600);
          attachmentSignedUrl = signed?.signedUrl ?? null;
        }
        return {
          id: r.id,
          userId: r.user_id,
          submitterName: sub?.full_name ?? "Student",
          submitterEmail: sub?.email ?? "",
          category: r.category,
          subject: r.subject,
          description: r.description,
          affectedPage: r.affected_page,
          attachmentSignedUrl,
          status: r.status,
          adminNote: r.admin_note ?? "",
          createdAt: r.created_at,
        };
      })
    );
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
          Support, Content Errors &amp; Bug Queue
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Review student-submitted bug reports, MCQ/PYQ answer key flags, and Smart Notes corrections.
        </p>
      </div>

      <AdminSupportClient initialTickets={items} />
    </div>
  );
}
