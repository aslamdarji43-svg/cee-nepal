import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidEmail,
  isValidPhoneNumber,
  isValidUsername,
  mapSupabaseAuthError,
  maskEmailAddress,
  maskPhoneNumber,
  normalizeCountryDialCode,
  normalizeEmail,
  normalizePhoneNumber,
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

  const verificationMethod =
    body.verificationMethod === "phone" ? "phone" : "email";
  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);
  const countryCode = normalizeCountryDialCode(
    typeof body.countryCode === "string" ? body.countryCode : "+977"
  );
  const rawPhone = typeof body.phoneNumber === "string" ? body.phoneNumber : "";
  const e164Phone = rawPhone.trim()
    ? normalizePhoneNumber(countryCode, rawPhone)
    : "";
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

  if (verificationMethod === "email") {
    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (e164Phone && !isValidPhoneNumber(countryCode, rawPhone)) {
      return NextResponse.json(
        {
          error:
            "Optional mobile number format is invalid for the selected country code.",
        },
        { status: 400 }
      );
    }
  } else {
    if (!isValidPhoneNumber(countryCode, rawPhone)) {
      return NextResponse.json(
        {
          error:
            countryCode === "+977"
              ? "Please enter a valid 10-digit Nepal mobile number (starting with 98, 97, or 96)."
              : countryCode === "+91"
              ? "Please enter a valid 10-digit India mobile number (starting with 6–9)."
              : "Please enter a valid mobile number for the selected country code.",
        },
        { status: 400 }
      );
    }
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

  const identifierKey = verificationMethod === "phone" ? e164Phone : email;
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

  const targetLimit = checkRateLimit(
    `auth:register:${verificationMethod}:${identifierKey}`,
    AUTH_RATE_LIMITS.registerMax,
    AUTH_RATE_LIMITS.registerWindowMs
  );
  if (!targetLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Please wait ${targetLimit.retryAfterSeconds} seconds before attempting registration again.`,
        retryAfterSeconds: targetLimit.retryAfterSeconds,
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

  const signupMetadata = {
    full_name: fullName,
    learning_pathway: pathway,
    username: rawUsername || null,
    neb_level: nebLevel,
    phone_number: e164Phone || null,
  };

  const { data, error: signUpError } =
    verificationMethod === "phone"
      ? await supabase.auth.signUp({
          phone: e164Phone,
          password,
          options: { data: signupMetadata },
        })
      : await supabase.auth.signUp({
          email,
          password,
          options: { data: signupMetadata },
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
          verificationMethod === "phone"
            ? "An account with this mobile number is already registered. Please sign in with your mobile number or use Email verification."
            : "An account with this email is already registered. Please sign in or reset your password.",
      },
      { status: 409 }
    );
  }

  // Start a server-side cooldown window matching the initial OTP send.
  checkRateLimit(
    `auth:resend:cooldown:${verificationMethod}:${identifierKey}`,
    1,
    AUTH_RATE_LIMITS.resendCooldownMs
  );

  if (
    data.session &&
    (data.user?.email_confirmed_at || data.user?.phone_confirmed_at)
  ) {
    return NextResponse.json(
      {
        status: "authenticated",
        method: verificationMethod,
        email: email || undefined,
        phone: e164Phone || undefined,
        redirectTo: "/dashboard",
      },
      { status: 200 }
    );
  }

  return NextResponse.json(
    {
      status: "verification_required",
      method: verificationMethod,
      email: verificationMethod === "email" ? email : undefined,
      phone: verificationMethod === "phone" ? e164Phone : undefined,
      maskedDestination:
        verificationMethod === "phone"
          ? maskPhoneNumber(e164Phone)
          : maskEmailAddress(email),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    },
    { status: 201 }
  );
}
