"use client";

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { SupabaseSetupNotice } from "@/components/auth/SupabaseSetupNotice";
import {
  getSafeRedirectPath,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import {
  COUNTRY_DIAL_CODES,
  isValidEmail,
  isValidPhoneNumber,
  maskEmailAddress,
  maskPhoneNumber,
  normalizeEmail,
  normalizePhoneNumber,
  OTP_EXPIRY_MINUTES,
  OTP_LENGTH,
  OTP_RESEND_COOLDOWN_SECONDS,
  parseE164PhoneNumber,
  sanitizeOtpInput,
  type OtpVerificationMethod,
} from "@/lib/auth/otp-validation";

export function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();

  const initialMethod: OtpVerificationMethod =
    searchParams.get("method") === "phone" ? "phone" : "email";
  const initialFlow: "signup" | "login" =
    searchParams.get("flow") === "login" ? "login" : "signup";
  const initialEmail = normalizeEmail(searchParams.get("email") ?? "");
  const initialPhone = parseE164PhoneNumber(searchParams.get("phone") ?? "");
  const nextPath = getSafeRedirectPath(searchParams.get("next"), "/dashboard");
  const initialCooldown =
    searchParams.get("sent") === "1" ? OTP_RESEND_COOLDOWN_SECONDS : 0;

  const [method, setMethod] = useState<OtpVerificationMethod>(initialMethod);
  const [flow] = useState<"signup" | "login">(initialFlow);
  const [email, setEmail] = useState(initialEmail);
  const [countryCode, setCountryCode] = useState("+977");
  const [phone, setPhone] = useState(initialPhone);
  const [editingTarget, setEditingTarget] = useState(
    initialMethod === "phone" ? !initialPhone : !initialEmail
  );
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [cooldown, setCooldown] = useState<number>(initialCooldown);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (!editingTarget) {
      inputRefs.current[0]?.focus();
    }
  }, [editingTarget]);

  const resolvedPhone =
    method === "phone"
      ? parseE164PhoneNumber(phone) ||
        (isValidPhoneNumber(countryCode, phone)
          ? normalizePhoneNumber(countryCode, phone)
          : "")
      : "";
  const code = digits.join("");
  const isCodeComplete = code.length === OTP_LENGTH;
  const hasValidTarget =
    method === "phone" ? Boolean(resolvedPhone) : isValidEmail(email);

  function focusBox(index: number) {
    const clamped = Math.max(0, Math.min(OTP_LENGTH - 1, index));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select();
  }

  function applyPastedOrMultiCharDigits(startIndex: number, raw: string) {
    const cleaned = sanitizeOtpInput(raw);
    if (!cleaned) return;

    setDigits((prev) => {
      const next = [...prev];
      const offsetStart = cleaned.length === OTP_LENGTH ? 0 : startIndex;
      for (
        let i = 0;
        i < cleaned.length && offsetStart + i < OTP_LENGTH;
        i++
      ) {
        next[offsetStart + i] = cleaned[i] ?? "";
      }
      return next;
    });

    const targetIndex =
      cleaned.length === OTP_LENGTH
        ? OTP_LENGTH - 1
        : Math.min(OTP_LENGTH - 1, startIndex + cleaned.length);
    window.requestAnimationFrame(() => focusBox(targetIndex));
  }

  function handleBoxChange(index: number, value: string) {
    setError(null);
    setSuccessMessage(null);

    if (value.length > 1) {
      applyPastedOrMultiCharDigits(index, value);
      return;
    }

    const digit = value.replace(/\D/g, "");
    setDigits((prev) => {
      const next = [...prev];
      next[index] = digit;
      return next;
    });

    if (digit && index < OTP_LENGTH - 1) {
      focusBox(index + 1);
    }
  }

  function handleBoxKeyDown(
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) {
    if (event.key === "Backspace") {
      event.preventDefault();
      setError(null);

      if (digits[index]) {
        setDigits((prev) => {
          const next = [...prev];
          next[index] = "";
          return next;
        });
      } else if (index > 0) {
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = "";
          return next;
        });
        focusBox(index - 1);
      }
      return;
    }

    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusBox(index - 1);
      return;
    }

    if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      event.preventDefault();
      focusBox(index + 1);
    }
  }

  function handleBoxPaste(
    index: number,
    event: ClipboardEvent<HTMLInputElement>
  ) {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text");
    setError(null);
    setSuccessMessage(null);
    applyPastedOrMultiCharDigits(index, pasted);
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setInfoMessage(null);
    setSuccessMessage(null);

    if (!configured) {
      setError("Authentication service is not configured yet.");
      return;
    }

    if (!hasValidTarget) {
      setError(
        method === "phone"
          ? "Please enter the valid mobile number (with country code e.g. +97798...) you registered with."
          : "Please enter the valid email address you registered with."
      );
      setEditingTarget(true);
      return;
    }

    if (!isCodeComplete) {
      setError("Please enter all 6 digits of your verification code.");
      return;
    }

    setVerifying(true);
    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          flow,
          email: method === "email" ? normalizeEmail(email) : undefined,
          phone: method === "phone" ? resolvedPhone : undefined,
          token: code,
          next: nextPath,
        }),
      });

      const data = (await response.json()) as {
        verified?: boolean;
        redirectTo?: string;
        error?: string;
      };

      if (!response.ok || !data.verified) {
        setError(
          data.error ?? "Could not verify your 6-digit code. Please try again."
        );
        return;
      }

      setSuccessMessage(
        method === "phone"
          ? "Mobile number verified! Redirecting you to your CEE Nepal student dashboard..."
          : "Email verified! Redirecting you to your CEE Nepal student dashboard..."
      );
      router.push(data.redirectTo || nextPath);
      router.refresh();
    } catch {
      setError(
        "Network error while verifying OTP. Please check your connection and try again."
      );
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendOtp() {
    setError(null);
    setInfoMessage(null);
    setSuccessMessage(null);

    if (!hasValidTarget) {
      setError(
        method === "phone"
          ? "Enter your valid mobile number with country code first."
          : "Enter a valid email address first to resend your verification code."
      );
      setEditingTarget(true);
      return;
    }

    if (cooldown > 0 || resending) return;

    setResending(true);
    try {
      const normalizedEmail = normalizeEmail(email);
      const parsedPhone = resolvedPhone;

      const response = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          method,
          flow,
          email: method === "email" ? normalizedEmail : undefined,
          phone: method === "phone" ? parsedPhone : undefined,
        }),
      });

      const data = (await response.json()) as {
        sent?: boolean;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        error?: string;
      };

      if (!response.ok || !data.sent) {
        if (
          typeof data.retryAfterSeconds === "number" &&
          data.retryAfterSeconds > 0
        ) {
          setCooldown(data.retryAfterSeconds);
        }
        setError(
          data.error ?? "Could not resend OTP right now. Please try again."
        );
        return;
      }

      setDigits(Array(OTP_LENGTH).fill(""));
      setCooldown(data.cooldownSeconds ?? OTP_RESEND_COOLDOWN_SECONDS);
      setInfoMessage(
        method === "phone"
          ? `A fresh 6-digit SMS verification code has been sent to ${maskPhoneNumber(parsedPhone)}.`
          : `A fresh 6-digit verification code has been sent to ${maskEmailAddress(normalizedEmail)}.`
      );
      window.requestAnimationFrame(() => focusBox(0));
    } catch {
      setError("Network error while sending a new OTP. Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={handleVerify} className="space-y-5" noValidate>
      {!configured && <SupabaseSetupNotice />}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setMethod("email");
            setEditingTarget(!email);
            setError(null);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
            method === "email"
              ? "border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/60 text-[#0B1F3A] dark:text-white"
              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          }`}
        >
          <MailCheck className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
          Gmail / Email OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setMethod("phone");
            setEditingTarget(!phone);
            setError(null);
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${
            method === "phone"
              ? "border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/60 text-[#0B1F3A] dark:text-white"
              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
          }`}
        >
          <Smartphone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
          Mobile SMS OTP
        </button>
      </div>

      <div className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 p-4 space-y-2">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0B1F3A] text-white dark:bg-blue-600">
            {method === "phone" ? (
              <Smartphone className="h-4.5 w-4.5" />
            ) : (
              <MailCheck className="h-4.5 w-4.5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
              {method === "phone"
                ? "We've sent a 6-digit SMS verification code to your mobile number."
                : "We've sent a 6-digit verification code to your email address."}
            </p>
            {(method === "phone" ? resolvedPhone : email) && !editingTarget ? (
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-2.5 py-1 font-semibold text-[#0F294A] dark:text-emerald-300">
                  {method === "phone" ? maskPhoneNumber(resolvedPhone) : email}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingTarget(true)}
                  className="font-semibold text-[#1D4E89] hover:text-[#0F294A] dark:text-blue-300"
                >
                  Change {method === "phone" ? "number" : "email"}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {editingTarget && (
        <div>
          <label
            htmlFor="otp-target"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
          >
            {method === "phone"
              ? "Registered mobile number"
              : "Registered email address"}
          </label>
          <div className="flex gap-2">
            {method === "phone" && (
              <select
                aria-label="Country dial code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-32 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 px-2 py-2.5 text-xs font-semibold text-slate-900 dark:text-slate-100"
              >
                {COUNTRY_DIAL_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            )}
            <input
              id="otp-target"
              type={method === "phone" ? "tel" : "email"}
              required
              value={method === "phone" ? phone : email}
              onChange={(event) => {
                if (method === "phone") setPhone(event.target.value);
                else setEmail(event.target.value);
                setError(null);
              }}
              placeholder={
                method === "phone" ? "98XXXXXXXX" : "student@example.com"
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[#1B6B52] focus:outline-none focus:ring-2 focus:ring-[#1B6B52]/20"
            />
            {hasValidTarget && (
              <button
                type="button"
                onClick={() => setEditingTarget(false)}
                className="shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Use
              </button>
            )}
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {infoMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-sm text-blue-800 dark:text-blue-200"
        >
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{infoMessage}</span>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-2">
          <label
            htmlFor="otp-digit-0"
            className="text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            Enter 6-digit verification code
          </label>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            Expires in {OTP_EXPIRY_MINUTES} min
          </span>
        </div>

        <div
          className="flex items-center justify-between gap-1.5 sm:gap-2.5"
          aria-label="6-digit OTP verification input"
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              id={`otp-digit-${index}`}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              aria-label={`Verification digit ${index + 1} of ${OTP_LENGTH}`}
              value={digit}
              disabled={verifying || Boolean(successMessage)}
              onChange={(event) => handleBoxChange(index, event.target.value)}
              onKeyDown={(event) => handleBoxKeyDown(index, event)}
              onPaste={(event) => handleBoxPaste(index, event)}
              onFocus={(event) => event.target.select()}
              className={`h-12 w-full max-w-[3.25rem] sm:h-14 rounded-xl border text-center font-mono text-xl sm:text-2xl font-bold transition-all focus:outline-none focus:ring-2 ${
                digit
                  ? "border-blue-600 bg-blue-50/60 dark:bg-blue-950/40 text-[#0B1F3A] dark:text-white ring-blue-600/20"
                  : "border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950/60 text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:ring-blue-600/20"
              }`}
            />
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Tip: You can paste all 6 digits directly from your clipboard.
        </p>
      </div>

      <button
        type="submit"
        disabled={
          verifying ||
          !configured ||
          !isCodeComplete ||
          !hasValidTarget ||
          Boolean(successMessage)
        }
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-[#132E54] dark:hover:bg-blue-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{verifying ? "Verifying OTP..." : "Verify OTP"}</span>
      </button>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={handleResendOtp}
          disabled={
            cooldown > 0 || resending || !configured || Boolean(successMessage)
          }
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2 text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
        >
          {resending ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5" />
          )}
          <span>
            {resending
              ? "Sending new code..."
              : cooldown > 0
              ? `Resend OTP in ${cooldown}s`
              : "Resend OTP"}
          </span>
        </button>

        <div className="flex items-center justify-center gap-4 text-xs text-slate-600 dark:text-slate-400">
          <Link
            href="/register"
            className="font-medium hover:text-[#0B1F3A] dark:hover:text-white"
          >
            Back to Register
          </Link>
          <Link
            href="/login"
            className="font-semibold text-blue-700 dark:text-blue-400 hover:text-blue-800"
          >
            Sign in
          </Link>
        </div>
      </div>
    </form>
  );
}
