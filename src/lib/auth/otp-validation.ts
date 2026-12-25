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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const OTP_REGEX = /^\d{6}$/;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,24}$/;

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
    | "weak_password"
    | "auth_error";
  message: string;
  status: number;
}

export function mapSupabaseAuthError(rawMessage: string): MappedAuthError {
  const lower = rawMessage.toLowerCase();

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
    lower.includes("invalid") ||
    lower.includes("token") ||
    lower.includes("otp")
  ) {
    return {
      code: "invalid_otp",
      message:
        "That 6-digit verification code does not match. Please double-check your inbox and try again.",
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
