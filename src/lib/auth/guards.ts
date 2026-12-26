import { cache } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isValidPathway } from "@/data/pathways";
import type { StudentProfile } from "@/types/database";

export interface AuthContext {
  userId: string;
  email: string;
  profile: StudentProfile;
}

type CachedAuthResolution =
  | { status: "unconfigured" }
  | { status: "unauthenticated" }
  | { status: "unconfirmed"; email: string | null; phone: string | null }
  | { status: "suspended" }
  | { status: "ok"; context: AuthContext };

const resolveAuthContextForRequest = cache(
  async (): Promise<CachedAuthResolution> => {
    await connection();

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { status: "unconfigured" };
    }

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return { status: "unauthenticated" };
    }

    if (!user.email_confirmed_at && !user.phone_confirmed_at) {
      return {
        status: "unconfirmed",
        email: user.email ?? null,
        phone: user.phone ?? null,
      };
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
        return { status: "suspended" };
      }

      return {
        status: "ok",
        context: {
          userId: user.id,
          email: user.email ?? existingProfile.email,
          profile: {
            ...existingProfile,
            email_verified_at:
              existingProfile.email_verified_at ?? user.email_confirmed_at ?? null,
            phone_verified_at:
              existingProfile.phone_verified_at ?? user.phone_confirmed_at ?? null,
            phone_number:
              existingProfile.phone_number ??
              (user.phone
                ? user.phone.startsWith("+")
                  ? user.phone
                  : `+${user.phone}`
                : null),
          },
        },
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
      status: "ok",
      context: {
        userId: user.id,
        email: user.email ?? createdProfile.email,
        profile: createdProfile,
      },
    };
  }
);

/**
 * Fetches the verified Supabase user and their database profile on the server
 * (deduplicated per request across Layout + Page via React.cache).
 * Redirects unauthenticated visitors to /login.
 */
export async function requireAuthenticatedProfile(
  nextPath = "/dashboard"
): Promise<AuthContext> {
  const result = await resolveAuthContextForRequest();

  switch (result.status) {
    case "unconfigured":
      redirect(`/login?setup=supabase&next=${encodeURIComponent(nextPath)}`);
    case "unauthenticated":
      redirect(`/login?next=${encodeURIComponent(nextPath)}`);
    case "unconfirmed": {
      const params = new URLSearchParams({ next: nextPath });
      if (result.phone && !result.email) {
        params.set("method", "phone");
        params.set(
          "phone",
          result.phone.startsWith("+") ? result.phone : `+${result.phone}`
        );
      } else if (result.email) {
        params.set("method", "email");
        params.set("email", result.email);
      }
      redirect(`/verify-email?${params.toString()}`);
    }
    case "suspended":
      redirect("/login?error=suspended");
    case "ok":
      return result.context;
  }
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
