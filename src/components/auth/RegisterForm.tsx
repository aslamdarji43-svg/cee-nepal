"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isValidPathway, LEARNING_PATHWAYS } from "@/data/pathways";
import type { LearningPathwayId } from "@/types/database";
import { SupabaseSetupNotice } from "./SupabaseSetupNotice";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const configured = isSupabaseConfigured();

  const initialPathway = searchParams.get("pathway");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [pathway, setPathway] = useState<LearningPathwayId>(
    isValidPathway(initialPathway) ? initialPathway : "cee-mecee-bl"
  );
  const [nebLevel, setNebLevel] = useState<"class-11" | "class-12">("class-11");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [verificationEmail, setVerificationEmail] = useState<string | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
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
      const supabase = createBrowserSupabaseClient();
      const redirectBase =
        typeof window !== "undefined" ? window.location.origin : "";

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${redirectBase}/auth/callback?next=/dashboard`,
          // Role is never accepted from the client; the DB trigger assigns 'student'.
          data: {
            full_name: trimmedName,
            learning_pathway: pathway,
            username: username.trim() || null,
            neb_level: pathway === "neb-pcb" ? nebLevel : null,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.session && data.user) {
        const cleanHandle = username.trim();
        await supabase
          .from("profiles")
          .update({
            username: cleanHandle.length >= 3 ? cleanHandle : null,
            neb_level: pathway === "neb-pcb" ? nebLevel : null,
          })
          .eq("id", data.user.id);
      }

      if (
        data.user &&
        Array.isArray(data.user.identities) &&
        data.user.identities.length === 0
      ) {
        setError(
          "An account with this email already exists. Please sign in or reset your password."
        );
        return;
      }

      if (data.session) {
        router.push("/dashboard");
        router.refresh();
        return;
      }

      setVerificationEmail(trimmedEmail);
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

  if (verificationEmail) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950 space-y-3">
        <div className="flex items-center gap-2 font-bold text-base">
          <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
          <span>Confirm your email address</span>
        </div>
        <p className="leading-relaxed">
          We sent a verification link to{" "}
          <span className="font-semibold">{verificationEmail}</span>. Open that
          link to activate your account and access your student dashboard.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-lg bg-[#0B1F3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#123058]"
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {!configured && <SupabaseSetupNotice />}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      <div>
        <label
          htmlFor="full-name"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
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
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="email"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Email Address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="student@example.com"
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="learning-pathway"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          Selected Learning Pathway
        </label>
        <select
          id="learning-pathway"
          name="pathway"
          value={pathway}
          onChange={(e) => setPathway(e.target.value as LearningPathwayId)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            NEB Class Level
          </label>
          <select
            id="neb-level"
            value={nebLevel}
            onChange={(e) =>
              setNebLevel(e.target.value as "class-11" | "class-12")
            }
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="class-11">Class 11 Science (PCB)</option>
            <option value="class-12">Class 12 Science (PCB)</option>
          </select>
        </div>
      )}

      <div>
        <label
          htmlFor="register-username"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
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
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-semibold text-slate-800 mb-1.5"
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
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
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
          className="block text-sm font-semibold text-slate-800 mb-1.5"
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
          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
