import { AlertTriangle } from "lucide-react";

export function SupabaseSetupNotice() {
  return (
    <div
      role="alert"
      className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950 space-y-2"
    >
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
        <span>Supabase Configuration Required</span>
      </div>
      <p className="text-xs leading-relaxed text-amber-900">
        To enable student registration, login, and protected routes, add{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
          NEXT_PUBLIC_SUPABASE_URL
        </code>{" "}
        and{" "}
        <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
          NEXT_PUBLIC_SUPABASE_ANON_KEY
        </code>{" "}
        to your <code className="font-mono">.env.local</code> file and run the
        SQL migration in{" "}
        <code className="font-mono">supabase/migrations/</code>.
      </p>
    </div>
  );
}
