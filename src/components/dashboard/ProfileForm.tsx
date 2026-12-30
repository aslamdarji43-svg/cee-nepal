"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, Loader2, ShieldCheck, Sparkles, Trash2, Upload } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isValidPathway, LEARNING_PATHWAYS } from "@/data/pathways";
import { MEC_PROGRAM_GROUPS } from "@/data/mec-syllabus";
import { validatePublicUsername } from "@/lib/ecosystem/scoring";
import { AvatarBadge } from "./AvatarBadge";
import type {
  CeeProgramGroup,
  LearningPathwayId,
  StudentProfile,
} from "@/types/database";

interface ProfileFormProps {
  profile: StudentProfile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.full_name);
  const [username, setUsername] = useState(profile.username ?? "");
  const [pathway, setPathway] = useState<LearningPathwayId>(
    isValidPathway(profile.learning_pathway)
      ? profile.learning_pathway
      : "cee-mecee-bl"
  );
  const [ceeProgramGroup, setCeeProgramGroup] = useState<CeeProgramGroup>(
    profile.cee_program_group ?? "group_1_mbbs"
  );
  const [nebLevel, setNebLevel] = useState<"class-11" | "class-12">(
    profile.neb_level === "class-12" ? "class-12" : "class-11"
  );
  const [showOnLeaderboard, setShowOnLeaderboard] = useState(
    profile.show_on_leaderboard ?? true
  );
  const [geminiConsent, setGeminiConsent] = useState(
    profile.gemini_consent ?? false
  );
  const [avatarUrl, setAvatarUrl] = useState<string | null>(profile.avatar_url);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccess(null);

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file (PNG, JPG, or WebP).");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Profile photo must be smaller than 2 MB.");
      return;
    }

    setUploadingPhoto(true);
    try {
      const supabase = createBrowserSupabaseClient();
      const extension = file.name.split(".").pop()?.toLowerCase() || "png";
      const filePath = `${profile.id}/avatar-${Date.now()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        setError(
          `Could not upload photo (${uploadError.message}). Ensure the 'avatars' storage bucket migration was applied.`
        );
        return;
      }

      const {
        data: { publicUrl },
      } = supabase.storage.from("avatars").getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      setSuccess("Photo uploaded. Click Save Changes to update your profile.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload profile photo."
      );
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    const trimmedName = fullName.trim();
    if (trimmedName.length < 2) {
      setError("Full name must be at least 2 characters.");
      return;
    }

    const handleCheck = validatePublicUsername(username);
    if (!handleCheck.valid) {
      setError(handleCheck.error ?? "Invalid public username.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      // Only update allowed profile fields; role & achievement points are protected by RLS & trigger.
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: trimmedName,
          username: handleCheck.cleaned,
          learning_pathway: pathway,
          cee_program_group:
            pathway === "cee-mecee-bl" ? ceeProgramGroup : "group_1_mbbs",
          neb_level: pathway === "neb-pcb" ? nebLevel : null,
          show_on_leaderboard: showOnLeaderboard,
          gemini_consent: geminiConsent,
          avatar_url: avatarUrl,
        })
        .eq("id", profile.id);

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setSuccess("Your student profile has been updated.");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-800/80 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 dark:border-emerald-800/80 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-3 text-sm text-emerald-900 dark:text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Photo section */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100 dark:border-slate-800">
        <AvatarBadge
          fullName={fullName || profile.full_name}
          avatarUrl={avatarUrl}
          size="lg"
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
            Profile Photo <span className="text-slate-400 dark:text-slate-500 font-normal">(Optional)</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
              {uploadingPhoto ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploadingPhoto ? "Uploading..." : "Upload Photo"}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploadingPhoto}
                className="sr-only"
              />
            </label>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-800 px-3 py-2 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            PNG, JPG, or WebP up to 2 MB.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={profile.email}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="profile-pathway"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Selected Learning Pathway
          </label>
          <select
            id="profile-pathway"
            value={pathway}
            onChange={(e) => setPathway(e.target.value as LearningPathwayId)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            {LEARNING_PATHWAYS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </div>

        {pathway === "cee-mecee-bl" && (
          <div>
            <label
              htmlFor="profile-program-group"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              Target MEC Entrance Group (2026 Syllabus)
            </label>
            <select
              id="profile-program-group"
              value={ceeProgramGroup}
              onChange={(e) =>
                setCeeProgramGroup(e.target.value as CeeProgramGroup)
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {MEC_PROGRAM_GROUPS.map((grp) => (
                <option key={grp.id} value={grp.id}>
                  {grp.code}: {grp.shortLabel}
                </option>
              ))}
            </select>
          </div>
        )}

        {pathway === "neb-pcb" && (
          <div>
            <label
              htmlFor="profile-neb-level"
              className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
            >
              NEB Class Level (for Class Leaderboard)
            </label>
            <select
              id="profile-neb-level"
              value={nebLevel}
              onChange={(e) =>
                setNebLevel(e.target.value as "class-11" | "class-12")
              }
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="class-11">NEB Class 11</option>
              <option value="class-12">NEB Class 12</option>
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="profile-username"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Public Username{" "}
            <span className="font-normal text-slate-400 dark:text-slate-500">
              (Shown on Leaderboard & Study Rooms instead of full name/email)
            </span>
          </label>
          <input
            id="profile-username"
            type="text"
            maxLength={24}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g. himalayan_medic"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="profile-joined"
            className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5"
          >
            Account Created
          </label>
          <input
            id="profile-joined"
            type="text"
            disabled
            value={new Date(profile.created_at).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
          />
        </div>
      </div>

      {/* Privacy & AI Mentor Preferences */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/70 p-4 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
          Privacy & Personalization Settings
        </p>
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={showOnLeaderboard}
            onChange={(e) => setShowOnLeaderboard(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-[#1D4ED8] focus:ring-blue-500"
          />
          <span className="text-sm text-slate-700 dark:text-slate-300">
            <strong className="text-[#0B1F3A] dark:text-white">
              Show my handle on the National Student Leaderboard
            </strong>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              Email addresses are never shown. Turning this off hides your handle from other students.
            </span>
          </span>
        </label>

        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={geminiConsent}
            onChange={(e) => setGeminiConsent(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-[#1D4ED8] focus:ring-blue-500"
          />
          <span className="text-sm text-slate-700 dark:text-slate-300">
            <strong className="text-[#0B1F3A] dark:text-white inline-flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-[#1D4ED8] dark:text-cyan-300" />
              Allow CEE Nepal AI Study Mentor to read my personal performance stats
            </strong>
            <span className="block text-xs text-slate-500 dark:text-slate-400">
              When enabled, Personal Study Mentor mode uses your own MCQ accuracy, test scores & study consistency to plan your schedule. Other students never see your stats.
            </span>
          </span>
        </label>

        <div className="pt-1 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800 text-xs">
          <span className="text-slate-600 dark:text-slate-300">
            Showcased profile badges:{" "}
            <strong className="text-[#0B1F3A] dark:text-white">{(profile.showcased_badge_slugs ?? []).length}</strong> / 5 selected
          </span>
          <Link
            href="/dashboard/achievements"
            className="inline-flex items-center gap-1 font-semibold text-[#1D4ED8] dark:text-cyan-300 hover:underline"
          >
            <Award className="h-3.5 w-3.5" />
            Manage Badges
          </Link>
        </div>
      </div>

      <div className="pt-2 flex items-center justify-between gap-4">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Account role:{" "}
          <strong className="uppercase text-[#0B1F3A] dark:text-white">{profile.role}</strong>
        </span>
        <button
          type="submit"
          disabled={saving || uploadingPhoto}
          className="inline-flex items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
        >
          {saving && <Loader2 className="h-4 w-4 animate-spin" />}
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
