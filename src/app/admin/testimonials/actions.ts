"use server";

import { revalidatePath } from "next/cache";
import { requireAdminProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function moderateTestimonialAction(formData: FormData) {
  const { userId } = await requireAdminProfile();
  const supabase = await createServerSupabaseClient();
  if (!supabase) return;

  const id = String(formData.get("id") ?? "").trim();
  const decision = String(formData.get("decision") ?? "").trim();
  if (!id) return;

  if (decision === "delete") {
    await supabase.from("student_testimonials").delete().eq("id", id);
  } else if (
    decision === "approve" ||
    decision === "reject" ||
    decision === "feature" ||
    decision === "unfeature"
  ) {
    const patch: Record<string, unknown> = {
      reviewed_by: userId,
      reviewed_at: new Date().toISOString(),
    };
    if (decision === "approve") {
      patch.status = "approved";
    } else if (decision === "reject") {
      patch.status = "rejected";
      patch.is_featured = false;
    } else if (decision === "feature") {
      patch.status = "approved";
      patch.is_featured = true;
    } else if (decision === "unfeature") {
      patch.is_featured = false;
    }

    await supabase.from("student_testimonials").update(patch).eq("id", id);
  }

  revalidatePath("/");
  revalidatePath("/admin/testimonials");
}
