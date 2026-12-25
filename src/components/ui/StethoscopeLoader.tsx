"use client";

import React from "react";

interface StethoscopeLoaderProps {
  label?: string;
  sublabel?: string;
  fullScreen?: boolean;
  compact?: boolean;
}

/**
 * Medical-themed animated stethoscope & ECG heartbeat loader used across
 * Next.js route transitions and Suspense skeletons.
 */
export function StethoscopeLoader({
  label = "Preparing your medical study module...",
  sublabel = "CEE Nepal • MECEE-BL Portal",
  fullScreen = false,
  compact = false,
}: StethoscopeLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={
        fullScreen
          ? "min-h-[68vh] w-full flex flex-col items-center justify-center px-4 py-12"
          : compact
            ? "w-full flex flex-col items-center justify-center py-5 px-4"
            : "w-full flex flex-col items-center justify-center py-8 px-4"
      }
    >
      <div className="relative flex flex-col items-center gap-4 rounded-3xl border border-blue-200/80 dark:border-cyan-500/25 bg-white/95 dark:bg-[#0D192B]/95 px-8 py-6 shadow-md backdrop-blur-sm">
        {/* Expanding acoustic pulse rings around chestpiece */}
        <div className="relative flex items-center justify-center h-24 w-24">
          <span
            aria-hidden="true"
            className="cee-stethoscope-ring absolute inset-1 rounded-full border-2 border-[#1D4ED8]/35 dark:border-cyan-400/40"
          />
          <span
            aria-hidden="true"
            className="cee-stethoscope-ring-delayed absolute inset-3 rounded-full border border-[#06B6D4]/45 dark:border-cyan-300/40"
          />

          <svg
            viewBox="0 0 120 120"
            className="cee-stethoscope-float relative h-20 w-20 text-[#0B1F3A] dark:text-cyan-300 drop-shadow-sm"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            {/* Left & Right Binaural Earpieces */}
            <circle cx="34" cy="20" r="4.5" fill="currentColor" />
            <circle cx="70" cy="20" r="4.5" fill="currentColor" />
            <path
              d="M34 24 C32 45, 39 58, 52 58 C65 58, 72 45, 70 24"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Stem & Acoustic Tube loop */}
            <path
              d="M52 58 L52 74 C52 93, 66 102, 81 98 C94 95, 99 82, 95 68"
              stroke="#1D4ED8"
              className="dark:stroke-cyan-400"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Chestpiece diaphragm */}
            <circle
              cx="94"
              cy="60"
              r="12"
              fill="#EFF6FF"
              className="dark:fill-[#0F2744]"
              stroke="#1D4ED8"
              strokeWidth="4.5"
            />
            <circle
              cx="94"
              cy="60"
              r="5"
              fill="#06B6D4"
              className="cee-chestpiece-core"
            />
          </svg>
        </div>

        {/* Animated ECG Heartbeat Pulse Trace */}
        <div className="w-52 sm:w-64 overflow-hidden">
          <svg
            viewBox="0 0 240 32"
            className="w-full h-7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M0 18 L54 18 L66 18 L73 9 L80 25 L88 4 L96 29 L103 18 L128 18 L138 14 L145 18 L240 18"
              stroke="#94A3B8"
              strokeOpacity="0.25"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M0 18 L54 18 L66 18 L73 9 L80 25 L88 4 L96 29 L103 18 L128 18 L138 14 L145 18 L240 18"
              stroke="url(#ceeEcgGradient)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="cee-ecg-wave"
            />
            <defs>
              <linearGradient
                id="ceeEcgGradient"
                x1="0"
                y1="0"
                x2="240"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#1D4ED8" />
                <stop offset="0.5" stopColor="#06B6D4" />
                <stop offset="1" stopColor="#10B981" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <div className="text-center space-y-0.5">
          <p className="text-xs sm:text-sm font-extrabold text-[#0B1F3A] dark:text-white tracking-tight">
            {label}
          </p>
          <p className="text-[11px] font-semibold text-slate-500 dark:text-cyan-300/80">
            {sublabel}
          </p>
        </div>
      </div>
    </div>
  );
}
