import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";
import { AuthFormSkeleton } from "@/components/ui/StateViews";

export const metadata = {
  title: "Verify Your Account",
  description:
    "Enter the 6-digit verification code sent to your email address or mobile number to access your CEE Nepal account.",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify Your Account"
      subtitle="Enter the 6-digit verification code sent to your email or mobile number to continue."
    >
      <Suspense fallback={<AuthFormSkeleton />}>
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}
