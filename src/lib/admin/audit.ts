import type { SupabaseClient } from "@supabase/supabase-js";

export interface AuditLogInput {
  supabase: SupabaseClient;
  adminId: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  summary: string;
}

/**
 * Persists an administrative audit event. Fails silently if migration 0005
 * has not been applied yet so core admin workflows never break.
 */
export async function logAdminAction({
  supabase,
  adminId,
  action,
  resourceType,
  resourceId = null,
  summary,
}: AuditLogInput): Promise<void> {
  try {
    await supabase.from("admin_activity_logs").insert({
      admin_id: adminId,
      action,
      resource_type: resourceType,
      resource_id: resourceId,
      summary: summary.slice(0, 400),
    });
  } catch {
    // Non-blocking audit insert
  }
}
