import { requireAuthenticatedProfile } from "@/lib/auth/guards";
import { getLeaderboardData } from "@/lib/ecosystem/repository";
import { getDefaultLeaderboardScope } from "@/lib/ecosystem/scoring";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { LeaderboardClient } from "@/components/ecosystem/LeaderboardClient";
import type { LeaderboardPeriod, LeaderboardScope } from "@/types/database";

const VALID_SCOPES = new Set<LeaderboardScope>([
  "cee-mecee-bl",
  "neb-11",
  "neb-12",
  "prc",
]);
const VALID_PERIODS = new Set<LeaderboardPeriod>([
  "weekly",
  "monthly",
  "all_time",
]);

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ scope?: string; period?: string; history?: string }>;
}) {
  const { profile } = await requireAuthenticatedProfile("/dashboard/leaderboard");
  const resolved = await searchParams;

  const defaultScope = getDefaultLeaderboardScope(
    profile.learning_pathway,
    profile.neb_level ?? null
  );
  const scope: LeaderboardScope =
    resolved.scope && VALID_SCOPES.has(resolved.scope as LeaderboardScope)
      ? (resolved.scope as LeaderboardScope)
      : defaultScope;
  const period: LeaderboardPeriod =
    resolved.period && VALID_PERIODS.has(resolved.period as LeaderboardPeriod)
      ? (resolved.period as LeaderboardPeriod)
      : "weekly";
  const historyKey = resolved.history?.trim() ? resolved.history.trim() : null;

  const supabase = await createServerSupabaseClient();
  const [{ entries, historyKeys }, defsRes] = await Promise.all([
    getLeaderboardData(scope, period, historyKey),
    supabase
      ? supabase.from("achievement_definitions").select("slug, title")
      : Promise.resolve({ data: [] }),
  ]);

  const badgeTitleMap: Record<string, string> = {};
  for (const d of (defsRes.data ?? []) as { slug: string; title: string }[]) {
    badgeTitleMap[d.slug] = d.title;
  }

  return (
    <LeaderboardClient
      scope={scope}
      period={period}
      historyKey={historyKey}
      historyKeys={historyKeys}
      entries={entries}
      badgeTitleMap={badgeTitleMap}
      viewerOptedOut={profile.show_on_leaderboard === false}
    />
  );
}
