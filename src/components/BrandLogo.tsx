import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  variant?: "dark" | "light";
  size?: "sm" | "md";
}

export function BrandLogo({
  href = "/",
  variant = "dark",
  size = "md",
}: BrandLogoProps) {
  const textColor =
    variant === "light" ? "text-white" : "text-[#0F294A] dark:text-white";
  const subColor =
    variant === "light"
      ? "text-emerald-300/90"
      : "text-slate-500 dark:text-slate-400";
  const boxSize = size === "sm" ? "h-8 w-8" : "h-9 w-9";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B6B52] rounded-lg"
    >
      <span
        className={`${boxSize} relative rounded-lg bg-[#0F294A] border border-white/15 flex items-center justify-center`}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className="h-5 w-5 text-white"
        >
          <path
            d="M14 3.5L23 7.2V13.8C23 19.2 19.2 23.6 14 25C8.8 23.6 5 19.2 5 13.8V7.2L14 3.5Z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 14.2H11.6L13.3 10.6L15.1 17.4L16.7 14.2H18.8"
            stroke="#5CC49E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-base font-bold tracking-tight ${textColor}`}
        >
          CEE Nepal
        </span>
        <span
          className={`text-[10px] font-semibold uppercase tracking-wider mt-0.5 ${subColor}`}
        >
          MECEE-BL Study Portal
        </span>
      </span>
    </Link>
  );
}
