import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidEmail,
  isValidUsername,
  mapSupabaseAuthError,
  maskEmailAddress,
  normalizeEmail,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
  VALID_LEARNING_PATHWAYS,
  VALID_NEB_LEVELS,
} from "@/lib/auth/otp-validation";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);
  const password = typeof body.password === "string" ? body.password : "";
  const pathway = typeof body.pathway === "string" ? body.pathway.trim() : "";
  const rawNebLevel =
    typeof body.nebLevel === "string" ? body.nebLevel.trim() : "";
  const rawUsername =
    typeof body.username === "string" ? body.username.trim() : "";

  if (fullName.length < 2 || fullName.length > 120) {
    return NextResponse.json(
      { error: "Please enter your full name (2 to 120 characters)." },
      { status: 400 }
    );
  }

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters long." },
      { status: 400 }
    );
  }

  if (
    !VALID_LEARNING_PATHWAYS.includes(
      pathway as (typeof VALID_LEARNING_PATHWAYS)[number]
    )
  ) {
    return NextResponse.json(
      { error: "Please choose a valid learning pathway." },
      { status: 400 }
    );
  }

  const nebLevel =
    pathway === "neb-pcb"
      ? VALID_NEB_LEVELS.includes(
          rawNebLevel as (typeof VALID_NEB_LEVELS)[number]
        )
        ? rawNebLevel
        : "class-11"
      : null;

  if (rawUsername && !isValidUsername(rawUsername)) {
    return NextResponse.json(
      {
        error:
          "Username must be 3 to 24 characters using only letters, numbers, and underscores.",
      },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(
    `auth:register:ip:${ip}`,
    AUTH_RATE_LIMITS.registerMax * 2,
    AUTH_RATE_LIMITS.registerWindowMs
  );
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many registration attempts from this network. Please wait ${ipLimit.retryAfterSeconds} seconds.`,
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const emailLimit = checkRateLimit(
    `auth:register:email:${email}`,
    AUTH_RATE_LIMITS.registerMax,
    AUTH_RATE_LIMITS.registerWindowMs
  );
  if (!emailLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Please wait ${emailLimit.retryAfterSeconds} seconds before attempting registration for this email again.`,
        retryAfterSeconds: emailLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service is not configured yet." },
      { status: 503 }
    );
  }

  const { data, error: signUpError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Role is never accepted from the client; the DB trigger assigns 'student'.
      data: {
        full_name: fullName,
        learning_pathway: pathway,
        username: rawUsername || null,
        neb_level: nebLevel,
      },
    },
  });

  if (signUpError) {
    const mapped = mapSupabaseAuthError(signUpError.message);
    return NextResponse.json(
      { code: mapped.code, error: mapped.message },
      { status: mapped.status }
    );
  }

  // Supabase hides duplicate confirmed signups with an empty identities array.
  if (
    data.user &&
    Array.isArray(data.user.identities) &&
    data.user.identities.length === 0
  ) {
    return NextResponse.json(
      {
        code: "already_registered",
        error:
          "An account with this email is already registered. Please sign in or reset your password.",
      },
      { status: 409 }
    );
  }

  // Start a server-side cooldown window matching the initial OTP send.
  checkRateLimit(
    `auth:resend:cooldown:${email}`,
    1,
    AUTH_RATE_LIMITS.resendCooldownMs
  );

  if (data.session && data.user?.email_confirmed_at) {
    return NextResponse.json(
      {
        status: "authenticated",
        email,
        redirectTo: "/dashboard",
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      status: "verification_required",
      email,
      maskedEmail: maskEmailAddress(email),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    },
    { status: 201 }
  );
}
