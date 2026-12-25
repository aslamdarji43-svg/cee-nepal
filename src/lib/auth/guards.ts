import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidPathway } from "@/data/pathways";
import type { StudentProfile } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  profile: StudentProfile;
}

/**
 * Fetches the verified Supabase user and their database profile on the server.
 * Redirects unauthenticated visitors to /login.
 */
export async function requireAuthenticatedProfile(
  nextPath = "/dashboard"
): Promise<AuthContext> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    redirect(`/login?setup=supabase&next=${encodeURIComponent(nextPath)}`);
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  if (!user.email_confirmed_at) {
    const params = new URLSearchParams({ next: nextPath });
    if (user.email) {
      params.set("email", user.email);
    }
    redirect(`/verify-email?${params.toString()}`);
  }

  const { data: existingProfile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<StudentProfile>();

  if (profileError) {
    throw new Error(
      `Unable to load your student profile (${profileError.message}). Make sure the Supabase SQL migration has been applied.`
    );
  }

  if (existingProfile) {
    if (existingProfile.is_suspended) {
      await supabase.auth.signOut();
      redirect("/login?error=suspended");
    }

    return {
      userId: user.id,
      email: user.email ?? existingProfile.email,
      profile: existingProfile,
    };
  }

  // Fallback self-heal if an account existed before the database trigger was created.
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName =
    typeof metadata.full_name === "string" && metadata.full_name.trim().length >= 2
      ? metadata.full_name.trim()
      : (user.email ?? "Student").split("@")[0];
  const rawPathway = isValidPathway(metadata.learning_pathway)
    ? metadata.learning_pathway
    : "cee-mecee-bl";

  const { data: createdProfile, error: insertError } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      full_name: rawName,
      email: user.email ?? "",
      learning_pathway: rawPathway,
      role: "student",
    })
    .select("*")
    .single<StudentProfile>();

  if (insertError || !createdProfile) {
    throw new Error(
      `Profile record could not be initialized (${insertError?.message ?? "unknown error"}).`
    );
  }

  return {
    userId: user.id,
    email: user.email ?? createdProfile.email,
    profile: createdProfile,
  };
}

/**
 * Strictly verifies admin role on the server using the persisted database profile.
 * Never trusts client-side state or signup metadata.
 */
export async function requireAdminProfile(): Promise<AuthContext> {
  const context = await requireAuthenticatedProfile("/admin");

  if (context.profile.role !== "admin") {
    redirect("/dashboard?error=unauthorized");
  }

  return context;
}
