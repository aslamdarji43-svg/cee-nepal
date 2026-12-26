import type { LearningPathwayId } from "../../types/database";

const OAUTH_VALID_PATHWAYS = ["cee-mecee-bl", "neb-pcb", "prc"] as const;

function isValidOAuthPathway(value: unknown): value is LearningPathwayId {
  return (
    typeof value === "string" &&
    OAUTH_VALID_PATHWAYS.includes(value as (typeof OAUTH_VALID_PATHWAYS)[number])
  );
}

export interface OAuthUserDetails {
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
}

export interface ExistingProfileSnapshot {
  full_name: string | null;
  email: string | null;
  avatar_url: string | null;
  learning_pathway?: string | null;
}

export interface OAuthCallbackErrorResult {
  code:
    | "oauth_cancelled"
    | "google_provider_disabled"
    | "duplicate_account"
    | "oauth_error";
  message: string;
  isCancellation: boolean;
}

function sanitizeAvatarUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function extractGoogleUserDetails(user: {
  email?: string | null;
  user_metadata?: Record<string, unknown> | null;
}): OAuthUserDetails {
  const metadata = user.user_metadata ?? {};
  const email = typeof user.email === "string" ? user.email.trim().toLowerCase() : "";

  const rawFullName =
    typeof metadata.full_name === "string" && metadata.full_name.trim()
      ? metadata.full_name.trim()
      : typeof metadata.name === "string" && metadata.name.trim()
      ? metadata.name.trim()
      : null;

  const avatarUrl =
    sanitizeAvatarUrl(metadata.avatar_url) ?? sanitizeAvatarUrl(metadata.picture);

  return {
    email,
    fullName: rawFullName && rawFullName.length >= 2 ? rawFullName : null,
    avatarUrl,
  };
}

/**
 * Produces a non-destructive profile patch so Google OAuth only fills missing
 * fields and never overwrites a student's customized name, avatar, phone, or pathway.
 */
export function buildNonDestructiveProfilePatch(
  existing: ExistingProfileSnapshot,
  googleDetails: OAuthUserDetails,
  options?: {
    isFreshSignup?: boolean;
    requestedPathway?: string | null;
  }
): Partial<{
  full_name: string;
  email: string;
  avatar_url: string;
  learning_pathway: LearningPathwayId;
}> | null {
  const patch: Partial<{
    full_name: string;
    email: string;
    avatar_url: string;
    learning_pathway: LearningPathwayId;
  }> = {};

  const currentName = (existing.full_name ?? "").trim();
  if (!currentName && googleDetails.fullName) {
    patch.full_name = googleDetails.fullName;
  }

  const currentEmail = (existing.email ?? "").trim();
  if (!currentEmail && googleDetails.email) {
    patch.email = googleDetails.email;
  }

  const currentAvatar = (existing.avatar_url ?? "").trim();
  if (!currentAvatar && googleDetails.avatarUrl) {
    patch.avatar_url = googleDetails.avatarUrl;
  }

  if (
    options?.isFreshSignup &&
    isValidOAuthPathway(options.requestedPathway) &&
    existing.learning_pathway !== options.requestedPathway
  ) {
    patch.learning_pathway = options.requestedPathway;
  }

  return Object.keys(patch).length > 0 ? patch : null;
}

export function mapOAuthCallbackError(
  rawError: string | null | undefined,
  rawDescription?: string | null
): OAuthCallbackErrorResult {
  const combined = `${rawError ?? ""} ${rawDescription ?? ""}`.trim();
  const lower = combined.toLowerCase();

  if (
    lower.includes("access_denied") ||
    lower.includes("user cancelled") ||
    lower.includes("user canceled") ||
    lower.includes("cancelled") ||
    lower.includes("canceled")
  ) {
    return {
      code: "oauth_cancelled",
      message: "Google sign-in was cancelled. You can try again or sign in with your email.",
      isCancellation: true,
    };
  }

  if (
    lower.includes("provider is not enabled") ||
    lower.includes("unsupported provider")
  ) {
    return {
      code: "google_provider_disabled",
      message:
        "Google authentication is not enabled in Supabase Auth yet. Enable Google under Authentication → Providers in Supabase Dashboard, or sign in with your email below.",
      isCancellation: false,
    };
  }

  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("identity_already_exists") ||
    lower.includes("email_exists") ||
    lower.includes("manual linking")
  ) {
    return {
      code: "duplicate_account",
      message:
        "An account with this email already exists using another sign-in method. Please sign in with your email and password or Gmail OTP.",
      isCancellation: false,
    };
  }

  return {
    code: "oauth_error",
    message:
      "We could not complete Google sign-in right now. Please try again or use Email sign-in.",
    isCancellation: false,
  };
}
