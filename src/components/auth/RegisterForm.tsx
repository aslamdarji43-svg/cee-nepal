"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, Mail, Smartphone } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isValidPathway, LEARNING_PATHWAYS } from "@/data/pathways";
import {
  COUNTRY_DIAL_CODES,
  isValidPhoneNumber,
  type OtpVerificationMethod,
} from "@/lib/auth/otp-validation";
import type { LearningPathwayId } from "@/types/database";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();

  const initialPathway = searchParams.get("pathway");
  const [verificationMethod, setVerificationMethod] =
    useState<OtpVerificationMethod>("email");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+977");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [pathway, setPathway] = useState<LearningPathwayId>(
    isValidPathway(initialPathway) ? initialPathway : "cee-mecee-bl"
  );
  const [nebLevel, setNebLevel] = useState<"class-11" | "class-12">("class-11");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [smsUnavailable, setSmsUnavailable] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSmsUnavailable(false);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (verificationMethod === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError("Please enter a valid email address.");
        return;
      }
      if (phoneNumber.trim() && !isValidPhoneNumber(countryCode, phoneNumber)) {
        setError(
          "Your optional mobile number is invalid for the selected country code."
        );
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

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match. Please re-enter them carefully.");
      return;
    }

    if (!configured) {
      setError("Supabase is not configured yet in .env.local.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          verificationMethod,
          fullName: trimmedName,
          email: trimmedEmail,
          countryCode,
          phoneNumber: phoneNumber.trim(),
          password,
          pathway,
          nebLevel: pathway === "neb-pcb" ? nebLevel : null,
          username: username.trim() || null,
        }),
      });

      const data = (await response.json()) as {
        status?: "authenticated" | "verification_required";
        method?: OtpVerificationMethod;
        email?: string;
        phone?: string;
        code?: string;
        redirectTo?: string;
        error?: string;
      };

      if (!response.ok) {
        if (data.code === "sms_provider_unavailable") {
          setSmsUnavailable(true);
        }
        setError(
          data.error ?? "Unable to create your account right now. Please try again."
        );
        return;
      }

      if (data.status === "authenticated") {
        router.push(data.redirectTo || "/dashboard");
        router.refresh();
        return;
      }

      const verifyParams = new URLSearchParams({ sent: "1" });
      if ((data.method ?? verificationMethod) === "phone") {
        verifyParams.set("method", "phone");
        if (data.phone) verifyParams.set("phone", data.phone);
      } else {
        verifyParams.set("method", "email");
        verifyParams.set("email", data.email ?? trimmedEmail);
      }
      router.push(`/verify-email?${verifyParams.toString()}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create your account right now. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!configured && <SupabaseSetupNotice />}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300 space-y-2"
        >
          <p>{error}</p>
          {smsUnavailable && (
            <button
              type="button"
              onClick={() => {
                setVerificationMethod("email");
                setError(null);
                setSmsUnavailable(false);
              }}
              className="inline-flex items-center rounded-lg bg-[#0F294A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#173B66]"
            >
              Switch to Email (Gmail OTP) →
            </button>
          )}
        </div>
      )}

      <div>
        <label
          htmlFor="full-name"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
        >
          Full Name
        </label>
        <input
          id="full-name"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Aarav Shrestha"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="space-y-2">
        <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
          Choose Account Verification Method
        </span>
        <div
          role="radiogroup"
          aria-label="Account verification method"
          className="grid grid-cols-2 gap-2"
        >
          <button
            type="button"
            onClick={() => {
              setVerificationMethod("email");
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
              verificationMethod === "email"
                ? "border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/60 text-[#0B1F3A] dark:text-white"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
            }`}
          >
            <Mail className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300 shrink-0" />
            <span>Email (Gmail OTP)</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setVerificationMethod("phone");
              setError(null);
            }}
            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
              verificationMethod === "phone"
                ? "border-[#1D4ED8] bg-blue-50 dark:bg-blue-950/60 text-[#0B1F3A] dark:text-white"
                : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
            }`}
          >
            <Smartphone className="h-4 w-4 text-[#1D4ED8] dark:text-cyan-300 shrink-0" />
            <span>Mobile (SMS OTP)</span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400">
          Mobile verification is optional — you can verify with Gmail OTP now and link your phone anytime later in Profile Settings.
        </p>
      </div>

      {verificationMethod === "email" ? (
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Email Address (6-Digit OTP Sent to Inbox)
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@gmail.com"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      ) : (
        <div>
          <label
            htmlFor="register-phone"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Mobile Number (6-Digit SMS OTP)
          </label>
          <div className="flex gap-2">
            <select
              aria-label="Country dial code"
              value={countryCode}
              onChange={(e) => setCountryCode(e.target.value)}
              className="w-36 shrink-0 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {COUNTRY_DIAL_CODES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
            <input
              id="register-phone"
              name="phoneNumber"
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
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Enter without repeating {countryCode} (e.g. 9841XXXXXX for Nepal).
          </p>
        </div>
      )}

      <div>
        <label
          htmlFor="learning-pathway"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
        >
          Selected Learning Pathway
        </label>
        <select
          id="learning-pathway"
          name="pathway"
          value={pathway}
          onChange={(e) => setPathway(e.target.value as LearningPathwayId)}
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        >
          {LEARNING_PATHWAYS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </select>
      </div>

      {pathway === "neb-pcb" && (
        <div>
          <label
            htmlFor="neb-level"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            NEB Class Level
          </label>
          <select
            id="neb-level"
            value={nebLevel}
            onChange={(e) =>
              setNebLevel(e.target.value as "class-11" | "class-12")
            }
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="class-11">Class 11 Science (PCB)</option>
            <option value="class-12">Class 12 Science (PCB)</option>
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="register-username"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
        >
          Public Username{" "}
          <span className="font-normal text-slate-400">
            (Optional, used on Leaderboard & Study Rooms)
          </span>
        </label>
        <input
          id="register-username"
          type="text"
          maxLength={24}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="e.g. aarav_med"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 8 characters"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 pr-10 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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

      <div>
        <label
          htmlFor="confirm-password"
          className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
        >
          Confirm Password
        </label>
        <input
          id="confirm-password"
          name="confirmPassword"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="Re-enter your password"
          className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1D4ED8] px-4 py-3 text-sm font-bold text-white hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed transition-all"
      >
        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {submitting ? "Creating Student Account..." : "Create Student Account"}
      </button>

      <p className="text-center text-sm text-slate-600 dark:text-slate-400 pt-2">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
