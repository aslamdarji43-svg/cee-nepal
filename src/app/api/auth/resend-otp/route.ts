import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  AUTH_RATE_LIMITS,
  getClientIp,
  isValidEmail,
  mapSupabaseAuthError,
  maskEmailAddress,
  normalizeEmail,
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

  const rawEmail = typeof body.email === "string" ? body.email : "";
  const email = normalizeEmail(rawEmail);

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const ip = getClientIp(request);
  const ipHourlyLimit = checkRateLimit(
    `auth:resend:ip:${ip}`,
    AUTH_RATE_LIMITS.resendHourlyMax * 2,
    AUTH_RATE_LIMITS.resendHourlyWindowMs
  );
  if (!ipHourlyLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error: `Too many OTP resend requests from this network. Please wait ${ipHourlyLimit.retryAfterSeconds} seconds.`,
        retryAfterSeconds: ipHourlyLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const cooldownLimit = checkRateLimit(
    `auth:resend:cooldown:${email}`,
    1,
    AUTH_RATE_LIMITS.resendCooldownMs
  );
  if (!cooldownLimit.allowed) {
    return NextResponse.json(
      {
        code: "cooldown_active",
        error: `Please wait ${cooldownLimit.retryAfterSeconds} seconds before requesting another 6-digit code.`,
        retryAfterSeconds: cooldownLimit.retryAfterSeconds,
      },
      { status: 429 }
    );
  }

  const hourlyEmailLimit = checkRateLimit(
    `auth:resend:hourly:${email}`,
    AUTH_RATE_LIMITS.resendHourlyMax,
    AUTH_RATE_LIMITS.resendHourlyWindowMs
  );
  if (!hourlyEmailLimit.allowed) {
    return NextResponse.json(
      {
        code: "rate_limited",
        error:
          "Maximum OTP resend limit reached for this hour. Please check your spam folder or try again later.",
        retryAfterSeconds: hourlyEmailLimit.retryAfterSeconds,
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

  const { error: resendError } = await supabase.auth.resend({
    type: "signup",
    email,
  });

  if (resendError) {
    const mapped = mapSupabaseAuthError(resendError.message);
    return NextResponse.json(
      { code: mapped.code, error: mapped.message },
      { status: mapped.status }
    );
  }

  return NextResponse.json(
    {
      sent: true,
      email,
      maskedEmail: maskEmailAddress(email),
      cooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    },
    { status: 200 }
  );
}
