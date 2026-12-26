interface AvatarBadgeProps {
  fullName: string;
  avatarUrl?: string | null;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "CN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AvatarBadge({
  fullName,
  avatarUrl,
  size = "md",
}: AvatarBadgeProps) {
  const dims =
    size === "lg"
      ? "h-16 w-16 text-lg"
      : size === "sm"
      ? "h-8 w-8 text-xs"
      : "h-10 w-10 text-sm";

  if (avatarUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={avatarUrl}
        alt={`${fullName}'s profile photo`}
        className={`${dims} rounded-full object-cover border border-blue-200 dark:border-blue-800 bg-slate-100 dark:bg-slate-800 shrink-0`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`${dims} rounded-full bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] text-white font-bold flex items-center justify-center shrink-0 ring-2 ring-blue-100 dark:ring-blue-900`}
    >
      {getInitials(fullName)}
    </span>
  );
}
