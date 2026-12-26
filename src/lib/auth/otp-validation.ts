export const OTP_LENGTH = 6;
export const OTP_EXPIRY_MINUTES = 10;
export const OTP_EXPIRY_SECONDS = OTP_EXPIRY_MINUTES * 60;
export const OTP_RESEND_COOLDOWN_SECONDS = 60;

export const AUTH_RATE_LIMITS = {
  registerMax: 5,
  registerWindowMs: 15 * 60 * 1000,
  verifyMax: 6,
  verifyWindowMs: 10 * 60 * 1000,
  resendCooldownMs: OTP_RESEND_COOLDOWN_SECONDS * 1000,
  resendHourlyMax: 5,
  resendHourlyWindowMs: 60 * 60 * 1000,
} as const;

export const VALID_LEARNING_PATHWAYS = ["cee-mecee-bl", "neb-pcb", "prc"] as const;
export type ValidLearningPathway = (typeof VALID_LEARNING_PATHWAYS)[number];

export const VALID_NEB_LEVELS = ["class-11", "class-12"] as const;
export type ValidNebLevel = (typeof VALID_NEB_LEVELS)[number];

export type OtpVerificationMethod = "email" | "phone";

export interface CountryDialCodeOption {
  code: string;
  iso: string;
  label: string;
  placeholder: string;
}

export const COUNTRY_DIAL_CODES: CountryDialCodeOption[] = [
  { code: "+977", iso: "NP", label: "Nepal (+977)", placeholder: "98XXXXXXXX" },
  { code: "+91", iso: "IN", label: "India (+91)", placeholder: "98XXXXXXXX" },
  { code: "+971", iso: "AE", label: "UAE (+971)", placeholder: "50XXXXXXX" },
  { code: "+44", iso: "GB", label: "UK (+44)", placeholder: "7XXXXXXXXX" },
  { code: "+1", iso: "US", label: "USA / Canada (+1)", placeholder: "555XXXXXXX" },
  { code: "+61", iso: "AU", label: "Australia (+61)", placeholder: "4XXXXXXXX" },
  { code: "+81", iso: "JP", label: "Japan (+81)", placeholder: "90XXXXXXXX" },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

export function normalizeCountryDialCode(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  return digits ? `+${digits}` : "+977";
}

export function normalizePhoneNumber(
  countryCode: string,
  rawNationalNumber: string
): string {
  const dial = normalizeCountryDialCode(countryCode);
  const dialDigits = dial.slice(1);
  let digits = rawNationalNumber.trim().replace(/\D/g, "");

  if (digits.startsWith(dialDigits) && digits.length >= dialDigits.length + 7) {
    digits = digits.slice(dialDigits.length);
  }
  digits = digits.replace(/^0+/, "");

  return digits ? `${dial}${digits}` : "";
}

export function parseE164PhoneNumber(rawPhone: string): string {
  const cleaned = rawPhone.trim().replace(/[^\d+]/g, "");
  if (!cleaned) return "";
  const digits = cleaned.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return "";
  return `+${digits}`;
}

export function isValidPhoneNumber(
  countryCode: string,
  rawNationalNumber: string
): boolean {
  const dial = normalizeCountryDialCode(countryCode);
  const e164 = normalizePhoneNumber(dial, rawNationalNumber);
  if (!e164) return false;
  const national = e164.slice(dial.length);

  if (dial === "+977") {
    return /^9[678]\d{8}$/.test(national);
  }
  if (dial === "+91") {
    return /^[6-9]\d{9}$/.test(national);
  }
  return /^\d{7,14}$/.test(national);
}

export function maskPhoneNumber(e164: string): string {
  const parsed = parseE164PhoneNumber(e164);
  if (!parsed) return e164;
  const matchedDial = COUNTRY_DIAL_CODES.find((c) => parsed.startsWith(c.code));
  const dial = matchedDial?.code ?? parsed.slice(0, 3);
  const rest = parsed.slice(dial.length);
  if (rest.length <= 4) {
    return `${dial} ••••`;
  }
  return `${dial} ${rest.slice(0, 2)}••••${rest.slice(-3)}`;
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  const normalized = normalizeEmail(email);
  return normalized.length <= 254 && EMAIL_REGEX.test(normalized);
}

export function sanitizeOtpInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

export function isValidOtpCode(code: string): boolean {
  return OTP_REGEX.test(code.trim());
}

export function isValidUsername(username: string): boolean {
  return USERNAME_REGEX.test(username.trim());
}

export function maskEmailAddress(email: string): string {
  const normalized = normalizeEmail(email);
  const [localPart, domain] = normalized.split("@");
  if (!localPart || !domain) return normalized;
  if (localPart.length <= 2) {
    return `${localPart[0] ?? "*"}***@${domain}`;
  }
  return `${localPart.slice(0, 2)}***${localPart.slice(-1)}@${domain}`;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

export interface MappedAuthError {
  code:
    | "otp_expired"
    | "invalid_otp"
    | "already_registered"
    | "rate_limited"
    | "email_not_confirmed"
    | "phone_not_confirmed"
    | "sms_provider_unavailable"
    | "weak_password"
    | "auth_error";
  message: string;
  status: number;
}

export function mapSupabaseAuthError(rawMessage: string): MappedAuthError {
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes("phone signups are disabled") ||
    lower.includes("phone logins are disabled") ||
    lower.includes("phone_provider_disabled") ||
    lower.includes("unsupported phone provider") ||
    lower.includes("sms_send_failed") ||
    lower.includes("error sending confirmation sms") ||
    lower.includes("error sending sms") ||
    lower.includes("missing twilio") ||
    lower.includes("twilio") ||
    lower.includes("vonage") ||
    lower.includes("messagebird") ||
    lower.includes("textlocal")
  ) {
    return {
      code: "sms_provider_unavailable",
      message:
        "SMS OTP delivery is not configured in Supabase Auth yet (missing SMS provider credentials such as Twilio or Send SMS Hook). Please sign in or verify using Email (Gmail OTP), or configure the Phone SMS provider in Supabase Dashboard.",
      status: 503,
    };
  }

  if (lower.includes("signups not allowed for otp")) {
    return {
      code: "auth_error",
      message:
        "No registered CEE Nepal account was found for that mobile number. Please register first or sign in with Email.",
      status: 404,
    };
  }

  if (
    lower.includes("expired") ||
    lower.includes("otp_expired") ||
    lower.includes("token has expired")
  ) {
    return {
      code: "otp_expired",
      message:
        "This 6-digit verification code has expired (codes are valid for 10 minutes). Please click Resend OTP for a new code.",
      status: 400,
    };
  }

  if (
    lower.includes("token") ||
    lower.includes("otp") ||
    (lower.includes("invalid") && !lower.includes("invalid login"))
  ) {
    return {
      code: "invalid_otp",
      message:
        "That 6-digit verification code does not match. Please double-check your code and try again.",
      status: 400,
    };
  }

  if (
    lower.includes("already registered") ||
    lower.includes("already exists") ||
    lower.includes("user already")
  ) {
    return {
      code: "already_registered",
      message:
        "An account with this email already exists. Please sign in or verify your pending email.",
      status: 409,
    };
  }

  if (
    lower.includes("rate limit") ||
    lower.includes("too many") ||
    lower.includes("security purposes") ||
    lower.includes("you can only request this after")
  ) {
    return {
      code: "rate_limited",
      message:
        "Too many verification requests right now. Please wait 60 seconds before requesting another code.",
      status: 429,
    };
  }

  if (lower.includes("phone not confirmed")) {
    return {
      code: "phone_not_confirmed",
      message:
        "Your mobile number is not verified yet. Enter the 6-digit SMS verification code to activate your account.",
      status: 403,
    };
  }

  if (lower.includes("email not confirmed")) {
    return {
      code: "email_not_confirmed",
      message:
        "Your email is not verified yet. Enter the 6-digit verification code sent to your inbox to activate your account.",
      status: 403,
    };
  }

  if (lower.includes("password")) {
    return {
      code: "weak_password",
      message: rawMessage,
      status: 400,
    };
  }

  return {
    code: "auth_error",
    message: rawMessage || "Authentication could not be completed. Please try again.",
    status: 400,
  };
}
