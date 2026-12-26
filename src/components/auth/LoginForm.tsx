"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Info, Loader2 } from "lucide-react";
import {
  getSafeRedirectPath,
  isSupabaseConfigured,
} from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { mapSupabaseAuthError } from "@/lib/auth/otp-validation";
import { GoogleOAuthButton } from "./GoogleOAuthButton";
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

  const [emailAuthMode, setEmailAuthMode] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(queryError);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setUnverifiedEmail(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (emailAuthMode === "password" && !password) {
      setError("Please enter your password.");
      return;
    }

    if (!configured) {
      setError("Supabase is not configured yet in .env.local.");
      return;
    }

    setSubmitting(true);
    try {
      if (emailAuthMode === "otp") {
        const res = await fetch("/api/auth/login-otp", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            method: "email",
            email: trimmedEmail,
          }),
        });
        const data = (await res.json()) as {
          sent?: boolean;
          email?: string;
          error?: string;
        };

        if (!res.ok || !data.sent) {
          setError(
            data.error ?? "Unable to send 6-digit login code right now. Please try again."
          );
          return;
        }

        router.push(
          `/verify-email?method=email&flow=login&email=${encodeURIComponent(
            data.email ?? trimmedEmail
          )}&sent=1&next=${encodeURIComponent(nextPath)}`
        );
        return;
      }

      const supabase = createBrowserSupabaseClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (signInError) {
        const lower = signInError.message.toLowerCase();
        if (lower.includes("email not confirmed")) {
          setUnverifiedEmail(trimmedEmail);
          setError(
            "Your email address is not verified yet. Enter your 6-digit OTP code to activate your account."
          );
        } else if (lower.includes("invalid login")) {
          setError(
            "Incorrect email or password. If you originally registered with Google, click Continue with Google above."
          );
        } else {
          setError(mapSupabaseAuthError(signInError.message).message);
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
    <div className="space-y-4">
      {(!configured || setupParam === "supabase") && <SupabaseSetupNotice />}

      {queryMessage === "signed-out" && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-4 py-3 text-sm text-[#0F294A] dark:text-blue-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#1D4E89] dark:text-blue-300 shrink-0" />
          <span>You have been logged out safely.</span>
        </div>
      )}

      {queryMessage === "password-updated" && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-[#EDF6F2] dark:bg-emerald-950/40 px-4 py-3 text-sm text-[#155742] dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-[#1B6B52] dark:text-emerald-400 shrink-0" />
          <span>Password updated! Sign in with your new password.</span>
        </div>
      )}

      {queryMessage === "oauth_cancelled" && (
        <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200 flex items-center gap-2">
          <Info className="h-4 w-4 text-amber-700 dark:text-amber-400 shrink-0" />
          <span>Google sign-in was cancelled. You can try again or sign in with your email below.</span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 px-4 py-3 text-sm text-red-800 dark:text-red-300 space-y-2"
        >
          <p>{error}</p>
          {unverifiedEmail && (
            <div>
              <Link
                href={`/verify-email?method=email&email=${encodeURIComponent(
                  unverifiedEmail
                )}&next=${encodeURIComponent(nextPath)}`}
                className="inline-flex items-center rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B66]"
              >
                Verify with 6-Digit OTP →
              </Link>
            </div>
          )}
        </div>
      )}

      <GoogleOAuthButton
        mode="login"
        nextPath={nextPath}
        onError={(msg) => {
          setUnverifiedEmail(null);
          setError(msg);
        }}
      />

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <div className="w-full border-t border-[#E5E2DA] dark:border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs uppercase tracking-wider">
          <span className="bg-white dark:bg-[#0D192B] px-2.5 font-semibold text-slate-400 dark:text-slate-500">
            or sign in with email
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="flex items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] dark:bg-slate-950 border border-[#E5E2DA] dark:border-slate-800 p-1">
          <button
            type="button"
            onClick={() => {
              setEmailAuthMode("password");
              setError(null);
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
              emailAuthMode === "password"
                ? "bg-[#0F294A] text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A]"
            }`}
          >
            Email + Password
          </button>
          <button
            type="button"
            onClick={() => {
              setEmailAuthMode("otp");
              setError(null);
            }}
            className={`flex-1 rounded-md py-1.5 text-xs font-semibold transition-colors ${
              emailAuthMode === "otp"
                ? "bg-[#0F294A] text-white"
                : "text-slate-600 dark:text-slate-300 hover:text-[#0F294A]"
            }`}
          >
            Gmail 6-Digit OTP
          </button>
        </div>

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

        {emailAuthMode === "password" && (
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
            ? emailAuthMode === "otp"
              ? "Sending 6-Digit OTP..."
              : "Signing In..."
            : emailAuthMode === "otp"
            ? "Send 6-Digit Gmail OTP"
            : "Sign In"}
        </button>
      </form>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
        New to CEE Nepal?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#1B6B52] dark:text-emerald-300 hover:underline"
        >
          Create a student account
        </Link>
      </p>
    </div>
  );
}
