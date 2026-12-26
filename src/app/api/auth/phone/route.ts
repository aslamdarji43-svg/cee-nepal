import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidOtpCode,
  isValidPhoneNumber,
  mapSupabaseAuthError,
  maskPhoneNumber,
  normalizeCountryDialCode,
  normalizePhoneNumber,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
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

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Authentication service is not configured yet." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "You must be signed in to link or verify a mobile number." },
      { status: 401 }
    );
  }

  const action =
    body.action === "verify_link_otp" ? "verify_link_otp" : "send_link_otp";
  const countryCode = normalizeCountryDialCode(
    typeof body.countryCode === "string" ? body.countryCode : "+977"
  );
  const rawPhone = typeof body.phoneNumber === "string" ? body.phoneNumber : "";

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

  const e164Phone = normalizePhoneNumber(countryCode, rawPhone);
  const ip = getClientIp(request);

  if (action === "send_link_otp") {
    const cooldown = checkRateLimit(
      `auth:phone-link:cooldown:${user.id}`,
      1,
      AUTH_RATE_LIMITS.resendCooldownMs
    );
    if (!cooldown.allowed) {
      return NextResponse.json(
        {
          code: "cooldown_active",
          error: `Please wait ${cooldown.retryAfterSeconds} seconds before requesting another SMS code.`,
          retryAfterSeconds: cooldown.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const hourly = checkRateLimit(
      `auth:phone-link:hourly:${user.id}:${ip}`,
      AUTH_RATE_LIMITS.resendHourlyMax,
      AUTH_RATE_LIMITS.resendHourlyWindowMs
    );
    if (!hourly.allowed) {
      return NextResponse.json(
        {
          code: "rate_limited",
          error: "Maximum SMS OTP requests reached for this hour.",
          retryAfterSeconds: hourly.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    // Prevent duplicate verified phone numbers across accounts
    const { data: available } = await supabase.rpc(
      "check_phone_registration_available",
      { p_phone_number: e164Phone }
    );
    if (available === false) {
      return NextResponse.json(
        {
          code: "already_registered",
          error:
            "This mobile number is already verified on another CEE Nepal student account.",
        },
        { status: 409 }
      );
    }

    const { error: updateError } = await supabase.auth.updateUser({
      phone: e164Phone,
    });

    if (updateError) {
      const mapped = mapSupabaseAuthError(updateError.message);
      return NextResponse.json(
        { code: mapped.code, error: mapped.message },
        { status: mapped.status }
      );
    }

    return NextResponse.json({
      sent: true,
      phone: e164Phone,
      maskedPhone: maskPhoneNumber(e164Phone),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      expiresInMinutes: OTP_EXPIRY_MINUTES,
    });
  }

  // verify_link_otp
  const rawToken = typeof body.token === "string" ? body.token : "";
  const token = sanitizeOtpInput(rawToken);
  if (!isValidOtpCode(token)) {
    return NextResponse.json(
      { error: "Please enter the complete 6-digit SMS verification code." },
      { status: 400 }
    );
  }

  const verifyLimit = checkRateLimit(
    `auth:phone-link:verify:${user.id}`,
    AUTH_RATE_LIMITS.verifyMax,
    AUTH_RATE_LIMITS.verifyWindowMs
  );
  if (!verifyLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many incorrect attempts. Please wait ${verifyLimit.retryAfterSeconds} seconds.`,
        retryAfterSeconds: verifyLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const { error: verifyError } = await supabase.auth.verifyOtp({
    phone: e164Phone,
    token,
    type: "phone_change",
  });

  if (verifyError) {
    const mapped = mapSupabaseAuthError(verifyError.message);
    return NextResponse.json(
      { code: mapped.code, error: mapped.message },
      { status: mapped.status }
    );
  }

  return NextResponse.json({
    verified: true,
    phone: e164Phone,
    maskedPhone: maskPhoneNumber(e164Phone),
  });
}
