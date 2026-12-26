"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  MailCheck,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import {
  COUNTRY_DIAL_CODES,
  isValidPhoneNumber,
  maskPhoneNumber,
  OTP_RESEND_COOLDOWN_SECONDS,
  sanitizeOtpInput,
} from "@/lib/auth/otp-validation";

interface AccountVerificationCardProps {
  email: string;
  emailVerifiedAt?: string | null;
  phoneNumber?: string | null;
  phoneVerifiedAt?: string | null;
}

export function AccountVerificationCard({
  email,
  emailVerifiedAt,
  phoneNumber,
  phoneVerifiedAt,
}: AccountVerificationCardProps) {
  const router = useRouter();
  const [countryCode, setCountryCode] = useState("+977");
  const [localPhone, setLocalPhone] = useState("");
  const [otpSentTo, setOtpSentTo] = useState<string | null>(null);
  const [otpToken, setOtpToken] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  async function handleSendSmsOtp() {
    setError(null);
    setStatusMessage(null);

    if (!isValidPhoneNumber(countryCode, localPhone)) {
      setError(
        countryCode === "+977"
          ? "Enter a valid 10-digit Nepal mobile number (e.g. 9841XXXXXX)."
          : countryCode === "+91"
          ? "Enter a valid 10-digit India mobile number (starting with 6–9)."
          : "Enter a valid mobile number for the chosen country code."
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send_link_otp",
          countryCode,
          phoneNumber: localPhone,
        }),
      });
      const data = (await res.json()) as {
        sent?: boolean;
        maskedPhone?: string;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        error?: string;
      };

      if (!res.ok || !data.sent) {
        if (typeof data.retryAfterSeconds === "number") {
          setCooldown(data.retryAfterSeconds);
        }
        setError(data.error ?? "Unable to send SMS OTP right now.");
        return;
      }

      setOtpSentTo(data.maskedPhone ?? "your mobile number");
      setCooldown(data.cooldownSeconds ?? OTP_RESEND_COOLDOWN_SECONDS);
      setStatusMessage(
        `A 6-digit SMS code has been sent to ${data.maskedPhone ?? "your number"}. Enter it below to complete optional phone verification.`
      );
    } catch {
      setError("Network error while sending SMS OTP. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleVerifySmsOtp(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setStatusMessage(null);

    const cleaned = sanitizeOtpInput(otpToken);
    if (cleaned.length !== 6) {
      setError("Please enter the 6-digit verification code from your SMS.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_link_otp",
          countryCode,
          phoneNumber: localPhone,
          token: cleaned,
        }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        maskedPhone?: string;
        error?: string;
      };

      if (!res.ok || !data.verified) {
        setError(data.error ?? "SMS code verification failed.");
        return;
      }

      setStatusMessage(
        `Mobile number (${data.maskedPhone ?? "verified"}) linked and verified!`
      );
      setOtpSentTo(null);
      setOtpToken("");
      setLocalPhone("");
      router.refresh();
    } catch {
      setError("Network error while verifying SMS OTP.");
    } finally {
      setBusy(false);
    }
  }

  const isEmailVerified = Boolean(emailVerifiedAt);
  const isPhoneVerified = Boolean(phoneVerifiedAt && phoneNumber);

  return (
    <section className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-[#0B1F3A] dark:text-white">
          Account Verification Status
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
          Your primary verification ensures account security. Mobile SMS verification is completely optional.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MailCheck className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
              Email (Gmail OTP)
            </span>
            {isEmailVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:text-amber-300">
                <ShieldAlert className="h-3 w-3" />
                Not Linked
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white break-all">
            {email ? email : "Registered via mobile number"}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Smartphone className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
              Mobile (Optional)
            </span>
            {isPhoneVerified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Verified
              </span>
            ) : (
              <span className="rounded-full bg-slate-200/80 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                Optional · Not Verified
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
            {isPhoneVerified && phoneNumber
              ? maskPhoneNumber(phoneNumber)
              : "No verified mobile number attached"}
          </p>
        </div>
      </div>

      {!isPhoneVerified && (
        <div className="rounded-xl border border-blue-200/80 dark:border-blue-900/60 bg-blue-50/50 dark:bg-blue-950/20 p-4 sm:p-5 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B1F3A] dark:text-white">
              Verify Your Mobile Number (Optional)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
              Supports Nepal (+977), India (+91), and international numbers via 6-digit SMS OTP.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-800 dark:text-red-300"
            >
              {error}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200"
            >
              {statusMessage}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2">
            <select
              aria-label="Country dial code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              disabled={busy}
              className="sm:w-40 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
            >
              {COUNTRY_DIAL_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              type="tel"
              inputMode="tel"
              value={localPhone}
              onChange={(e) => setLocalPhone(e.target.value)}
              disabled={busy}
              placeholder={
                COUNTRY_DIAL_CODES.find((c) => c.code === countryCode)
                  ?.placeholder ?? "98XXXXXXXX"
              }
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={busy || cooldown > 0}
              onClick={handleSendSmsOtp}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B1F3A] dark:bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
            >
              {busy && !otpSentTo && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Send SMS OTP"}
            </button>
          </div>

          {otpSentTo && (
            <form
              onSubmit={handleVerifySmsOtp}
              className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
            >
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpToken}
                onChange={(e) => setOtpToken(sanitizeOtpInput(e.target.value))}
                placeholder="Enter 6-digit SMS code"
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono text-sm font-bold tracking-widest text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={busy || otpToken.length !== 6}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-60"
              >
                {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Verify Mobile OTP
              </button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
