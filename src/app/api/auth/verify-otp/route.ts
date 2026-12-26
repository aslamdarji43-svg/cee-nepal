import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getSafeRedirectPath } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidEmail,
  isValidOtpCode,
  mapSupabaseAuthError,
  normalizeEmail,
  parseE164PhoneNumber,
  sanitizeOtpInput,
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

  const method = body.method === "phone" ? "phone" : "email";
  const flow = body.flow === "login" ? "login" : "signup";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);
  const rawPhone = typeof body.phone === "string" ? body.phone : "";
  const phone = parseE164PhoneNumber(rawPhone);
  const rawToken = typeof body.token === "string" ? body.token : "";
  const token = sanitizeOtpInput(rawToken);
  const nextPath = getSafeRedirectPath(
    typeof body.next === "string" ? body.next : null,
    "/dashboard"
  );

  if (method === "email" && !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please provide the email address you registered with." },
      { status: 400 }
    );
  }

  if (method === "phone" && !phone) {
    return NextResponse.json(
      { error: "Please provide the mobile number you registered with." },
      { status: 400 }
    );
  }

  if (!isValidOtpCode(token)) {
    return NextResponse.json(
      {
        code: "invalid_otp_format",
        error: "Please enter the complete 6-digit numeric verification code.",
      },
      { status: 400 }
    );
  }

  const identifier = method === "phone" ? phone : email;
  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(
    `auth:verify:ip:${ip}`,
    AUTH_RATE_LIMITS.verifyMax * 3,
    AUTH_RATE_LIMITS.verifyWindowMs
  );
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many verification attempts. Please wait ${ipLimit.retryAfterSeconds} seconds before trying again.`,
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const targetLimit = checkRateLimit(
    `auth:verify:${method}:${identifier}`,
    AUTH_RATE_LIMITS.verifyMax,
    AUTH_RATE_LIMITS.verifyWindowMs
  );
  if (!targetLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many incorrect verification attempts. Please wait ${targetLimit.retryAfterSeconds} seconds or request a new OTP.`,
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

  const { data, error: verifyError } =
    method === "phone"
      ? await supabase.auth.verifyOtp({
          phone,
          token,
          type: "sms",
        })
      : await supabase.auth.verifyOtp({
          email,
          token,
          type: flow === "login" ? "email" : "signup",
        });

  if (verifyError) {
    const mapped = mapSupabaseAuthError(verifyError.message);
    return NextResponse.json(
      { code: mapped.code, error: mapped.message },
      { status: mapped.status }
    );
  }

  if (!data.user || !data.session) {
    return NextResponse.json(
      {
        code: "verification_incomplete",
        error:
          "Verification did not create an active session. Please sign in with your password.",
      },
      { status: 400 }
    );
  }

  // Safely sync optional profile fields saved during registration without modifying role.
  const metadata = data.user.user_metadata ?? {};
  const optionalUpdates: Record<string, string | null> = {};
  if (typeof metadata.username === "string" && metadata.username.trim()) {
    optionalUpdates.username = metadata.username.trim();
  }
  if (typeof metadata.neb_level === "string" && metadata.neb_level.trim()) {
    optionalUpdates.neb_level = metadata.neb_level.trim();
  }

  if (Object.keys(optionalUpdates).length > 0) {
    await supabase
      .from("profiles")
      .update(optionalUpdates)
      .eq("id", data.user.id);
  }

  return NextResponse.json(
    {
      verified: true,
      method,
      redirectTo: nextPath,
    },
    { status: 200 }
  );
}
