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
      ? "text-cyan-200/80"
      : "text-slate-500 dark:text-cyan-200/75";
  const boxSize = size === "sm" ? "h-9 w-9" : "h-10 w-10";

  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-xl"
    >
      <span
        className={`${boxSize} relative rounded-xl bg-gradient-to-br from-[#0B1F3A] via-[#123058] to-[#1D4ED8] flex items-center justify-center shadow-sm ring-1 ring-cyan-400/35 transition-transform duration-200 group-hover:scale-[1.04]`}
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
            d="M9.2 14.2H11.6L13.3 10.6L15.1 17.4L16.7 14.2H18.8"
            stroke="#22D3EE"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-base font-extrabold tracking-tight ${textColor}`}
        >
          CEE Nepal
        </span>
        <span
          className={`text-[10px] font-bold uppercase tracking-wider mt-0.5 ${subColor}`}
        >
          MECEE-BL Portal
        </span>
      </span>
    </Link>
  );
}
