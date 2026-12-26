import { Suspense } from "react";
import { requireAdminProfile } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import DashboardLoading from "@/app/dashboard/loading";

async function AdminGate({ children }: { children: React.ReactNode }) {
  const { profile } = await requireAdminProfile();
  return <DashboardShell profile={profile}>{children}</DashboardShell>;
}

export default function AdminLayout({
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
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
