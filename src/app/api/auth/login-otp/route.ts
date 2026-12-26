import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidEmail,
  isValidPhoneNumber,
  mapSupabaseAuthError,
  maskEmailAddress,
  maskPhoneNumber,
  normalizeCountryDialCode,
  normalizeEmail,
  normalizePhoneNumber,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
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

  const method = body.method === "email" ? "email" : "phone";
  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);
  const countryCode = normalizeCountryDialCode(
    typeof body.countryCode === "string" ? body.countryCode : "+977"
  );
  const rawPhone = typeof body.phoneNumber === "string" ? body.phoneNumber : "";

  if (method === "email" && !isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid registered email address." },
      { status: 400 }
    );
  }

  if (method === "phone" && !isValidPhoneNumber(countryCode, rawPhone)) {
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

  const e164Phone =
    method === "phone" ? normalizePhoneNumber(countryCode, rawPhone) : "";
  const identifier = method === "phone" ? e164Phone : email;
  const ip = getClientIp(request);

  const ipLimit = checkRateLimit(
    `auth:login-otp:ip:${ip}`,
    AUTH_RATE_LIMITS.resendHourlyMax * 2,
    AUTH_RATE_LIMITS.resendHourlyWindowMs
  );
  if (!ipLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many OTP requests from this network. Please wait ${ipLimit.retryAfterSeconds} seconds.`,
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const cooldown = checkRateLimit(
    `auth:resend:cooldown:${method}:${identifier}`,
    1,
    AUTH_RATE_LIMITS.resendCooldownMs
  );
  if (!cooldown.allowed) {
    return NextResponse.json(
      {
        code: "cooldown_active",
        error: `Please wait ${cooldown.retryAfterSeconds} seconds before requesting another 6-digit login code.`,
        retryAfterSeconds: cooldown.retryAfterSeconds,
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

  const { error: otpError } =
    method === "phone"
      ? await supabase.auth.signInWithOtp({
          phone: e164Phone,
          options: { shouldCreateUser: false },
        })
      : await supabase.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false },
        });

  if (otpError) {
    const mapped = mapSupabaseAuthError(otpError.message);
    return NextResponse.json(
      { code: mapped.code, error: mapped.message },
      { status: mapped.status }
    );
  }

  return NextResponse.json({
    sent: true,
    method,
    email: method === "email" ? email : undefined,
    phone: method === "phone" ? e164Phone : undefined,
    maskedDestination:
      method === "phone" ? maskPhoneNumber(e164Phone) : maskEmailAddress(email),
    cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    expiresInMinutes: OTP_EXPIRY_MINUTES,
  });
}
