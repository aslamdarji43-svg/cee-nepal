import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthFormSkeleton } from "@/components/ui/StateViews";

export const metadata = {
  title: "Create Student Account",
  description:
    "Register for CEE Nepal and choose your medical entrance preparation pathway.",
};

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your student account"
      subtitle="Join CEE Nepal and select your dedicated preparation pathway."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <RegisterForm />
      </Suspense>
    </AuthShell>
  );
}
