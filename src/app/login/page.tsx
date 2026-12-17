import { Suspense } from "react";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Student Login",
  description: "Sign in to your CEE Nepal student dashboard.",
};

export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue to your CEE Nepal dashboard."
    >
      <Suspense
        fallback={
          <div className="py-8 text-center text-sm text-slate-500">
            Loading sign-in form...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
