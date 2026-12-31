"use client";

import type { SvgDiagramKey } from "@/types/smart-notes";
import { DiagramFrame, type BuiltinPart } from "./SvgDiagramFrame";

export default function ExtraSvgDiagram({
  diagramKey,
}: {
  diagramKey: SvgDiagramKey;
}) {
  return <>{renderExtraSvgDiagram(diagramKey)}</>;
}

export function renderExtraSvgDiagram(
  diagramKey: SvgDiagramKey
): React.ReactNode | null {
  switch (diagramKey) {
    // ── PHYSICS EXTRA DIAGRAMS ──────────────────────────────────────────────
    case "shm_energy_graph": {
      const parts: BuiltinPart[] = [
        { id: "ke_pe", label: "KE & PE Parabolic Curves", detail: "PE U = ½kx² (minimum 0 at mean x=0); KE K = ½k(A² − x²) (maximum at x=0, zero at extreme x=±A)." },
        { id: "total", label: "Total Mechanical Energy E", detail: "E = ½kA² = 2π²mf²A² remains strictly constant at every displacement when damping is absent." },
        { id: "cross", label: "Equal Energy Point (x = ±A/√2)", detail: "At x = ±A/√2 ≈ ±0.707A, KE equals PE = E/2 cleanly." },
      ];
      return (
        <DiagramFrame title="SHM Energy Distribution (KE, PE & Total Energy)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 270" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <line x1="70" y1="225" x2="570" y2="225" stroke="currentColor" strokeWidth="2" />
              <line x1="320" y1="30" x2="320" y2="235" stroke="currentColor" strokeWidth="2" />
              <line x1="120" y1="65" x2="520" y2="65" stroke="#7C3AED" strokeWidth="3" strokeDasharray="6,4" />
              <path d="M 120 65 Q 320 385 520 65" fill="none" stroke="#DC2626" strokeWidth="3.5" />
              <path d="M 120 225 Q 320 -95 520 225" fill="none" stroke="#059669" strokeWidth="3.5" />
              <circle cx="178" cy="145" r="5" fill="#1D4ED8" />
              <circle cx="462" cy="145" r="5" fill="#1D4ED8" />
              {show && (
                <>
                  <text x="108" y="245" fontSize="12" fontWeight="bold" fill="currentColor">−A</text>
                  <text x="315" y="245" fontSize="12" fontWeight="bold" fill="currentColor">0</text>
                  <text x="515" y="245" fontSize="12" fontWeight="bold" fill="currentColor">+A</text>
                  <text x="340" y="54" fontSize="12" fontWeight="bold" fill="#7C3AED">Total E = ½kA²</text>
                  <text x="275" y="96" fontSize="12" fontWeight="bold" fill="#059669">KE = ½k(A²−x²)</text>
                  <text x="415" y="195" fontSize="12" fontWeight="bold" fill="#DC2626">PE = ½kx²</text>
                  <text x="130" y="135" fontSize="11" fontWeight="bold" fill="#1D4ED8">KE=PE at −A/√2</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "kirchhoff_lrc_resonance": {
      const parts: BuiltinPart[] = [
        { id: "reactance", label: "Inductive (XL) vs Capacitive (XC)", detail: "At f < f₀ circuit is capacitive (XC > XL); at f > f₀ circuit is inductive (XL > XC)." },
        { id: "res", label: "Resonant Frequency f₀ = 1/(2π√LC)", detail: "XL = XC, net impedance Z = R (minimum), phase φ = 0°, and RMS current I reaches maximum V/R." },
        { id: "qfactor", label: "Quality Factor Q", detail: "Q = (1/R)√(L/C) = VL/VR = VC/VR measures sharpness of resonance tuning." },
      ];
      return (
        <DiagramFrame title="Series LCR Resonance Curve (I vs Frequency f)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <line x1="75" y1="220" x2="575" y2="220" stroke="currentColor" strokeWidth="2" />
              <line x1="75" y1="35" x2="75" y2="220" stroke="currentColor" strokeWidth="2" />
              <path d="M 85 215 Q 250 205 315 55 Q 380 205 555 215" fill="none" stroke="#1D4ED8" strokeWidth="3.5" />
              <path d="M 85 215 Q 245 208 315 115 Q 385 208 555 215" fill="none" stroke="#D97706" strokeWidth="2.5" strokeDasharray="5,4" />
              <line x1="315" y1="55" x2="315" y2="220" stroke="#059669" strokeWidth="2" strokeDasharray="4,4" />
              {show && (
                <>
                  <text x="48" y="45" fontSize="12" fontWeight="bold" fill="currentColor">I_rms</text>
                  <text x="530" y="242" fontSize="12" fontWeight="bold" fill="currentColor">Freq f</text>
                  <text x="302" y="242" fontSize="12" fontWeight="bold" fill="#059669">f₀ = 1/(2π√LC)</text>
                  <text x="335" y="65" fontSize="12" fontWeight="bold" fill="#1D4ED8">Low R (Sharp Q)</text>
                  <text x="355" y="132" fontSize="12" fontWeight="bold" fill="#D97706">High R (Broad)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "logic_gates_truth": {
      const parts: BuiltinPart[] = [
        { id: "basic", label: "Basic Gates (AND, OR, NOT)", detail: "AND (Y=A·B, 1 only when all 1); OR (Y=A+B, 0 only when all 0); NOT inverts bit." },
        { id: "universal", label: "Universal Gates (NAND & NOR)", detail: "Either NAND or NOR alone can construct NOT, AND, OR, and XOR logic circuits." },
        { id: "demorgan", label: "De Morgan's Theorems", detail: "(A+B)' = A'·B' (bubbled AND = NOR); (A·B)' = A'+B' (bubbled OR = NAND)." },
      ];
      return (
        <DiagramFrame title="Digital Logic Gates Symbols & Boolean Laws" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 250" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              {/* AND */}
              <path d="M 80 55 L 120 55 A 30 30 0 0 1 120 115 L 80 115 Z" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              {/* OR */}
              <path d="M 240 55 Q 285 55 315 85 Q 285 115 240 115 Q 260 85 240 55 Z" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              {/* NOT */}
              <polygon points="410,58 462,85 410,112" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <circle cx="470" cy="85" r="6" fill="white" stroke="#D97706" strokeWidth="2.5" />
              {/* NAND */}
              <path d="M 155 155 L 195 155 A 28 28 0 0 1 195 211 L 155 211 Z" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              <circle cx="230" cy="183" r="6" fill="white" stroke="#7C3AED" strokeWidth="2.5" />
              {/* NOR */}
              <path d="M 355 155 Q 400 155 430 183 Q 400 211 355 211 Q 375 183 355 155 Z" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <circle cx="437" cy="183" r="6" fill="white" stroke="#DC2626" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="88" y="90" fontSize="13" fontWeight="bold" fill="#1E40AF">AND</text>
                  <text x="85" y="135" fontSize="11" fontWeight="bold" fill="currentColor">Y = A·B</text>
                  <text x="262" y="90" fontSize="13" fontWeight="bold" fill="#065F46">OR</text>
                  <text x="252" y="135" fontSize="11" fontWeight="bold" fill="currentColor">Y = A + B</text>
                  <text x="416" y="90" fontSize="12" fontWeight="bold" fill="#92400E">NOT</text>
                  <text x="418" y="135" fontSize="11" fontWeight="bold" fill="currentColor">Y = A&apos;</text>
                  <text x="162" y="188" fontSize="12" fontWeight="bold" fill="#5B21B6">NAND</text>
                  <text x="155" y="232" fontSize="11" fontWeight="bold" fill="#5B21B6">Universal: (A·B)&apos;</text>
                  <text x="374" y="188" fontSize="12" fontWeight="bold" fill="#991B1B">NOR</text>
                  <text x="355" y="232" fontSize="11" fontWeight="bold" fill="#991B1B">Universal: (A+B)&apos;</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    // ── CHEMISTRY DIAGRAMS ───────────────────────────────────────────────────
    case "atomic_orbitals_shapes": {
      const parts: BuiltinPart[] = [
        { id: "s", label: "s Orbital (l = 0, Spherical)", detail: "Non-directional, 0 angular nodes, radial nodes = n − 1 (e.g. 2s has 1 spherical radial node)." },
        { id: "p", label: "p Orbitals (l = 1, Dumbbell)", detail: "3 degenerate orbitals (px, py, pz) along axes; 1 nodal plane through nucleus; radial nodes = n − 2." },
        { id: "d", label: "d Orbitals (l = 2, Double Dumbbell)", detail: "5 orbitals: t₂g (dxy, dyz, dxz between axes) & eg (dx²−y² along axes, dz² dumbbell + collar torus)." },
      ];
      return (
        <DiagramFrame title="Atomic Orbital Boundary Surfaces (s, p, d)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 245" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <circle cx="110" cy="115" r="46" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="3" />
              <ellipse cx="285" cy="82" rx="26" ry="38" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              <ellipse cx="285" cy="158" rx="26" ry="38" fill="#BBF7D0" stroke="#059669" strokeWidth="2.5" />
              <line x1="240" y1="120" x2="330" y2="120" stroke="#DC2626" strokeWidth="2" strokeDasharray="4,3" />
              {/* dxy cloverleaf */}
              <ellipse cx="458" cy="88" rx="18" ry="32" transform="rotate(-45 458 88)" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              <ellipse cx="514" cy="144" rx="18" ry="32" transform="rotate(-45 514 144)" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              <ellipse cx="514" cy="88" rx="18" ry="32" transform="rotate(45 514 88)" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2.5" />
              <ellipse cx="458" cy="144" rx="18" ry="32" transform="rotate(45 458 144)" fill="#DDD6FE" stroke="#7C3AED" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="65" y="195" fontSize="12" fontWeight="bold" fill="#1D4ED8">s (l=0, 0 ang. nodes)</text>
                  <text x="232" y="218" fontSize="12" fontWeight="bold" fill="#059669">pz (1 nodal plane)</text>
                  <text x="422" y="205" fontSize="12" fontWeight="bold" fill="#7C3AED">dxy (l=2, 2 nodal planes)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "chemical_equilibrium_catalyst": {
      const parts: BuiltinPart[] = [
        { id: "ea", label: "Activation Energy Barrier Ea", detail: "Catalyst provides an alternate pathway with lower Ea for BOTH forward & reverse reactions equally." },
        { id: "enthalpy", label: "Enthalpy Change ΔH = Hp − Hr", detail: "Catalyst NEVER changes ΔH, ΔG, or equilibrium constant K_c — it only reduces time to reach equilibrium." },
      ];
      return (
        <DiagramFrame title="Catalyst Action on Activation Energy & Reaction Coordinate" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 250" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <line x1="70" y1="215" x2="570" y2="215" stroke="currentColor" strokeWidth="2" />
              <line x1="70" y1="30" x2="70" y2="215" stroke="currentColor" strokeWidth="2" />
              <path d="M 90 120 Q 170 120 215 80 Q 275 18 335 90 Q 400 185 530 185" fill="none" stroke="#DC2626" strokeWidth="3.5" />
              <path d="M 90 120 Q 180 120 275 78 Q 370 185 530 185" fill="none" stroke="#059669" strokeWidth="3" strokeDasharray="6,4" />
              <line x1="90" y1="120" x2="360" y2="120" stroke="currentColor" strokeWidth="1" strokeDasharray="3,3" />
              <line x1="360" y1="120" x2="360" y2="185" stroke="#1D4ED8" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="100" y="108" fontSize="12" fontWeight="bold" fill="currentColor">Reactants (Hr)</text>
                  <text x="445" y="173" fontSize="12" fontWeight="bold" fill="currentColor">Products (Hp)</text>
                  <text x="200" y="34" fontSize="12" fontWeight="bold" fill="#DC2626">Uncatalyzed Ea</text>
                  <text x="230" y="102" fontSize="12" fontWeight="bold" fill="#059669">Catalyzed Ea&apos; (Lower)</text>
                  <text x="368" y="155" fontSize="12" fontWeight="bold" fill="#1D4ED8">ΔH &lt; 0 (Unchanged)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "sn1_vs_sn2_mechanism": {
      const parts: BuiltinPart[] = [
        { id: "sn1", label: "SN1 (2-Step, Planar Carbocation)", detail: "Rate = k[R-X]; reactivity 3° > 2° > 1°; polar protic solvent; yields racemic mixture (± inversion + retention)." },
        { id: "sn2", label: "SN2 (1-Step, Backside Attack)", detail: "Rate = k[R-X][Nu⁻]; reactivity CH₃ > 1° > 2° > 3° (sterics); polar aprotic solvent; 100% Walden inversion." },
      ];
      return (
        <DiagramFrame title="SN1 Carbocation Racemization vs SN2 Backside Inversion" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 250" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="35" y="30" width="275" height="190" rx="14" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="330" y="30" width="275" height="190" rx="14" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
              <circle cx="172" cy="122" r="22" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              <line x1="172" y1="80" x2="172" y2="164" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="3,3" />
              <circle cx="470" cy="122" r="22" fill="#D1FAE5" stroke="#059669" strokeWidth="2" />
              <line x1="370" y1="122" x2="442" y2="122" stroke="#D97706" strokeWidth="3" />
              <line x1="498" y1="122" x2="555" y2="122" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4,3" />
              {show && (
                <>
                  <text x="65" y="56" fontSize="13" fontWeight="bold" fill="#1E40AF">SN1: 2-Step (3° &gt; 2° &gt; 1°)</text>
                  <text x="158" y="127" fontSize="13" fontWeight="bold" fill="#1E40AF">C⁺</text>
                  <text x="65" y="198" fontSize="11" fontWeight="bold" fill="#1E40AF">sp² Planar → Racemization (±)</text>
                  <text x="360" y="56" fontSize="13" fontWeight="bold" fill="#065F46">SN2: 1-Step (1° &gt; 2° &gt; 3°)</text>
                  <text x="352" y="110" fontSize="11" fontWeight="bold" fill="#D97706">Nu⁻ (180°)</text>
                  <text x="462" y="127" fontSize="13" fontWeight="bold" fill="#065F46">C</text>
                  <text x="548" y="110" fontSize="11" fontWeight="bold" fill="#DC2626">X⁻ leaves</text>
                  <text x="355" y="198" fontSize="11" fontWeight="bold" fill="#065F46">Pentavalent TS → 100% Inversion</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "qualitative_flame_cation": {
      const parts: BuiltinPart[] = [
        { id: "flame", label: "Conc. HCl Flame Test Colors", detail: "Na⁺ Golden Yellow, K⁺ Lilac, Ca²⁺ Brick Red, Sr²⁺ Crimson Red, Ba²⁺ Apple Green, Cu²⁺ Bluish-Green." },
        { id: "groups", label: "Cation Group Reagents (I–V)", detail: "Grp I (Ag⁺, Pb²⁺, Hg₂²⁺): dil HCl; Grp II (Cu²⁺): H₂S + dil HCl; Grp III (Fe³⁺, Al³⁺): NH₄OH + NH₄Cl; Grp IV (Zn²⁺, Mn²⁺, Ni²⁺, Co²⁺): H₂S + NH₄OH." },
      ];
      return (
        <DiagramFrame title="Analytical Flame Colors & Systematic Cation Groups" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 240" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              {[
                { x: 55, ion: "Na⁺", color: "#FACC15", text: "Golden Yellow" },
                { x: 165, ion: "K⁺", color: "#C084FC", text: "Lilac / Violet" },
                { x: 275, ion: "Ca²⁺", color: "#F87171", text: "Brick Red" },
                { x: 385, ion: "Ba²⁺", color: "#4ADE80", text: "Apple Green" },
                { x: 495, ion: "Cu²⁺", color: "#2DD4BF", text: "Blue-Green" },
              ].map((item) => (
                <g key={item.ion}>
                  <path d={`M ${item.x + 35} 45 Q ${item.x + 70} 110 ${item.x + 35} 150 Q ${item.x} 110 ${item.x + 35} 45 Z`} fill={item.color} stroke="#1E293B" strokeWidth="2" />
                  {show && (
                    <>
                      <text x={item.x + 18} y="122" fontSize="13" fontWeight="bold" fill="#0F172A">{item.ion}</text>
                      <text x={item.x + 35} y="178" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">{item.text}</text>
                    </>
                  )}
                </g>
              ))}
              {show && (
                <text x="320" y="216" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">
                  Group Reagents: I (dil HCl) → II (H₂S acidic) → III (NH₄Cl+NH₄OH) → IV (H₂S basic)
                </text>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    // ── BOTANY DIAGRAMS ──────────────────────────────────────────────────────
    case "flower_floral_parts": {
      const parts: BuiltinPart[] = [
        { id: "calyx_corolla", label: "Accessory Whorls (Calyx & Corolla)", detail: "Calyx (sepals, outer protective green) & Corolla (petals, bright insect-attracting); fused = perianth (tepals in Liliaceae)." },
        { id: "androecium", label: "Androecium (Stamen = Anther + Filament)", detail: "Male reproductive whorl producing microspores/pollen grains inside bilobed, tetrasporangiate anthers." },
        { id: "gynoecium", label: "Gynoecium (Stigma, Style, Ovary)", detail: "Female carpel/pistil; ovary houses ovules with integuments, nucellus, and 7-celled / 8-nucleate embryo sac." },
      ];
      return (
        <DiagramFrame title="L.S. Complete Angiosperm Flower" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 270" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              {/* Receptacle & Pedicel */}
              <rect x="308" y="205" width="24" height="50" fill="#16A34A" />
              <ellipse cx="320" cy="195" rx="58" ry="18" fill="#22C55E" stroke="#15803D" strokeWidth="2" />
              {/* Sepals */}
              <path d="M 262 195 Q 200 175 180 140 Q 230 165 268 185 Z" fill="#15803D" />
              <path d="M 378 195 Q 440 175 460 140 Q 410 165 372 185 Z" fill="#15803D" />
              {/* Petals */}
              <path d="M 272 185 Q 170 110 210 50 Q 260 90 290 165 Z" fill="#F472B6" fillOpacity="0.8" stroke="#DB2777" strokeWidth="2" />
              <path d="M 368 185 Q 470 110 430 50 Q 380 90 350 165 Z" fill="#F472B6" fillOpacity="0.8" stroke="#DB2777" strokeWidth="2" />
              {/* Stamens */}
              <line x1="286" y1="175" x2="255" y2="85" stroke="#D97706" strokeWidth="3" />
              <ellipse cx="252" cy="78" rx="12" ry="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
              <line x1="354" y1="175" x2="385" y2="85" stroke="#D97706" strokeWidth="3" />
              <ellipse cx="388" cy="78" rx="12" ry="7" fill="#FBBF24" stroke="#B45309" strokeWidth="2" />
              {/* Carpel */}
              <ellipse cx="320" cy="158" rx="28" ry="34" fill="#A7F3D0" stroke="#059669" strokeWidth="3" />
              <circle cx="320" cy="160" r="10" fill="#059669" />
              <rect x="312" y="70" width="16" height="58" fill="#A7F3D0" stroke="#059669" strokeWidth="2.5" />
              <ellipse cx="320" cy="64" rx="22" ry="9" fill="#34D399" stroke="#059669" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="348" y="64" fontSize="12" fontWeight="bold" fill="#059669">Stigma</text>
                  <text x="405" y="78" fontSize="12" fontWeight="bold" fill="#B45309">Anther (Pollen)</text>
                  <text x="155" y="88" fontSize="12" fontWeight="bold" fill="#BE185D">Petal (Corolla)</text>
                  <text x="135" y="160" fontSize="12" fontWeight="bold" fill="#15803D">Sepal (Calyx)</text>
                  <text x="355" y="165" fontSize="12" fontWeight="bold" fill="#065F46">Ovary + Ovule</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "monocot_vs_dicot_stem": {
      const parts: BuiltinPart[] = [
        { id: "dicot", label: "Dicot Stem (Ring, Open VB + Cambium)", detail: "Vascular bundles in a neat ring, conjoint-collateral-OPEN (cambium present → secondary growth), well-defined parenchymatous pith." },
        { id: "monocot", label: "Monocot Stem (Scattered, Closed VB)", detail: "Vascular bundles scattered in ground tissue (atactostele), CLOSED (no cambium → no secondary growth), sclerenchymatous bundle sheath, water-containing cavity." },
      ];
      return (
        <DiagramFrame title="T.S. Dicot Stem vs Monocot Stem Organization" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              {/* Dicot Stem */}
              <circle cx="170" cy="128" r="88" fill="#ECFDF5" stroke="#059669" strokeWidth="3.5" />
              <circle cx="170" cy="128" r="64" fill="none" stroke="#10B981" strokeWidth="1.5" strokeDasharray="4,3" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const vx = 170 + 56 * Math.cos(rad);
                const vy = 128 + 56 * Math.sin(rad);
                return <circle key={deg} cx={vx} cy={vy} r="8" fill="#1D4ED8" stroke="#F59E0B" strokeWidth="2.5" />;
              })}
              {/* Monocot Stem */}
              <circle cx="465" cy="128" r="88" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="3.5" />
              {[
                [425, 85], [465, 70], [508, 92], [412, 135], [450, 118], [492, 128],
                [525, 145], [432, 175], [472, 168], [505, 180], [460, 198],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="7" fill="#059669" stroke="#1E3A8A" strokeWidth="2" />
              ))}
              {show && (
                <>
                  <text x="170" y="242" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">
                    Dicot: Ring + Open VB (Cambium + Pith)
                  </text>
                  <text x="465" y="242" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">
                    Monocot: Scattered + Closed VB (No Cambium)
                  </text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "bryophyte_life_cycle": {
      const parts: BuiltinPart[] = [
        { id: "gametophyte", label: "Dominant Haploid Gametophyte (n)", detail: "Photosynthetic free-living plant body (Marchantia/Funaria protonema → leafy shoot); produces antheridia (n) & archegonia (n)." },
        { id: "syngamy", label: "Zoidogamous Fertilization (Needs Water)", detail: "Biflagellate antherozoids swim in water film to archegonium egg forming diploid zygote (2n)." },
        { id: "sporophyte", label: "Parasitic Sporophyte (Foot, Seta, Capsule)", detail: "Attached to & nutritionally dependent on gametophyte; meiosis in spore mother cells gives homosporous haploid spores (n)." },
      ];
      return (
        <DiagramFrame title="Haplodiplontic Life Cycle of Bryophytes (n Dominant)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 245" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="45" y="95" width="160" height="54" rx="12" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              <rect x="240" y="28" width="160" height="48" rx="12" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="435" y="95" width="160" height="54" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <rect x="240" y="170" width="160" height="48" rx="12" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              <path d="M 205 110 L 240 55" stroke="currentColor" strokeWidth="2" />
              <path d="M 400 55 L 435 110" stroke="currentColor" strokeWidth="2" />
              <path d="M 435 135 L 400 190" stroke="currentColor" strokeWidth="2" />
              <path d="M 240 190 L 205 135" stroke="currentColor" strokeWidth="2" />
              {show && (
                <>
                  <text x="125" y="126" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">Gametophyte (n) ★</text>
                  <text x="320" y="56" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Gametes + H₂O Syngamy</text>
                  <text x="515" y="126" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#92400E">Sporophyte (2n) Parasitic</text>
                  <text x="320" y="198" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#5B21B6">Meiosis → Spores (n)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "lac_operon_model": {
      const parts: BuiltinPart[] = [
        { id: "reg", label: "i (Regulator) + P + O", detail: "Regulator i constitutively synthesizes active repressor protein that binds Operator O in absence of lactose." },
        { id: "inducer", label: "Inducer (Allolactose / Lactose)", detail: "Binds & inactivates repressor → RNA Polymerase binds Promoter P and transcribes structural genes." },
        { id: "z_y_a", label: "Structural Genes z, y, a", detail: "lacZ → β-galactosidase (hydrolyzes lactose); lacY → permease (entry); lacA → transacetylase." },
      ];
      return (
        <DiagramFrame title="Lac Operon Negative Inducible Regulation (Switched ON)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="45" y="80" width="75" height="44" rx="6" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <rect x="135" y="80" width="65" height="44" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
              <rect x="210" y="80" width="65" height="44" rx="6" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="285" y="80" width="95" height="44" rx="6" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              <rect x="390" y="80" width="95" height="44" rx="6" fill="#D1FAE5" stroke="#059669" strokeWidth="2.5" />
              <rect x="495" y="80" width="95" height="44" rx="6" fill="#A7F3D0" stroke="#059669" strokeWidth="2.5" />
              <circle cx="95" cy="175" r="18" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2" />
              <rect x="145" y="162" width="26" height="26" rx="4" fill="#FDE68A" stroke="#D97706" strokeWidth="2" />
              {show && (
                <>
                  <text x="82" y="106" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#991B1B">i</text>
                  <text x="167" y="106" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#92400E">P</text>
                  <text x="242" y="106" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#1E40AF">O (Free)</text>
                  <text x="332" y="106" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">lacZ (β-gal)</text>
                  <text x="437" y="106" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">lacY (Perm.)</text>
                  <text x="542" y="106" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">lacA (Trans.)</text>
                  <text x="195" y="180" fontSize="11" fontWeight="bold" fill="#DC2626">Inactive Repressor + Allolactose (Inducer)</text>
                  <text x="435" y="54" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">Polycistronic mRNA Transcription → ON</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    // ── ZOOLOGY DIAGRAMS ─────────────────────────────────────────────────────
    case "homogeneous_vs_analogous": {
      const parts: BuiltinPart[] = [
        { id: "homo", label: "Homologous = Divergent Evolution", detail: "Common ancestral pentadactyl blueprint (Humerus-Radius-Ulna-Carpals-Metacarpals-Phalanges) modified for grasping (Human), swimming (Whale), flying (Bat)." },
        { id: "ana", label: "Analogous = Convergent Evolution", detail: "Different anatomical origins (chitin wing of Butterfly vs feathered forelimb of Bird) serving the same flying function." },
      ];
      return (
        <DiagramFrame title="Homologous (Divergent) vs Analogous (Convergent) Structures" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="35" y="30" width="275" height="170" rx="14" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
              <rect x="330" y="30" width="275" height="170" rx="14" fill="#FFF7ED" stroke="#EA580C" strokeWidth="2.5" />
              <circle cx="172" cy="78" r="18" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
              <line x1="160" y1="95" x2="95" y2="145" stroke="#059669" strokeWidth="2.5" />
              <line x1="172" y1="96" x2="172" y2="145" stroke="#059669" strokeWidth="2.5" />
              <line x1="184" y1="95" x2="245" y2="145" stroke="#059669" strokeWidth="2.5" />
              <line x1="395" y1="100" x2="465" y2="140" stroke="#EA580C" strokeWidth="2.5" />
              <line x1="540" y1="100" x2="475" y2="140" stroke="#EA580C" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="172" y="50" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#065F46">Homologous (Divergent)</text>
                  <text x="90" y="165" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Human Hand</text>
                  <text x="172" y="165" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Whale Flipper</text>
                  <text x="250" y="165" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Bat Wing</text>
                  <text x="468" y="50" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#9A3412">Analogous (Convergent)</text>
                  <text x="395" y="90" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Insect Wing (Chitin)</text>
                  <text x="535" y="90" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Bird Wing (Bone)</text>
                  <text x="470" y="165" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#EA580C">Shared Function: Flight</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "epithelial_tissues": {
      const parts: BuiltinPart[] = [
        { id: "sq", label: "Simple Squamous (Pavement)", detail: "Flat tile cells on basement membrane for diffusion (lung alveoli, Bowman's capsule, blood vessel endothelium)." },
        { id: "cub", label: "Cuboidal & Brush Border", detail: "Cube-shaped cells in kidney PCT (microvilli brush border), thyroid follicles, and salivary ducts." },
        { id: "col", label: "Columnar & Ciliated Epithelium", detail: "Tall basal-nucleus cells in stomach/intestine (goblet mucus cells); ciliated in bronchioles & Fallopian tubes." },
      ];
      return (
        <DiagramFrame title="Classification of Simple Epithelial Tissues on Basement Membrane" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 215" className="w-full h-auto max-h-48 text-slate-800 dark:text-slate-100">
              {/* Squamous */}
              <rect x="40" y="128" width="165" height="10" fill="#64748B" />
              <ellipse cx="82" cy="116" rx="34" ry="10" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              <ellipse cx="160" cy="116" rx="34" ry="10" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              {/* Cuboidal */}
              <rect x="235" y="128" width="165" height="10" fill="#64748B" />
              {[250, 295, 340].map((x) => (
                <g key={x}>
                  <rect x={x} y="88" width="42" height="40" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
                  <circle cx={x + 21} cy="108" r="6" fill="#059669" />
                </g>
              ))}
              {/* Columnar */}
              <rect x="435" y="128" width="165" height="10" fill="#64748B" />
              {[450, 495, 540].map((x) => (
                <g key={x}>
                  <rect x={x} y="60" width="40" height="68" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
                  <ellipse cx={x + 20} cy="112" rx="5" ry="9" fill="#B45309" />
                </g>
              ))}
              {show && (
                <>
                  <text x="122" y="168" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">Squamous (Alveoli)</text>
                  <text x="317" y="168" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">Cuboidal (PCT / Glands)</text>
                  <text x="517" y="168" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#B45309">Columnar (Intestine / Trachea)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "plasmodium_life_cycle": {
      const parts: BuiltinPart[] = [
        { id: "sporozoite", label: "Infective Stage → Sporozoite", detail: "Female Anopheles bite injects sickle-shaped sporozoites into human blood → migrate to liver hepatocytes (exo-erythrocytic schizogony)." },
        { id: "rbc", label: "Human Erythrocytic Cycle (Fever)", detail: "Merozoites invade RBCs → Signet Ring stage → rupture every 48 h (P. vivax) releasing toxic hemozoin causing chills/fever." },
        { id: "mosquito", label: "Mosquito Gut (Sexual / Definitive Host)", detail: "Mosquito ingests gametocytes → fertilization in stomach → motile ookinete → oocyst yields infective sporozoites." },
      ];
      return (
        <DiagramFrame title="Digenetic Life Cycle of Plasmodium vivax" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 245" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="45" y="40" width="230" height="165" rx="14" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <rect x="365" y="40" width="230" height="165" rx="14" fill="#ECFDF5" stroke="#059669" strokeWidth="2.5" />
              <path d="M 275 85 L 365 85" stroke="#1D4ED8" strokeWidth="3" />
              <path d="M 365 160 L 275 160" stroke="#D97706" strokeWidth="3" />
              {show && (
                <>
                  <text x="160" y="65" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#991B1B">HUMAN (Secondary Host)</text>
                  <text x="160" y="102" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">1. Liver Schizogony</text>
                  <text x="160" y="128" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">2. RBC Signet Ring + Hemozoin</text>
                  <text x="160" y="155" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">3. Gametocytes (RBC)</text>
                  <text x="480" y="65" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#065F46">FEMALE ANOPHELES (Primary)</text>
                  <text x="480" y="102" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">4. Gut Syngamy → Ookinete</text>
                  <text x="480" y="130" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">5. Oocyst → Sporozoites</text>
                  <text x="480" y="158" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">6. Salivary Glands</text>
                  <text x="320" y="76" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1D4ED8">Gametocytes →</text>
                  <text x="320" y="180" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#D97706">← Sporozoites</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "earthworm_nephridia": {
      const parts: BuiltinPart[] = [
        { id: "septal", label: "Septal Nephridia (Seg 15 → end)", detail: "Largest nephridia attached to intersegmental septa; ENTERONEPHRIC (open into intestine to conserve water)." },
        { id: "integ", label: "Integumentary Nephridia (Seg 3 → end)", detail: "Attached to body wall (~200–250/seg, clitellum 'forest of nephridia' ~2000); EXONEPHRIC (nephridiopores on skin)." },
        { id: "phar", label: "Pharyngeal Nephridia (Seg 4, 5, 6)", detail: "3 paired tufts opening into buccal cavity & pharynx (ENTERONEPHRIC; secrete mucus/digestive aids too)." },
      ];
      return (
        <DiagramFrame title="Pheretima Nephridial System (Segmental Excretion)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 225" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="60" y="75" width="520" height="75" rx="34" fill="#FEF3C7" stroke="#B45309" strokeWidth="3" />
              <rect x="195" y="75" width="70" height="75" fill="#FDE68A" stroke="#92400E" strokeWidth="2.5" />
              <circle cx="135" cy="112" r="16" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              <circle cx="230" cy="95" r="10" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
              <circle cx="420" cy="112" r="16" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2" />
              {show && (
                <>
                  <text x="135" y="55" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">Seg 4–6: Pharyngeal (Entero)</text>
                  <text x="230" y="55" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">Clitellum (Seg 14–16): 2000 Integumentary</text>
                  <text x="450" y="55" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#7C3AED">Seg 15+: Septal (Enteronephric)</text>
                  <text x="320" y="182" textAnchor="middle" fontSize="12" fontWeight="bold" fill="currentColor">Ureotelic on land (more urea), Ammonotelic in plenty of water</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "antibody_igg_structure": {
      const parts: BuiltinPart[] = [
        { id: "chains", label: "H₂L₂ Tetramer + Disulfide Bonds", detail: "2 identical Heavy (~50 kDa) chains + 2 identical Light (~25 kDa) chains linked by inter-chain S–S bridges." },
        { id: "fab", label: "Paratope (Fab Variable N-terminal)", detail: "V_H + V_L hypervariable N-terminal cleft binds specific epitope on antigen (2 antigen-binding sites per IgG monomer)." },
        { id: "isotypes", label: "Ig Classes (G, A, M, D, E)", detail: "IgG crosses placenta (most abundant); IgA dimer in colostrum/mucosa; IgM pentamer first responder; IgE allergy/mast cells." },
      ];
      return (
        <DiagramFrame title="Monomeric Antibody (IgG H₂L₂) Structure" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 260" className="w-full h-auto max-h-60 text-slate-800 dark:text-slate-100">
              <line x1="305" y1="135" x2="305" y2="225" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" />
              <line x1="335" y1="135" x2="335" y2="225" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" />
              <line x1="305" y1="135" x2="235" y2="62" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" />
              <line x1="335" y1="135" x2="405" y2="62" stroke="#1D4ED8" strokeWidth="10" strokeLinecap="round" />
              <line x1="252" y1="115" x2="205" y2="68" stroke="#059669" strokeWidth="9" strokeLinecap="round" />
              <line x1="388" y1="115" x2="435" y2="68" stroke="#059669" strokeWidth="9" strokeLinecap="round" />
              <line x1="305" y1="150" x2="335" y2="150" stroke="#DC2626" strokeWidth="3" />
              <line x1="305" y1="168" x2="335" y2="168" stroke="#DC2626" strokeWidth="3" />
              {show && (
                <>
                  <text x="140" y="55" fontSize="12" fontWeight="bold" fill="#059669">Light Chain (VL+CL)</text>
                  <text x="412" y="55" fontSize="12" fontWeight="bold" fill="#1D4ED8">Antigen Binding (Fab)</text>
                  <text x="352" y="160" fontSize="12" fontWeight="bold" fill="#DC2626">Disulfide S–S Hinge</text>
                  <text x="355" y="210" fontSize="12" fontWeight="bold" fill="#1D4ED8">Heavy Chain (Fc Constant)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "pcr_thermal_cycle": {
      const parts: BuiltinPart[] = [
        { id: "denat", label: "1. Denaturation (~94 °C)", detail: "High heat breaks hydrogen bonds separating dsDNA into 2 single-stranded templates." },
        { id: "anneal", label: "2. Primer Annealing (~54–60 °C)", detail: "Two sets of chemically synthesized DNA oligonucleotides anneal to 3' flanking ends of strands." },
        { id: "extend", label: "3. Extension (~72 °C, Taq Polymerase)", detail: "Thermostable Taq polymerase (from Thermus aquaticus) adds dNTPs yielding 2ⁿ DNA copies after n cycles." },
      ];
      return (
        <DiagramFrame title="PCR Three-Step Thermal Cycling" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <polyline points="75,65 185,65 245,165 365,165 415,105 565,105" fill="none" stroke="#1D4ED8" strokeWidth="4" />
              <circle cx="130" cy="65" r="7" fill="#DC2626" />
              <circle cx="305" cy="165" r="7" fill="#D97706" />
              <circle cx="490" cy="105" r="7" fill="#059669" />
              {show && (
                <>
                  <text x="130" y="45" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#DC2626">94 °C Denaturation</text>
                  <text x="305" y="192" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#B45309">55 °C Primer Annealing</text>
                  <text x="490" y="85" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">72 °C Taq Extension (2ⁿ copies)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    // ── MAT SPATIAL & LOGICAL DIAGRAMS ───────────────────────────────────────
    case "mat_cube_net_spatial": {
      const parts: BuiltinPart[] = [
        { id: "opp", label: "Alternate-Square Opposite Rule", detail: "In a straight strip of 3+ faces (1–2–3–4), every alternate square is opposite when folded: 1 ↔ 3 and 2 ↔ 4." },
        { id: "flanks", label: "Flanking Side Faces", detail: "Faces on opposite sides of the central strip (5 and 6) fold to become opposite faces (5 ↔ 6)." },
        { id: "trap", label: "Instant Elimination Rule", detail: "Two opposite faces can NEVER appear adjacent (sharing an edge) in a folded 3D cube option!" },
      ];
      return (
        <DiagramFrame title="Standard Unfolded Cube Net (Opposite-Face Rules)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 245" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              {/* Row of 4 */}
              {[120, 190, 260, 330].map((x, i) => (
                <rect key={x} x={x} y="90" width="70" height="70" fill={i % 2 === 0 ? "#DBEAFE" : "#DCFCE7"} stroke="#0B1F3A" strokeWidth="2.5" />
              ))}
              {/* Top & Bottom */}
              <rect x="190" y="20" width="70" height="70" fill="#FEF3C7" stroke="#0B1F3A" strokeWidth="2.5" />
              <rect x="190" y="160" width="70" height="70" fill="#FEF3C7" stroke="#0B1F3A" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="155" y="132" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#1E40AF">1</text>
                  <text x="225" y="132" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#065F46">2</text>
                  <text x="295" y="132" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#1E40AF">3</text>
                  <text x="365" y="132" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#065F46">4</text>
                  <text x="225" y="62" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#92400E">5</text>
                  <text x="225" y="202" textAnchor="middle" fontSize="18" fontWeight="bold" fill="#92400E">6</text>
                  <text x="435" y="95" fontSize="13" fontWeight="bold" fill="#1D4ED8">Opposite Pairs:</text>
                  <text x="435" y="122" fontSize="13" fontWeight="bold" fill="currentColor">1 ↔ 3  |  2 ↔ 4  |  5 ↔ 6</text>
                  <text x="435" y="148" fontSize="11" fontWeight="bold" fill="#DC2626">Cannot share an edge when folded!</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "mat_venn_syllogism": {
      const parts: BuiltinPart[] = [
        { id: "all", label: "All A are B (Subset)", detail: "Circle A lies completely inside Circle B. Note: 'All B are A' is NOT guaranteed!" },
        { id: "some", label: "Some A are B (Intersection)", detail: "Only overlapping lens is certain; avoid assuming mutually exclusive groups unless stated." },
        { id: "no", label: "No A is B (Disjoint)", detail: "Zero overlap between A and B circles; symmetrical ('No B is A' is equally valid)." },
      ];
      return (
        <DiagramFrame title="Syllogism & Logical Venn Set Interpretations" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 215" className="w-full h-auto max-h-48 text-slate-800 dark:text-slate-100">
              <circle cx="115" cy="100" r="56" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
              <circle cx="115" cy="105" r="28" fill="#BFDBFE" stroke="#1E40AF" strokeWidth="2" />
              <circle cx="300" cy="100" r="46" fill="#DCFCE7" fillOpacity="0.6" stroke="#059669" strokeWidth="2.5" />
              <circle cx="348" cy="100" r="46" fill="#FEF3C7" fillOpacity="0.6" stroke="#D97706" strokeWidth="2.5" />
              <circle cx="485" cy="100" r="36" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <circle cx="575" cy="100" r="36" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="2.5" />
              {show && (
                <>
                  <text x="115" y="109" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E3A8A">A</text>
                  <text x="115" y="62" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">B</text>
                  <text x="115" y="182" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">All A are B</text>
                  <text x="324" y="182" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">Some A are B</text>
                  <text x="530" y="182" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#DC2626">No A is B</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "doppler_standing_wave": {
      const parts: BuiltinPart[] = [
        { id: "open_pipe", label: "Open Organ Pipe (f = nv / 2L)", detail: "Antinode (A) at both open ends; produces ALL harmonics (1 : 2 : 3...)." },
        { id: "closed_pipe", label: "Closed Organ Pipe (f = (2k+1)v / 4L)", detail: "Node (N) at closed end, Antinode (A) at open end; produces ODD harmonics only (1 : 3 : 5...)." },
        { id: "doppler", label: "Doppler Apparent Pitch", detail: "f' = f (v ± v_o) / (v ∓ v_s); approaching motion increases observed frequency." },
      ];
      return (
        <DiagramFrame title="Organ Pipes Harmonics & Standing Wave Nodes" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 240" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <line x1="60" y1="60" x2="290" y2="60" stroke="#1E293B" strokeWidth="3" />
              <line x1="60" y1="115" x2="290" y2="115" stroke="#1E293B" strokeWidth="3" />
              <path d="M 60 65 Q 175 110 290 65" fill="none" stroke="#2563EB" strokeWidth="2.5" />
              <path d="M 60 110 Q 175 65 290 110" fill="none" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="175" cy="87.5" r="4.5" fill="#DC2626" />
              <line x1="350" y1="60" x2="580" y2="60" stroke="#1E293B" strokeWidth="3" />
              <line x1="350" y1="115" x2="580" y2="115" stroke="#1E293B" strokeWidth="3" />
              <line x1="350" y1="60" x2="350" y2="115" stroke="#1E293B" strokeWidth="3" />
              <path d="M 350 87.5 Q 465 55 580 62" fill="none" stroke="#059669" strokeWidth="2.5" />
              <path d="M 350 87.5 Q 465 120 580 113" fill="none" stroke="#059669" strokeWidth="2.5" />
              <circle cx="350" cy="87.5" r="4.5" fill="#DC2626" />
              <path d="M 80 185 L 560 185" stroke="#94A3B8" strokeWidth="2" strokeDasharray="4,4" />
              <circle cx="240" cy="185" r="14" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
              <circle cx="430" cy="185" r="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              {show && (
                <>
                  <text x="175" y="45" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#2563EB">Open Pipe: L = λ/2 (f₁ = v/2L)</text>
                  <text x="175" y="135" textAnchor="middle" fontSize="11" fill="#DC2626">A — N — A (All Harmonics)</text>
                  <text x="465" y="45" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">Closed Pipe: L = λ/4 (f₁ = v/4L)</text>
                  <text x="465" y="135" textAnchor="middle" fontSize="11" fill="#DC2626">N — A (Odd Harmonics Only)</text>
                  <text x="240" y="189" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1D4ED8">S →</text>
                  <text x="430" y="189" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#B45309">Obs</text>
                  <text x="335" y="218" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Source approaches Observer → compressed λ → higher apparent pitch f&apos;</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "periodic_trends_blocks": {
      const parts: BuiltinPart[] = [
        { id: "across_period", label: "Across Period (Left → Right)", detail: "Effective nuclear charge (Z_eff) rises: Atomic Radius ↓, Ionization Energy ↑, Electronegativity ↑." },
        { id: "down_group", label: "Down Group (Top → Bottom)", detail: "New electron shells increase shielding: Atomic Radius ↑, Ionization Energy ↓, Metallic character ↑." },
        { id: "exceptions", label: "CEE Exception Pair", detail: "Cl has MORE negative Electron Gain Enthalpy than F (compact 2p repulsion); N > O and Be > B in IE₁." },
      ];
      return (
        <DiagramFrame title="Periodic Table Trends & Anomaly Map" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="85" y="45" width="460" height="135" rx="14" fill="#EFF6FF" fillOpacity="0.45" stroke="#1D4ED8" strokeWidth="2" />
              <line x1="120" y1="30" x2="510" y2="30" stroke="#059669" strokeWidth="3" />
              <polygon points="510,25 524,30 510,35" fill="#059669" />
              <line x1="60" y1="60" x2="60" y2="170" stroke="#EA580C" strokeWidth="3" />
              <polygon points="55,170 60,182 65,170" fill="#EA580C" />
              <rect x="115" y="65" width="85" height="95" rx="8" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.5" />
              <rect x="215" y="90" width="185" height="70" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
              <rect x="415" y="65" width="105" height="95" rx="8" fill="#DCFCE7" stroke="#059669" strokeWidth="1.5" />
              {show && (
                <>
                  <text x="315" y="21" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">Across Period: IE ↑, EN ↑, Non-metallic ↑ | Radius ↓</text>
                  <text x="157" y="116" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">s-Block</text>
                  <text x="307" y="128" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#92400E">d-Block (Transition)</text>
                  <text x="467" y="116" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">p-Block (F max EN)</text>
                  <text x="467" y="136" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#DC2626">EA₁: Cl &gt; F</text>
                  <text x="315" y="206" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#EA580C">Down Group: Shells ↑ → Atomic Radius ↑ | IE ↓ | Metallic Character ↑</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "polymer_monomer_map": {
      const parts: BuiltinPart[] = [
        { id: "addition", label: "Addition Polymerization", detail: "Unsaturated monomers link without losing small molecules: Polythene (ethene), PVC (vinyl chloride), Teflon (CF₂=CF₂)." },
        { id: "condensation", label: "Condensation Polymerization", detail: "Step-growth releasing H₂O/CH₃OH/HCl: Nylon-6,6 (adipic acid + hexamethylenediamine), Bakelite, Terylene." },
        { id: "elastomers", label: "Natural & Synthetic Rubbers", detail: "Natural rubber = cis-1,4-polyisoprene; Vulcanization adds 3–5% S cross-links; Neoprene = polychloroprene." },
      ];
      return (
        <DiagramFrame title="Classification of Industrial Polymers & Monomers" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="30" y="35" width="180" height="145" rx="12" fill="#EFF6FF" stroke="#2563EB" strokeWidth="2" />
              <rect x="230" y="35" width="180" height="145" rx="12" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <rect x="430" y="35" width="180" height="145" rx="12" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
              {show && (
                <>
                  <text x="120" y="62" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Addition (Zero Loss)</text>
                  <text x="120" y="88" textAnchor="middle" fontSize="11" fill="#1E293B">• Ethene → Polythene</text>
                  <text x="120" y="112" textAnchor="middle" fontSize="11" fill="#1E293B">• Vinyl chloride → PVC</text>
                  <text x="120" y="136" textAnchor="middle" fontSize="11" fill="#1E293B">• C₂F₄ → Teflon</text>
                  <text x="120" y="160" textAnchor="middle" fontSize="11" fill="#1E293B">• Styrene → Polystyrene</text>
                  <text x="320" y="62" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#92400E">Condensation (−H₂O)</text>
                  <text x="320" y="88" textAnchor="middle" fontSize="11" fill="#1E293B">• Nylon-6,6 (Amide)</text>
                  <text x="320" y="112" textAnchor="middle" fontSize="11" fill="#1E293B">• Terylene (Ester)</text>
                  <text x="320" y="136" textAnchor="middle" fontSize="11" fill="#1E293B">• Bakelite (Thermoset)</text>
                  <text x="320" y="160" textAnchor="middle" fontSize="11" fill="#1E293B">• Nylon-6 (Caprolactam)</text>
                  <text x="520" y="62" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">Biopolymers &amp; Elastomers</text>
                  <text x="520" y="88" textAnchor="middle" fontSize="11" fill="#1E293B">• Isoprene → Nat. Rubber</text>
                  <text x="520" y="112" textAnchor="middle" fontSize="11" fill="#1E293B">• Chloroprene → Neoprene</text>
                  <text x="520" y="136" textAnchor="middle" fontSize="11" fill="#1E293B">• Nucleotides → DNA/RNA</text>
                  <text x="520" y="160" textAnchor="middle" fontSize="11" fill="#1E293B">• PHBV → Biodegradable</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "enzyme_lock_key": {
      const parts: BuiltinPart[] = [
        { id: "active_site", label: "Active Site & E-S Complex", detail: "Enzymes lower Activation Energy (Ea) by forming a transient Enzyme-Substrate complex without shifting equilibrium ΔG." },
        { id: "comp_inhib", label: "Competitive Inhibition", detail: "Inhibitor mimics substrate at active site; V_max stays UNCHANGED while K_m INCREASES (reversible by excess substrate)." },
        { id: "non_comp", label: "Non-Competitive Inhibition", detail: "Binds an allosteric site; K_m stays constant while V_max DECREASES." },
      ];
      return (
        <DiagramFrame title="Enzyme Catalysis, Activation Energy & Inhibition" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <line x1="65" y1="190" x2="310" y2="190" stroke="currentColor" strokeWidth="2" />
              <line x1="65" y1="30" x2="65" y2="190" stroke="currentColor" strokeWidth="2" />
              <path d="M 80 120 Q 170 20 290 165" fill="none" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="5,3" />
              <path d="M 80 120 Q 170 75 290 165" fill="none" stroke="#059669" strokeWidth="3" />
              <path d="M 370 75 L 445 75 L 445 100 L 420 100 L 420 128 L 445 128 L 445 155 L 370 155 Z" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              <rect x="460" y="96" width="55" height="36" rx="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <rect x="530" y="96" width="80" height="36" rx="8" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
              {show && (
                <>
                  <text x="180" y="42" fontSize="11" fontWeight="bold" fill="#DC2626">Uncatalyzed Eₐ</text>
                  <text x="180" y="92" fontSize="11" fontWeight="bold" fill="#059669">Enzyme lowers Eₐ</text>
                  <text x="185" y="210" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">Reaction Coordinate (ΔG unchanged)</text>
                  <text x="405" y="176" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">Enzyme</text>
                  <text x="488" y="148" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#B45309">Substrate</text>
                  <text x="570" y="118" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065F46">ES → E + P</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "ecological_pyramids_cycles": {
      const parts: BuiltinPart[] = [
        { id: "energy", label: "Pyramid of Energy (Always Upright)", detail: "Lindeman's 10% Law: only ~10% of chemical energy transfers to the next trophic level; ~90% lost as respiratory heat." },
        { id: "inverted", label: "Inverted Pyramids", detail: "Pyramid of Biomass in Pond/Sea ecosystem is INVERTED; Pyramid of Number in Tree ecosystem (parasitic chain) is INVERTED." },
        { id: "n_cycle", label: "Nitrogen Fixation & Nitrification", detail: "Rhizobium/Azotobacter fix N₂ → NH₃; Nitrosomonas oxidizes NH₃ → NO₂⁻; Nitrobacter oxidizes NO₂⁻ → NO₃⁻." },
      ];
      return (
        <DiagramFrame title="Ecological Energy Pyramid (10% Law) & Nitrogen Cycle" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 230" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <polygon points="180,35 150,75 210,75" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2" />
              <polygon points="150,75 120,115 240,115 210,75" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <polygon points="120,115 90,155 270,155 240,115" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
              <polygon points="90,155 60,195 300,195 270,155" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
              <rect x="355" y="42" width="250" height="38" rx="8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1.5" />
              <rect x="355" y="96" width="250" height="38" rx="8" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />
              <rect x="355" y="150" width="250" height="45" rx="8" fill="#DCFCE7" stroke="#059669" strokeWidth="1.5" />
              {show && (
                <>
                  <text x="180" y="63" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#991B1B">T4 (10 J)</text>
                  <text x="180" y="100" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">T3: 2° Consumer (100 J)</text>
                  <text x="180" y="140" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E40AF">T2: Herbivores (1,000 J)</text>
                  <text x="180" y="180" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065F46">T1: Producers (10,000 J)</text>
                  <text x="480" y="65" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E40AF">N₂ → NH₃ (Rhizobium / Azotobacter)</text>
                  <text x="480" y="119" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#92400E">NH₃ → NO₂⁻ (Nitrosomonas) → NO₃⁻ (Nitrobacter)</text>
                  <text x="480" y="177" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065F46">Denitrification: NO₃⁻ → N₂ (Pseudomonas)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "pedigree_karyotype_chart": {
      const parts: BuiltinPart[] = [
        { id: "autosomal_rec", label: "Autosomal Recessive (Skipped Generations)", detail: "Unaffected parents can have an affected child (e.g., Sickle-cell anaemia, PKU, Cystic fibrosis)." },
        { id: "x_linked", label: "X-Linked Recessive (Criss-Cross)", detail: "Affects males far more than females; passes from father → carrier daughter → grandson (Haemophilia, Color blindness)." },
        { id: "aneuploidy", label: "Chromosomal Disorders", detail: "Down syndrome = Trisomy 21 (47); Klinefelter = 47,XXY; Turner = 45,XO (monosomy)." },
      ];
      return (
        <DiagramFrame title="Human Pedigree Symbols & Karyotype Inheritance" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="65" y="45" width="38" height="38" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2.5" />
              <circle cx="170" cy="64" r="19" fill="#FCE7F3" stroke="#DB2777" strokeWidth="2.5" />
              <line x1="103" y1="64" x2="151" y2="64" stroke="currentColor" strokeWidth="2" />
              <line x1="127" y1="64" x2="127" y2="115" stroke="currentColor" strokeWidth="2" />
              <line x1="75" y1="115" x2="185" y2="115" stroke="currentColor" strokeWidth="2" />
              <line x1="75" y1="115" x2="75" y2="138" stroke="currentColor" strokeWidth="2" />
              <line x1="185" y1="115" x2="185" y2="138" stroke="currentColor" strokeWidth="2" />
              <rect x="56" y="138" width="38" height="38" fill="#1D4ED8" stroke="#1E3A8A" strokeWidth="2" />
              <circle cx="185" cy="157" r="19" fill="#FFFFFF" stroke="#DB2777" strokeWidth="2.5" />
              <circle cx="185" cy="157" r="7" fill="#DB2777" />
              <rect x="275" y="40" width="330" height="150" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2" />
              {show && (
                <>
                  <text x="127" y="28" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">Parents (Square = ♂, Circle = ♀)</text>
                  <text x="75" y="196" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E40AF">Affected ♂</text>
                  <text x="185" y="196" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#DB2777">Carrier ♀ (X-linked)</text>
                  <text x="440" y="68" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0B1F3A">MEC Must-Know Karyotypes</text>
                  <text x="295" y="96" fontSize="11" fontWeight="bold" fill="#059669">• Down Syndrome: Trisomy 21 (47 chromosomes)</text>
                  <text x="295" y="122" fontSize="11" fontWeight="bold" fill="#1D4ED8">• Klinefelter: 47, XXY (Barr body = 1, sterile ♂)</text>
                  <text x="295" y="148" fontSize="11" fontWeight="bold" fill="#DC2626">• Turner Syndrome: 45, XO (0 Barr bodies, sterile ♀)</text>
                  <text x="295" y="174" fontSize="11" fontWeight="bold" fill="#7C3AED">• Autosomal Recessive skips generations</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "c3_vs_c4_transpiration": {
      const parts: BuiltinPart[] = [
        { id: "c3", label: "C3 Cycle (Mesophyll Rubisco)", detail: "First stable product = 3-PGA (3C); Rubisco suffers photorespiration at high O₂/temperature (18 ATP + 12 NADPH per glucose)." },
        { id: "c4", label: "C4 Kranz Anatomy (Bundle Sheath)", detail: "PEP carboxylase in mesophyll fixes CO₂ → OAA (4C) → malate transported to bundle sheath; ZERO photorespiration (30 ATP/glucose)." },
        { id: "ascent", label: "Cohesion-Tension & Stomata", detail: "Dixon & Jolly's cohesion-tension pull drives xylem ascent; K⁺ influx into guard cells opens stomata." },
      ];
      return (
        <DiagramFrame title="C3 vs C4 (Kranz Anatomy) & Transpiration Pull" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 225" className="w-full h-auto max-h-56 text-slate-800 dark:text-slate-100">
              <rect x="35" y="40" width="265" height="145" rx="12" fill="#ECFDF5" stroke="#059669" strokeWidth="2" />
              <rect x="335" y="40" width="270" height="145" rx="12" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
              <circle cx="470" cy="115" r="38" fill="#DBEAFE" stroke="#1E40AF" strokeWidth="2" />
              {show && (
                <>
                  <text x="167" y="64" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">C3 vs C4 Photosynthesis</text>
                  <text x="52" y="92" fontSize="11" fontWeight="bold" fill="#047857">• C3 First Product: 3-PGA (3C)</text>
                  <text x="52" y="116" fontSize="11" fontWeight="bold" fill="#047857">• C4 First Product: OAA (4C)</text>
                  <text x="52" y="140" fontSize="11" fontWeight="bold" fill="#DC2626">• Photorespiration: Yes in C3, No in C4</text>
                  <text x="52" y="164" fontSize="11" fontWeight="bold" fill="#1E293B">• Cost: 18 ATP (C3) vs 30 ATP (C4)</text>
                  <text x="470" y="64" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Kranz Bundle Sheath (C4)</text>
                  <text x="470" y="112" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E3A8A">Calvin Cycle</text>
                  <text x="470" y="126" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E3A8A">(Rubisco)</text>
                  <text x="470" y="172" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1D4ED8">Mesophyll PEPcase fixes HCO₃⁻ → OAA</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "coelom_symmetry_phylogeny": {
      const parts: BuiltinPart[] = [
        { id: "acoelomate", label: "Acoelomate (Platyhelminthes)", detail: "No body cavity between gut and body wall; solid parenchyma fills space." },
        { id: "pseudocoel", label: "Pseudocoelomate (Nemathelminthes)", detail: "False cavity not lined by mesoderm peritoneum (scattered mesoderm pouches; e.g., Ascaris)." },
        { id: "eucoelomate", label: "Eucoelomate (Annelida → Chordata)", detail: "True coelom completely lined by mesodermal epithelium on both sides." },
      ];
      return (
        <DiagramFrame title="Animal Body Cavity Plans (Acoelomate to Eucoelomate)" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <circle cx="115" cy="100" r="62" fill="#FEE2E2" stroke="#DC2626" strokeWidth="2.5" />
              <circle cx="115" cy="100" r="42" fill="#FCA5A5" stroke="#B91C1C" strokeWidth="1.5" />
              <circle cx="115" cy="100" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <circle cx="320" cy="100" r="62" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="320" cy="100" r="42" fill="#FFFFFF" stroke="#2563EB" strokeWidth="1.5" strokeDasharray="4,3" />
              <circle cx="320" cy="100" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              <circle cx="525" cy="100" r="62" fill="#DCFCE7" stroke="#059669" strokeWidth="2.5" />
              <circle cx="525" cy="100" r="45" fill="#A7F3D0" stroke="#059669" strokeWidth="2" />
              <circle cx="525" cy="100" r="32" fill="#FFFFFF" stroke="#059669" strokeWidth="2" />
              <circle cx="525" cy="100" r="18" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
              {show && (
                <>
                  <text x="115" y="104" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">Gut</text>
                  <text x="115" y="182" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#DC2626">Acoelomate (Flatworms)</text>
                  <text x="320" y="104" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">Gut</text>
                  <text x="320" y="182" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1D4ED8">Pseudocoelom (Ascaris)</text>
                  <text x="525" y="104" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">Gut</text>
                  <text x="525" y="182" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">True Coelom (Annelids+)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "diagnostic_imaging_ec_mri": {
      const parts: BuiltinPart[] = [
        { id: "p_wave", label: "P Wave (Atrial Depolarization)", detail: "Electrical impulse spreads from SA node across atria causing atrial systole." },
        { id: "qrs", label: "QRS Complex (Ventricular Depolarization)", detail: "Strongest spike marks depolarization sweeping ventricles prior to ventricular systole; QRS count gives heart rate." },
        { id: "t_wave", label: "T Wave & Imaging Modalities", detail: "T wave = ventricular repolarization. Ultrasound & MRI use ZERO ionizing radiation (unlike X-ray & CT)." },
      ];
      return (
        <DiagramFrame title="Standard ECG Waveform (P-QRS-T) & Medical Imaging Physics" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <path
                d="M 40 120 L 90 120 Q 110 92 130 120 L 160 120 L 172 140 L 190 42 L 208 158 L 222 120 L 265 120 Q 295 82 325 120 L 365 120"
                fill="none"
                stroke="#DC2626"
                strokeWidth="3"
              />
              <rect x="390" y="38" width="220" height="145" rx="12" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
              {show && (
                <>
                  <text x="110" y="88" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#DC2626">P</text>
                  <text x="190" y="32" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">R (QRS)</text>
                  <text x="295" y="78" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#059669">T</text>
                  <text x="200" y="185" textAnchor="middle" fontSize="11" fontWeight="bold" fill="currentColor">P (Atrial depol) → QRS (Ventricular depol) → T (Repol)</text>
                  <text x="500" y="64" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Imaging Radiation Check</text>
                  <text x="405" y="92" fontSize="11" fontWeight="bold" fill="#DC2626">• X-ray / CT: Ionizing X-rays</text>
                  <text x="405" y="116" fontSize="11" fontWeight="bold" fill="#059669">• MRI: Strong Magnet + Radio</text>
                  <text x="405" y="140" fontSize="11" fontWeight="bold" fill="#059669">• USG: High-freq Sound Waves</text>
                  <text x="405" y="164" fontSize="11" fontWeight="bold" fill="#7C3AED">• ELISA: Antigen–Antibody assay</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "biodiversity_conservation_pyramid": {
      const parts: BuiltinPart[] = [
        { id: "in_situ", label: "In-Situ Conservation (On-Site)", detail: "Protects species inside natural habitat: National Parks (Chitwan, Sagarmatha), Wildlife Reserves, Conservation Areas (ACAP)." },
        { id: "ex_situ", label: "Ex-Situ Conservation (Off-Site)", detail: "Outside natural habitat: Botanical gardens, Zoos, Seed banks, Gene/Cryo-preservation (-196°C liquid N₂)." },
        { id: "red_data", label: "IUCN Categories & Nepal Zones", detail: "IUCN Red List classifies Extinct, Critically Endangered, Endangered, Vulnerable; Nepal spans Terai (<1000m) to Nival (>5000m)." },
      ];
      return (
        <DiagramFrame title="In-Situ vs Ex-Situ Conservation & Habitat Stratification" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <rect x="35" y="38" width="275" height="145" rx="12" fill="#DCFCE7" stroke="#059669" strokeWidth="2" />
              <rect x="330" y="38" width="275" height="145" rx="12" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2" />
              {show && (
                <>
                  <text x="172" y="64" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#065F46">In-Situ (Natural Habitat)</text>
                  <text x="52" y="92" fontSize="11" fontWeight="bold" fill="#047857">• National Parks (e.g. Chitwan, Bardiya)</text>
                  <text x="52" y="116" fontSize="11" fontWeight="bold" fill="#047857">• Wildlife &amp; Hunting Reserves</text>
                  <text x="52" y="140" fontSize="11" fontWeight="bold" fill="#047857">• Biosphere Reserves &amp; Sacred Groves</text>
                  <text x="52" y="164" fontSize="11" fontWeight="bold" fill="#065F46">• Ramsar Wetlands (Koshi Tappu)</text>
                  <text x="467" y="64" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Ex-Situ (Off-Site Protection)</text>
                  <text x="347" y="92" fontSize="11" fontWeight="bold" fill="#1E3A8A">• Zoological Parks &amp; Botanical Gardens</text>
                  <text x="347" y="116" fontSize="11" fontWeight="bold" fill="#1E3A8A">• Seed Banks &amp; Tissue Culture</text>
                  <text x="347" y="140" fontSize="11" fontWeight="bold" fill="#1E3A8A">• Cryopreservation (−196°C Liq. N₂)</text>
                  <text x="347" y="164" fontSize="11" fontWeight="bold" fill="#1D4ED8">• Breeding Centres (Gharial / Vulture)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "mat_direction_blood_tree": {
      const parts: BuiltinPart[] = [
        { id: "compass", label: "Net Displacement Compass", detail: "Resolve steps into (N − S) = Δy and (E − W) = Δx, then find shortest straight distance d = √(Δx² + Δy²)." },
        { id: "right_left", label: "90° Turn Rule", detail: "Facing North: Right → East, Left → West. Clockwise turns add +90°; two opposite turns cancel out." },
        { id: "pedigree", label: "Blood Relation Tree Notation", detail: "Use (+) for Male, (−) for Female, (=) for Married Couple, vertical drop for Parent → Child, horizontal bar for Siblings." },
      ];
      return (
        <DiagramFrame title="MAT Compass Displacement & Blood-Relation Tree Map" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <line x1="160" y1="45" x2="160" y2="175" stroke="#1D4ED8" strokeWidth="2.5" />
              <line x1="95" y1="110" x2="225" y2="110" stroke="#1D4ED8" strokeWidth="2.5" />
              <line x1="160" y1="110" x2="215" y2="62" stroke="#DC2626" strokeWidth="2.5" strokeDasharray="4,3" />
              <rect x="335" y="40" width="265" height="145" rx="12" fill="#F5F3FF" stroke="#7C3AED" strokeWidth="2" />
              {show && (
                <>
                  <text x="160" y="34" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">N (Δy+)</text>
                  <text x="160" y="195" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">S (Δy−)</text>
                  <text x="78" y="114" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">W</text>
                  <text x="242" y="114" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1D4ED8">E</text>
                  <text x="220" y="56" fontSize="10" fontWeight="bold" fill="#DC2626">d = √(Δx² + Δy²)</text>
                  <text x="467" y="66" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#6D28D9">Blood Relation Speed Symbols</text>
                  <text x="355" y="96" fontSize="11" fontWeight="bold" fill="#1E293B">• A(+) = B(−) → Married Couple</text>
                  <text x="355" y="122" fontSize="11" fontWeight="bold" fill="#1E293B">• A — B → Siblings (same generation)</text>
                  <text x="355" y="148" fontSize="11" fontWeight="bold" fill="#1E293B">• Vertical ↓ → Child / Grandchild</text>
                  <text x="355" y="172" fontSize="11" fontWeight="bold" fill="#6D28D9">• Solve backwards from &ldquo;my / speaker&rdquo;</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "mat_di_pie_ratio": {
      const parts: BuiltinPart[] = [
        { id: "angle_pct", label: "Degree ↔ Percentage Shortcut", detail: "360° = 100%, so 1% = 3.6° and 10% = 36°! Never waste time multiplying full totals when comparing ratios." },
        { id: "pct_change", label: "Percentage Change & Successive %", detail: "% change = (Diff / Initial) × 100; successive changes +a% and −a% always yield net (−a²/100)% loss." },
      ];
      return (
        <DiagramFrame title="Data Interpretation: Pie Chart Angle & Percentage Ratios" parts={parts}>
          {(show) => (
            <svg viewBox="0 0 640 220" className="w-full h-auto max-h-52 text-slate-800 dark:text-slate-100">
              <circle cx="165" cy="110" r="68" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <path d="M 165 110 L 165 42 A 68 68 0 0 1 233 110 Z" fill="#10B981" stroke="#065F46" strokeWidth="2" />
              <path d="M 165 110 L 233 110 A 68 68 0 0 1 112 152 Z" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
              <rect x="290" y="42" width="310" height="140" rx="12" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="2" />
              {show && (
                <>
                  <text x="195" y="88" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">90° = 25%</text>
                  <text x="172" y="148" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">36° = 10%</text>
                  <text x="128" y="92" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E3A8A">1% = 3.6°</text>
                  <text x="445" y="68" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#1E40AF">Rapid MAT DI Conversions</text>
                  <text x="310" y="96" fontSize="11" fontWeight="bold" fill="#065F46">• 360° = 100%  ⇒  18° = 5%  |  72° = 20%</text>
                  <text x="310" y="122" fontSize="11" fontWeight="bold" fill="#1E293B">• Fraction Speed: 1/6 = 16.67%, 1/8 = 12.5%</text>
                  <text x="310" y="148" fontSize="11" fontWeight="bold" fill="#DC2626">• Compare sector angles directly for ratio!</text>
                  <text x="310" y="172" fontSize="11" fontWeight="bold" fill="#1D4ED8">• Net +x% then −x% = always −(x²/100)%</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "plant_cell_structure": {
      const parts: BuiltinPart[] = [
        { id: "cell_wall", label: "Cellulose Cell Wall & Plasmodesmata", detail: "Rigid outer boundary made of cellulose microfibrils; middle lamella has Ca-pectate; plasmodesmata form cytoplasmic bridges." },
        { id: "vacuole", label: "Large Central Vacuole (Tonoplast)", detail: "Occupies up to 90% of mature cell volume; stores cell sap & anthocyanins; single tonoplast membrane transports ions against gradient." },
        { id: "plastids", label: "Chloroplasts (Plastids)", detail: "Double-membrane semi-autonomous organelles with grana (light reaction) & stroma (Calvin cycle); unique to plant/algal cells." },
        { id: "nucleus", label: "Peripheral Nucleus & Nucleolus", detail: "Pushed toward the periphery by the large central vacuole; nuclear pores control mRNA/protein traffic; nucleolus makes rRNA." },
        { id: "endomembrane", label: "ER, Dictyosomes (Golgi) & Mitochondria", detail: "RER has 80S ribosomes for secreted proteins; plant Golgi units (dictyosomes) make cell wall pectin; mitochondria generate ATP." },
      ];
      return (
        <DiagramFrame title="Generalized Eukaryotic Plant Cell (Labelled Organelles)" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 680 340" className="w-full h-auto max-h-80 text-slate-800 dark:text-slate-100">
              {/* Outer Cell Wall (hexagonal-rounded) */}
              <polygon
                points="145,42 535,42 605,170 535,298 145,298 75,170"
                fill="#DCFCE7"
                stroke="#15803D"
                strokeWidth={activeId === "cell_wall" ? "7" : "5"}
                strokeLinejoin="round"
              />
              {/* Plasma Membrane */}
              <polygon
                points="156,56 524,56 588,170 524,284 156,284 92,170"
                fill="#F0FDF4"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              {/* Plasmodesmata channels */}
              <line x1="78" y1="170" x2="96" y2="170" stroke="#D97706" strokeWidth="4" />
              <line x1="584" y1="170" x2="602" y2="170" stroke="#D97706" strokeWidth="4" />
              {/* Large Central Vacuole */}
              <path
                d="M 275 88 C 365 76, 470 96, 474 166 C 478 232, 385 262, 285 252 C 242 246, 232 100, 275 88 Z"
                fill="#E0F2FE"
                stroke="#0284C7"
                strokeWidth={activeId === "vacuole" ? "4" : "2.5"}
              />
              {/* Peripheral Nucleus */}
              <circle cx="182" cy="145" r="46" fill="#EDE9FE" stroke="#6D28D9" strokeWidth={activeId === "nucleus" ? "4" : "2.5"} />
              <circle cx="186" cy="142" r="15" fill="#7C3AED" />
              {/* Endoplasmic Reticulum arcs near nucleus */}
              <path d="M 150 198 Q 185 214 222 198" fill="none" stroke="#1D4ED8" strokeWidth={activeId === "endomembrane" ? "3.5" : "2.5"} />
              <path d="M 155 210 Q 185 224 218 210" fill="none" stroke="#1D4ED8" strokeWidth="2.5" />
              {/* Dictyosome (Golgi) */}
              <path d="M 205 244 Q 235 236 260 246" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
              <path d="M 208 254 Q 235 246 258 256" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
              {/* Chloroplasts */}
              {[
                { cx: 492, cy: 108, rot: 18 },
                { cx: 515, cy: 205, rot: -22 },
                { cx: 350, cy: 268, rot: 0 },
              ].map((c, idx) => (
                <g key={idx} transform={`translate(${c.cx},${c.cy}) rotate(${c.rot})`}>
                  <ellipse cx="0" cy="0" rx="28" ry="13" fill="#10B981" stroke="#065F46" strokeWidth={activeId === "plastids" ? "3" : "1.8"} />
                  <line x1="-14" y1="-4" x2="-4" y2="-4" stroke="#064E3B" strokeWidth="2" />
                  <line x1="-14" y1="3" x2="-4" y2="3" stroke="#064E3B" strokeWidth="2" />
                  <line x1="6" y1="-4" x2="16" y2="-4" stroke="#064E3B" strokeWidth="2" />
                </g>
              ))}
              {/* Mitochondrion */}
              <g transform="translate(242,84) rotate(-14)">
                <ellipse cx="0" cy="0" rx="24" ry="11" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2" />
                <path d="M -14 0 Q -7 -5 0 0 T 14 0" fill="none" stroke="#991B1B" strokeWidth="1.5" />
              </g>
              {/* Peroxisome & Ribosomes */}
              <circle cx="496" cy="252" r="9" fill="#FDE68A" stroke="#B45309" strokeWidth="1.5" />
              <circle cx="142" cy="95" r="3" fill="#0F172A" />
              <circle cx="290" cy="70" r="3" fill="#0F172A" />
              {show && (
                <>
                  <text x="340" y="25" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#15803D">Cellulose Cell Wall + Middle Lamella</text>
                  <text x="70" y="162" textAnchor="end" fontSize="10" fontWeight="bold" fill="#B45309">Plasmodesma</text>
                  <text x="365" y="168" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#0369A1">Central Vacuole</text>
                  <text x="365" y="185" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#0284C7">(Tonoplast Membrane)</text>
                  <text x="182" y="114" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5B21B6">Nucleus</text>
                  <text x="182" y="176" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#4C1D95">Nucleolus</text>
                  <text x="492" y="86" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065F46">Chloroplast</text>
                  <text x="242" y="68" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#B91C1C">Mitochondrion</text>
                  <text x="148" y="232" fontSize="10.5" fontWeight="bold" fill="#1D4ED8">RER</text>
                  <text x="218" y="274" fontSize="10.5" fontWeight="bold" fill="#C2410C">Dictyosome (Golgi)</text>
                  <text x="496" y="272" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#92400E">Peroxisome</text>
                  <text x="505" y="320" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#475569">Note: Centrioles absent in higher plants</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "animal_cell_structure": {
      const parts: BuiltinPart[] = [
        { id: "plasma", label: "Flexible Plasma Membrane (No Cell Wall)", detail: "Outermost living selectively permeable bilayer; enables phagocytosis, pinocytosis & cytokinesis by cleavage furrow." },
        { id: "nucleus", label: "Central Nucleus & Nucleolus", detail: "Usually centrally located (except adipocytes/muscle); double nuclear envelope perforated by nuclear pore complexes." },
        { id: "centrosome", label: "Centrosome with Pair of Centrioles", detail: "9+0 microtubule triplets arranged orthogonally; organizes mitotic spindle poles and forms basal bodies of cilia/flagella." },
        { id: "lysosomes", label: "Lysosomes & Peroxisomes", detail: "Single-membrane vesicles from Golgi containing acidic hydrolases (pH ~5) for intracellular digestion & autophagy." },
        { id: "endomembrane", label: "Mitochondria, RER/SER & Golgi", detail: "Compact single Golgi complex near nucleus; abundant cristae-rich mitochondria; 80S cytoplasmic & RER-bound ribosomes." },
      ];
      return (
        <DiagramFrame title="Generalized Eukaryotic Animal Cell (Labelled Organelles)" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 680 340" className="w-full h-auto max-h-80 text-slate-800 dark:text-slate-100">
              {/* Irregular Plasma Membrane boundary */}
              <path
                d="M 145 78 C 210 38, 455 36, 528 84 C 586 122, 594 222, 522 272 C 448 318, 212 316, 146 270 C 86 226, 86 120, 145 78 Z"
                fill="#EFF6FF"
                stroke="#1D4ED8"
                strokeWidth={activeId === "plasma" ? "5" : "3.5"}
              />
              {/* Central Nucleus */}
              <circle cx="328" cy="168" r="54" fill="#EDE9FE" stroke="#6D28D9" strokeWidth={activeId === "nucleus" ? "4.5" : "2.5"} />
              <circle cx="332" cy="164" r="18" fill="#7C3AED" />
              {/* RER around nucleus */}
              <path d="M 248 135 Q 252 175 268 205" fill="none" stroke="#1E40AF" strokeWidth={activeId === "endomembrane" ? "4" : "2.5"} />
              <path d="M 234 142 Q 238 178 254 212" fill="none" stroke="#1E40AF" strokeWidth="2.5" />
              <circle cx="242" cy="155" r="2.8" fill="#0F172A" />
              <circle cx="240" cy="176" r="2.8" fill="#0F172A" />
              <circle cx="246" cy="195" r="2.8" fill="#0F172A" />
              {/* SER tubules */}
              <path d="M 176 196 C 188 182, 204 210, 218 192" fill="none" stroke="#0EA5E9" strokeWidth="3" strokeLinecap="round" />
              {/* Golgi Apparatus */}
              <g stroke="#EA580C" strokeWidth="3" fill="none" strokeLinecap="round">
                <path d="M 396 195 Q 428 184 456 196" />
                <path d="M 394 206 Q 428 195 458 207" />
                <path d="M 398 217 Q 428 207 454 218" />
              </g>
              {/* Centrosome with 2 orthogonal centrioles */}
              <g transform="translate(310,92)">
                <rect x="-14" y="-6" width="16" height="7" rx="2" fill="#D97706" stroke="#92400E" strokeWidth={activeId === "centrosome" ? "2.5" : "1"} />
                <rect x="6" y="-12" width="7" height="16" rx="2" fill="#D97706" stroke="#92400E" strokeWidth={activeId === "centrosome" ? "2.5" : "1"} />
              </g>
              {/* Mitochondria */}
              {[
                { cx: 458, cy: 112, rot: 22 },
                { cx: 196, cy: 122, rot: -20 },
                { cx: 280, cy: 256, rot: 8 },
              ].map((m, idx) => (
                <g key={idx} transform={`translate(${m.cx},${m.cy}) rotate(${m.rot})`}>
                  <ellipse cx="0" cy="0" rx="28" ry="13" fill="#FCA5A5" stroke="#DC2626" strokeWidth="2" />
                  <path d="M -16 0 Q -8 -6 0 0 T 16 0" fill="none" stroke="#991B1B" strokeWidth="1.5" />
                </g>
              ))}
              {/* Lysosomes & Peroxisomes */}
              <circle cx="468" cy="240" r="14" fill="#FDE047" stroke="#A16207" strokeWidth={activeId === "lysosomes" ? "3.5" : "2"} />
              <circle cx="204" cy="238" r="10" fill="#BEF264" stroke="#4D7C0F" strokeWidth="2" />
              <circle cx="380" cy="96" r="8" fill="#E0F2FE" stroke="#0284C7" strokeWidth="1.5" />
              {show && (
                <>
                  <text x="545" y="72" fontSize="11" fontWeight="bold" fill="#1D4ED8">Plasma Membrane</text>
                  <text x="545" y="86" fontSize="9.5" fontWeight="bold" fill="#475569">(Cell Wall Absent)</text>
                  <text x="328" y="138" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#5B21B6">Central Nucleus</text>
                  <text x="332" y="192" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#4C1D95">Nucleolus</text>
                  <text x="310" y="72" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#B45309">Centrosome (9+0 Centrioles)</text>
                  <text x="195" y="156" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1E40AF">RER (80S)</text>
                  <text x="178" y="218" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0284C7">SER</text>
                  <text x="428" y="236" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#C2410C">Golgi Apparatus</text>
                  <text x="458" y="140" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#B91C1C">Mitochondrion</text>
                  <text x="492" y="264" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#854D0E">Lysosome</text>
                  <text x="204" y="262" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#3F6212">Peroxisome</text>
                  <text x="340" y="326" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#475569">Plastids &amp; Large Central Vacuole Absent</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "prokaryotic_cell_structure": {
      const parts: BuiltinPart[] = [
        { id: "envelope", label: "3-Layer Envelope (Glycocalyx, Cell Wall, PM)", detail: "Outermost slime layer/capsule (glycocalyx) + peptidoglycan/murein cell wall + selectively permeable plasma membrane." },
        { id: "mesosome", label: "Mesosome (PM Infolding)", detail: "Infolding of plasma membrane aiding cell wall formation, DNA replication/distribution, respiration, and secretion." },
        { id: "nucleoid", label: "Nucleoid (Naked Circular dsDNA) + Plasmid", detail: "No nuclear envelope or histones! Single circular chromosome in cytoplasm plus extra-chromosomal small circular plasmids." },
        { id: "ribosome", label: "70S Ribosomes & Inclusion Bodies", detail: "70S (50S + 30S) form polyribosomes on mRNA; non-membranous inclusion bodies store glycogen, phosphate, or cyanophycean starch." },
        { id: "appendages", label: "Flagellum, Pili & Fimbriae", detail: "Flagellum (flagellin: basal body, hook, filament) gives motility; pili assist conjugation; fimbriae attach to host/rocks." },
      ];
      return (
        <DiagramFrame title="Prokaryotic Cell Ultrastructure (Bacterial Model)" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 680 310" className="w-full h-auto max-h-72 text-slate-800 dark:text-slate-100">
              {/* Flagella */}
              <path d="M 110 155 Q 68 130 42 158 T 10 155" fill="none" stroke="#DC2626" strokeWidth={activeId === "appendages" ? "4" : "3"} strokeLinecap="round" />
              {/* Pili & Fimbriae bristles */}
              {[185, 255, 340, 435].map((x) => (
                <g key={x} stroke="#0F766E" strokeWidth="2">
                  <line x1={x} y1="74" x2={x - 6} y2="54" />
                  <line x1={x + 25} y1="236" x2={x + 30} y2="256" />
                </g>
              ))}
              {/* Capsule / Glycocalyx */}
              <rect x="112" y="76" width="440" height="158" rx="79" fill="#FEF3C7" stroke="#D97706" strokeWidth={activeId === "envelope" ? "5" : "3.5"} strokeDasharray="6,3" />
              {/* Peptidoglycan Cell Wall */}
              <rect x="124" y="88" width="416" height="134" rx="67" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={activeId === "envelope" ? "4" : "3"} />
              {/* Plasma Membrane */}
              <rect x="136" y="100" width="392" height="110" rx="55" fill="#F8FAFC" stroke="#059669" strokeWidth="2.5" />
              {/* Mesosome infolding */}
              <path d="M 218 100 C 218 122, 232 126, 236 116 C 240 128, 252 120, 252 100" fill="#ECFDF5" stroke="#059669" strokeWidth={activeId === "mesosome" ? "4" : "2.5"} />
              {/* Nucleoid coiled dsDNA */}
              <path
                d="M 280 154 C 292 126, 336 122, 348 152 C 358 178, 312 190, 294 166 C 282 146, 326 134, 340 154"
                fill="none"
                stroke="#7C3AED"
                strokeWidth={activeId === "nucleoid" ? "4.5" : "3"}
              />
              {/* Plasmid */}
              <circle cx="430" cy="142" r="14" fill="none" stroke="#DB2777" strokeWidth="2.5" />
              {/* 70S Polysomes & Inclusion bodies */}
              <circle cx="182" cy="158" r="5" fill="#0F172A" />
              <circle cx="195" cy="158" r="5" fill="#0F172A" />
              <circle cx="208" cy="158" r="5" fill="#0F172A" />
              <rect x="462" y="162" width="16" height="14" rx="4" fill="#94A3B8" stroke="#475569" strokeWidth="1.5" />
              {show && (
                <>
                  <text x="150" y="34" fontSize="10.5" fontWeight="bold" fill="#0F766E">Pili / Fimbriae</text>
                  <text x="332" y="54" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#B45309">Glycocalyx (Capsule / Slime Layer)</text>
                  <text x="485" y="68" fontSize="11" fontWeight="bold" fill="#1D4ED8">Peptidoglycan Cell Wall</text>
                  <text x="235" y="142" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#059669">Mesosome</text>
                  <text x="320" y="198" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#6D28D9">Nucleoid (Naked DNA)</text>
                  <text x="430" y="172" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#BE185D">Plasmid</text>
                  <text x="195" y="180" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0F172A">70S Polysome</text>
                  <text x="470" y="192" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#475569">Inclusion</text>
                  <text x="58" y="188" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#DC2626">Flagellum</text>
                  <text x="340" y="286" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#475569">No membrane-bound organelles (No mitochondria, ER, Golgi, or nuclear envelope)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "fluid_mosaic_membrane": {
      const parts: BuiltinPart[] = [
        { id: "bilayer", label: "Amphipathic Phospholipid Bilayer", detail: "Hydrophilic polar phosphate heads face outward toward cytosol & ECF; hydrophobic fatty-acid tails face inward avoiding water." },
        { id: "integral", label: "Integral (Intrinsic) & Channel Proteins", detail: "Partially or wholly buried spanning the bilayer (transmembrane proteins); form selective ion channels & active carrier pumps." },
        { id: "peripheral", label: "Peripheral (Extrinsic) Proteins", detail: "Loosely attached on outer or inner membrane surface (e.g., spectrin in RBC); easily extracted without disrupting bilayer." },
        { id: "cholesterol", label: "Cholesterol & Glycocalyx (Sugar Chains)", detail: "Cholesterol buffers membrane fluidity in animal cells; glycoproteins & glycolipids mediate cell-to-cell recognition." },
      ];
      return (
        <DiagramFrame title="Fluid Mosaic Model (Singer & Nicolson, 1972)" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 680 280" className="w-full h-auto max-h-68 text-slate-800 dark:text-slate-100">
              {/* Extracellular side label band */}
              <rect x="30" y="24" width="620" height="44" rx="8" fill="#EFF6FF" />
              {/* Cytosolic side band */}
              <rect x="30" y="206" width="620" height="44" rx="8" fill="#F0FDF4" />
              {/* Phospholipid bilayer */}
              {Array.from({ length: 24 }).map((_, i) => {
                const x = 62 + i * 24;
                if (i === 5 || i === 6 || i === 14 || i === 15) return null;
                return (
                  <g key={i} stroke={activeId === "bilayer" ? "#0284C7" : "#475569"} strokeWidth="1.6">
                    {/* Top row */}
                    <circle cx={x} cy="92" r="8" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                    <line x1={x - 3} y1="100" x2={x - 3} y2="128" />
                    <line x1={x + 3} y1="100" x2={x + 3} y2="128" />
                    {/* Bottom row */}
                    <line x1={x - 3} y1="142" x2={x - 3} y2="170" />
                    <line x1={x + 3} y1="142" x2={x + 3} y2="170" />
                    <circle cx={x} cy="178" r="8" fill="#38BDF8" stroke="#0369A1" strokeWidth="1.5" />
                  </g>
                );
              })}
              {/* Cholesterol molecules wedged between tails */}
              {[254, 494].map((x) => (
                <rect key={x} x={x - 5} y="102" width="10" height="32" rx="3" fill="#FACC15" stroke="#A16207" strokeWidth={activeId === "cholesterol" ? "2.5" : "1.2"} />
              ))}
              {/* Channel Integral Protein */}
              <rect x="172" y="76" width="22" height="118" rx="8" fill="#818CF8" stroke="#3730A3" strokeWidth={activeId === "integral" ? "3" : "1.8"} />
              <rect x="200" y="76" width="22" height="118" rx="8" fill="#818CF8" stroke="#3730A3" strokeWidth={activeId === "integral" ? "3" : "1.8"} />
              {/* Alpha-helix Transmembrane Protein */}
              <rect x="394" y="74" width="40" height="122" rx="14" fill="#6366F1" stroke="#312E81" strokeWidth={activeId === "integral" ? "3" : "1.8"} />
              {/* Carbohydrate chains (Glycoprotein / Glycolipid) */}
              <polyline points="414,74 422,56 412,44 422,34" fill="none" stroke="#10B981" strokeWidth="3" />
              <polyline points="302,84 310,66 300,54" fill="none" stroke="#10B981" strokeWidth="3" />
              {/* Peripheral Protein on inner side */}
              <ellipse cx="320" cy="196" rx="34" ry="13" fill="#FB923C" stroke="#C2410C" strokeWidth={activeId === "peripheral" ? "3" : "1.8"} />
              {show && (
                <>
                  <text x="95" y="48" fontSize="11.5" fontWeight="bold" fill="#1E40AF">Extracellular Fluid (Hydrophilic Exterior)</text>
                  <text x="415" y="42" fontSize="10.5" fontWeight="bold" fill="#065F46">Glycoprotein Sugar Chain</text>
                  <text x="298" y="48" fontSize="10" fontWeight="bold" fill="#065F46">Glycolipid</text>
                  <text x="197" y="210" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#3730A3">Channel Protein</text>
                  <text x="414" y="212" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#312E81">Transmembrane Protein</text>
                  <text x="254" y="152" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#854D0E">Cholesterol</text>
                  <text x="320" y="232" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#9A3412">Peripheral Protein</text>
                  <text x="560" y="138" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#334155">Hydrophobic Tails</text>
                  <text x="560" y="232" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#065F46">Cytoplasmic Side</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "er_golgi_endomembrane": {
      const parts: BuiltinPart[] = [
        { id: "rer", label: "Rough Endoplasmic Reticulum (RER)", detail: "Continuous with outer nuclear membrane; studded with 80S ribosomes via ribophorins; synthesizes & folds secretory/membrane proteins." },
        { id: "ser", label: "Smooth Endoplasmic Reticulum (SER)", detail: "Ribosome-free branching tubules; synthesizes lipids, phospholipids & steroid hormones; detoxifies drugs in liver; stores Ca²⁺ (sarcoplasmic reticulum)." },
        { id: "golgi_cis", label: "Golgi Cis (Forming) & Trans (Maturing) Faces", detail: "Stacks of 0.5–1.0 μm cisternae: convex Cis face faces ER to receive COP-II vesicles; concave Trans face dispatches modified cargo." },
        { id: "vesicles", label: "Glycosylation & Vesicular Traffic (GERL)", detail: "Proteins/lipids from ER receive carbohydrate tags (glycoproteins/glycolipids) inside Golgi before exiting as lysosomes or secretory vesicles." },
      ];
      return (
        <DiagramFrame title="Endomembrane System: ER to Golgi Apparatus Pathway" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 680 280" className="w-full h-auto max-h-68 text-slate-800 dark:text-slate-100">
              {/* Nucleus corner on left */}
              <path d="M 35 60 C 105 60, 130 110, 130 145 C 130 180, 105 230, 35 230 Z" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="3" />
              {/* RER cisternae continuous with outer nuclear membrane */}
              {[
                "M 130 98 C 175 94, 215 98, 222 115 C 228 132, 165 128, 152 140 C 140 152, 225 152, 225 170 C 225 188, 155 184, 145 202",
              ].map((d, i) => (
                <path key={i} d={d} fill="none" stroke="#1D4ED8" strokeWidth={activeId === "rer" ? "8" : "6"} strokeLinecap="round" />
              ))}
              {/* 80S Ribosomes on RER */}
              {[156, 178, 200, 168, 192, 212].map((x, idx) => (
                <circle key={idx} cx={x} cy={idx < 3 ? 91 : idx < 5 ? 146 : 162} r="3.5" fill="#0F172A" />
              ))}
              {/* SER smooth tubules */}
              <path d="M 218 200 C 242 210, 232 232, 260 226 C 282 220, 272 195, 294 205" fill="none" stroke="#0EA5E9" strokeWidth={activeId === "ser" ? "5.5" : "4"} strokeLinecap="round" />
              {/* Transport vesicle arrow ER -> Golgi */}
              <circle cx="290" cy="140" r="10" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth={activeId === "vesicles" ? "3" : "2"} />
              <line x1="306" y1="140" x2="346" y2="140" stroke="#475569" strokeWidth="2" strokeDasharray="4,2" />
              {/* Golgi cisternae stack (Cis -> Medial -> Trans) */}
              {[0, 1, 2, 3].map((i) => {
                const xOff = i * 24;
                return (
                  <path
                    key={i}
                    d={`M ${365 + xOff} ${78 + i * 5} Q ${390 + xOff} 140 ${365 + xOff} ${202 - i * 5}`}
                    fill="none"
                    stroke="#EA580C"
                    strokeWidth={activeId === "golgi_cis" ? "9" : "7"}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Secretory Vesicle & Lysosome budding off Trans face */}
              <line x1="462" y1="120" x2="508" y2="105" stroke="#475569" strokeWidth="2" />
              <circle cx="526" cy="98" r="16" fill="#DCFCE7" stroke="#059669" strokeWidth={activeId === "vesicles" ? "3" : "2"} />
              <line x1="462" y1="168" x2="508" y2="188" stroke="#475569" strokeWidth="2" />
              <circle cx="528" cy="196" r="16" fill="#FEF08A" stroke="#CA8A04" strokeWidth={activeId === "vesicles" ? "3" : "2"} />
              {show && (
                <>
                  <text x="72" y="146" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#5B21B6">Nucleus</text>
                  <text x="184" y="72" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E40AF">RER (80S Ribosomes)</text>
                  <text x="260" y="250" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#0284C7">SER (Lipid / Steroid Synthesis)</text>
                  <text x="308" y="122" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#1D4ED8">Transport Vesicle</text>
                  <text x="358" y="58" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#C2410C">Cis Face (Forming)</text>
                  <text x="454" y="58" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#9A3412">Trans Face (Maturing)</text>
                  <text x="405" y="232" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#C2410C">Golgi Cisternae</text>
                  <text x="598" y="102" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#065F46">Secretory Vesicle</text>
                  <text x="598" y="200" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#854D0E">Primary Lysosome</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "mitosis_vs_meiosis": {
      const parts: BuiltinPart[] = [
        { id: "mitosis", label: "Mitosis (Equational: 2n → Two 2n Cells)", detail: "Occurs in somatic cells. Single nuclear division aligns sister chromatids individually at metaphase plate, separating chromatids in Anaphase to form 2 genetically identical 2n diploid cells." },
        { id: "crossing_over", label: "Prophase I — Pachytene Crossing Over", detail: "Homologous chromosomes pair (synapsis) to form bivalents/tetrads; non-sister chromatids exchange segments via crossing over, generating genetic variation." },
        { id: "meiosis_1", label: "Meiosis I (Reductional: 2n → Two n Cells)", detail: "Anaphase I separates homologous chromosomes (centromeres do NOT split), halving chromosome number from 2n to n." },
        { id: "meiosis_2", label: "Meiosis II (Equational: Two n → Four n Gametes)", detail: "Resembles mitosis for haploid cells: sister chromatids split during Anaphase II, yielding 4 genetically non-identical haploid (n) gametes." },
      ];
      return (
        <DiagramFrame title="Mitosis vs Meiosis: Chromosome Number & Division Stages" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 720 330" className="w-full h-auto max-h-80 text-slate-800 dark:text-slate-100">
              {/* Left panel: Mitosis */}
              <rect x="14" y="14" width="328" height="302" rx="14" fill="#EFF6FF" stroke="#2563EB" strokeWidth={activeId === "mitosis" ? "3.5" : "2"} />
              <rect x="26" y="24" width="304" height="28" rx="8" fill="#1D4ED8" />
              <text x="178" y="42" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">MITOSIS (1 Division • Somatic Cells)</text>
              {/* Prophase 2n */}
              <circle cx="84" cy="96" r="28" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
              <line x1="74" y1="88" x2="88" y2="104" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
              <line x1="88" y1="88" x2="74" y2="104" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
              <text x="84" y="138" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1E3A8A">Prophase (2n)</text>
              {/* Metaphase */}
              <line x1="118" y1="96" x2="152" y2="96" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="184" cy="96" r="28" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
              <line x1="184" y1="74" x2="184" y2="118" stroke="#93C5FD" strokeWidth="1.5" strokeDasharray="3,2" />
              <line x1="178" y1="86" x2="190" y2="86" stroke="#DC2626" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="178" y1="106" x2="190" y2="106" stroke="#1D4ED8" strokeWidth="3.5" strokeLinecap="round" />
              <text x="184" y="138" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1E3A8A">Metaphase</text>
              {/* Anaphase */}
              <line x1="218" y1="96" x2="250" y2="96" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="282" cy="96" r="28" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2.5" />
              <path d="M 267 88 L 274 96 L 267 104" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
              <path d="M 297 88 L 290 96 L 297 104" fill="none" stroke="#1D4ED8" strokeWidth="3" strokeLinecap="round" />
              <text x="282" y="138" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#1E3A8A">Anaphase</text>
              {/* Arrow down to Telophase / Daughter cells */}
              <line x1="178" y1="152" x2="178" y2="182" stroke="#2563EB" strokeWidth="2.5" />
              <circle cx="118" cy="222" r="30" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <circle cx="238" cy="222" r="30" fill="#DBEAFE" stroke="#1D4ED8" strokeWidth="2.5" />
              <rect x="86" y="262" width="184" height="36" rx="8" fill="#1E40AF" />
              <text x="178" y="284" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">2 Identical Diploid Cells (2n, 2n)</text>
              {show && (
                <>
                  <text x="118" y="226" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E3A8A">2n (Clone)</text>
                  <text x="238" y="226" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#1E3A8A">2n (Clone)</text>
                </>
              )}

              {/* Right panel: Meiosis I & II */}
              <rect x="356" y="14" width="350" height="302" rx="14" fill="#F5F3FF" stroke="#7C3AED" strokeWidth={activeId === "meiosis_1" || activeId === "meiosis_2" || activeId === "crossing_over" ? "3.5" : "2"} />
              <rect x="368" y="24" width="326" height="28" rx="8" fill="#6D28D9" />
              <text x="531" y="42" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#FFFFFF">MEIOSIS (2 Divisions • Germ Cells)</text>
              {/* Prophase I Crossing Over */}
              <circle cx="426" cy="96" r="28" fill="#FFFFFF" stroke={activeId === "crossing_over" ? "#D97706" : "#7C3AED"} strokeWidth={activeId === "crossing_over" ? "3.5" : "2.5"} />
              <line x1="416" y1="84" x2="436" y2="108" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
              <line x1="436" y1="84" x2="416" y2="108" stroke="#7C3AED" strokeWidth="3" strokeLinecap="round" />
              <circle cx="426" cy="96" r="4" fill="#F59E0B" />
              <text x="426" y="138" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#5B21B6">Prophase I (Crossing Over)</text>
              {/* Metaphase I / Anaphase I -> Two haploid cells */}
              <line x1="460" y1="96" x2="496" y2="96" stroke="#7C3AED" strokeWidth="2.5" />
              <circle cx="526" cy="96" r="26" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2.5" />
              <circle cx="624" cy="96" r="26" fill="#EDE9FE" stroke="#6D28D9" strokeWidth="2.5" />
              <line x1="556" y1="96" x2="594" y2="96" stroke="#7C3AED" strokeWidth="2" strokeDasharray="3,2" />
              <text x="526" y="100" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4C1D95">n</text>
              <text x="624" y="100" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4C1D95">n</text>
              <text x="575" y="138" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#5B21B6">End of Meiosis I (Reductional: 2n → n)</text>
              {/* Meiosis II arrows -> 4 Haploid cells */}
              <line x1="526" y1="146" x2="472" y2="188" stroke="#7C3AED" strokeWidth="2" />
              <line x1="526" y1="146" x2="532" y2="188" stroke="#7C3AED" strokeWidth="2" />
              <line x1="624" y1="146" x2="592" y2="188" stroke="#7C3AED" strokeWidth="2" />
              <line x1="624" y1="146" x2="652" y2="188" stroke="#7C3AED" strokeWidth="2" />
              {[446, 512, 578, 644].map((cx, i) => (
                <g key={i}>
                  <circle cx={cx} cy="218" r="23" fill="#DDD6FE" stroke="#5B21B6" strokeWidth="2" />
                  {show && (
                    <text x={cx} y="222" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4C1D95">n</text>
                  )}
                </g>
              ))}
              <rect x="378" y="262" width="306" height="36" rx="8" fill="#5B21B6" />
              <text x="531" y="284" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#FFFFFF">4 Genetically Distinct Haploid Gametes (n)</text>
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "physics_mechanics_cheat_sheet": {
      const parts: BuiltinPart[] = [
        { id: "incline", label: "Inclined Plane FBD", detail: "Normal force N = mg cos θ perpendicular to plane; driving component mg sin θ pulls downslope while friction f = μN opposes motion." },
        { id: "pulley", label: "Atwood Machine Pulley", detail: "For masses m₂ > m₁ over frictionless pulley: acceleration a = (m₂ - m₁)g / (m₁ + m₂) and tension T = 2m₁m₂g / (m₁ + m₂)." },
        { id: "wave", label: "Transverse Wave (v = fλ)", detail: "Peak-to-peak distance is wavelength λ; amplitude A is max displacement from mean line." },
        { id: "optics", label: "Snell's Refraction (n₁ sin θ₁ = n₂ sin θ₂)", detail: "Entering denser glass bends ray toward normal (θ₂ < θ₁); Mirror formula: 1/f = 1/u + 1/v." },
      ];
      return (
        <DiagramFrame title="Physics Visual Cheat Sheet: Mechanics, Waves & Optics Schematics" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 700 280" className="w-full h-auto max-h-68 text-slate-800 dark:text-slate-100">
              {/* Quadrant 1: Inclined Plane */}
              <rect x="12" y="12" width="218" height="122" rx="10" fill="#FEF3C7" stroke="#D97706" strokeWidth={activeId === "incline" ? "3" : "1.5"} />
              <polygon points="34,118 202,118 202,42" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
              <rect x="124" y="64" width="26" height="18" transform="rotate(-24 137 73)" fill="#1E293B" rx="2" />
              {show && (
                <>
                  <text x="24" y="30" fontSize="11" fontWeight="bold" fill="#92400E">1. Inclined Plane</text>
                  <text x="64" y="72" fontSize="10" fontWeight="bold" fill="#0F172A">mg sin θ ↓</text>
                  <text x="150" y="108" fontSize="10" fontWeight="bold" fill="#0F172A">mg cos θ</text>
                </>
              )}

              {/* Quadrant 2: Atwood Pulley */}
              <rect x="242" y="12" width="214" height="122" rx="10" fill="#DBEAFE" stroke="#2563EB" strokeWidth={activeId === "pulley" ? "3" : "1.5"} />
              <line x1="312" y1="32" x2="386" y2="32" stroke="#1E293B" strokeWidth="3" />
              <circle cx="349" cy="48" r="14" fill="#FFFFFF" stroke="#1D4ED8" strokeWidth="2.5" />
              <line x1="335" y1="48" x2="335" y2="86" stroke="#475569" strokeWidth="2" />
              <line x1="363" y1="48" x2="363" y2="104" stroke="#475569" strokeWidth="2" />
              <rect x="323" y="86" width="24" height="22" rx="3" fill="#93C5FD" stroke="#1E40AF" strokeWidth="2" />
              <rect x="351" y="104" width="24" height="22" rx="3" fill="#60A5FA" stroke="#1E40AF" strokeWidth="2" />
              {show && (
                <>
                  <text x="252" y="30" fontSize="11" fontWeight="bold" fill="#1E3A8A">2. Pulley</text>
                  <text x="335" y="101" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#0F172A">m₁</text>
                  <text x="363" y="119" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#0F172A">m₂</text>
                </>
              )}

              {/* Quadrant 3: Transverse Wave */}
              <rect x="468" y="12" width="220" height="122" rx="10" fill="#F3E8FF" stroke="#7C3AED" strokeWidth={activeId === "wave" ? "3" : "1.5"} />
              <line x1="484" y1="82" x2="672" y2="82" stroke="#64748B" strokeWidth="1.2" strokeDasharray="3,2" />
              <path d="M 488 82 Q 514 34, 540 82 T 592 82 T 644 82" fill="none" stroke="#6D28D9" strokeWidth="3" />
              {show && (
                <>
                  <text x="480" y="30" fontSize="11" fontWeight="bold" fill="#5B21B6">3. Wave (v = fλ)</text>
                  <text x="514" y="48" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#5B21B6">Peak</text>
                  <text x="618" y="48" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#5B21B6">λ</text>
                  <text x="566" y="120" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#5B21B6">Trough</text>
                </>
              )}

              {/* Bottom Wide: Refraction + Circuit */}
              <rect x="12" y="146" width="676" height="122" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth={activeId === "optics" ? "3" : "1.5"} />
              <rect x="48" y="196" width="240" height="58" rx="4" fill="#A7F3D0" stroke="#047857" strokeWidth="2" />
              <line x1="168" y1="160" x2="168" y2="262" stroke="#334155" strokeWidth="1.5" strokeDasharray="4,3" />
              <line x1="92" y1="164" x2="168" y2="196" stroke="#DC2626" strokeWidth="2.5" />
              <line x1="168" y1="196" x2="210" y2="254" stroke="#DC2626" strokeWidth="2.5" />
              <rect x="415" y="176" width="190" height="68" rx="6" fill="none" stroke="#0F172A" strokeWidth="2.2" />
              <rect x="475" y="168" width="54" height="16" rx="3" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
              {show && (
                <>
                  <text x="26" y="166" fontSize="11" fontWeight="bold" fill="#065F46">4. Optics: Snell&apos;s Law (n₁ sin θ₁ = n₂ sin θ₂)</text>
                  <text x="150" y="182" fontSize="10" fontWeight="bold" fill="#0F172A">θ₁</text>
                  <text x="174" y="232" fontSize="10" fontWeight="bold" fill="#0F172A">θ₂</text>
                  <text x="382" y="166" fontSize="11" fontWeight="bold" fill="#065F46">5. Circuits: V = IR • R_series = ΣR</text>
                  <text x="502" y="180" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0F172A">R₁</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    case "motion_graphs_poster": {
      const parts: BuiltinPart[] = [
        { id: "dt_slope", label: "Distance–Time Graph (Slope = Speed)", detail: "Straight tilted line on d-t plot means constant speed; steeper slope means faster motion; flat horizontal line means stationary (v = 0)." },
        { id: "vt_area", label: "Velocity–Time Graph (Area = Displacement)", detail: "Area shaded between the v-t curve and time axis equals net displacement (Δx); slope of v-t equals acceleration (a)." },
        { id: "accel_curve", label: "Upward Curve on d-t (Constant +a)", detail: "Since s = ½at², uniform acceleration curves upward quadratically on a Distance–Time plot." },
        { id: "braking", label: "Negative Slope on v-t (Braking / Deceleration)", detail: "A straight downward sloping v-t line shows uniform negative acceleration until the vehicle stops at v = 0." },
      ];
      return (
        <DiagramFrame title="Motion Graphs Reference Poster: Slope vs Area Relationships" parts={parts}>
          {(show, activeId) => (
            <svg viewBox="0 0 700 280" className="w-full h-auto max-h-68 text-slate-800 dark:text-slate-100">
              {/* Plot 1: Distance-Time Constant Speed */}
              <rect x="16" y="14" width="212" height="250" rx="10" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth={activeId === "dt_slope" ? "3.5" : "2"} />
              <line x1="48" y1="226" x2="208" y2="226" stroke="#1E293B" strokeWidth="2.5" />
              <line x1="48" y1="226" x2="48" y2="62" stroke="#1E293B" strokeWidth="2.5" />
              <line x1="48" y1="226" x2="198" y2="80" stroke="#1D4ED8" strokeWidth="3.5" />
              <polygon points="104,172 152,172 152,126" fill="#C4B5FD" opacity="0.7" />
              {show && (
                <>
                  <text x="122" y="38" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#1E3A8A">Distance–Time Graph</text>
                  <text x="134" y="190" fontSize="10.5" fontWeight="bold" fill="#4C1D95">Slope = Speed</text>
                  <text x="128" y="246" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">Time (s) • Constant v</text>
                </>
              )}

              {/* Plot 2: Velocity-Time Shaded Area */}
              <rect x="242" y="14" width="216" height="250" rx="10" fill="#FFF7ED" stroke="#EA580C" strokeWidth={activeId === "vt_area" ? "3.5" : "2"} />
              <line x1="274" y1="226" x2="438" y2="226" stroke="#1E293B" strokeWidth="2.5" />
              <line x1="274" y1="226" x2="274" y2="62" stroke="#1E293B" strokeWidth="2.5" />
              <rect x="274" y="114" width="154" height="112" fill="#FED7AA" opacity="0.75" />
              <line x1="274" y1="114" x2="428" y2="114" stroke="#EA580C" strokeWidth="3.5" />
              {show && (
                <>
                  <text x="350" y="38" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#9A3412">Velocity–Time Graph</text>
                  <text x="351" y="172" textAnchor="middle" fontSize="10.5" fontWeight="bold" fill="#9A3412">Area = Displacement</text>
                  <text x="350" y="246" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#334155">Time (s) • a = 0</text>
                </>
              )}

              {/* Plot 3: Accelerating Curve & Braking Line */}
              <rect x="472" y="14" width="212" height="250" rx="10" fill="#ECFDF5" stroke="#059669" strokeWidth={activeId === "accel_curve" || activeId === "braking" ? "3.5" : "2"} />
              {/* Mini top: d-t parabola */}
              <line x1="504" y1="132" x2="656" y2="132" stroke="#1E293B" strokeWidth="2" />
              <line x1="504" y1="132" x2="504" y2="62" stroke="#1E293B" strokeWidth="2" />
              <path d="M 504 132 Q 594 128, 650 64" fill="none" stroke="#059669" strokeWidth="3" />
              {/* Mini bottom: v-t braking */}
              <line x1="504" y1="230" x2="656" y2="230" stroke="#1E293B" strokeWidth="2" />
              <line x1="504" y1="230" x2="504" y2="162" stroke="#1E293B" strokeWidth="2" />
              <line x1="504" y1="168" x2="646" y2="230" stroke="#D97706" strokeWidth="3" />
              {show && (
                <>
                  <text x="578" y="38" textAnchor="middle" fontSize="11.5" fontWeight="bold" fill="#065F46">Accel &amp; Braking</text>
                  <text x="580" y="146" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#047857">d-t Curve (+a: s ∝ t²)</text>
                  <text x="580" y="248" textAnchor="middle" fontSize="9.5" fontWeight="bold" fill="#9A3412">v-t Braking (Slope −a)</text>
                </>
              )}
            </svg>
          )}
        </DiagramFrame>
      );
    }

    default:
      return null;
  }
}
