import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  getClientIp,
  isValidPhoneNumber,
  maskPhoneNumber,
  normalizeCountryDialCode,
  normalizePhoneNumber,
} from "@/lib/auth/otp-validation";

/**
 * Stores or clears an authenticated student's optional mobile number
 * for future verification without sending any SMS or WhatsApp OTP.
 */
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
      { error: "You must be signed in to update your mobile number." },
      { status: 401 }
    );
  }

  const action =
    body.action === "clear_optional" ? "clear_optional" : "save_optional";

  const ip = getClientIp(request);
  const saveLimit = checkRateLimit(
    `auth:phone-save:${user.id}:${ip}`,
    10,
    10 * 60 * 1000
  );
  if (!saveLimit.allowed) {
    return NextResponse.json(
      {
        error: `Too many phone update attempts. Please wait ${saveLimit.retryAfterSeconds} seconds.`,
      },
      { status: 429 }
    );
  }

  if (action === "clear_optional") {
    const { error } = await supabase.rpc("save_optional_profile_phone", {
      p_phone_number: "",
    });
    if (error) {
      return NextResponse.json(
        { error: "Could not clear mobile number right now." },
        { status: 500 }
      );
    }
    return NextResponse.json({
      saved: true,
      phone: null,
      maskedPhone: null,
    });
  }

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

  const { data: savedPhone, error: rpcError } = await supabase.rpc(
    "save_optional_profile_phone",
    {
      p_phone_number: e164Phone,
    }
  );

  if (rpcError) {
    return NextResponse.json(
      { error: rpcError.message || "Could not save mobile number right now." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    saved: true,
    phone: savedPhone ?? e164Phone,
    maskedPhone: maskPhoneNumber(String(savedPhone ?? e164Phone)),
  });
}
