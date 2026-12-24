"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { m, useInView, useReducedMotion } from "framer-motion";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

export function PageTransition({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function MotionReveal({
  children,
  delay = 0,
  y = 14,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.35, delay, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerContainer({
  children,
  staggerDelay = 0.045,
  className = "",
}: {
  children: ReactNode;
  staggerDelay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      initial={reduced ? false : "hidden"}
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      variants={
        reduced
          ? undefined
          : {
              hidden: { opacity: 0, y: 12 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.3, ease: EASE_OUT },
              },
            }
      }
      className={className}
    >
      {children}
    </m.div>
  );
}

export function InteractiveCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <m.div
      whileHover={reduced ? undefined : { y: -3 }}
      whileTap={reduced ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.18, ease: EASE_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
  decimals = 0,
  durationMs = 750,
  className = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  decimals?: number;
  durationMs?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (reduced || !inView) return;
    let frameId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(value * eased);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, inView, reduced, durationMs]);

  const shown =
    reduced || !inView
      ? value
      : decimals > 0
      ? Number(display.toFixed(decimals))
      : Math.round(display);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}
      {shown.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

export function AnimatedProgressBar({
  percent,
  barClassName = "bg-gradient-to-r from-[#1D4ED8] to-[#06B6D4]",
  trackClassName = "bg-slate-100 dark:bg-slate-800",
  heightClass = "h-2",
}: {
  percent: number;
  barClassName?: string;
  trackClassName?: string;
  heightClass?: string;
}) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div
      className={`w-full rounded-full overflow-hidden ${trackClassName} ${heightClass}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <m.div
        className={`h-full rounded-full ${barClassName}`}
        initial={reduced ? { width: `${clamped}%` } : { width: "0%" }}
        whileInView={{ width: `${clamped}%` }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.65, ease: EASE_OUT }}
      />
    </div>
  );
}

export function CircularProgressRing({
  percent,
  size = 76,
  strokeWidth = 7,
  label,
  sublabel,
  accentColor = "#06B6D4",
}: {
  percent: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  accentColor?: string;
}) {
  const reduced = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200 dark:text-slate-800"
        />
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={accentColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={
            reduced
              ? { strokeDashoffset: targetOffset }
              : { strokeDashoffset: circumference }
          }
          whileInView={{ strokeDashoffset: targetOffset }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: EASE_OUT }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-tight">
        <span className="text-xs sm:text-sm font-extrabold text-[#0B1F3A] dark:text-white tabular-nums">
          {label ?? `${Math.round(clamped)}%`}
        </span>
        {sublabel && (
          <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

const BURST_RAYS = [
  { angle: 0, color: "#06B6D4" },
  { angle: 45, color: "#2563EB" },
  { angle: 90, color: "#10B981" },
  { angle: 135, color: "#F59E0B" },
  { angle: 180, color: "#06B6D4" },
  { angle: 225, color: "#2563EB" },
  { angle: 270, color: "#10B981" },
  { angle: 315, color: "#F59E0B" },
];

export function MilestoneBurst({ active }: { active: boolean }) {
  const reduced = useReducedMotion();
  if (!active || reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
    >
      {BURST_RAYS.map((ray) => {
        const rad = (ray.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * 34;
        const ty = Math.sin(rad) * 34;
        return (
          <m.span
            key={ray.angle}
            initial={{ opacity: 0.95, scale: 0.5, x: 0, y: 0 }}
            animate={{ opacity: 0, scale: 1.15, x: tx, y: ty }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
            style={{ backgroundColor: ray.color }}
            className="absolute h-2 w-2 rounded-full"
          />
        );
      })}
    </div>
  );
}
