"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { logAdminAction } from "@/lib/admin/audit";

export interface StudentActionResult {
  success?: string;
  error?: string;
}

export async function toggleStudentSuspensionAction(
  studentId: string,
  suspend: boolean,
  reason?: string
): Promise<StudentActionResult> {
  try {
    const { userId: adminId, profile } = await requireAdminProfile();
    const supabase = await createServerSupabaseClient();

    if (!supabase || profile.role !== "admin") {
      return { error: "Unauthorized: Administrator access is required." };
    }

    if (!studentId || studentId === adminId) {
      return { error: "Invalid student account selected." };
    }

    // Never allow suspending an admin account via student management
    const { data: target, error: fetchError } = await supabase
      .from("profiles")
      .select("id, full_name, role")
      .eq("id", studentId)
      .maybeSingle<{ id: string; full_name: string; role: string }>();

    if (fetchError || !target) {
      return { error: "Student profile not found." };
    }

    if (target.role !== "student") {
      return { error: "Only student accounts can be managed here." };
    }

    const cleanReason = (reason ?? "").trim().slice(0, 250);
    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        is_suspended: suspend,
        suspended_at: suspend ? new Date().toISOString() : null,
        suspension_reason: suspend ? cleanReason || "Suspended by administrator" : null,
      })
      .eq("id", studentId)
      .eq("role", "student");

    if (updateError) {
      return { error: updateError.message };
    }

    await logAdminAction({
      supabase,
      adminId,
      action: suspend ? "student.suspended" : "student.reactivated",
      resourceType: "student",
      resourceId: studentId,
      summary: `${suspend ? "Suspended" : "Reactivated"} student ${target.full_name}${
        suspend && cleanReason ? ` (${cleanReason})` : ""
      }.`,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/students");
    return {
      success: suspend
        ? `Suspended ${target.full_name}.`
        : `Reactivated ${target.full_name}.`,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? err.message
          : "Unable to update student status.",
    };
  }
}
