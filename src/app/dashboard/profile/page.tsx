import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { AccountVerificationCard } from "@/components/dashboard/AccountVerificationCard";
import { StudentTestimonialForm } from "@/components/dashboard/StudentTestimonialForm";
import { SupportContactStrip } from "@/components/ui/SupportContactStrip";
import type { LearningPathwayId } from "@/types/database";
import { isValidPathway } from "@/data/pathways";

export const metadata = {
  title: "Student Profile",
};

export default async function ProfilePage() {
  const { userId, email, profile } = await requireAuthenticatedProfile(
    "/dashboard/profile"
  );
  const supabase = await createServerSupabaseClient();

  let existingReview: {
    display_name: string;
    target_batch: string;
    quote: string;
    rating: number;
    status: "pending" | "approved" | "rejected";
  } | null = null;

  if (supabase) {
    const { data } = await supabase
      .from("student_testimonials")
      .select("display_name, target_batch, quote, rating, status")
      .eq("user_id", userId)
      .maybeSingle<{
        display_name: string;
        target_batch: string;
        quote: string;
        rating: number;
        status: "pending" | "approved" | "rejected";
      }>();
    existingReview = data ?? null;
  }

  const defaultPathway: LearningPathwayId = isValidPathway(
    profile.learning_pathway
  )
    ? profile.learning_pathway
    : "cee-mecee-bl";

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
          Account Settings
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F294A] dark:text-white mt-1">
          Student Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Update your display name, verification settings, learning pathway, or
          share genuine feedback.
        </p>
      </div>

      <AccountVerificationCard
        email={email}
        emailVerifiedAt={profile.email_verified_at}
        phoneNumber={profile.phone_number}
        phoneVerifiedAt={profile.phone_verified_at}
      />

      <div className="rounded-xl bg-white dark:bg-[#121C2B] border border-[#E5E2DA] dark:border-slate-800 p-6 sm:p-8">
        <ProfileForm profile={profile} />
      </div>

      <StudentTestimonialForm
        defaultName={profile.full_name}
        defaultPathway={defaultPathway}
        existingReview={existingReview}
      />

      <SupportContactStrip />
    </div>
  );
}
