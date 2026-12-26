"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2, Mail, Smartphone } from "lucide-react";
import {
  getSafeRedirectPath,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  COUNTRY_DIAL_CODES,
  isValidPhoneNumber,
  mapSupabaseAuthError,
  normalizePhoneNumber,
  type OtpVerificationMethod,
} from "@/lib/auth/otp-validation";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();

  const nextPath = getSafeRedirectPath(searchParams.get("next"), "/dashboard");
  const rawQueryError = searchParams.get("error");
  const queryError =
    rawQueryError === "suspended"
      ? "Your account has been suspended by an administrator. Contact support for assistance."
      : rawQueryError;
  const queryMessage = searchParams.get("message");
  const setupParam = searchParams.get("setup");

  const [loginMethod, setLoginMethod] = useState<OtpVerificationMethod>("email");
  const [phoneAuthMode, setPhoneAuthMode] = useState<"otp" | "password">("otp");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+977");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(queryError);
  const [smsUnavailable, setSmsUnavailable] = useState(false);
  const [unverifiedTarget, setUnverifiedTarget] = useState<{
    method: OtpVerificationMethod;
    value: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSmsUnavailable(false);
    setUnverifiedTarget(null);

    const trimmedEmail = email.trim().toLowerCase();
    const e164Phone =
      loginMethod === "phone"
        ? normalizePhoneNumber(countryCode, phoneNumber)
        : "";

    if (loginMethod === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError("Please enter a valid email address.");
        return;
      }
    } else if (!isValidPhoneNumber(countryCode, phoneNumber)) {
      setError(
        countryCode === "+977"
          ? "Please enter a valid 10-digit Nepal mobile number (starting with 98, 97, or 96)."
          : countryCode === "+91"
          ? "Please enter a valid 10-digit India mobile number (starting with 6–9)."
          : "Please enter a valid mobile number for the selected country code."
      );
      return;
    }

    if ((loginMethod === "email" || phoneAuthMode === "password") && !password) {
      setError("Please enter your password.");
      return;
    }

    if (!configured) {
      setError("Supabase is not configured yet in .env.local.");
      return;
    }

    setSubmitting(true);
    try {
      // Phone OTP Login (6-digit SMS code without needing password)
      if (loginMethod === "phone" && phoneAuthMode === "otp") {
        const res = await fetch("/api/auth/login-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            method: "phone",
            countryCode,
            phoneNumber,
          }),
        });
        const data = (await res.json()) as {
          sent?: boolean;
          phone?: string;
          code?: string;
          error?: string;
        };

        if (!res.ok || !data.sent) {
          if (data.code === "sms_provider_unavailable") {
            setSmsUnavailable(true);
          }
          setError(
            data.error ?? "Unable to send SMS login OTP right now. Please try again."
          );
          return;
        }

        const verifyUrl = `/verify-email?method=phone&flow=login&phone=${encodeURIComponent(
          data.phone ?? e164Phone
        )}&sent=1&next=${encodeURIComponent(nextPath)}`;
        router.push(verifyUrl);
        return;
      }

      const supabase = createBrowserSupabaseClient();
      const { error: signInError } =
        loginMethod === "phone"
          ? await supabase.auth.signInWithPassword({
              phone: e164Phone,
              password,
            })
          : await supabase.auth.signInWithPassword({
              email: trimmedEmail,
              password,
            });

      if (signInError) {
        const lower = signInError.message.toLowerCase();
        if (lower.includes("email not confirmed")) {
          setUnverifiedTarget({ method: "email", value: trimmedEmail });
          setError(
            "Your email address is not verified yet. Enter your 6-digit OTP code to activate your account."
          );
        } else if (lower.includes("phone not confirmed")) {
          setUnverifiedTarget({ method: "phone", value: e164Phone });
          setError(
            "Your mobile number is not verified yet. Enter your 6-digit SMS OTP code to activate your account."
          );
        } else if (lower.includes("invalid login")) {
          setError(
            loginMethod === "phone"
              ? "Incorrect mobile number or password. Make sure your mobile number is registered and verified, or try SMS OTP Login."
              : "Incorrect email or password. Please check and try again."
          );
        } else {
          const mapped = mapSupabaseAuthError(signInError.message);
          if (mapped.code === "sms_provider_unavailable") {
            setSmsUnavailable(true);
          }
          setError(mapped.message);
        }
        return;
      }

      router.push(nextPath);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {(!configured || setupParam === "supabase") && <SupabaseSetupNotice />}

      {queryMessage === "signed-out" && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-[#0F294A] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#1D4E89] shrink-0" />
          <span>You have been logged out safely.</span>
        </div>
      )}

      {queryMessage === "password-updated" && (
        <div className="rounded-xl border border-emerald-200 bg-[#EDF6F2] px-4 py-3 text-sm text-[#155742] flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#1B6B52] shrink-0" />
          <span>Password updated! Sign in with your new password.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 px-4 py-3 text-sm text-red-800 dark:text-red-300 space-y-2"
        >
          <p>{error}</p>
          {smsUnavailable && (
            <div>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod("email");
                  setError(null);
                  setSmsUnavailable(false);
                }}
                className="inline-flex items-center rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B66]"
              >
                Switch to Email Login →
              </button>
            </div>
          )}
          {unverifiedTarget && (
            <div>
              <Link
                href={
                  unverifiedTarget.method === "phone"
                    ? `/verify-email?method=phone&phone=${encodeURIComponent(unverifiedTarget.value)}&next=${encodeURIComponent(nextPath)}`
                    : `/verify-email?method=email&email=${encodeURIComponent(unverifiedTarget.value)}&next=${encodeURIComponent(nextPath)}`
                }
                className="inline-flex items-center rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B66]"
              >
                Verify with 6-Digit OTP →
              </Link>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setLoginMethod("email");
            setError(null);
            setSmsUnavailable(false);
          }}
          className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            loginMethod === "email"
              ? "border-[#1B6B52] bg-[#EDF6F2] dark:bg-emerald-950/40 text-[#0F294A] dark:text-white"
              : "border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300"
          }`}
        >
          <Mail className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
          Email Login
        </button>
        <button
          type="button"
          onClick={() => {
            setLoginMethod("phone");
            setError(null);
            setSmsUnavailable(false);
          }}
          className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm font-semibold transition-colors ${
            loginMethod === "phone"
              ? "border-[#1B6B52] bg-[#EDF6F2] dark:bg-emerald-950/40 text-[#0F294A] dark:text-white"
              : "border-[#E5E2DA] dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300"
          }`}
        >
          <Smartphone className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400" />
          Mobile Login
        </button>
      </div>

      {loginMethod === "email" ? (
        <div>
          <label
            htmlFor="login-email"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@example.com"
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1B6B52] focus:outline-none focus:ring-2 focus:ring-[#1B6B52]/20"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-1">
            <button
              type="button"
              onClick={() => {
                setPhoneAuthMode("otp");
                setError(null);
              }}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                phoneAuthMode === "otp"
                  ? "bg-[#0F294A] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A]"
              }`}
            >
              6-Digit SMS OTP
            </button>
            <button
              type="button"
              onClick={() => {
                setPhoneAuthMode("password");
                setError(null);
              }}
              className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
                phoneAuthMode === "password"
                  ? "bg-[#0F294A] text-white"
                  : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A]"
              }`}
            >
              Mobile + Password
            </button>
          </div>

          <div>
            <label
              htmlFor="login-phone"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Verified Mobile Number
            </label>
            <div className="flex gap-2">
              <select
                aria-label="Country dial code"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="w-36 shrink-0 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:border-[#1B6B52] focus:outline-none focus:ring-2 focus:ring-[#1B6B52]/20"
              >
                {COUNTRY_DIAL_CODES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <input
                id="login-phone"
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel-national"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder={
                  COUNTRY_DIAL_CODES.find((c) => c.code === countryCode)
                    ?.placeholder ?? "98XXXXXXXX"
                }
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1B6B52] focus:outline-none focus:ring-2 focus:ring-[#1B6B52]/20"
              />
            </div>
          </div>
        </div>
      )}

      {(loginMethod === "email" || phoneAuthMode === "password") && (
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#1D4E89] dark:text-blue-300 hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1B6B52] focus:outline-none focus:ring-2 focus:ring-[#1B6B52]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F294A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#173B66] disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting
          ? loginMethod === "phone" && phoneAuthMode === "otp"
            ? "Sending SMS OTP..."
            : "Signing In..."
          : loginMethod === "phone" && phoneAuthMode === "otp"
          ? "Send 6-Digit SMS OTP"
          : "Sign In"}
      </button>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
        New to CEE Nepal?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#1B6B52] dark:text-emerald-300 hover:underline"
        >
          Create a student account
        </Link>
      </p>
    </form>
  );
}
