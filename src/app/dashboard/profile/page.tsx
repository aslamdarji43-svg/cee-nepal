import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { ProfileForm } from "@/components/dashboard/ProfileForm";
import { SupportContactStrip } from "@/components/ui/SupportContactStrip";

export const metadata = {
  title: "Student Profile",
};

export default async function ProfilePage() {
  const { profile } = await requireAuthenticatedProfile("/dashboard/profile");

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-cyan-300">
          Account Settings
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1F3A] dark:text-white mt-1">
          Student Profile
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
          Update your display name, optional profile photo, or active learning
          pathway.
        </p>
      </div>

      <div className="rounded-2xl bg-white dark:bg-[#0D192B] border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <ProfileForm profile={profile} />
      </div>

      <SupportContactStrip />
    </div>
  );
}
