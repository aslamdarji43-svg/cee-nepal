import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailForm } from "@/components/auth/VerifyEmailForm";

export const metadata = {
  title: "Verify Your Email",
  description:
    "Enter the 6-digit verification code sent to your email address to activate your CEE Nepal account.",
};

export default function VerifyEmailPage() {
  return (
    <AuthShell
      title="Verify Your Email"
      subtitle="Enter the 6-digit verification code sent to your inbox to unlock your student dashboard."
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-sm text-slate-500">
            Loading verification form...
          </div>
        }
      >
        <VerifyEmailForm />
      </Suspense>
    </AuthShell>
  );
}
