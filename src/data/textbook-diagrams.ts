import type {
  DiagramHotspot,
  KnowledgeCheckBlock,
  MecSection,
} from "@/types/smart-notes";

export interface TextbookDiagramSpec {
  id: string;
  title: string;
  imageUrl: string;
  caption: string;
  sourceBook: string;
  mecSection: MecSection;
  chapterSlug: string;
  chapterTitle: string;
  topicSlug: string;
  topicTitle: string;
  lessonSlug?: string;
  hotspots: DiagramHotspot[];
  relatedCheck: KnowledgeCheckBlock;
}

export const TEXTBOOK_VISUAL_DIAGRAMS: TextbookDiagramSpec[] = [
  // ==================== PHYSICS (10) ====================
  {
    id: "tb-kinematics-vt-types",
    title: "Velocity–Time (v–t) Graphs Across Linear Motion Regimes",
    imageUrl: "/diagrams/textbook/physics/kinematics-vt-types.webp",
    caption:
      "NEB Class 11 Physics (CDC, Ch. 3 Kinematics): Uniform velocity (zero slope), uniform acceleration (positive constant slope), constant deceleration, and vertical upward throw reversing velocity direction at apex.",
    sourceBook: "NEB Class 11 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "mechanics",
    chapterTitle: "Unit 1: Mechanics (10 Qs)",
    topicSlug: "kinematics",
    topicTitle: "Kinematics",
    lessonSlug: "kinematics-and-projectile-motion",
    hotspots: [
      {
        id: "vt-uniform",
        label: "Constant Velocity",
        xPercent: 14,
        yPercent: 34,
        description:
          "Horizontal v–t line: slope dv/dt = 0 (zero acceleration); rectangular area under curve gives displacement s = vt.",
      },
      {
        id: "vt-accel",
        label: "Uniform Acceleration",
        xPercent: 39,
        yPercent: 52,
        description:
          "Straight inclined line from origin: constant positive slope = a; triangular area = ½ a t².",
      },
      {
        id: "vt-decel",
        label: "Uniform Retardation",
        xPercent: 60,
        yPercent: 52,
        description:
          "Downward straight slope (a < 0) until body comes instantaneously to rest on the time axis.",
      },
      {
        id: "vt-throw-up",
        label: "Vertical Upward Throw",
        xPercent: 86,
        yPercent: 58,
        description:
          "Slope equals −g continuously even when v crosses zero at the highest point; negative area equals downward return displacement.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-kin-1",
      type: "knowledge_check",
      prompt:
        "In a velocity–time graph of a ball thrown vertically upward, what happens at the instant the line crosses the horizontal time axis?",
      options: [
        "Both velocity and acceleration become zero",
        "Velocity is momentarily zero while acceleration remains $-g$",
        "Acceleration reverses its direction abruptly",
        "Displacement becomes zero",
      ],
      correctIndex: 1,
      explanation:
        "At the maximum height, $v = 0$ where the line crosses the $t$-axis, but the constant downward slope $-g$ remains continuous throughout flight.",
    },
  },
  {
    id: "tb-kinematics-velocity-nature",
    title: "Constant vs Uniform Acceleration vs Variable Velocity (v–t Plot)",
    imageUrl: "/diagrams/textbook/physics/kinematics-velocity-nature.webp",
    caption:
      "NEB Class 11 Physics (CDC, Ch. 3 Kinematics): Comparison showing flat constant-velocity line, linear uniform-acceleration ramp from rest, and non-linear variable-acceleration curve.",
    sourceBook: "NEB Class 11 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "mechanics",
    chapterTitle: "Unit 1: Mechanics (10 Qs)",
    topicSlug: "kinematics",
    topicTitle: "Kinematics",
    lessonSlug: "kinematics-and-projectile-motion",
    hotspots: [
      {
        id: "const-vel",
        label: "Red Horizontal Line",
        xPercent: 32,
        yPercent: 50,
        description:
          "Constant velocity: zero acceleration (a = 0), balanced forces.",
      },
      {
        id: "unif-acc",
        label: "Green Linear Ramp",
        xPercent: 66,
        yPercent: 31,
        description:
          "Equal velocity increments in equal time intervals: constant acceleration a = tan θ.",
      },
      {
        id: "var-acc",
        label: "Curved Velocity Plot",
        xPercent: 58,
        yPercent: 59,
        description:
          "Changing tangent slope: instantaneous acceleration dv/dt varies with time.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-kin-2",
      type: "knowledge_check",
      prompt:
        "Which physical quantity is represented by the total signed area enclosed between a $v$–$t$ curve and the time axis?",
      options: [
        "Instantaneous acceleration",
        "Net displacement",
        "Jerk",
        "Average force",
      ],
      correctIndex: 1,
      explanation:
        "Integrating velocity over time ($\\int v\\,dt$) yields net displacement; summing magnitudes of positive and negative areas gives distance.",
    },
  },
  {
    id: "tb-gravity-field-potential",
    title: "Variation of Gravitational Field Strength (E) and Potential (V)",
    imageUrl: "/diagrams/textbook/physics/gravity-field-potential.webp",
    caption:
      "NEB Class 11 Physics (CDC, Ch. 7 Gravitation): Field intensity $E = -dV/dr$ falls as $1/r^2$ outside Earth while negative gravitational potential $V = -GM/r$ approaches $0$ at infinity.",
    sourceBook: "NEB Class 11 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "mechanics",
    chapterTitle: "Unit 1: Mechanics (10 Qs)",
    topicSlug: "gravity",
    topicTitle: "Gravity",
    hotspots: [
      {
        id: "e-curve",
        label: "Field E = −dV/dr",
        xPercent: 37,
        yPercent: 25,
        description:
          "Positive E curve decays inversely with r² (E = GM/r²) outside the surface.",
      },
      {
        id: "v-curve",
        label: "Potential V(r) < 0",
        xPercent: 45,
        yPercent: 68,
        description:
          "Bound gravitational system has negative potential V = −GM/r that reaches 0 at r = ∞.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-grav-1",
      type: "knowledge_check",
      prompt:
        "Which relation correctly connects gravitational field strength $E$ and gravitational potential $V$?",
      options: [
        "$E = +V \\cdot r$",
        "$E = -\\frac{dV}{dr}$",
        "$V = -\\frac{dE}{dr}$",
        "$E = \\frac{V^2}{r}$",
      ],
      correctIndex: 1,
      explanation:
        "Gravitational field strength equals the negative potential gradient ($E = -dV/dr$), pointing toward decreasing potential.",
    },
  },
  {
    id: "tb-thermo-pv-curves",
    title: "Isothermal vs Adiabatic Expansion (P–V Indicator Curves)",
    imageUrl: "/diagrams/textbook/physics/thermo-pv-curves.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 4 First Law of Thermodynamics): Starting from the same $(P_i, V_i)$, the adiabatic curve ($PV^\\gamma = \\text{const}$) drops $\\gamma$ times steeper than the isothermal curve.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "heat-and-thermodynamics",
    chapterTitle: "Unit 2: Heat and thermodynamics (7 Qs)",
    topicSlug: "first-law-of-thermodynamics",
    topicTitle: "First law of thermodynamics",
    hotspots: [
      {
        id: "iso-curve",
        label: "Isothermal Curve",
        xPercent: 64,
        yPercent: 45,
        description:
          "PV = nRT = constant; slope dP/dV = −P/V. Larger area gives greater expansion work.",
      },
      {
        id: "adi-curve",
        label: "Adiabatic Curve",
        xPercent: 58,
        yPercent: 64,
        description:
          "PV^γ = constant (Q = 0); slope = −γP/V is steeper, and gas temperature cools during expansion.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-thermo-1",
      type: "knowledge_check",
      prompt:
        "At any intersection point $(P, V)$, the ratio of adiabatic slope to isothermal slope is:",
      options: ["$1/\\gamma$", "$\\gamma$", "$\\gamma - 1$", "$\\gamma^2$"],
      correctIndex: 1,
      explanation:
        "Since $(dP/dV)_{\\text{adiabatic}} = -\\gamma P/V$ and $(dP/dV)_{\\text{isothermal}} = -P/V$, their ratio is strictly $\\gamma = C_p/C_v$.",
    },
  },
  {
    id: "tb-thermo-heat-engine",
    title: "Heat Engine Energy Flow Diagram (Source, Engine, Sink)",
    imageUrl: "/diagrams/textbook/physics/thermo-heat-engine.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 5 Second Law of Thermodynamics): Working substance absorbs $Q_1$ at $T_1$, outputs work $W = Q_1 - Q_2$, and rejects $Q_2$ to cold sink at $T_2$.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "heat-and-thermodynamics",
    chapterTitle: "Unit 2: Heat and thermodynamics (7 Qs)",
    topicSlug: "second-law-of-thermodynamics",
    topicTitle: "Second law of thermodynamics",
    hotspots: [
      {
        id: "hot-src",
        label: "Hot Reservoir (T₁)",
        xPercent: 50,
        yPercent: 14,
        description:
          "High-temperature reservoir supplying heat input Q₁ isothermally.",
      },
      {
        id: "work-out",
        label: "Net Work W = Q₁ − Q₂",
        xPercent: 78,
        yPercent: 48,
        description:
          "Mechanical work output; thermal efficiency η = W/Q₁ = 1 − Q₂/Q₁.",
      },
      {
        id: "cold-sink",
        label: "Cold Sink (T₂)",
        xPercent: 50,
        yPercent: 80,
        description:
          "Rejected waste heat Q₂; Kelvin–Planck statement forbids Q₂ = 0 for a cyclic engine.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-thermo-2",
      type: "knowledge_check",
      prompt:
        "What is the maximum Carnot efficiency of a heat engine operating between $527^\\circ\\text{C}$ and $127^\\circ\\text{C}$?",
      options: ["$25\\%$", "$50\\%$", "$75\\%$", "$76\\%$"],
      correctIndex: 1,
      explanation:
        "Convert to Kelvin: $T_1 = 800\\text{ K}$, $T_2 = 400\\text{ K}$. Then $\\eta = 1 - 400/800 = 0.50 = 50\\%$.",
    },
  },
  {
    id: "tb-optics-curved-mirrors",
    title: "Ray Diagrams for Concave & Convex Spherical Mirrors",
    imageUrl: "/diagrams/textbook/physics/optics-curved-mirrors.webp",
    caption:
      "NEB Class 11 Physics (CDC, Ch. 14 Reflection at Curved Mirror): Real inverted image formation in concave mirror vs virtual magnified (concave, inside F) and virtual diminished (convex) images.",
    sourceBook: "NEB Class 11 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "waves-and-optics",
    chapterTitle: "Unit 3: Waves and optics (8 Qs)",
    topicSlug: "acoustic-phenomena-reflection-refraction-dispersion",
    topicTitle: "Acoustic phenomena, reflection, refraction & dispersion",
    hotspots: [
      {
        id: "concave-real",
        label: "Fig 14.4(a) Real Image",
        xPercent: 26,
        yPercent: 22,
        description:
          "Object beyond F in front of concave mirror produces a real, inverted image between C and F.",
      },
      {
        id: "concave-virtual",
        label: "Fig 14.4(b) Virtual Magnified",
        xPercent: 72,
        yPercent: 22,
        description:
          "Object inside focal length F yields an erect, magnified virtual image behind the mirror (shaving mirror).",
      },
      {
        id: "convex-virtual",
        label: "Fig 14.4(c) Convex Mirror",
        xPercent: 31,
        yPercent: 70,
        description:
          "Convex mirror always produces a virtual, erect, diminished image between pole P and focus F (wide field of view).",
      },
    ],
    relatedCheck: {
      id: "kc-tb-opt-1",
      type: "knowledge_check",
      prompt:
        "Where must an object be placed in front of a concave mirror of focal length $f$ to get an erect, magnified image?",
      options: [
        "At $2f$",
        "Between $f$ and $2f$",
        "Between pole $P$ and focus $F$",
        "Beyond $2f$",
      ],
      correctIndex: 2,
      explanation:
        "As shown in Fig 14.4(b), placing an object within the focal length ($u < f$) creates a virtual, erect, enlarged image behind the concave mirror.",
    },
  },
  {
    id: "tb-electricity-wheatstone-bridge",
    title: "Balanced Wheatstone Bridge Network (Null Galvanometer)",
    imageUrl: "/diagrams/textbook/physics/electricity-wheatstone-bridge.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 14 Electrical Circuits): When bridge points b and d are equipotential ($I_g = 0$), resistance ratios balance as $P/Q = X/R$.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "current-electricity-and-magnetism",
    chapterTitle: "Unit 4: Current electricity and magnetism (9 Qs)",
    topicSlug: "electrical-circuits",
    topicTitle: "Electrical circuits",
    hotspots: [
      {
        id: "ratio-arms",
        label: "Ratio Arms P & Q",
        xPercent: 48,
        yPercent: 20,
        description: "Known fixed ratio resistors P and Q.",
      },
      {
        id: "galvo",
        label: "Null Galvanometer G",
        xPercent: 56,
        yPercent: 38,
        description:
          "Shows zero deflection when V_b = V_d, yielding P/Q = X/R regardless of battery EMF.",
      },
      {
        id: "unknown-x",
        label: "Unknown Resistor X",
        xPercent: 41,
        yPercent: 53,
        description: "Determined accurately without internal cell resistance error.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-elec-1",
      type: "knowledge_check",
      prompt:
        "In a balanced Wheatstone bridge, if the battery and the galvanometer are interchanged, the null deflection:",
      options: [
        "Shifts toward the higher resistance",
        "Remains unchanged ($I_g = 0$)",
        "Reverses direction",
        "Doubles in magnitude",
      ],
      correctIndex: 1,
      explanation:
        "Balance requires $P \\cdot R = Q \\cdot X$, which stays satisfied even after swapping the cell and galvanometer diagonals.",
    },
  },
  {
    id: "tb-magnetism-hysteresis",
    title: "Ferromagnetic Hysteresis Loop (Retentivity & Coercivity)",
    imageUrl: "/diagrams/textbook/physics/magnetism-hysteresis.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 17 Magnetic Properties): B lags behind H forming a hysteresis loop whose area measures core energy loss per cycle.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "current-electricity-and-magnetism",
    chapterTitle: "Unit 4: Current electricity and magnetism (9 Qs)",
    topicSlug: "magnetic-properties-of-materials",
    topicTitle: "Magnetic properties of materials",
    hotspots: [
      {
        id: "retentivity",
        label: "Retentivity (Br)",
        xPercent: 43,
        yPercent: 39,
        description:
          "Residual magnetization remaining when magnetizing field H is reduced back to zero.",
      },
      {
        id: "coercivity",
        label: "Coercivity (Hc)",
        xPercent: 62,
        yPercent: 54,
        description:
          "Reverse magnetizing field Hc needed to reduce residual flux density B to zero.",
      },
      {
        id: "saturation",
        label: "Magnetic Saturation",
        xPercent: 72,
        yPercent: 20,
        description:
          "All magnetic domains aligned parallel to external H field.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-mag-1",
      type: "knowledge_check",
      prompt:
        "Which magnetic property profile is ideal for making a transformer core rather than a permanent magnet?",
      options: [
        "High retentivity and high coercivity",
        "Low hysteresis loss (narrow loop) and high permeability",
        "Zero permeability and high coercivity",
        "Diamagnetic negative susceptibility",
      ],
      correctIndex: 1,
      explanation:
        "Soft iron has a narrow hysteresis loop (low coercivity & low energy loss per AC cycle) with high permeability, ideal for transformer cores.",
    },
  },
  {
    id: "tb-modern-millikan-oil-drop",
    title: "Millikan's Oil Drop Apparatus (Charge Quantization)",
    imageUrl: "/diagrams/textbook/physics/modern-millikan-oil-drop.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 20 Electrons): Charged oil droplets between parallel plates balance $qE = mg$, demonstrating discrete elementary charge $e = 1.6 \\times 10^{-19}\\text{ C}$.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "modern-physics",
    chapterTitle: "Unit 6: Modern physics (12 Qs)",
    topicSlug: "electron",
    topicTitle: "Electron",
    hotspots: [
      {
        id: "xray-ion",
        label: "X-Ray Ionizer",
        xPercent: 18,
        yPercent: 45,
        description:
          "X-rays ionize air inside the chamber so falling oil droplets pick up discrete electric charges q = ne.",
      },
      {
        id: "plates",
        label: "Charged Metal Plates",
        xPercent: 78,
        yPercent: 40,
        description:
          "Vertical electric field E = V/d suspends droplets stationary when downward gravity balances upward electric force.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-mod-1",
      type: "knowledge_check",
      prompt:
        "If an oil droplet of mass $m$ carries charge $q$ and remains stationary in a vertical electric field $E$, then $q$ equals:",
      options: ["$mgE$", "$mg / E$", "$E / mg$", "$\\frac{1}{2}mv^2 / E$"],
      correctIndex: 1,
      explanation:
        "At static equilibrium between horizontal plates (neglecting air upthrust), upward electric force $qE = mg \\implies q = mg/E$.",
    },
  },
  {
    id: "tb-modern-photoelectric-threshold",
    title: "Stopping Potential (V₀) vs Frequency (f) — Photoelectric Graph",
    imageUrl: "/diagrams/textbook/physics/modern-photoelectric-threshold.webp",
    caption:
      "NEB Class 12 Physics (CDC, Ch. 21 Photons): Linear Einstein relation $eV_0 = hf - hf_0$; universal slope equals $h/e$ independent of target metal.",
    sourceBook: "NEB Class 12 Physics Textbook (CDC)",
    mecSection: "physics",
    chapterSlug: "modern-physics",
    chapterTitle: "Unit 6: Modern physics (12 Qs)",
    topicSlug: "photon",
    topicTitle: "Photon",
    lessonSlug: "photons-and-photoelectric-effect",
    hotspots: [
      {
        id: "f0",
        label: "Threshold Frequency f₀",
        xPercent: 34,
        yPercent: 86,
        description:
          "Minimum frequency below which zero photoelectrons escape regardless of light intensity.",
      },
      {
        id: "slope",
        label: "Universal Slope = h/e",
        xPercent: 52,
        yPercent: 48,
        description:
          "Slope ΔV₀/Δf = h/e is identical for every metal; x-intercept shifts with work function Φ = hf₀.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-mod-2",
      type: "knowledge_check",
      prompt:
        "On a graph of stopping potential $V_0$ (y-axis) versus incident frequency $f$ (x-axis), the slope equals:",
      options: ["$h$", "$e/h$", "$h/e$", "$\\Phi_0 / e$"],
      correctIndex: 2,
      explanation:
        "From $eV_0 = hf - \\Phi_0$, dividing by $e$ gives $V_0 = (h/e)f - \\Phi_0/e$, whose slope is $h/e$.",
    },
  },

  // ==================== CHEMISTRY (8) ====================
  {
    id: "tb-chem-she-electrode",
    title: "Standard Hydrogen Electrode (SHE — Reference 0.00 V)",
    imageUrl: "/diagrams/textbook/chemistry/electrochem-she-cell.webp",
    caption:
      "NEB Class 12 Chemistry (CDC, Unit 5 Electrochemistry): Platinized Pt foil immersed in $1\\text{ M H}^+$ with $\\text{H}_2(g)$ at $1\\text{ bar}$ ($298\\text{ K}$) defines $E^\\circ = 0.00\\text{ V}$.",
    sourceBook: "NEB Class 12 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "physical-chemistry",
    chapterTitle: "Unit 1: Physical chemistry (17 Qs)",
    topicSlug: "electrochemistry",
    topicTitle: "Electrochemistry",
    hotspots: [
      {
        id: "h2-gas",
        label: "H₂ Gas at 1 bar",
        xPercent: 72,
        yPercent: 20,
        description:
          "Pure hydrogen gas bubbled continuously around the platinum foil.",
      },
      {
        id: "pt-foil",
        label: "Platinized Pt Foil",
        xPercent: 48,
        yPercent: 75,
        description:
          "Coated with finely divided platinum black to catalyze reversible H₂ ⇌ 2H⁺ + 2e⁻ equilibrium in 1.00 M H⁺.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-1",
      type: "knowledge_check",
      prompt:
        "What standard conditions define the $0.00\\text{ V}$ reference potential of a Standard Hydrogen Electrode (SHE)?",
      options: [
        "$0.1\\text{ M HCl}$, $2\\text{ atm }\\text{H}_2$, $273\\text{ K}$",
        "$1\\text{ M H}^+$, $1\\text{ bar }\\text{H}_2$, $298\\text{ K}$",
        "$1\\text{ M NaOH}$, $1\\text{ atm }\\text{O}_2$, $298\\text{ K}$",
        "Molten Pt at $1000\\text{ K}$",
      ],
      correctIndex: 1,
      explanation:
        "SHE uses $1\\text{ M H}^+$ (e.g. $1\\text{ M HCl}$) with $\\text{H}_2$ gas at $1\\text{ bar}$ ($\\approx 1\\text{ atm}$) at $298\\text{ K}$ ($25^\\circ\\text{C}$).",
    },
  },
  {
    id: "tb-chem-na-k-pump",
    title: "Bio-Inorganic Sodium–Potassium (Na⁺/K⁺) ATPase Active Pump",
    imageUrl: "/diagrams/textbook/chemistry/bioinorg-na-k-pump.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 11 Bioinorganic Chemistry): Hydrolysis of 1 ATP actively exports $3\\text{ Na}^+$ outside while importing $2\\text{ K}^+$ inside against electrochemical gradients.",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "inorganic-chemistry",
    chapterTitle: "Unit 2: Inorganic chemistry (10 Qs)",
    topicSlug: "bio-inorganic-chemistry",
    topicTitle: "Bio-inorganic Chemistry",
    hotspots: [
      {
        id: "na-out",
        label: "3 Na⁺ Exported",
        xPercent: 40,
        yPercent: 18,
        description:
          "Maintains higher extracellular Na⁺ concentration essential for resting membrane potential.",
      },
      {
        id: "atp-site",
        label: "ATP Hydrolysis",
        xPercent: 48,
        yPercent: 86,
        description:
          "ATP → ADP + Pi supplies energy to drive antiport conformational change (active transport).",
      },
      {
        id: "k-in",
        label: "2 K⁺ Imported",
        xPercent: 60,
        yPercent: 84,
        description: "Maintains high intracellular K⁺ required by enzymes and neurons.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-2",
      type: "knowledge_check",
      prompt:
        "Per molecule of ATP hydrolyzed by the $\\text{Na}^+/\\text{K}^+$-ATPase pump, what stoichiometry of ions crosses the plasma membrane?",
      options: [
        "$2\\text{ Na}^+$ out, $3\\text{ K}^+$ in",
        "$3\\text{ Na}^+$ out, $2\\text{ K}^+$ in",
        "$1\\text{ Na}^+$ out, $1\\text{ K}^+$ in",
        "$3\\text{ Na}^+$ in, $2\\text{ K}^+$ out",
      ],
      correctIndex: 1,
      explanation:
        "The electrogenic $\\text{Na}^+/\\text{K}^+$ pump expels $3\\text{ Na}^+$ ions outward and imports $2\\text{ K}^+$ ions inward per ATP hydrolyzed.",
    },
  },
  {
    id: "tb-chem-methane-sp3",
    title: "Tetrahedral sp³ Hybrid Orbital Structure of Methane (CH₄)",
    imageUrl: "/diagrams/textbook/chemistry/organic-methane-sp3.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 14 Hydrocarbons): Carbon undergoes $sp^3$ hybridization forming 4 equivalent C–H $\\sigma$-bonds at $109^\\circ 28'$ ($109.5^\\circ$).",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "organic-chemistry",
    chapterTitle: "Unit 3: Organic chemistry (17 Qs)",
    topicSlug: "general-organic-chemistry",
    topicTitle: "General Organic Chemistry",
    lessonSlug: "electronic-effects-and-sn1-sn2",
    hotspots: [
      {
        id: "sp3-overlap",
        label: "sp³–1s σ Overlap",
        xPercent: 25,
        yPercent: 24,
        description:
          "Axial head-on overlap between C sp³ hybrid lobe and H 1s orbital creates strong σ-bonds.",
      },
      {
        id: "tetra-angle",
        label: "Bond Angle 109°28′",
        xPercent: 78,
        yPercent: 52,
        description:
          "Tetrahedral symmetry with C–H bond length 1.10 Å and zero net dipole moment.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-3",
      type: "knowledge_check",
      prompt:
        "What are the hybridization state and H–C–H bond angle of carbon in $\\text{CH}_4$?",
      options: [
        "$sp^2$, $120^\\circ$",
        "$sp$, $180^\\circ$",
        "$sp^3$, $109.5^\\circ$",
        "$dsp^2$, $90^\\circ$",
      ],
      correctIndex: 2,
      explanation:
        "Excited carbon mixes one $2s$ and three $2p$ orbitals into four equivalent $sp^3$ lobes directed toward regular tetrahedron corners at $109^\\circ 28'$.",
    },
  },
  {
    id: "tb-chem-ethene-sp2",
    title: "Orbital Structure of Ethene (C₂H₄ — sp² & π-Bond)",
    imageUrl: "/diagrams/textbook/chemistry/organic-ethene-sp2.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 14 Hydrocarbons): Trigonal planar $sp^2$ carbon ($120^\\circ$) forms 5 $\\sigma$-bonds plus 1 sideways unhybridized $p_z$–$p_z$ $\\pi$-bond.",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "organic-chemistry",
    chapterTitle: "Unit 3: Organic chemistry (17 Qs)",
    topicSlug: "hydrocarbons",
    topicTitle: "Hydrocarbons",
    hotspots: [
      {
        id: "pi-overlap",
        label: "p–p Sideways π-Bond",
        xPercent: 72,
        yPercent: 18,
        description:
          "Lateral overlap of unhybridized p orbitals forms a reactive π-cloud above & below the plane, preventing free C=C rotation.",
      },
      {
        id: "sigma-cc",
        label: "sp²–sp² C–C σ-Bond",
        xPercent: 49,
        yPercent: 72,
        description:
          "Ethene contains total 5 σ-bonds (4 C–H + 1 C–C) and 1 π-bond.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-4",
      type: "knowledge_check",
      prompt: "How many $\\sigma$ and $\\pi$ bonds are present in one molecule of ethene ($\\text{C}_2\\text{H}_4$)?",
      options: [
        "$4\\sigma, 2\\pi$",
        "$5\\sigma, 1\\pi$",
        "$6\\sigma, 0\\pi$",
        "$3\\sigma, 2\\pi$",
      ],
      correctIndex: 1,
      explanation:
        "Ethene has four $\\text{C–H}$ $\\sigma$-bonds plus one $\\text{C–C}$ $\\sigma$-bond ($5\\sigma$) and one lateral $\\text{C=C}$ $\\pi$-bond.",
    },
  },
  {
    id: "tb-chem-benzene-orbital",
    title: "Orbital Structure & Delocalized π-Cloud of Benzene (C₆H₆)",
    imageUrl: "/diagrams/textbook/chemistry/organic-benzene-orbital.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 15 Aromatic Hydrocarbons): Planar hexagonal $sp^2$ ring ($120^\\circ$, C–C $1.39\\text{ Å}$) with 6 delocalized $p_z$ $\\pi$-electrons ($4n+2$ Hückel rule).",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "organic-chemistry",
    chapterTitle: "Unit 3: Organic chemistry (17 Qs)",
    topicSlug: "aromatic-hydrocarbons",
    topicTitle: "Aromatic Hydrocarbons",
    hotspots: [
      {
        id: "bond-len",
        label: "C–C = 1.39 Å",
        xPercent: 64,
        yPercent: 24,
        description:
          "All 6 C–C bonds have identical length 1.39 Å, intermediate between single (1.54 Å) and double (1.34 Å) bonds due to resonance.",
      },
      {
        id: "pz-ring",
        label: "Delocalized pz Ring",
        xPercent: 26,
        yPercent: 72,
        description:
          "Six perpendicular pz orbitals overlap continuously into 6 delocalized π-electrons (12 σ + 3 π overall).",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-5",
      type: "knowledge_check",
      prompt: "Every carbon–carbon bond in benzene ($\\text{C}_6\\text{H}_6$) has an equal bond length of $1.39\\text{ Å}$ because of:",
      options: [
        "$sp^3$ tetrahedral puckering",
        "Complete delocalization of $6\\,\\pi$ electrons (resonance)",
        "Hydrogen bonding between rings",
        "Cis–trans isomerism",
      ],
      correctIndex: 1,
      explanation:
        "Continuous overlap of six parallel $2p_z$ orbitals gives benzene $1.5$ C–C bond order everywhere ($1.39\\text{ Å}$).",
    },
  },
  {
    id: "tb-chem-haber-ammonia",
    title: "Haber's Process Schematic for Industrial Ammonia (NH₃)",
    imageUrl: "/diagrams/textbook/chemistry/applied-haber-ammonia.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 17 Modern Manufactures): $\\text{N}_2 : \\text{H}_2$ ($1:3$) compressed to $200\\text{–}900\\text{ atm}$ at $450\\text{–}500^\\circ\\text{C}$ over finely divided $\\text{Fe}$ with $\\text{Mo}/\\text{Al}_2\\text{O}_3$ promoter.",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "applied-chemistry",
    chapterTitle: "Unit 4: Applied chemistry (3 Qs)",
    topicSlug: "applied-chemistry-manufacturing",
    topicTitle: "Fundamentals of Applied Chemistry & Manufacturing Processes",
    hotspots: [
      {
        id: "compressor",
        label: "Compressor (200+ atm)",
        xPercent: 22,
        yPercent: 52,
        description:
          "High pressure shifts exothermic 4 mol → 2 mol equilibrium strongly toward NH₃ (Le Chatelier).",
      },
      {
        id: "cat-chamber",
        label: "Fe Catalyst (450–500°C)",
        xPercent: 33,
        yPercent: 28,
        description:
          "Finely divided Iron with Mo or Al₂O₃ + K₂O promoter speeds rate at optimum temperature.",
      },
      {
        id: "condenser",
        label: "Condenser & Recycle",
        xPercent: 72,
        yPercent: 45,
        description:
          "Liquefies NH₃ while unreacted N₂ + H₂ are recirculated to achieve high conversion.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-6",
      type: "knowledge_check",
      prompt: "In Haber's manufacture of $\\text{NH}_3$, the catalyst and promoter pair used are:",
      options: [
        "$\\text{V}_2\\text{O}_5$ catalyst with Ni promoter",
        "Finely divided $\\text{Fe}$ catalyst with $\\text{Mo}$ promoter",
        "$\\text{Pt–Rh}$ gauze catalyst",
        "Anhydrous $\\text{AlCl}_3$",
      ],
      correctIndex: 1,
      explanation:
        "Haber's process uses finely divided Iron ($\text{Fe}$) promoted by Molybdenum ($\text{Mo}$) or $\\text{Al}_2\\text{O}_3/\\text{K}_2\\text{O}$ at $450\\text{–}500^\\circ\\text{C}$ and $200\\text{ atm}$.",
    },
  },
  {
    id: "tb-chem-ostwald-nitric",
    title: "Ostwald's Process Flowsheet for Nitric Acid (HNO₃)",
    imageUrl: "/diagrams/textbook/chemistry/applied-ostwald-nitric.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 17 Modern Manufactures): Ammonia + dry air oxidize over $90\\%\\text{ Pt} + 10\\%\\text{ Rh}$ gauze at $\\sim 800^\\circ\\text{C}$, then NO oxidizes and dissolves in water to form $\\text{HNO}_3$.",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "applied-chemistry",
    chapterTitle: "Unit 4: Applied chemistry (3 Qs)",
    topicSlug: "applied-chemistry-manufacturing",
    topicTitle: "Fundamentals of Applied Chemistry & Manufacturing Processes",
    hotspots: [
      {
        id: "converter",
        label: "Pt–Rh Catalyst Gauze",
        xPercent: 18,
        yPercent: 52,
        description: "4NH₃ + 5O₂ → 4NO + 6H₂O catalyzed by 90% Pt + 10% Rh.",
      },
      {
        id: "ox-chamber",
        label: "Oxidation Chamber",
        xPercent: 50,
        yPercent: 48,
        description: "2NO + O₂ → 2NO₂ (brown gas) upon cooling.",
      },
      {
        id: "abs-tower",
        label: "Absorption Tower",
        xPercent: 72,
        yPercent: 42,
        description: "4NO₂ + 2H₂O + O₂ → 4HNO₃ absorbed over acid-proof quartz/flint.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-7",
      type: "knowledge_check",
      prompt: "Which catalytic metal gauze converts $\\text{NH}_3$ into $\\text{NO}$ in Ostwald's manufacture of $\\text{HNO}_3$?",
      options: [
        "Vanadium pentoxide ($\\text{V}_2\\text{O}_5$)",
        "Platinum–Rhodium ($90\\%\\text{ Pt} + 10\\%\\text{ Rh}$)",
        "Nickel sponge",
        "Copper oxide",
      ],
      correctIndex: 1,
      explanation:
        "Ostwald's converter uses a glowing $90\\%\\text{ Pt} + 10\\%\\text{ Rh}$ gauze at $750\\text{–}800^\\circ\\text{C}$ ($1073\\text{ K}$) for selective catalytic oxidation of $\\text{NH}_3$.",
    },
  },
  {
    id: "tb-chem-contact-h2so4",
    title: "Contact Process Flowsheet for Sulphuric Acid (H₂SO₄)",
    imageUrl: "/diagrams/textbook/chemistry/applied-contact-h2so4.webp",
    caption:
      "NEB Class 11 Chemistry (CDC, Unit 17 Modern Manufactures): $\\text{SO}_2$ is purified/dried, catalytically oxidized over $\\text{V}_2\\text{O}_5$ at $450^\\circ\\text{C}$, and absorbed in $98\\%\\text{ H}_2\\text{SO}_4$ to form oleum ($\\text{H}_2\\text{S}_2\\text{O}_7$).",
    sourceBook: "NEB Class 11 Chemistry Textbook (CDC)",
    mecSection: "chemistry",
    chapterSlug: "applied-chemistry",
    chapterTitle: "Unit 4: Applied chemistry (3 Qs)",
    topicSlug: "applied-chemistry-manufacturing",
    topicTitle: "Fundamentals of Applied Chemistry & Manufacturing Processes",
    hotspots: [
      {
        id: "purifier",
        label: "Arsenic Purifier & Test Box",
        xPercent: 52,
        yPercent: 40,
        description: "Removes dust, moisture and As₂O₃ catalyst poison before contact chamber.",
      },
      {
        id: "contact",
        label: "Contact Chamber (V₂O₅)",
        xPercent: 32,
        yPercent: 72,
        description: "2SO₂ + O₂ ⇌ 2SO₃ over V₂O₅ catalyst at 450°C, ~2 atm.",
      },
      {
        id: "oleum",
        label: "Absorption → Oleum",
        xPercent: 62,
        yPercent: 72,
        description: "SO₃ + H₂SO₄ → H₂S₂O₇ (oleum), then diluted cleanly with water (direct water yields acid mist).",
      },
    ],
    relatedCheck: {
      id: "kc-tb-chem-8",
      type: "knowledge_check",
      prompt: "In the Contact process, why is $\\text{SO}_3$ absorbed into concentrated $\\text{H}_2\\text{SO}_4$ instead of pure water?",
      options: [
        "$\\text{SO}_3$ does not react with water",
        "Direct dissolution in water forms dense sulphuric acid fog/mist hard to condense",
        "Water poisons $\\text{V}_2\\text{O}_5$ inside the burner",
        "Pure water forms $\\text{H}_2\\text{S}$ instead",
      ],
      correctIndex: 1,
      explanation:
        "Dissolving $\\text{SO}_3$ directly in water is violently exothermic and creates a stable corrosive mist, whereas absorption in $98\\%\\text{ H}_2\\text{SO}_4$ gives oleum ($\\text{H}_2\\text{S}_2\\text{O}_7$).",
    },
  },

  // ==================== BOTANY (7) ====================
  {
    id: "tb-bot-marchantia-thallus",
    title: "Marchantia Thallus Structure (Male vs Female Gametophytes)",
    imageUrl: "/diagrams/textbook/botany/bryophyte-marchantia-thallus.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 2 Bryophyta): Dioecious dorsoventral gametophytes bearing cup-shaped gemmae cups, unicellular rhizoids, and stalked antheridiophore (disc) vs archegoniophore (star rays).",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-biodiversity",
    chapterTitle: "Botany 2: Biodiversity (9 Qs)",
    topicSlug: "bryophytes-pteridophytes-gymnosperms",
    topicTitle: "Bryophytes, Pteridophytes & Gymnosperms",
    lessonSlug: "bryophytes-pteridophytes-and-gymnosperms",
    hotspots: [
      {
        id: "arch",
        label: "Archegoniophore (Female)",
        xPercent: 40,
        yPercent: 18,
        description: "Umbrella-like female receptacle with hanging finger-like rays bearing archegonia.",
      },
      {
        id: "gemma",
        label: "Gemma Cup",
        xPercent: 39,
        yPercent: 36,
        description: "Produces green multicellular asexual gemmae on dorsal midrib.",
      },
      {
        id: "anth",
        label: "Antheridiophore (Male)",
        xPercent: 44,
        yPercent: 48,
        description: "Stalked 8-lobed convex disc carrying sunken antheridia (note: image b shows female, a shows male).",
      },
      {
        id: "rhizoids",
        label: "Unicellular Rhizoids",
        xPercent: 45,
        yPercent: 86,
        description: "Smooth-walled and tuberculate unicellular rhizoids anchor and absorb water.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-1",
      type: "knowledge_check",
      prompt: "Asexual reproduction by green 8-shaped multicellular bodies inside dorsal cups occurs in:",
      options: ["Funaria", "Marchantia", "Dryopteris", "Spirogyra"],
      correctIndex: 1,
      explanation:
        "*Marchantia* (a dioecious liverwort) bears dorsal crescent/cup-shaped gemma cups containing notched green multicellular gemmae.",
    },
  },
  {
    id: "tb-bot-dryopteris-fern",
    title: "Sporophyte Morphology of Dryopteris (Wood Fern)",
    imageUrl: "/diagrams/textbook/botany/pteridophyte-dryopteris.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 2 Pteridophyta): Diploid sporophyte with underground rhizome covered in ramenta, adventitious roots, pinnately compound frond, and circinate vernation in young leaves.",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-biodiversity",
    chapterTitle: "Botany 2: Biodiversity (9 Qs)",
    topicSlug: "bryophytes-pteridophytes-gymnosperms",
    topicTitle: "Bryophytes, Pteridophytes & Gymnosperms",
    lessonSlug: "bryophytes-pteridophytes-and-gymnosperms",
    hotspots: [
      {
        id: "frond",
        label: "Pinnate Leaf Frond",
        xPercent: 45,
        yPercent: 25,
        description: "Compound photosynthetic leaf (megaphyll) divided into pinnae and pinnules along a rachis.",
      },
      {
        id: "circinate",
        label: "Circinate Vernation",
        xPercent: 60,
        yPercent: 72,
        description: "Young leaves coiled watch-spring style (circinate ptyxis) to protect the delicate apex.",
      },
      {
        id: "rhizome",
        label: "Underground Rhizome",
        xPercent: 24,
        yPercent: 84,
        description: "Perennial horizontal stem covered with brown protective scales called ramenta.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-2",
      type: "knowledge_check",
      prompt: "In *Dryopteris*, the protective brown scales covering the rhizome and young petiole are called:",
      options: ["Indusium", "Ramenta", "Annulus", "Rhizoids"],
      correctIndex: 1,
      explanation:
        "Ramenta are protective brown multicellular scales covering the underground rhizome and young leaf bases in ferns (*Dryopteris*); indusium covers sori.",
    },
  },
  {
    id: "tb-bot-bacterial-cell",
    title: "Ultrastructure of a Typical Prokaryotic Bacterial Cell",
    imageUrl: "/diagrams/textbook/botany/monera-bacterial-cell.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 3 Monera): Lacks nuclear envelope and membrane-bound organelles; features peptidoglycan cell wall, respiratory mesosome, 70S ribosomes, naked circular nucleoid, plasmid, and pili.",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-biodiversity",
    chapterTitle: "Botany 2: Biodiversity (9 Qs)",
    topicSlug: "classification-monera-virus",
    topicTitle: "Classification, Monera & Virus",
    lessonSlug: "five-kingdom-classification-monera-and-viruses",
    hotspots: [
      {
        id: "mesosome",
        label: "Mesosome",
        xPercent: 68,
        yPercent: 26,
        description:
          "Plasma membrane infolding assisting aerobic respiration, DNA replication, and septum formation.",
      },
      {
        id: "nucleoid",
        label: "Naked Nucleoid DNA",
        xPercent: 32,
        yPercent: 72,
        description:
          "Single circular double-stranded DNA without histone proteins or nuclear membrane.",
      },
      {
        id: "plasmid",
        label: "Extrachromosomal Plasmid",
        xPercent: 69,
        yPercent: 52,
        description:
          "Small self-replicating circular DNA conferring antibiotic resistance (R-factor) & fertility.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-3",
      type: "knowledge_check",
      prompt: "Which structure in bacteria performs respiratory enzyme functions analogous to eukaryotic mitochondria?",
      options: ["Plasmid", "Mesosome", "70S ribosome", "Pili"],
      correctIndex: 1,
      explanation:
        "Mesosomes are plasma membrane infoldings containing respiratory enzymes analogous to mitochondrial cristae.",
    },
  },
  {
    id: "tb-bot-virus-phage-influenza",
    title: "Bacteriophage (DNA) vs Enveloped Influenza Virus (RNA)",
    imageUrl: "/diagrams/textbook/botany/virus-phage-influenza.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 3 Virus): Tadpole-shaped T-even bacteriophage with dsDNA head + contractile tail sheath vs spherical Influenza virus with segmented RNA inside helical capsid & lipid envelope.",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-biodiversity",
    chapterTitle: "Botany 2: Biodiversity (9 Qs)",
    topicSlug: "classification-monera-virus",
    topicTitle: "Classification, Monera & Virus",
    lessonSlug: "five-kingdom-classification-monera-and-viruses",
    hotspots: [
      {
        id: "phage-head",
        label: "Phage Head (dsDNA)",
        xPercent: 28,
        yPercent: 18,
        description:
          "Icosahedral protein capsid housing linear double-stranded DNA genome.",
      },
      {
        id: "tail-sheath",
        label: "Contractile Tail & Pins",
        xPercent: 16,
        yPercent: 60,
        description:
          "Tail fibers attach to bacterial receptors while lysozyme bores cell wall for DNA injection.",
      },
      {
        id: "env-virus",
        label: "Influenza Lipid Envelope",
        xPercent: 64,
        yPercent: 32,
        description:
          "Animal RNA virus wrapped in host-derived phospholipid bilayer studded with glycoprotein spikes.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-4",
      type: "knowledge_check",
      prompt: "Which combination correctly describes the chemical core and coat of a typical virus?",
      options: [
        "Both DNA and RNA enclosed in cellulose",
        "Protein capsid surrounding either DNA OR RNA",
        "Lipid core wrapped in peptidoglycan",
        "Nucleoid with 70S ribosomes",
      ],
      correctIndex: 1,
      explanation:
        "Viruses are nucleoproteins whose core holds either DNA OR RNA (never both simultaneously) enclosed inside a protein capsid made of capsomeres.",
    },
  },
  {
    id: "tb-bot-stomata",
    title: "Stomatal Guard Cells: Dicot (Kidney) vs Monocot (Dumbbell)",
    imageUrl: "/diagrams/textbook/botany/physiology-stomata.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 2 Water Relation): Inner thicker elastic wall pulls open pore during K⁺/water influx; kidney-shaped guard cells in dicots vs dumbbell-shaped in grasses/monocots.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-plant-physiology",
    chapterTitle: "Botany 7: Plant Physiology (6 Qs)",
    topicSlug: "water-relations-transpiration",
    topicTitle: "Water Relations & Transpiration",
    lessonSlug: "plant-water-relations-osmosis-and-transpiration",
    hotspots: [
      {
        id: "dicot-open",
        label: "Dicot Kidney Guard Cells",
        xPercent: 25,
        yPercent: 22,
        description:
          "Bean/kidney-shaped guard cells containing chloroplasts; thicker inner wall bends outward when turgid.",
      },
      {
        id: "monocot-open",
        label: "Monocot Dumbbell Guard Cells",
        xPercent: 26,
        yPercent: 72,
        description:
          "Characteristic dumbbell shape in Poaceae (grasses, wheat, maize) flanked by subsidiary cells.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-5",
      type: "knowledge_check",
      prompt: "Stomatal opening occurs when guard cells become:",
      options: [
        "Flaccid via K⁺ efflux",
        "Turgid via active K⁺ influx followed by endosmosis",
        "Plasmolyzed by abscisic acid",
        "Devoid of chloroplasts",
      ],
      correctIndex: 1,
      explanation:
        "According to Levitt's active K⁺-ion pump theory, light stimulates K⁺/malate accumulation inside guard cells, lowering water potential and drawing water in to open the pore.",
    },
  },
  {
    id: "tb-bot-dna-watson-crick",
    title: "Watson & Crick B-DNA Double Helix Dimensions",
    imageUrl: "/diagrams/textbook/botany/genetics-dna-watson-crick.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 3 Genetics): Antiparallel $5'\\to 3'$ sugar–phosphate strands paired via $A=T$ ($2$ H-bonds) and $G\\equiv C$ ($3$ H-bonds), pitch $3.4\\text{ nm}$ ($10\\text{ bp}$), step $0.34\\text{ nm}$, width $2\\text{ nm}$.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-genetics",
    chapterTitle: "Botany 5: Genetics (6 Qs)",
    topicSlug: "molecular-genetics-central-dogma",
    topicTitle: "Genetic Material, Replication & Genetic Code",
    lessonSlug: "dna-structure-replication-and-genetic-code",
    hotspots: [
      {
        id: "backbone",
        label: "Antiparallel Strands",
        xPercent: 18,
        yPercent: 30,
        description: "One strand runs 5'→3' and its complementary partner runs 3'→5'.",
      },
      {
        id: "pitch",
        label: "Helical Pitch = 3.4 nm",
        xPercent: 86,
        yPercent: 34,
        description:
          "One complete right-handed B-DNA turn spans 3.4 nm (34 Å) containing 10 base pairs (0.34 nm apart).",
      },
      {
        id: "width",
        label: "Uniform Diameter = 2 nm",
        xPercent: 72,
        yPercent: 93,
        description:
          "Purine–pyrimidine pairing (A=T, G≡C) preserves uniform 2 nm (20 Å) helix diameter.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-6",
      type: "knowledge_check",
      prompt: "In standard Watson–Crick B-DNA, the pitch (length of one complete helical turn) and base-pair count per turn are:",
      options: [
        "$2.0\\text{ nm}$ and $12\\text{ bp}$",
        "$3.4\\text{ nm}$ and $10\\text{ bp}$",
        "$0.34\\text{ nm}$ and $10\\text{ bp}$",
        "$3.4\\text{ nm}$ and $20\\text{ bp}$",
      ],
      correctIndex: 1,
      explanation:
        "B-DNA completes one full right-handed turn every $3.4\\text{ nm}$ ($34\\text{ Å}$) with $10\\text{ base pairs}$ spaced $0.34\\text{ nm}$ apart.",
    },
  },
  {
    id: "tb-bot-dna-replication",
    title: "Semi-Conservative DNA Replication Fork (Leading & Okazaki Strands)",
    imageUrl: "/diagrams/textbook/botany/genetics-dna-replication.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 3 Genetics): Helicase unwinds template strands; DNA polymerase III synthesizes leading strand continuously ($5'\\to 3'$) and lagging strand discontinuously as Okazaki fragments.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "botany",
    chapterSlug: "botany-genetics",
    chapterTitle: "Botany 5: Genetics (6 Qs)",
    topicSlug: "molecular-genetics-central-dogma",
    topicTitle: "Genetic Material, Replication & Genetic Code",
    lessonSlug: "dna-structure-replication-and-genetic-code",
    hotspots: [
      {
        id: "helicase",
        label: "DNA Helicase",
        xPercent: 52,
        yPercent: 48,
        description: "Breaks hydrogen bonds between complementary bases to unzip the replication fork.",
      },
      {
        id: "leading",
        label: "Leading Strand (Continuous)",
        xPercent: 72,
        yPercent: 25,
        description: "Synthesized continuously in 5'→3' direction toward the moving fork.",
      },
      {
        id: "lagging",
        label: "Okazaki Lagging Strand",
        xPercent: 52,
        yPercent: 60,
        description: "Synthesized 5'→3' away from the fork as short Okazaki fragments joined by DNA ligase.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-bot-7",
      type: "knowledge_check",
      prompt: "Short Okazaki fragments formed along the lagging DNA strand are covalently sealed together by:",
      options: ["DNA helicase", "RNA primase", "DNA ligase", "Topoisomerase"],
      correctIndex: 2,
      explanation:
        "After RNA primers are removed and replaced by DNA polymerase I, DNA ligase seals the remaining phosphodiester nicks.",
    },
  },

  // ==================== ZOOLOGY (7) ====================
  {
    id: "tb-zoo-plasmodium-cycle",
    title: "Sexual Sporogony Cycle of Plasmodium vivax in Mosquito",
    imageUrl: "/diagrams/textbook/zoology/plasmodium-sexual-cycle.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 8 Plasmodium vivax): Gametocytes transform in mosquito midgut via exflagellation into motile ookinete, form oocyst on stomach wall, and release infective sporozoites into salivary glands.",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-selected-animals",
    chapterTitle: "Zoology 4: Study of Selected Animals (6 Qs)",
    topicSlug: "plasmodium-malaria",
    topicTitle: "Plasmodium (Malaria Parasite)",
    lessonSlug: "plasmodium-life-cycle-and-malaria",
    hotspots: [
      {
        id: "exflag",
        label: "Exflagellation",
        xPercent: 58,
        yPercent: 52,
        description: "Microgametocyte forms 6–8 haploid motile microgametes inside mosquito stomach.",
      },
      {
        id: "ookinete",
        label: "Ookinete → Oocyst",
        xPercent: 56,
        yPercent: 18,
        description: "Motile vermiform zygote (ookinete) penetrates stomach wall and encysts as oocyst.",
      },
      {
        id: "sporozoite",
        label: "Sporozoites in Salivary Gland",
        xPercent: 25,
        yPercent: 60,
        description: "Infective spindle-shaped sporozoites migrate to salivary glands ready to infect humans.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-1",
      type: "knowledge_check",
      prompt: "Which stage of *Plasmodium vivax* penetrates the stomach wall of a female *Anopheles* mosquito to encyst as an oocyst?",
      options: ["Signet ring", "Ookinete", "Cryptozoite", "Schizont"],
      correctIndex: 1,
      explanation:
        "The fertilized diploid zygote elongates into the motile vermicule (ookinete), bores through the midgut wall, and becomes a spherical oocyst.",
    },
  },
  {
    id: "tb-zoo-earthworm-gut",
    title: "Segmental Alimentary Canal of Pheretima posthuma",
    imageUrl: "/diagrams/textbook/zoology/earthworm-alimentary-canal.webp",
    caption:
      "NEB Class 11 Biology (CDC, Unit 8 Earthworm): Segment-mapped digestive tract featuring buccal chamber (1–3), pharynx (3–4), muscular gizzard (8–9), stomach (9–14), calciferous glands, intestinal caeca (26), and typhlosole (27–last 25).",
    sourceBook: "NEB Class 11 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-selected-animals",
    chapterTitle: "Zoology 4: Study of Selected Animals (6 Qs)",
    topicSlug: "earthworm-pheretima",
    topicTitle: "Earthworm (Pheretima)",
    lessonSlug: "earthworm-pheretima-anatomy",
    hotspots: [
      {
        id: "gizzard",
        label: "Gizzard (Segments 8–9)",
        xPercent: 52,
        yPercent: 24,
        description: "Thick-walled muscular organ lined by cuticle that grinds swallowed soil & humus.",
      },
      {
        id: "caecum",
        label: "Intestinal Caecum (Seg 26)",
        xPercent: 56,
        yPercent: 60,
        description: "Pair of conical digestive outgrowths starting in segment 26 secreting amylase.",
      },
      {
        id: "typhlosole",
        label: "Typhlosole (From Seg 27)",
        xPercent: 52,
        yPercent: 74,
        description: "Dorsal internal fold from segment 27 onward maximizing nutrient absorption area.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-2",
      type: "knowledge_check",
      prompt: "In *Pheretima posthuma*, the muscular gizzard used to grind food lies in segment(s):",
      options: ["3–4", "8–9", "14–16", "26"],
      correctIndex: 1,
      explanation:
        "The thick circular-muscle gizzard occupies segments 8–9; calciferous stomach spans 9–14, intestinal caeca arise at 26, and typhlosole runs from 27.",
    },
  },
  {
    id: "tb-zoo-heart-external",
    title: "External Anatomy & Coronary Supply of Human Heart",
    imageUrl: "/diagrams/textbook/zoology/circulatory-heart-external.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 8.3 Circulatory System): Four-chambered myogenic heart showing venae cavae, pulmonary trunk, aortic arch, ligamentum arteriosum, and coronary vessels in sulci.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Zoology 5: Human Biology and Physiology (15 Qs)",
    topicSlug: "circulatory-system",
    topicTitle: "Circulatory System",
    lessonSlug: "human-heart-cardiac-cycle-and-ecg",
    hotspots: [
      {
        id: "aorta",
        label: "Arch of Aorta & Ligamentum",
        xPercent: 65,
        yPercent: 25,
        description:
          "Systemic aorta arches from left ventricle; ligamentum arteriosum is embryonic ductus arteriosus remnant.",
      },
      {
        id: "coronary",
        label: "Left & Right Coronary Arteries",
        xPercent: 66,
        yPercent: 56,
        description:
          "First branches from ascending aorta supplying oxygenated blood to myocardium.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-3",
      type: "knowledge_check",
      prompt: "Which structure connects the pulmonary trunk and aortic arch in adults as a fibrous remnant of embryonic ductus arteriosus?",
      options: [
        "Fossa ovalis",
        "Ligamentum arteriosum",
        "Chordae tendineae",
        "Bundle of His",
      ],
      correctIndex: 1,
      explanation:
        "After birth, the fetal ductus arteriosus closes into a solid fibrous cord called the ligamentum arteriosum.",
    },
  },
  {
    id: "tb-zoo-nephron-glomerulus",
    title: "Structure of Nephron, Malpighian Body & Podocyte Filtration Slits",
    imageUrl: "/diagrams/textbook/zoology/excretory-nephron-glomerulus.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 8.4 Excretory System): Renal corpuscle (wider afferent, narrower efferent arteriole creating hydrostatic ultrafiltration pressure), PCT microvilli, Henle loop & collecting duct.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Zoology 5: Human Biology and Physiology (15 Qs)",
    topicSlug: "excretory-system",
    topicTitle: "Excretory System",
    lessonSlug: "human-excretory-system-and-nephron",
    hotspots: [
      {
        id: "glomerulus",
        label: "Afferent vs Efferent Arteriole",
        xPercent: 64,
        yPercent: 14,
        description:
          "Narrower efferent arteriole builds ~60 mmHg glomerular capillary hydrostatic pressure for ultrafiltration.",
      },
      {
        id: "podocytes",
        label: "Podocytes (Visceral Layer)",
        xPercent: 56,
        yPercent: 22,
        description:
          "Specialized epithelial cells wrapping capillaries with slit pores that block plasma proteins.",
      },
      {
        id: "henle",
        label: "Loop of Henle & Vasa Recta",
        xPercent: 41,
        yPercent: 78,
        description:
          "Medullary countercurrent multiplier concentrates urine via NaCl/urea medullary osmotic gradient.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-4",
      type: "knowledge_check",
      prompt: "Glomerular ultrafiltration pressure is maintained high primarily because:",
      options: [
        "Efferent arteriole is wider than afferent arteriole",
        "Afferent arteriole has larger diameter than efferent arteriole",
        "Podocytes actively pump urea into Bowman's capsule",
        "Loop of Henle contracts rhythmically",
      ],
      correctIndex: 1,
      explanation:
        "High blood inflow through the wider afferent arteriole facing resistance from the narrower efferent arteriole drives pressure ultrafiltration.",
    },
  },
  {
    id: "tb-zoo-brain-spinal-ts",
    title: "Coronal Brain vs Spinal Cord T.S. (Grey & White Matter Layout)",
    imageUrl: "/diagrams/textbook/zoology/nervous-brain-spinal-ts.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 8.5 Nervous System): Notice inverted organization — cerebrum has outer grey cortex / inner white medulla, whereas spinal cord has central butterfly-shaped grey matter surrounded by outer white funiculi.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Zoology 5: Human Biology and Physiology (15 Qs)",
    topicSlug: "nervous-system",
    topicTitle: "Nervous System",
    lessonSlug: "human-nervous-system-impulse-and-brain",
    hotspots: [
      {
        id: "brain-gm",
        label: "Cerebral Cortex (Outer Grey)",
        xPercent: 27,
        yPercent: 42,
        description: "Outer neuronal soma shell; white myelinated tracts lie inside.",
      },
      {
        id: "spinal-gm",
        label: "Spinal H-Shaped Grey Matter",
        xPercent: 68,
        yPercent: 52,
        description:
          "Inner butterfly grey matter with sensory dorsal horn and motor ventral horn around central canal.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-5",
      type: "knowledge_check",
      prompt: "How does the distribution of grey matter and white matter differ between human cerebrum and spinal cord?",
      options: [
        "Both have outer grey matter and inner white matter",
        "Cerebrum has outer grey/inner white; spinal cord has inner H-shaped grey/outer white",
        "Spinal cord contains zero white matter",
        "Cerebrum contains only motor neurons",
      ],
      correctIndex: 1,
      explanation:
        "Cerebral cortex and cerebellar cortex place grey matter outside and white matter inside, whereas the spinal cord and medulla oblongata reverse this arrangement.",
    },
  },
  {
    id: "tb-zoo-eye-internal",
    title: "Sagittal Section & Three Tunics of the Human Eyeball",
    imageUrl: "/diagrams/textbook/zoology/sense-eye-internal.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 8.6 Sense Organs): Outer fibrous tunic (sclera + transparent avascular cornea), middle vascular uvea (choroid, ciliary body, iris), and inner neural retina with fovea centralis & blind spot.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Zoology 5: Human Biology and Physiology (15 Qs)",
    topicSlug: "sense-organs",
    topicTitle: "Sense Organs (Eye & Ear)",
    lessonSlug: "human-sense-organs-eye-and-ear",
    hotspots: [
      {
        id: "cornea",
        label: "Cornea & Canal of Schlemm",
        xPercent: 12,
        yPercent: 50,
        description:
          "Avascular front refractive window; aqueous humour drains via canal of Schlemm.",
      },
      {
        id: "retina",
        label: "Macula Lutea / Fovea",
        xPercent: 40,
        yPercent: 45,
        description:
          "Cone-only fovea centralis provides sharpest photopic colour vision; optic nerve exit lacks photoreceptors (blind spot).",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-6",
      type: "knowledge_check",
      prompt: "Which region of the human retina contains ONLY cone cells and provides maximum visual acuity?",
      options: ["Blind spot", "Fovea centralis", "Ora serrata", "Canal of Schlemm"],
      correctIndex: 1,
      explanation:
        "Fovea centralis (center of macula lutea) lacks rods and blood vessels, packing dense cones for sharpest daylight resolution.",
    },
  },
  {
    id: "tb-zoo-ear-anatomy",
    title: "Human Ear & Membranous Labyrinth (Hearing & Equilibrium)",
    imageUrl: "/diagrams/textbook/zoology/sense-ear-anatomy.webp",
    caption:
      "NEB Class 12 Biology (CDC, Unit 8.6 Sense Organs): Ear ossicles (malleus–incus–stapes) amplify vibrations ~20× onto oval window; cochlea (Organ of Corti) mediates hearing while vestibule & semicircular canals control static/dynamic balance.",
    sourceBook: "NEB Class 12 Biology Textbook (CDC)",
    mecSection: "zoology",
    chapterSlug: "zoology-human-physiology",
    chapterTitle: "Zoology 5: Human Biology and Physiology (15 Qs)",
    topicSlug: "sense-organs",
    topicTitle: "Sense Organs (Eye & Ear)",
    lessonSlug: "human-sense-organs-eye-and-ear",
    hotspots: [
      {
        id: "ossicles",
        label: "Malleus, Incus & Stapes",
        xPercent: 72,
        yPercent: 25,
        description:
          "Middle ear ossicle chain boosts sound intensity ~20× onto oval window; Eustachian tube equalizes air pressure.",
      },
      {
        id: "labyrinth",
        label: "Semicircular Canals & Cochlea",
        xPercent: 24,
        yPercent: 48,
        description:
          "Cristae ampullares detect rotational balance; Organ of Corti inside scala media transduces hearing.",
      },
    ],
    relatedCheck: {
      id: "kc-tb-zoo-7",
      type: "knowledge_check",
      prompt: "Which sensory receptor in the human inner ear is responsible for rotational (dynamic) equilibrium?",
      options: [
        "Organ of Corti",
        "Crista ampullaris in semicircular canals",
        "Reissner's membrane",
        "Tympanic membrane",
      ],
      correctIndex: 1,
      explanation:
        "Semicircular canal ampullae contain cristae for dynamic rotational equilibrium, whereas utricle/saccule maculae sense linear gravity/static balance.",
    },
  },
];
