import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/supabase/config";
import { isValidPathway } from "@/data/pathways";
import {
  buildNonDestructiveProfilePatch,
  extractGoogleUserDetails,
  mapOAuthCallbackError,
} from "@/lib/auth/oauth-profile";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const oauthError = searchParams.get("error");
  const oauthErrorDescription = searchParams.get("error_description");
  const code = searchParams.get("code");
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");
  const next = getSafeRedirectPath(rawNext, "/dashboard");
  const requestedPathway = searchParams.get("pathway");

  if (oauthError) {
    const mapped = mapOAuthCallbackError(oauthError, oauthErrorDescription);
    if (mapped.isCancellation) {
      return NextResponse.redirect(`${origin}/login?message=oauth_cancelled`);
    }
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(mapped.message)}`
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/login?setup=supabase`);
  }

  if (code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      const mapped = mapOAuthCallbackError(error.message);
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(mapped.message)}`
      );
    }

    const user = data.user ?? data.session?.user ?? null;
    if (user) {
      const googleDetails = extractGoogleUserDetails(user);
      const { data: existingProfile } = await supabase
        .from("profiles")
        .select("id, role, is_suspended, full_name, email, avatar_url, learning_pathway, created_at")
        .eq("id", user.id)
        .maybeSingle<{
          id: string;
          role: string;
          is_suspended: boolean;
          full_name: string | null;
          email: string | null;
          avatar_url: string | null;
          learning_pathway: string | null;
          created_at: string;
        }>();

      if (existingProfile?.is_suspended) {
        await supabase.auth.signOut();
        return NextResponse.redirect(`${origin}/login?error=suspended`);
      }

      if (existingProfile) {
        const createdMs = Date.parse(existingProfile.created_at);
        const isFreshSignup =
          Number.isFinite(createdMs) && Date.now() - createdMs < 120_000;
        const patch = buildNonDestructiveProfilePatch(
          existingProfile,
          googleDetails,
          { isFreshSignup, requestedPathway }
        );
        if (patch) {
          await supabase.from("profiles").update(patch).eq("id", user.id);
        }

        if (existingProfile.role === "admin" && !rawNext) {
          return NextResponse.redirect(`${origin}/admin`);
        }
      } else {
        const fallbackPathway = isValidPathway(requestedPathway)
          ? requestedPathway
          : "cee-mecee-bl";
        await supabase.from("profiles").insert({
          id: user.id,
          full_name:
            googleDetails.fullName ??
            (googleDetails.email ? googleDetails.email.split("@")[0] : "CEE Student"),
          email: googleDetails.email,
          avatar_url: googleDetails.avatarUrl,
          learning_pathway: fallbackPathway,
          role: "student",
        });
      }
    }

    return NextResponse.redirect(`${origin}${next}`);
  }

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent(
      "Your verification or sign-in link is invalid or has expired. Please try again."
    )}`
  );
}
