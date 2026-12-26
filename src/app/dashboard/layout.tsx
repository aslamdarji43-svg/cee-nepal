import { Suspense } from "react";
import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import DashboardLoading from "./loading";

async function AuthenticatedShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await requireAuthenticatedProfile("/dashboard");
  return <DashboardShell profile={profile}>{children}</DashboardShell>;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-[#060F1E] p-6 sm:p-10 max-w-6xl mx-auto">
          <DashboardLoading />
        </div>
      }
    >
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}
