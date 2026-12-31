"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { MathText } from "@/components/math/MathText";

type ScenarioId = "constant" | "accelerate" | "braking" | "first_order";

interface ScenarioConfig {
  id: ScenarioId;
  label: string;
  badge: string;
  summary: string;
  y1Label: string;
  y2Label: string;
  y1Max: number;
  y2Max: number;
  equation1: string;
  equation2: string;
  compute: (t: number) => { y1: number; y2: number; accOrRate: number };
}

const SCENARIOS: Record<ScenarioId, ScenarioConfig> = {
  constant: {
    id: "constant",
    label: "Constant Velocity",
    badge: "a = 0",
    summary:
      "Slope of Distance–Time stays constant (v = 10 m/s), while Area under Velocity–Time grows linearly.",
    y1Label: "Distance s (m)",
    y2Label: "Velocity v (m/s)",
    y1Max: 50,
    y2Max: 24,
    equation1: "$s(t) = 10t$",
    equation2: "$v(t) = 10\\text{ m/s}$",
    compute: (t) => ({ y1: 10 * t, y2: 10, accOrRate: 0 }),
  },
  accelerate: {
    id: "accelerate",
    label: "Uniform Acceleration",
    badge: "a = +4 m/s²",
    summary:
      "Distance–Time curves upward as a parabola (s ∝ t²); Velocity–Time is a rising straight line (slope = +4 m/s²).",
    y1Label: "Distance s (m)",
    y2Label: "Velocity v (m/s)",
    y1Max: 50,
    y2Max: 24,
    equation1: "$s(t) = \\frac{1}{2}(4)t^2 = 2t^2$",
    equation2: "$v(t) = 4t$",
    compute: (t) => ({ y1: 2 * t * t, y2: 4 * t, accOrRate: 4 }),
  },
  braking: {
    id: "braking",
    label: "Uniform Braking",
    badge: "a = −4 m/s²",
    summary:
      "Velocity drops linearly from 20 m/s to 0 at t = 5 s; Distance–Time flattens smoothly as the car stops.",
    y1Label: "Distance s (m)",
    y2Label: "Velocity v (m/s)",
    y1Max: 50,
    y2Max: 24,
    equation1: "$s(t) = 20t - 2t^2$",
    equation2: "$v(t) = 20 - 4t$",
    compute: (t) => ({ y1: 20 * t - 2 * t * t, y2: 20 - 4 * t, accOrRate: -4 }),
  },
  first_order: {
    id: "first_order",
    label: "Exponential / 1st-Order",
    badge: "k = 0.5 s⁻¹",
    summary:
      "Concentration [A] decays exponentially with constant half-life t½ = 0.693/k, while Rate = k[A] drops proportionally.",
    y1Label: "Remaining [A] (%)",
    y2Label: "Reaction Rate",
    y1Max: 100,
    y2Max: 50,
    equation1: "$[A]_t = 100\\,e^{-0.5t}$",
    equation2: "$\\text{Rate} = 50\\,e^{-0.5t}$",
    compute: (t) => {
      const factor = Math.exp(-0.5 * t);
      return {
        y1: 100 * factor,
        y2: 50 * factor,
        accOrRate: -50 * factor,
      };
    },
  },
};

const KEY_FEATURES = [
  {
    title: "Slope = Rate of Change",
    detail: "Gradient of s–t gives instantaneous velocity; gradient of v–t gives acceleration.",
    tone: "border-purple-200 bg-purple-50/70 dark:border-purple-800 dark:bg-purple-950/30 text-purple-900 dark:text-purple-200",
  },
  {
    title: "Area Under Curve = Accumulation",
    detail: "Shaded area under a Velocity–Time graph equals displacement (Δs = ∫v dt).",
    tone: "border-emerald-200 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200",
  },
  {
    title: "Flat Horizontal Line",
    detail: "Zero velocity (stationary) on d–t, but constant velocity (a = 0) on v–t!",
    tone: "border-blue-200 bg-blue-50/70 dark:border-blue-800 dark:bg-blue-950/30 text-blue-900 dark:text-blue-200",
  },
  {
    title: "Steep Slope = Rapid Change",
    detail: "Larger tangent angle indicates faster speed on d–t or stronger acceleration on v–t.",
    tone: "border-amber-200 bg-amber-50/70 dark:border-amber-800 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200",
  },
];

const MISCONCEPTIONS = [
  {
    trap: "Confusing slope with area under the curve",
    fix: "Always inspect the axes first: Slope differentiates (s→v→a), Area integrates (a→v→s).",
  },
  {
    trap: "Thinking a horizontal v–t line means rest",
    fix: "A flat line on d–t means rest (v = 0), whereas flat on v–t means steady non-zero motion (a = 0).",
  },
  {
    trap: "Ignoring negative quadrants in v–t plots",
    fix: "Velocity below the time axis represents reversed direction; net displacement subtracts negative area.",
  },
];

export function AnimatedMotionGraphsLab({
  defaultScenario = "accelerate",
}: {
  defaultScenario?: ScenarioId;
}) {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(defaultScenario);
  const [time, setTime] = useState(2.5);
  const [playing, setPlaying] = useState(false);

  const scenario = SCENARIOS[scenarioId];

  useEffect(() => {
    if (!playing) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    let frameId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      setTime((prev) => {
        const next = prev + dt * 1.1;
        return next > 5 ? 0 : next;
      });
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [playing]);

  const current = scenario.compute(time);

  const { path1, path2, areaPath2 } = useMemo(() => {
    const samples = 40;
    const pts1: string[] = [];
    const pts2: string[] = [];
    const areaPts: string[] = [];

    for (let i = 0; i <= samples; i++) {
      const tVal = (i / samples) * 5;
      const { y1, y2 } = scenario.compute(tVal);
      const xPx = 38 + (tVal / 5) * 232;
      const y1Px = 152 - (Math.max(0, y1) / scenario.y1Max) * 116;
      const y2Px = 152 - (Math.max(0, y2) / scenario.y2Max) * 116;
      pts1.push(`${i === 0 ? "M" : "L"} ${xPx.toFixed(1)} ${y1Px.toFixed(1)}`);
      pts2.push(`${i === 0 ? "M" : "L"} ${xPx.toFixed(1)} ${y2Px.toFixed(1)}`);
    }

    const activeSteps = Math.max(1, Math.round((time / 5) * 32));
    for (let i = 0; i <= activeSteps; i++) {
      const tVal = (i / activeSteps) * Math.max(0.001, time);
      const { y2 } = scenario.compute(tVal);
      const xPx = 38 + (tVal / 5) * 232;
      const y2Px = 152 - (Math.max(0, y2) / scenario.y2Max) * 116;
      areaPts.push(`${i === 0 ? "M 38 152 L" : "L"} ${xPx.toFixed(1)} ${y2Px.toFixed(1)}`);
    }
    const endX = (38 + (time / 5) * 232).toFixed(1);
    areaPts.push(`L ${endX} 152 Z`);

    return {
      path1: pts1.join(" "),
      path2: pts2.join(" "),
      areaPath2: areaPts.join(" "),
    };
  }, [scenario, time]);

  const cursorX = 38 + (time / 5) * 232;
  const cursorY1 = 152 - (Math.max(0, current.y1) / scenario.y1Max) * 116;
  const cursorY2 = 152 - (Math.max(0, current.y2) / scenario.y2Max) * 116;
  const trackPct = Math.min(92, Math.max(4, (current.y1 / scenario.y1Max) * 86 + 4));

  return (
    <div className="space-y-6">
      {/* Header & Scenario Switcher */}
      <div className="rounded-xl border border-[#E5E2DA] dark:border-slate-800 bg-white dark:bg-[#121C2B] p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#155742] dark:text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              Interactive Relationship &amp; Animation Lab
            </span>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F294A] dark:text-white mt-0.5">
              Motion Graphs &amp; Live Relationship Visualizer
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {scenario.summary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F294A] dark:bg-[#1B6B52] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95"
            >
              {playing ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Play Animation
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setTime(0);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        {/* Scenario selector */}
        <div className="flex flex-wrap gap-2">
          {(Object.values(SCENARIOS) as ScenarioConfig[]).map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setScenarioId(item.id);
                  setPlaying(false);
                  setTime(item.id === "first_order" ? 1.4 : 2.5);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#0F294A] bg-[#0F294A] dark:border-emerald-500 dark:bg-emerald-600 text-white"
                    : "border-[#E5E2DA] dark:border-slate-700 bg-[#FAF9F6] dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-[#0F294A]"
                }`}
              >
                {item.label}{" "}
                <span className="opacity-75 font-normal">({item.badge})</span>
              </button>
            );
          })}
        </div>

        {/* Synchronized Track + Scrubber */}
        <div className="rounded-xl border border-[#ECEAE4] dark:border-slate-800 bg-[#FAF9F6] dark:bg-slate-950 p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#0F294A] dark:text-white flex items-center gap-1.5">
              <Activity className="h-3.5 w-3.5 text-[#1B6B52]" />
              Live Motion / State Track (t = {time.toFixed(1)} s)
            </span>
            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] font-bold">
              <span className="text-[#1D4ED8] dark:text-sky-300">
                {scenarioId === "first_order" ? "[A]" : "s"} = {current.y1.toFixed(1)}
                {scenarioId === "first_order" ? "%" : " m"}
              </span>
              <span className="text-orange-600 dark:text-orange-300">
                {scenarioId === "first_order" ? "Rate" : "v"} = {current.y2.toFixed(1)}
                {scenarioId === "first_order" ? "" : " m/s"}
              </span>
            </div>
          </div>

          <div className="relative h-8 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden border border-slate-300 dark:border-slate-700">
            <div
              className="absolute top-1 bottom-1 w-8 rounded-full bg-[#0F294A] dark:bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center shadow transition-[left] duration-75"
              style={{ left: `calc(${trackPct}% - 16px)` }}
            >
              {scenarioId === "first_order" ? "[A]" : "●"}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="motion-time-scrubber" className="text-[11px] font-bold text-slate-500 whitespace-nowrap">
              Time t (0 → 5s)
            </label>
            <input
              id="motion-time-scrubber"
              type="range"
              min={0}
              max={5}
              step={0.1}
              value={time}
              onChange={(e) => {
                setPlaying(false);
                setTime(Number(e.target.value));
              }}
              className="w-full accent-[#0F294A] dark:accent-emerald-500"
            />
          </div>
        </div>

        {/* Dual Synchronized Relationship Plots */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Plot 1: Position / Concentration */}
          <div className="rounded-xl border border-blue-200 dark:border-blue-900/70 bg-white dark:bg-slate-950 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-[#1D4ED8] dark:text-sky-300">
                {scenario.y1Label} vs Time
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                <MathText text={scenario.equation1} />
              </span>
            </div>
            <svg viewBox="0 0 290 176" className="w-full h-auto">
              <line x1="38" y1="152" x2="274" y2="152" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
              <line x1="38" y1="24" x2="38" y2="152" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
              <path d={path1} fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
              <line x1={cursorX} y1="152" x2={cursorX} y2={cursorY1} stroke="#2563EB" strokeDasharray="3,3" strokeOpacity="0.6" />
              <circle cx={cursorX} cy={cursorY1} r="5.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
              <text x="155" y="169" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.7">
                Time t (s) • Slope = {scenarioId === "first_order" ? "−Rate" : "Speed"}
              </text>
            </svg>
          </div>

          {/* Plot 2: Velocity / Reaction Rate (Shaded Area) */}
          <div className="rounded-xl border border-orange-200 dark:border-orange-900/70 bg-white dark:bg-slate-950 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-bold text-orange-700 dark:text-orange-300">
                {scenario.y2Label} vs Time
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                <MathText text={scenario.equation2} />
              </span>
            </div>
            <svg viewBox="0 0 290 176" className="w-full h-auto">
              <line x1="38" y1="152" x2="274" y2="152" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
              <line x1="38" y1="24" x2="38" y2="152" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.5" />
              <path d={areaPath2} fill="#FB923C" fillOpacity="0.28" />
              <path d={path2} fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
              <line x1={cursorX} y1="152" x2={cursorX} y2={cursorY2} stroke="#EA580C" strokeDasharray="3,3" strokeOpacity="0.6" />
              <circle cx={cursorX} cy={cursorY2} r="5.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
              <text x="155" y="169" textAnchor="middle" fontSize="10" fill="currentColor" opacity="0.7">
                Time t (s) • Shaded Area = {scenarioId === "first_order" ? "Δ[A]" : "Displacement"}
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Section 2: Key Graph Features to Identify */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {KEY_FEATURES.map((feat) => (
          <div key={feat.title} className={`rounded-xl border p-3.5 space-y-1 ${feat.tone}`}>
            <p className="text-xs font-extrabold">{feat.title}</p>
            <p className="text-[11px] leading-snug opacity-90">{feat.detail}</p>
          </div>
        ))}
      </div>

      {/* Section 3 & 4: Common Misconceptions + Scientist Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {MISCONCEPTIONS.map((item) => (
          <div
            key={item.trap}
            className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-1.5"
          >
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              Trap: {item.trap}
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
              <strong>Correction:</strong> {item.fix}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-[#183B66] bg-[#0F294A] text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            Science Spotlight
          </span>
          <p className="text-sm sm:text-base font-bold italic">
            &ldquo;Motion is the language of the universe.&rdquo; — Galileo Galilei
          </p>
          <p className="text-xs text-slate-200">
            <MathText text="Galileo's Law of Odd Numbers ($1:3:5:7$) directly reflects parabolic uniform-acceleration ($s \propto t^2$) graphs." />
          </p>
        </div>
      </div>
    </div>
  );
}
