"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Trash2, Upload } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { isValidPathway, LEARNING_PATHWAYS } from "@/data/pathways";
import { AvatarBadge } from "./AvatarBadge";
import type { LearningPathwayId, StudentProfile } from "@/types/database";

interface ProfileFormProps {
  profile: StudentProfile;
}

export function ProfileForm({ profile }: ProfileFormProps) {
  const router = useRouter();

  const [fullName, setFullName] = useState(profile.full_name);
  const [pathway, setPathway] = useState<LearningPathwayId>(
    isValidPathway(profile.learning_pathway)
      ? profile.learning_pathway
      : "cee-mecee-bl"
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

    setSaving(true);
    try {
      const supabase = createBrowserSupabaseClient();
      // Only update allowed profile fields; role is protected by RLS & trigger.
      const { error: updateError } = await supabase
        .from("profiles")
        .update({
          full_name: trimmedName,
          learning_pathway: pathway,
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
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Photo section */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-5 pb-6 border-b border-slate-100">
        <AvatarBadge
          fullName={fullName || profile.full_name}
          avatarUrl={avatarUrl}
          size="lg"
        />
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[#0B1F3A]">
            Profile Photo <span className="text-slate-400 font-normal">(Optional)</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500">
            PNG, JPG, or WebP up to 2 MB.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label
            htmlFor="profile-name"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Full Name
          </label>
          <input
            id="profile-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="profile-email"
            type="email"
            disabled
            value={profile.email}
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600 cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="profile-pathway"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
          >
            Selected Learning Pathway
          </label>
          <select
            id="profile-pathway"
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

        <div>
          <label
            htmlFor="profile-joined"
            className="block text-sm font-semibold text-slate-800 mb-1.5"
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
            className="w-full rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-600 cursor-not-allowed"
          />
        </div>
      </div>

      <div className="pt-2 flex items-center justify-between gap-4">
        <span className="text-xs text-slate-500">
          Account role:{" "}
          <strong className="uppercase text-[#0B1F3A]">{profile.role}</strong>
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
