"use client";

import type { SvgDiagramKey } from "@/types/smart-notes";
import { DiagramFrame, type BuiltinPart } from "./SvgDiagramFrame";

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

    default:
      return null;
  }
}
