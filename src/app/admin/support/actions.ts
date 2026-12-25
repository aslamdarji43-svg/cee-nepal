"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/admin/audit";

export async function updateSupportTicketStatusAction(input: {
  ticketId: string;
  status: "open" | "in_review" | "resolved";
  adminNote: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { userId } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false, error: "Database unavailable." };

  const validStatus =
    input.status === "open" ||
    input.status === "in_review" ||
    input.status === "resolved";
  if (!validStatus) {
    return { ok: false, error: "Invalid status value." };
  }

  const { error } = await supabase
    .from("support_tickets")
    .update({
      status: input.status,
      admin_note: input.adminNote.trim().slice(0, 1500) || null,
      reviewed_by: userId,
    })
    .eq("id", input.ticketId);

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminAction({
    supabase,
    adminId: userId,
    action: `support_ticket_${input.status}`,
    resourceType: "support_ticket",
    resourceId: input.ticketId,
    summary: `Updated support ticket ${input.ticketId.slice(0, 8)} to ${input.status}`,
  });

  revalidatePath("/admin/support");
  revalidatePath("/admin");
  return { ok: true };
}
