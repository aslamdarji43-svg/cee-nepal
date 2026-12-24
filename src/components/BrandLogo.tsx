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
    variant === "light" ? "text-white" : "text-[#0B1F3A] dark:text-white";
  const subColor =
    variant === "light"
      ? "text-blue-200"
      : "text-slate-500 dark:text-blue-200/80";
  const boxSize = size === "sm" ? "h-9 w-9" : "h-10 w-10";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none"
    >
      <span
        className={`${boxSize} rounded-xl bg-gradient-to-br from-[#0B1F3A] to-[#1D4ED8] flex items-center justify-center shadow-sm ring-1 ring-blue-400/30 transition-transform group-hover:scale-[1.03]`}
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
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M9.5 14.2H11.8L13.3 11L15.1 17.2L16.6 14.2H18.5"
            stroke="#93C5FD"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-base font-bold tracking-tight ${textColor}`}>
          CEE Nepal
        </span>
        <span className={`text-[11px] font-medium tracking-wide ${subColor}`}>
          Medical Prep Portal
        </span>
      </span>
    </Link>
  );
}
