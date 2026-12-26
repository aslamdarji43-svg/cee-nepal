"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  MailCheck,
  ShieldAlert,
  Smartphone,
  Trash2,
} from "lucide-react";
import {
  COUNTRY_DIAL_CODES,
  isValidPhoneNumber,
  maskPhoneNumber,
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleSaveOptionalPhone(event: FormEvent) {
    event.preventDefault();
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
          action: "save_optional",
          countryCode,
          phoneNumber: localPhone,
        }),
      });
      const data = (await res.json()) as {
        saved?: boolean;
        maskedPhone?: string;
        error?: string;
      };

      if (!res.ok || !data.saved) {
        setError(data.error ?? "Unable to save mobile number right now.");
        return;
      }

      setStatusMessage(
        `Mobile number (${data.maskedPhone ?? "saved"}) stored safely on your profile for future verification.`
      );
      setLocalPhone("");
      router.refresh();
    } catch {
      setError("Network error while saving mobile number. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleClearPhone() {
    setError(null);
    setStatusMessage(null);
    setBusy(true);
    try {
      const res = await fetch("/api/auth/phone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "clear_optional" }),
      });
      const data = (await res.json()) as { saved?: boolean; error?: string };
      if (!res.ok || !data.saved) {
        setError(data.error ?? "Unable to clear mobile number right now.");
        return;
      }
      setStatusMessage("Saved mobile number removed from your profile.");
      router.refresh();
    } catch {
      setError("Network error while removing mobile number.");
    } finally {
      setBusy(false);
    }
  }

  const isEmailVerified = Boolean(emailVerifiedAt);
  const isPhoneVerified = Boolean(phoneVerifiedAt && phoneNumber);

  return (
    <section className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-[#0F294A] dark:text-white">
          Account Sign-In &amp; Contact Information
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
          Your Google or Email sign-in keeps your account verified. Adding a mobile number is optional and preserved for future SMS verification.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950/60 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <MailCheck className="h-3.5 w-3.5 text-[#1B6B52] dark:text-emerald-400" />
              Email / Google Account
            </span>
            {isEmailVerified ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 dark:bg-amber-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                <ShieldAlert className="h-3 w-3" />
                Pending
              </span>
            )}
          </div>
          <p className="text-sm font-semibold text-[#0F294A] dark:text-white break-all">
            {email || "Not available"}
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950/60 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <Smartphone className="h-3.5 w-3.5 text-[#1D4E89] dark:text-blue-300" />
              Mobile Number (Optional)
            </span>
            {isPhoneVerified ? (
              <span className="inline-flex items-center gap-1 rounded-md bg-[#EDF6F2] dark:bg-emerald-950/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#1B6B52] dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                Verified
              </span>
            ) : phoneNumber ? (
              <span className="rounded-md bg-[#F3F6FA] dark:bg-blue-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4E89] dark:text-blue-300">
                Saved · Optional
              </span>
            ) : (
              <span className="rounded-md bg-[#F3F1EC] dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                Not Added
              </span>
            )}
          </div>
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0F294A] dark:text-white">
              {phoneNumber
                ? maskPhoneNumber(phoneNumber)
                : "No mobile number saved yet"}
            </p>
            {phoneNumber && (
              <button
                type="button"
                disabled={busy}
                onClick={handleClearPhone}
                className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 dark:text-red-400 hover:underline disabled:opacity-50"
              >
                <Trash2 className="h-3 w-3" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSaveOptionalPhone}
        className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950/40 p-4 sm:p-5 space-y-3"
      >
        <div>
          <h3 className="text-sm font-bold text-[#0F294A] dark:text-white">
            {phoneNumber
              ? "Update Optional Mobile Number"
              : "Add Optional Mobile Number"}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
            Supports Nepal (+977), India (+91), and international numbers. Preserved safely for future verification — no SMS or WhatsApp OTP is sent right now.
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
            className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-[#EDF6F2] dark:bg-emerald-950/40 px-3 py-2 text-xs text-[#155742] dark:text-emerald-200"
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
            className="sm:w-40 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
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
            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
          />
          <button
            type="submit"
            disabled={busy || !localPhone.trim()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B66] disabled:opacity-60"
          >
            {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Save Number
          </button>
        </div>
      </form>
    </section>
  );
}
