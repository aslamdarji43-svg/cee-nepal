"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { DiagramHotspot, SvgDiagramKey } from "@/types/smart-notes";

interface BuiltinPart {
  id: string;
  label: string;
  detail: string;
}

function DiagramFrame({
  title,
  parts,
  children,
}: {
  title: string;
  parts: BuiltinPart[];
  children: (showLabels: boolean, activePartId: string | null) => React.ReactNode;
}) {
  const [showLabels, setShowLabels] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(parts[0]?.id ?? null);
  const activePart = parts.find((p) => p.id === activeId);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8] dark:text-blue-400">
          Interactive Vector Diagram • {title}
        </span>
        <button
          type="button"
          onClick={() => setShowLabels((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
        >
          {showLabels ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {showLabels ? "Hide Labels (Self-Test)" : "Show Labels"}
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-950/60 p-3 overflow-hidden">
        {children(showLabels, activeId)}
      </div>

      {parts.length > 0 && (
        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {parts.map((part, idx) => (
              <button
                key={part.id}
                type="button"
                onClick={() => setActiveId(part.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                  activeId === part.id
                    ? "bg-[#1D4ED8] text-white"
                    : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                }`}
              >
                {idx + 1}. {part.label}
              </button>
            ))}
          </div>
          {activePart && (
            <p className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-900 px-3 py-2 text-xs text-[#0B1F3A] dark:text-blue-100">
              <strong>{activePart.label}:</strong> {activePart.detail}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function BuiltinSvgDiagram({ diagramKey }: { diagramKey: SvgDiagramKey }) {
  switch (diagramKey) {
    case "projectile_motion": {
      const parts: BuiltinPart[] = [
        { id: "launch", label: "Launch (u, θ)", detail: "Horizontal velocity ux = u cosθ stays constant; vertical uy = u sinθ decreases by g = 9.8 m/s²." },
        { id: "apex", label: "Highest Point (H_max)", detail: "vy = 0, net velocity v = u cosθ (minimum), kinetic energy = E cos²θ, H = u² sin²θ / (2g)." },
        { id: "range", label: "Range (R)", detail: "R = u² sin(2θ)/g; maximum at θ = 45°; equal ranges for complementary angles θ and (90° − θ)." },
      ];
      return (
        <DiagramFrame title="Projectile Trajectory" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-64 text-slate-800 dark:text-slate-100">
              <line x1="50" y1="230" x2="600" y2="230" stroke="currentColor" strokeWidth="2" />
              <line x1="60" y1="30" x2="60" y2="245" stroke="currentColor" strokeWidth="2" />
              <path d="M 60 230 Q 320 10 580 230" fill="none" stroke="#2563EB" strokeWidth="3.5" />
              <line x1="320" y1="120" x2="320" y2="230" stroke="#10B981" strokeWidth="2" strokeDasharray="5,4" />
              <line x1="60" y1="230" x2="155" y2="145" stroke="#EA580C" strokeWidth="2.5" />
              <line x1="320" y1="120" x2="405" y2="120" stroke="#EA580C" strokeWidth="2.5" />
              <circle cx="60" cy="230" r="5" fill="#1D4ED8" />
              <circle cx="320" cy="120" r="5" fill="#10B981" />
              <circle cx="580" cy="230" r="5" fill="#1D4ED8" />
              {show && (
                <>
                  <text x="145" y="138" fontSize="13" fontWeight="bold" fill="#EA580C">u (θ)</text>
                  <text x="330" y="108" fontSize="13" fontWeight="bold" fill="#059669">Apex: vy = 0, vx = u cosθ</text>
                  <text x="328" y="185" fontSize="13" fontWeight="bold" fill="#059669">H_max</text>
                  <text x="275" y="254" fontSize="13" fontWeight="bold" fill="currentColor">Range R = u² sin(2θ) / g</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "pv_isothermal_adiabatic": {
      const parts: BuiltinPart[] = [
        { id: "iso", label: "Isothermal (PV = const)", detail: "T = const (ΔU = 0 for ideal gas); slope dP/dV = −P/V (shallower curve)." },
        { id: "adi", label: "Adiabatic (PV^γ = const)", detail: "Q = 0 (no heat exchange); slope dP/dV = −γP/V (γ times steeper than isothermal!)." },
        { id: "work", label: "Area Under Curve (W)", detail: "During expansion from same V₁ to V₂, W_isothermal > W_adiabatic; during compression, W_adiabatic > W_isothermal." },
      ];
      return (
        <DiagramFrame title="Isothermal vs Adiabatic Expansion" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-64 text-slate-800 dark:text-slate-100">
              <line x1="80" y1="30" x2="80" y2="235" stroke="currentColor" strokeWidth="2" />
              <line x1="80" y1="235" x2="580" y2="235" stroke="currentColor" strokeWidth="2" />
              <path d="M 130 60 Q 260 120 520 155" fill="none" stroke="#2563EB" strokeWidth="3.5" />
              <path d="M 130 60 Q 220 165 490 212" fill="none" stroke="#DC2626" strokeWidth="3.5" />
              <circle cx="130" cy="60" r="5" fill="currentColor" />
              {show && (
                <>
                  <text x="52" y="45" fontSize="14" fontWeight="bold" fill="currentColor">P</text>
                  <text x="565" y="255" fontSize="14" fontWeight="bold" fill="currentColor">V</text>
                  <text x="360" y="128" fontSize="13" fontWeight="bold" fill="#2563EB">Isothermal (Slope = −P/V)</text>
                  <text x="295" y="200" fontSize="13" fontWeight="bold" fill="#DC2626">Adiabatic (Slope = −γP/V)</text>
                  <text x="140" y="55" fontSize="12" fontWeight="bold" fill="currentColor">(P₁, V₁)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "young_double_slit": {
      const parts: BuiltinPart[] = [
        { id: "slits", label: "Coherent Slits S₁, S₂", detail: "Separated by small distance d (~mm); screen placed at distance D (~m)." },
        { id: "path", label: "Path Difference Δx", detail: "Δx = d sinθ = nλ gives constructive maxima; Δx = (2n−1)λ/2 gives dark minima." },
        { id: "width", label: "Fringe Width β", detail: "β = λD/d is independent of order n; in medium of refractive index μ, β' = β/μ." },
      ];
      return (
        <DiagramFrame title="Young's Double-Slit Interference" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-64 text-slate-800 dark:text-slate-100">
              <line x1="140" y1="30" x2="140" y2="95" stroke="currentColor" strokeWidth="5" />
              <line x1="140" y1="115" x2="140" y2="165" stroke="currentColor" strokeWidth="5" />
              <line x1="140" y1="185" x2="140" y2="250" stroke="currentColor" strokeWidth="5" />
              <line x1="510" y1="25" x2="510" y2="255" stroke="currentColor" strokeWidth="4" />
              <line x1="140" y1="105" x2="510" y2="85" stroke="#2563EB" strokeWidth="2" />
              <line x1="140" y1="175" x2="510" y2="85" stroke="#DC2626" strokeWidth="2" />
              <line x1="140" y1="140" x2="510" y2="140" stroke="currentColor" strokeWidth="1" strokeDasharray="4,4" />
              <rect x="520" y="75" width="16" height="20" fill="#2563EB" opacity="0.8" />
              <rect x="520" y="130" width="16" height="20" fill="#2563EB" opacity="0.9" />
              <rect x="520" y="185" width="16" height="20" fill="#2563EB" opacity="0.8" />
              {show && (
                <>
                  <text x="105" y="108" fontSize="13" fontWeight="bold" fill="#2563EB">S₁</text>
                  <text x="105" y="180" fontSize="13" fontWeight="bold" fill="#DC2626">S₂</text>
                  <text x="95" y="145" fontSize="12" fontWeight="bold" fill="currentColor">d</text>
                  <text x="305" y="268" fontSize="13" fontWeight="bold" fill="currentColor">Screen Distance D (β = λD/d)</text>
                  <text x="542" y="90" fontSize="12" fontWeight="bold" fill="#2563EB">P (nth Maxima)</text>
                  <text x="542" y="145" fontSize="12" fontWeight="bold" fill="#2563EB">Central Bright</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "ray_optics_lens": {
      const parts: BuiltinPart[] = [
        { id: "axis", label: "Principal Axis & Optical Centre O", detail: "Ray through optical centre O passes undeviated without angular deviation." },
        { id: "focus", label: "Principal Focus F₂", detail: "Rays parallel to principal axis converge at F₂ (real focus for convex lens, f > 0)." },
        { id: "formula", label: "Lens Formula & Power", detail: "1/f = 1/v − 1/u = (μ − 1)(1/R₁ − 1/R₂); Power P = 1/f (m⁻¹ = Dioptre)." },
      ];
      return (
        <DiagramFrame title="Convex Lens Ray Diagram" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <line x1="30" y1="140" x2="610" y2="140" stroke="currentColor" strokeWidth="1.5" />
              <ellipse cx="320" cy="140" rx="14" ry="85" fill="#93C5FD" fillOpacity="0.45" stroke="#1D4ED8" strokeWidth="2.5" />
              <line x1="140" y1="140" x2="140" y2="85" stroke="#059669" strokeWidth="4" />
              <line x1="140" y1="85" x2="320" y2="85" stroke="#EA580C" strokeWidth="2" />
              <line x1="320" y1="85" x2="500" y2="195" stroke="#EA580C" strokeWidth="2" />
              <line x1="140" y1="85" x2="500" y2="195" stroke="#2563EB" strokeWidth="2" />
              <line x1="500" y1="140" x2="500" y2="195" stroke="#DC2626" strokeWidth="4" />
              <circle cx="230" cy="140" r="3.5" fill="currentColor" />
              <circle cx="410" cy="140" r="3.5" fill="currentColor" />
              {show && (
                <>
                  <text x="128" y="75" fontSize="12" fontWeight="bold" fill="#059669">Object at 2F₁</text>
                  <text x="225" y="158" fontSize="12" fontWeight="bold" fill="currentColor">F₁</text>
                  <text x="326" y="156" fontSize="12" fontWeight="bold" fill="currentColor">O</text>
                  <text x="405" y="158" fontSize="12" fontWeight="bold" fill="currentColor">F₂</text>
                  <text x="485" y="215" fontSize="12" fontWeight="bold" fill="#DC2626">Real Image at 2F₂</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "wheatstone_bridge": {
      const parts: BuiltinPart[] = [
        { id: "arms", label: "Bridge Resistors P, Q, R, S", detail: "Arranged in a closed diamond loop ABCD with battery across A–C and galvanometer across B–D." },
        { id: "null", label: "Balanced Condition (Ig = 0)", detail: "When VB = VD, no current flows through galvanometer G, so P/Q = R/S." },
        { id: "meter", label: "Meter Bridge Application", detail: "Uses 1 m uniform resistance wire: R/S = l / (100 − l)." },
      ];
      return (
        <DiagramFrame title="Balanced Wheatstone Bridge" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <polygon points="160,140 320,50 480,140 320,230" fill="none" stroke="#1D4ED8" strokeWidth="3" />
              <line x1="320" y1="50" x2="320" y2="230" stroke="#059669" strokeWidth="2.5" />
              <circle cx="320" cy="140" r="18" fill="white" stroke="#059669" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="313" y="145" fontSize="15" fontWeight="bold" fill="#059669">G</text>
                  <text x="215" y="88" fontSize="14" fontWeight="bold" fill="currentColor">P</text>
                  <text x="412" y="88" fontSize="14" fontWeight="bold" fill="currentColor">Q</text>
                  <text x="215" y="205" fontSize="14" fontWeight="bold" fill="currentColor">R</text>
                  <text x="412" y="205" fontSize="14" fontWeight="bold" fill="currentColor">S</text>
                  <text x="135" y="145" fontSize="13" fontWeight="bold" fill="currentColor">A (+)</text>
                  <text x="488" y="145" fontSize="13" fontWeight="bold" fill="currentColor">C (−)</text>
                  <text x="305" y="38" fontSize="13" fontWeight="bold" fill="currentColor">B</text>
                  <text x="305" y="252" fontSize="13" fontWeight="bold" fill="currentColor">D (P/Q = R/S)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "capacitor_dielectric": {
      const parts: BuiltinPart[] = [
        { id: "plates", label: "Parallel Plates (+σ, −σ)", detail: "Vacuum capacitance C₀ = ε₀A/d; uniform electric field E₀ = σ/ε₀ between plates." },
        { id: "dielectric", label: "Dielectric Slab (K)", detail: "Reduces net field E = E₀/K and boosts capacitance C = Kε₀A/d." },
        { id: "battery", label: "Battery Connected vs Disconnected", detail: "Disconnected: Q const, V↓, C↑, U↓. Connected: V const, Q↑, C↑, U↑." },
      ];
      return (
        <DiagramFrame title="Parallel-Plate Capacitor With Dielectric" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <rect x="140" y="65" width="360" height="14" fill="#DC2626" rx="3" />
              <rect x="140" y="185" width="360" height="14" fill="#1D4ED8" rx="3" />
              <rect x="180" y="95" width="280" height="75" fill="#FDE68A" fillOpacity="0.85" stroke="#D97706" strokeWidth="2" rx="6" />
              {show && (
                <>
                  <text x="275" y="55" fontSize="13" fontWeight="bold" fill="#DC2626">+Q Plate (Area A)</text>
                  <text x="235" y="138" fontSize="14" fontWeight="bold" fill="#92400E">Dielectric Slab (Constant K)</text>
                  <text x="275" y="220" fontSize="13" fontWeight="bold" fill="#1D4ED8">−Q Plate (C = Kε₀A/d)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "bohr_hydrogen_spectrum": {
      const parts: BuiltinPart[] = [
        { id: "levels", label: "Quantized Orbits En = −13.6/n² eV", detail: "n=1: −13.6 eV, n=2: −3.4 eV, n=3: −1.51 eV, n=4: −0.85 eV." },
        { id: "lyman", label: "Lyman Series (→ n = 1)", detail: "Ultraviolet (UV) region; shortest wavelength & highest energy transitions." },
        { id: "balmer", label: "Balmer Series (→ n = 2)", detail: "Visible region (Hα red 656 nm from n=3→2); Paschen (→ n=3) is Infrared." },
      ];
      return (
        <DiagramFrame title="Hydrogen Spectral Transitions" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-64 text-slate-800 dark:text-slate-100">
              {[
                { y: 40, label: "n = ∞ (0 eV)" },
                { y: 78, label: "n = 4 (−0.85 eV)" },
                { y: 118, label: "n = 3 (−1.51 eV)" },
                { y: 170, label: "n = 2 (−3.40 eV)" },
                { y: 242, label: "n = 1 (−13.6 eV)" },
              ].map((lv) => (
                <g key={lv.label}>
                  <line x1="80" y1={lv.y} x2="540" y2={lv.y} stroke="currentColor" strokeWidth="2" />
                  {show && (
                    <text x="86" y={lv.y - 6} fontSize="12" fontWeight="bold" fill="currentColor">
                      {lv.label}
                    </text>
                  )}
                </g>
              ))}
              <line x1="250" y1="170" x2="250" y2="242" stroke="#7C3AED" strokeWidth="3" />
              <line x1="280" y1="118" x2="280" y2="242" stroke="#7C3AED" strokeWidth="3" />
              <line x1="380" y1="118" x2="380" y2="170" stroke="#10B981" strokeWidth="3" />
              <line x1="410" y1="78" x2="410" y2="170" stroke="#2563EB" strokeWidth="3" />
              <line x1="500" y1="78" x2="500" y2="118" stroke="#DC2626" strokeWidth="3" />
              {show && (
                <>
                  <text x="230" y="264" fontSize="12" fontWeight="bold" fill="#7C3AED">Lyman (UV)</text>
                  <text x="360" y="192" fontSize="12" fontWeight="bold" fill="#059669">Balmer (Visible)</text>
                  <text x="470" y="138" fontSize="12" fontWeight="bold" fill="#DC2626">Paschen (IR)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "pn_junction_diode": {
      const parts: BuiltinPart[] = [
        { id: "p_n", label: "p-Region & n-Region", detail: "Holes are majority in p-side; electrons are majority in n-side." },
        { id: "dep", label: "Depletion Layer", detail: "Devoid of free mobile carriers; contains immobile − acceptor & + donor ions creating barrier ~0.7 V (Si) / ~0.3 V (Ge)." },
        { id: "bias", label: "Forward vs Reverse Bias", detail: "Forward bias narrows depletion layer (conducts); reverse bias widens depletion layer (very high resistance)." },
      ];
      return (
        <DiagramFrame title="p-n Junction Depletion Zone" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 240" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="80" y="60" width="180" height="110" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="260" y="60" width="120" height="110" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <rect x="380" y="60" width="180" height="110" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="120" y="118" fontSize="14" fontWeight="bold" fill="#1E40AF">p-Type (Holes +)</text>
                  <text x="273" y="112" fontSize="12" fontWeight="bold" fill="#92400E">Depletion Layer</text>
                  <text x="278" y="132" fontSize="11" fontWeight="bold" fill="#92400E">(− − | + + ions)</text>
                  <text x="415" y="118" fontSize="14" fontWeight="bold" fill="#065F46">n-Type (Electrons −)</text>
                  <text x="210" y="205" fontSize="12" fontWeight="bold" fill="currentColor">Barrier Potential V_B ≈ 0.7 V (Si), 0.3 V (Ge)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "electrochemical_cell": {
      const parts: BuiltinPart[] = [
        { id: "anode", label: "Anode (−) Oxidation", detail: "Zn(s) → Zn²⁺(aq) + 2e⁻ (LOAN rule: Left Oxidation Anode Negative)." },
        { id: "salt", label: "Salt Bridge (KCl / KNO₃)", detail: "Maintains electrical neutrality and completes the internal circuit without mixing solutions." },
        { id: "cathode", label: "Cathode (+) Reduction", detail: "Cu²⁺(aq) + 2e⁻ → Cu(s); E°cell = E°cathode − E°anode = +0.34 − (−0.76) = +1.10 V." },
      ];
      return (
        <DiagramFrame title="Galvanic (Daniell) Cell" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 270" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <rect x="80" y="110" width="170" height="120" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" rx="6" />
              <rect x="390" y="110" width="170" height="120" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" rx="6" />
              <rect x="130" y="70" width="22" height="120" fill="#64748B" />
              <rect x="488" y="70" width="22" height="120" fill="#B45309" />
              <path d="M 141 70 L 141 35 L 499 35 L 499 70" fill="none" stroke="currentColor" strokeWidth="2.5" />
              <path d="M 215 150 L 215 95 L 425 95 L 425 150" fill="none" stroke="#EA580C" strokeWidth="14" strokeLinecap="round" />
              {show && (
                <>
                  <text x="95" y="250" fontSize="13" fontWeight="bold" fill="#1D4ED8">Zn Anode (−) Ox</text>
                  <text x="415" y="250" fontSize="13" fontWeight="bold" fill="#059669">Cu Cathode (+) Red</text>
                  <text x="275" y="26" fontSize="12" fontWeight="bold" fill="currentColor">e⁻ flow (1.10 V)</text>
                  <text x="268" y="100" fontSize="12" fontWeight="bold" fill="white">Salt Bridge</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "mitochondria_atp": {
      const parts: BuiltinPart[] = [
        { id: "outer", label: "Smooth Outer Membrane", detail: "Contains porin channels; freely permeable to small molecules and pyruvate." },
        { id: "cristae", label: "Cristae (Inner Membrane Folds)", detail: "Houses Electron Transport Chain (Complexes I–IV) & F₀–F₁ ATP synthase (oxysomes)." },
        { id: "matrix", label: "Matrix (Krebs Cycle)", detail: "Site of Krebs cycle, pyruvate oxidation, 70S ribosomes, and circular mtDNA." },
      ];
      return (
        <DiagramFrame title="Mitochondrial Ultrastructure" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <rect x="85" y="55" width="470" height="150" rx="75" fill="#FEF2F2" stroke="#DC2626" strokeWidth="4" />
              <path
                d="M 120 130 C 120 82, 165 82, 165 110 C 165 132, 188 132, 188 100 C 188 78, 240 78, 240 112 C 240 136, 265 136, 265 98 C 265 78, 345 78, 345 115 C 345 136, 370 136, 370 98 C 370 78, 455 78, 455 115 C 455 138, 480 138, 480 100 C 480 82, 520 82, 520 130 C 520 178, 480 178, 480 155 C 480 132, 445 132, 445 165 C 445 182, 360 182, 360 152 C 360 130, 330 130, 330 165 C 330 182, 235 182, 235 152 C 235 130, 205 130, 205 165 C 205 182, 120 182, 120 130 Z"
                fill="#FEE2E2"
                stroke="#B91C1C"
                strokeWidth="3"
              />
              <circle cx="305" cy="135" r="14" fill="none" stroke="#1D4ED8" strokeWidth="2.5" strokeDasharray="3,2" />
              {show && (
                <>
                  <text x="235" y="42" fontSize="13" fontWeight="bold" fill="#DC2626">Outer Membrane (Porins)</text>
                  <text x="155" y="232" fontSize="13" fontWeight="bold" fill="#B91C1C">Cristae (ETC + F₀-F₁ ATP Synthase)</text>
                  <text x="330" y="140" fontSize="12" fontWeight="bold" fill="#1D4ED8">Matrix + mtDNA + 70S</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "chloroplast_photosynthesis": {
      const parts: BuiltinPart[] = [
        { id: "thylakoid", label: "Grana / Thylakoid", detail: "Site of Light Reactions (PS II → PS I, water photolysis, O₂ release, ATP + NADPH)." },
        { id: "stroma", label: "Stroma Matrix", detail: "Site of Dark Reaction (Calvin C₃ cycle via RuBisCO), contains circular cpDNA & 70S ribosomes." },
        { id: "quantasome", label: "Quantasomes", detail: "Photosynthetic units embedded in thylakoid membrane (~230 chlorophyll molecules each)." },
      ];
      return (
        <DiagramFrame title="Chloroplast Light & Stroma Reactions" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <ellipse cx="320" cy="130" rx="240" ry="90" fill="#ECFDF5" stroke="#059669" strokeWidth="4" />
              <ellipse cx="320" cy="130" rx="224" ry="76" fill="#D1FAE5" stroke="#047857" strokeWidth="2" />
              {[190, 320, 450].map((cx) => (
                <g key={cx}>
                  <rect x={cx - 34} y="95" width="68" height="14" rx="5" fill="#065F46" />
                  <rect x={cx - 34} y="115" width="68" height="14" rx="5" fill="#065F46" />
                  <rect x={cx - 34} y="135" width="68" height="14" rx="5" fill="#065F46" />
                </g>
              ))}
              <line x1="224" y1="122" x2="286" y2="122" stroke="#065F46" strokeWidth="4" />
              <line x1="354" y1="122" x2="416" y2="122" stroke="#065F46" strokeWidth="4" />
              {show && (
                <>
                  <text x="150" y="176" fontSize="13" fontWeight="bold" fill="#065F46">Granum (Light Reaction)</text>
                  <text x="360" y="176" fontSize="13" fontWeight="bold" fill="#047857">Stroma (Calvin Cycle)</text>
                  <text x="235" y="30" fontSize="13" fontWeight="bold" fill="#059669">Double Envelope + 70S Ribosomes</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "human_heart_chambers": {
      const parts: BuiltinPart[] = [
        { id: "right", label: "Right Atrium & RV", detail: "Receives deoxygenated blood (SVC/IVC), passes via Tricuspid valve to RV → Pulmonary Artery to lungs." },
        { id: "left", label: "Left Atrium & LV", detail: "Receives oxygenated blood via Pulmonary Veins, passes via Bicuspid (Mitral) valve to thick-walled LV → Aorta." },
        { id: "nodes", label: "SA Node & AV Node", detail: "SA node (pacemaker in RA) initiates 70–75 impulses/min; AV node delays impulse ~0.1 s before Bundle of His." },
      ];
      return (
        <DiagramFrame title="Human Heart Four Chambers & Double Circulation" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 280" className="w-full h-auto max-h-64 text-slate-800 dark:text-slate-100">
              <rect x="130" y="50" width="180" height="80" rx="14" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
              <rect x="130" y="140" width="180" height="100" rx="16" fill="#BFDBFE" stroke="#1E40AF" strokeWidth="3" />
              <rect x="330" y="50" width="180" height="80" rx="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="3" />
              <rect x="330" y="140" width="180" height="100" rx="20" fill="#FECACA" stroke="#B91C1C" strokeWidth="5" />
              <circle cx="165" cy="78" r="8" fill="#F59E0B" />
              {show && (
                <>
                  <text x="150" y="102" fontSize="13" fontWeight="bold" fill="#1E3A8A">Right Atrium (SA Node)</text>
                  <text x="150" y="195" fontSize="13" fontWeight="bold" fill="#1E3A8A">Right Ventricle (Deoxy)</text>
                  <text x="355" y="102" fontSize="13" fontWeight="bold" fill="#991B1B">Left Atrium (Oxy)</text>
                  <text x="350" y="195" fontSize="13" fontWeight="bold" fill="#991B1B">Left Ventricle (Thickest)</text>
                  <text x="180" y="137" fontSize="11" fontWeight="bold" fill="#1E40AF">Tricuspid ↓</text>
                  <text x="380" y="137" fontSize="11" fontWeight="bold" fill="#991B1B">Mitral / Bicuspid ↓</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "nephron_ultrafiltration": {
      const parts: BuiltinPart[] = [
        { id: "glom", label: "Glomerulus & Bowman's Capsule", detail: "Afferent arteriole wider than efferent arteriole creates high hydrostatic pressure (~55 mmHg) driving ultrafiltration (GFR ≈ 125 mL/min)." },
        { id: "pct", label: "PCT (65–80% Reabsorption)", detail: "Lined by cuboidal brush-border cells; reabsorbs almost all glucose, amino acids, water, and Na⁺." },
        { id: "henle", label: "Loop of Henle & DCT", detail: "Countercurrent multiplier concentrates urine; ADH acts on DCT/Collecting Duct; Aldosterone boosts Na⁺ reabsorption." },
      ];
      return (
        <DiagramFrame title="Nephron Filtration & Tubular Reabsorption" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <circle cx="115" cy="95" r="38" fill="#FEF3C7" stroke="#D97706" strokeWidth="3" />
              <circle cx="115" cy="95" r="20" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2.5" />
              <path d="M 153 95 L 250 95 L 250 215 Q 290 245 330 215 L 330 95 L 440 95" fill="none" stroke="#D97706" strokeWidth="12" strokeLinecap="round" />
              <line x1="465" y1="60" x2="465" y2="235" stroke="#1D4ED8" strokeWidth="16" strokeLinecap="round" />
              {show && (
                <>
                  <text x="58" y="48" fontSize="12" fontWeight="bold" fill="#DC2626">Bowman&apos;s + Glomerulus</text>
                  <text x="175" y="78" fontSize="12" fontWeight="bold" fill="#92400E">PCT (Brush Border)</text>
                  <text x="230" y="250" fontSize="12" fontWeight="bold" fill="#92400E">Loop of Henle</text>
                  <text x="355" y="78" fontSize="12" fontWeight="bold" fill="#92400E">DCT (Aldosterone)</text>
                  <text x="485" y="150" fontSize="12" fontWeight="bold" fill="#1D4ED8">Collecting Duct (ADH)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "neuron_synapse_impulse": {
      const parts: BuiltinPart[] = [
        { id: "soma", label: "Cyton / Soma", detail: "Contains nucleus & Nissl granules (RER) for protein synthesis; receives signals via dendrites." },
        { id: "myelin", label: "Myelin & Nodes of Ranvier", detail: "Saltatory conduction jumps between Nodes of Ranvier (faster in myelinated axons; Schwann cells in PNS)." },
        { id: "synapse", label: "Chemical Synapse", detail: "Ca²⁺ influx triggers exocytosis of Acetylcholine across 20–40 nm synaptic cleft." },
      ];
      return (
        <DiagramFrame title="Myelinated Neuron & Saltatory Conduction" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 240" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <circle cx="115" cy="120" r="42" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="3" />
              <circle cx="115" cy="120" r="14" fill="#6D28D9" />
              <line x1="157" y1="120" x2="495" y2="120" stroke="#6D28D9" strokeWidth="5" />
              {[190, 290, 390].map((x) => (
                <rect key={x} x={x} y="102" width="75" height="36" rx="12" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
              ))}
              <circle cx="515" cy="120" r="20" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="555" y="95" width="35" height="50" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="68" y="68" fontSize="12" fontWeight="bold" fill="#5B21B6">Cyton + Nissl</text>
                  <text x="215" y="88" fontSize="12" fontWeight="bold" fill="#92400E">Myelin Sheath (Saltatory)</text>
                  <text x="260" y="158" fontSize="11" fontWeight="bold" fill="currentColor">Node of Ranvier</text>
                  <text x="485" y="164" fontSize="12" fontWeight="bold" fill="#1D4ED8">Synapse (Ca²⁺ → ACh)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "dna_replication_fork": {
      const parts: BuiltinPart[] = [
        { id: "helicase", label: "Helicase & SSB", detail: "Helicase breaks H-bonds unwinding dsDNA; Topoisomerase removes supercoiling tension." },
        { id: "leading", label: "Leading Strand (5'→3')", detail: "Synthesized continuously toward the fork by DNA Polymerase III." },
        { id: "lagging", label: "Lagging Strand (Okazaki)", detail: "Synthesized discontinuously away from fork as Okazaki fragments; joined by DNA Ligase." },
      ];
      return (
        <DiagramFrame title="Semiconservative DNA Replication Fork" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 250" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <line x1="70" y1="108" x2="270" y2="108" stroke="#1D4ED8" strokeWidth="4" />
              <line x1="70" y1="142" x2="270" y2="142" stroke="#1D4ED8" strokeWidth="4" />
              <path d="M 270 108 L 540 50" stroke="#1D4ED8" strokeWidth="4" />
              <path d="M 270 142 L 540 200" stroke="#1D4ED8" strokeWidth="4" />
              <polygon points="255,125 295,100 295,150" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <line x1="530" y1="68" x2="310" y2="112" stroke="#059669" strokeWidth="4" />
              <line x1="315" y1="140" x2="380" y2="152" stroke="#DC2626" strokeWidth="4" />
              <line x1="400" y1="158" x2="465" y2="172" stroke="#DC2626" strokeWidth="4" />
              <line x1="485" y1="178" x2="540" y2="188" stroke="#DC2626" strokeWidth="4" />
              {show && (
                <>
                  <text x="230" y="175" fontSize="12" fontWeight="bold" fill="#92400E">Helicase</text>
                  <text x="355" y="45" fontSize="12" fontWeight="bold" fill="#059669">Leading Strand (Continuous 5&apos;→3&apos;)</text>
                  <text x="330" y="218" fontSize="12" fontWeight="bold" fill="#DC2626">Lagging Strand (Okazaki Fragments + Ligase)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    default: {
      // Fallback compact clean concept graphic for additional diagram keys
      return (
        <DiagramFrame
          title={diagramKey.replace(/_/g, " ")}
          parts={[
            {
              id: "core",
              label: "MEC Visual Concept Card",
              detail: "Key schematic summary aligned to official MEC syllabus bullets.",
            },
          ]}
        >
          {(show) => (
            <svg viewBox="0 0 640 200" className="w-full h-auto max-h-48 text-slate-800 dark:text-slate-100">
              <rect x="40" y="30" width="560" height="140" rx="16" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
              {show && (
                <text x="320" y="105" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#0B1F3A">
                  {diagramKey.replace(/_/g, " ").toUpperCase()}
                </text>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }
  }
}

export function UploadedDiagramViewer({
  title,
  imageUrl,
  hotspots = [],
}: {
  title: string;
  imageUrl: string;
  hotspots?: DiagramHotspot[];
}) {
  const [showHotspots, setShowHotspots] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(hotspots[0]?.id ?? null);
  const activeHotspot = hotspots.find((h) => h.id === activeId);

  return (
    <div className="space-y-3">
      {hotspots.length > 0 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowHotspots((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-semibold"
          >
            {showHotspots ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showHotspots ? "Hide Diagram Pins" : "Show Diagram Pins"}
          </button>
        </div>
      )}

      <div className="relative rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          className="w-full h-auto max-h-[380px] object-contain mx-auto"
        />
        {showHotspots &&
          hotspots.map((spot, idx) => (
            <button
              key={spot.id}
              type="button"
              onClick={() => setActiveId(spot.id)}
              style={{ left: `${spot.xPercent}%`, top: `${spot.yPercent}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 h-6 w-6 rounded-full text-[11px] font-extrabold shadow-md border-2 border-white transition-transform hover:scale-110 ${
                activeId === spot.id
                  ? "bg-[#1D4ED8] text-white"
                  : "bg-[#0B1F3A] text-white"
              }`}
              title={spot.label}
            >
              {idx + 1}
            </button>
          ))}
      </div>

      {activeHotspot && (
        <p className="rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 px-3 py-2 text-xs text-[#0B1F3A] dark:text-blue-100">
          <strong>{activeHotspot.label}:</strong> {activeHotspot.description}
        </p>
      )}
    </div>
  );
}
