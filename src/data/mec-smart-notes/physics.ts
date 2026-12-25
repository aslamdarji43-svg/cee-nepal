import type { ChapterSmartNoteSeed } from "./types";

export const PHYSICS_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "mechanics",
    title: "Mechanics — Visual Notes & Formula Sheet",
    summaryIntro:
      "Master dimensional analysis, vectors, projectile & linear motion, Newton's laws, rotational inertia, fluid viscosity/Bernoulli, SHM, gravitation, and elasticity.",
    learningObjectives: [
      "Derive SI units & dimensions cleanly and check equation homogeneity.",
      "Apply kinematic graphs, projectile formulas, and work-energy conservation to MEC numericals.",
      "Compare viscosity (Stokes/Poiseuille), Bernoulli's equation, SHM restoring dynamics, and orbital gravitation.",
    ],
    importanceNote:
      "High-weightage Physics chapter carrying 10 out of 50 Physics questions (5% of total MECEE-BL).",
    estimatedReadingMinutes: 18,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Same dimensions: Work = Torque = Energy ($ML^2T^{-2}$); Impulse = Momentum ($MLT^{-1}$); Stress = Pressure = Young's Modulus ($ML^{-1}T^{-2}$).",
        "At projectile apex: $v_y = 0$, $v = u\\cos\\theta$, $K_{\\text{top}} = K_0\\cos^2\\theta$; equal range $R$ for $\\theta$ and $(90^\\circ - \\theta)$.",
        "SHM: $a = -\\omega^2 x$, $T = 2\\pi\\sqrt{L/g}$ (pendulum), $T = 2\\pi\\sqrt{m/k}$ (spring); cut spring of $n$ parts multiplies $k$ by $n$.",
        "Escape velocity $v_e = \\sqrt{2gR} = \\sqrt{2}\\,v_o$ (11.2 km/s on Earth); $g$ decreases both above and below Earth's surface.",
      ],
      mustKnowFormulas: [
        { title: "Projectile Range", latex: "$$R = \\frac{u^2 \\sin 2\\theta}{g}$$", unit: "m" },
        { title: "Uniform Rod Inertia (Centre)", latex: "$$I = \\frac{1}{12}ML^2$$", unit: "kg·m²" },
        { title: "Terminal Velocity (Stokes)", latex: "$$v_t = \\frac{2r^2(\\rho - \\sigma)g}{9\\eta}$$", unit: "m/s" },
        { title: "Bernoulli's Principle", latex: "$$P + \\frac{1}{2}\\rho v^2 + \\rho g h = \\text{const}$$", unit: "Pa" },
      ],
      mnemonics: [
        {
          title: "Dimensionally Equivalent Pairs",
          hook: "WORK-TORQ & IMP-MOM & PRES-STRESS-MOD",
          meaning: "Work/Torque ($ML^2T^{-2}$), Impulse/Momentum ($MLT^{-1}$), Pressure/Stress/Elastic Modulus ($ML^{-1}T^{-2}$).",
        },
      ],
      quickTable: {
        title: "Rotational vs Linear Analogues",
        headers: ["Linear Quantity", "Rotational Analogue", "Formula Relation"],
        rows: [
          ["Mass $m$", "Moment of Inertia $I$", "$I = Mk^2$"],
          ["Force $F$", "Torque $\\tau$", "$\\tau = I\\alpha$"],
          ["Momentum $p = mv$", "Angular Momentum $L$", "$L = I\\omega$"],
          ["Kinetic Energy $\\frac{1}{2}mv^2$", "Rotational KE", "$K = \\frac{1}{2}I\\omega^2$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Physical Quantities and Kinematics",
        sectionType: "visual",
        subtitle: "Dimensions, vectors, motion graphs & projectile motion",
        shortSummary: "Core units, vector cross/dot products, and 2D projectile geometry.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "bullet_card",
            title: "Precision, Dimensions & Vector Algebra",
            keyTerm: "Mechanics Core",
            bullets: [
              "**Significant Figures:** Leading zeros never count; trailing zeros after a decimal point count ($0.0250$ has 3 SF).",
              "**Vector Dot Product:** $\\vec{A}\\cdot\\vec{B} = AB\\cos\\theta$ (scalar; zero when $\\theta = 90^\\circ$, e.g., $W = \\vec{F}\\cdot\\vec{s}$).",
              "**Vector Cross Product:** $|\\vec{A}\\times\\vec{B}| = AB\\sin\\theta$ (area of parallelogram; twice area of triangle).",
              "**Motion Graphs:** Slope of $x$-$t$ = velocity; slope of $v$-$t$ = acceleration; area under $v$-$t$ = displacement.",
            ],
          },
          {
            type: "diagram",
            title: "Projectile Motion Geometry",
            diagramKey: "projectile_motion",
            caption: "Horizontal velocity remains u cosθ while vertical velocity reverses under gravity g.",
          },
          {
            type: "chart",
            title: "Velocity vs Time During Uniform Acceleration (u = 0, a = 4 m/s²)",
            chartType: "line",
            xKey: "t",
            xLabel: "Time (s)",
            yLabel: "Velocity (m/s)",
            series: [{ key: "v", label: "v(t) = 4t", color: "#1D4ED8" }],
            data: [
              { t: 0, v: 0 },
              { t: 1, v: 4 },
              { t: 2, v: 8 },
              { t: 3, v: 12 },
              { t: 4, v: 16 },
            ],
            caption: "Linear slope = acceleration (4 m/s²); triangle area = 0.5 × 4 × 16 = 32 m displacement.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Projectile Range Equality",
            problemStatement:
              "A ball is thrown at speed $u = 20\\text{ m/s}$ at $\\theta = 30^\\circ$. Find its maximum height and another launch angle giving the same horizontal range ($g = 10\\text{ m/s}^2$).",
            steps: [
              "Apply $H = \\frac{u^2 \\sin^2\\theta}{2g} = \\frac{20^2 \\times (0.5)^2}{2 \\times 10} = \\frac{400 \\times 0.25}{20} = 5\\text{ m}$.",
              "For identical range $R$, use the complementary angle $90^\\circ - \\theta = 90^\\circ - 30^\\circ = 60^\\circ$.",
            ],
            finalAnswer: "$H = 5\\text{ m}$, complementary angle = $60^\\circ$.",
          },
        ],
      },
      {
        topicTitle: "Dynamics and Rotational Dynamics",
        sectionType: "numerical",
        subtitle: "Newton's laws, collisions, friction & uniform rod inertia",
        shortSummary: "Force, impulse, collisions, friction angles, and rotational dynamics.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "formula_card",
            title: "Uniform Thin Rod Moment of Inertia & Friction",
            formulaLatex: "$$I_{\\text{centre}} = \\frac{1}{12}ML^2 \\quad | \\quad I_{\\text{end}} = \\frac{1}{3}ML^2$$",
            siUnit: "$\\text{kg}\\cdot\\text{m}^2$",
            dimensions: "$[ML^2]$",
            variables: [
              { symbol: "$M$", meaning: "Total rod mass", unit: "kg" },
              { symbol: "$L$", meaning: "Total rod length", unit: "m" },
              { symbol: "$k$", meaning: "Radius of gyration ($k = \\sqrt{I/M}$)", unit: "m" },
            ],
            examTip: "By parallel axis theorem $I_{\\text{end}} = I_{\\text{cm}} + M(L/2)^2 = \\frac{1}{12}ML^2 + \\frac{1}{4}ML^2 = \\frac{1}{3}ML^2$.",
          },
          {
            type: "comparison_table",
            title: "Elastic vs Inelastic Collisions",
            headers: ["Property", "Elastic ($e = 1$)", "Inelastic ($0 < e < 1$)", "Perfectly Inelastic ($e = 0$)"],
            rows: [
              ["Linear Momentum", "Conserved", "Conserved", "Conserved"],
              ["Kinetic Energy", "Conserved", "Partially lost as heat/sound", "Maximum KE lost (bodies stick)"],
              ["Relative Speed", "$v_2 - v_1 = u_1 - u_2$", "$v_2 - v_1 = e(u_1 - u_2)$", "$v_1 = v_2$"],
            ],
          },
        ],
      },
      {
        topicTitle: "Fluids, Circular/Periodic Motion, Gravitation & Elasticity",
        sectionType: "concept",
        subtitle: "Viscosity, Bernoulli, SHM, gravity & Young's modulus",
        shortSummary: "Fluid flow, SHM timing, orbital mechanics, and elastic moduli.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "bullet_card",
            title: "Fluids, Circular Motion, SHM, Gravitation & Elasticity",
            keyTerm: "5 High-Yield Topics",
            bullets: [
              "**Capillarity & Surface Tension:** $h = \\frac{2T\\cos\\theta}{r\\rho g}$; meniscus concave ($\\theta < 90^\\circ$) rises, convex (Hg-glass, $\\theta > 90^\\circ$) depresses.",
              "**Viscosity (Stokes & Poiseuille):** Viscous drag $F = 6\\pi\\eta r v$; flow rate $Q = \\frac{\\pi P r^4}{8\\eta l}$ (depends on $r^4$!).",
              "**Vertical Circular Motion:** Minimum speed at lowest point to loop the loop is $\\sqrt{5gr}$ and at highest point is $\\sqrt{gr}$.",
              "**Gravitation:** $g' = g(1 - \\frac{2h}{R})$ for small height $h \\ll R$, while $g_{\\text{depth}} = g(1 - \\frac{d}{R})$.",
              "**Elasticity:** Energy density $u = \\frac{1}{2} \\times \\text{stress} \\times \\text{strain} = \\frac{1}{2}Y(\\text{strain})^2$; Poisson's ratio $\\sigma \\in (0, 0.5)$ theoretically $(-1, 0.5)$.",
            ],
          },
          {
            type: "formula_card",
            title: "Gravitation Inside & Outside Earth",
            formulaLatex: "$$g_{\\text{height}} = \\frac{gR^2}{(R+h)^2} \\quad | \\quad g_{\\text{depth}} = g\\left(1 - \\frac{d}{R}\\right)$$",
            siUnit: "$\\text{m/s}^2$",
            dimensions: "$[LT^{-2}]$",
            variables: [
              { symbol: "$R$", meaning: "Mean radius of Earth ($\\approx 6400\\text{ km}$)", unit: "m" },
              { symbol: "$h, d$", meaning: "Altitude above and depth below surface", unit: "m" },
            ],
            examTip: "$g$ is maximum on Earth's surface ($9.8\\text{ m/s}^2$) and zero at Earth's centre ($d = R$).",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Gravity at Depth vs Altitude",
            problemStatement:
              "At what depth $d$ below Earth's surface (radius $R = 6400\\text{ km}$) does acceleration due to gravity become $75\\%$ of surface value $g$?",
            steps: [
              "Given $g_{\\text{depth}} = 0.75g$ and $R = 6400\\text{ km}$.",
              "Formula: $g_{\\text{depth}} = g(1 - d/R) \\implies 0.75 = 1 - d/R$.",
              "Solve: $d/R = 0.25 \\implies d = 0.25 \\times 6400 = 1600\\text{ km}$.",
            ],
            finalAnswer: "$d = 1600\\text{ km}$ below the surface.",
          },
          {
            type: "knowledge_check",
            id: "kc-mech-1",
            prompt: "If a wire is stretched to double its original length within elastic limits, by what factor does its Young's modulus $Y$ change?",
            options: ["Remains unchanged", "Doubles", "Halves", "Quadruples"],
            correctIndex: 0,
            explanation: "Young's modulus is an intrinsic material property depending only on nature of material and temperature, not wire dimensions.",
          },
          {
            type: "knowledge_check",
            id: "kc-mech-2",
            prompt: "A liquid drops gently through air reaching terminal velocity $v_t$. If the droplet radius doubles, the new terminal velocity becomes:",
            options: ["$4v_t$", "$2v_t$", "$8v_t$", "$v_t/2$"],
            correctIndex: 0,
            explanation: "By Stokes' law $v_t = \\frac{2r^2(\\rho-\\sigma)g}{9\\eta} \\propto r^2$, doubling $r$ quadruples $v_t$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mech-3",
            prompt: "A spring of force constant $k$ is cut into 3 equal pieces. The force constant of each piece is:",
            options: ["$3k$", "$k/3$", "$9k$", "$k$"],
            correctIndex: 0,
            explanation: "Spring stiffness $k \\propto 1/L$; reducing length to $L/3$ multiplies $k$ by 3 ($k' = 3k$).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Mechanics — MEC Traps, Constants & Recall",
      subtitle: "Frequently tested exceptions and quick flashcards",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Common Mechanics Exam Traps",
          points: [
            "Work done by centripetal force in uniform circular motion is **zero** ($F \\perp v$), even though momentum changes continuously.",
            "Poiseuille's formula scales with $r^4$: halving capillary radius reduces flow rate to $1/16$th!",
            "Artificial satellite passengers experience weightlessness because normal reaction $N = 0$, NOT because $g = 0$.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mech-1",
          front: "What is the ratio of orbital velocity $v_o$ (near surface) to escape velocity $v_e$?",
          back: "$v_e = \\sqrt{2}\\,v_o$, so $v_o : v_e = 1 : \\sqrt{2}$ ($\\approx 7.9\\text{ km/s} : 11.2\\text{ km/s}$).",
          hint: "Check KE needed to reach infinity from surface potential energy $-GMm/R$.",
        },
        {
          type: "flashcard",
          id: "fc-mech-2",
          front: "What is the angular velocity $\\omega$ ratio of a sphere vs ring vs disc rolling down an incline?",
          back: "Smallest $I/(MR^2)$ reaches bottom fastest: Solid sphere ($2/5$) > Solid cylinder/disc ($1/2$) > Ring ($1$).",
          hint: "Acceleration $a = \\frac{g\\sin\\theta}{1 + I/(MR^2)}$.",
        },
      ],
    },
  },
  {
    chapterSlug: "heat-and-thermodynamics",
    title: "Heat and Thermodynamics — Visual Notes & Laws",
    summaryIntro:
      "Understand thermometry, thermal expansion, calorimetry, kinetic theory of gases, and PV cycles under the First and Second Laws of Thermodynamics.",
    learningObjectives: [
      "Convert temperature scales and apply $\\alpha : \\beta : \\gamma = 1 : 2 : 3$ thermal expansion ratios.",
      "Apply kinetic theory gas formulas ($v_{\\text{rms}}, C_p - C_v = R, f$) cleanly.",
      "Analyze isothermal, adiabatic, isochoric, and isobaric P-V processes and Carnot efficiency.",
    ],
    importanceNote: "Carries 7 out of 50 Physics questions (PV diagrams and $C_p/C_v$ numericals appear every year).",
    estimatedReadingMinutes: 14,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Scale relation: $\\frac{C}{100} = \\frac{F-32}{180} = \\frac{K-273.15}{100}$; $-40^\\circ\\text{C} = -40^\\circ\\text{F}$.",
        "Anomalous expansion of water: maximum density and minimum volume at $4^\\circ\\text{C}$.",
        "RMS speed $v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$ depends only on absolute temperature $T$ and molar mass $M$.",
        "Carnot efficiency $\\eta = 1 - \\frac{T_2}{T_1}$ (temperatures MUST be in Kelvin).",
      ],
      mustKnowFormulas: [
        { title: "First Law", latex: "$$dQ = dU + dW = nC_v dT + PdV$$", unit: "J" },
        { title: "Stefan-Boltzmann Law", latex: "$$P = e\\sigma A T^4$$", unit: "W" },
        { title: "Mayer's Relation", latex: "$$C_p - C_v = R \\quad | \\quad \\gamma = 1 + \\frac{2}{f}$$", unit: "J/(mol·K)" },
      ],
      mnemonics: [
        {
          title: "Adiabatic vs Isothermal Slope",
          hook: "Adiabatic Is Always Steeper ($\\gamma > 1$)",
          meaning: "Slope ratio $\\frac{(\\text{slope})_{\\text{adiabatic}}}{(\\text{slope})_{\\text{isothermal}}} = \\gamma$.",
        },
      ],
      quickTable: {
        title: "Degrees of Freedom & Specific Heat Ratios",
        headers: ["Atomicity", "Degrees of Freedom ($f$)", "$C_v$", "$C_p$", "$\\gamma = C_p/C_v$"],
        rows: [
          ["Monoatomic (He, Ne)", "3", "$\\frac{3}{2}R$", "$\\frac{5}{2}R$", "$1.67$"],
          ["Diatomic (O₂, N₂ at 300K)", "5", "$\\frac{5}{2}R$", "$\\frac{7}{2}R$", "$1.40$"],
          ["Non-linear Polyatomic", "6", "$3R$", "$4R$", "$1.33$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Thermometry, Heat Transfer and Expansion",
        sectionType: "concept",
        subtitle: "Thermometers, linear/cubical expansion, Stefan's law & gas kinetics",
        shortSummary: "Temperature scales, latent heat, radiation, and ideal gas RMS speeds.",
        estimatedMinutes: 7,
        blocks: [
          {
            type: "bullet_card",
            title: "Thermometry, Expansion & Kinetic Theory",
            keyTerm: "Thermal Fundamentals",
            bullets: [
              "**Thermometers:** Liquid-in-glass (mercury: $-39^\\circ\\text{C}$ to $357^\\circ\\text{C}$), Platinum resistance (Callendar equation for wide range), Radiation pyrometer (Stefan's law for $>1000^\\circ\\text{C}$).",
              "**Expansion Coefficients:** $\\alpha : \\beta : \\gamma = 1 : 2 : 3$; apparent expansion $\\gamma_{\\text{real}} = \\gamma_{\\text{apparent}} + \\gamma_{\\text{vessel}}$.",
              "**Water Triple Point:** $273.16\\text{ K}$ ($0.01^\\circ\\text{C}$) at $611.657\\text{ Pa}$ where ice, liquid, and vapour coexist.",
              "**Gas Molecular Speeds:** $v_{\\text{mp}} : v_{\\text{avg}} : v_{\\text{rms}} = \\sqrt{2} : \\sqrt{8/\\pi} : \\sqrt{3} \\approx 1 : 1.13 : 1.22$.",
            ],
          },
          {
            type: "formula_card",
            title: "RMS Speed & Ideal Gas Kinetic Energy",
            formulaLatex: "$$K_{\\text{trans}} = \\frac{3}{2} k_B T \\quad \\text{per molecule} \\quad | \\quad v_{\\text{rms}} = \\sqrt{\\frac{3RT}{M}}$$",
            siUnit: "$\\text{m/s}$",
            variables: [
              { symbol: "$k_B$", meaning: "Boltzmann constant ($1.38 \\times 10^{-23}$)", unit: "J/K" },
              { symbol: "$T$", meaning: "Absolute temperature", unit: "K" },
              { symbol: "$M$", meaning: "Molar mass in kg/mol", unit: "kg/mol" },
            ],
            examTip: "At equal $T$, lighter gases (like $\\text{H}_2$) have higher $v_{\\text{rms}}$ than heavier gases ($\\text{O}_2$).",
          },
        ],
      },
      {
        topicTitle: "Laws of Thermodynamics",
        sectionType: "visual",
        subtitle: "P-V diagrams, thermodynamic processes, Carnot engine & entropy",
        shortSummary: "Visual comparison of isothermal/adiabatic curves, heat engines, and entropy.",
        estimatedMinutes: 7,
        blocks: [
          {
            type: "diagram",
            title: "Isothermal vs Adiabatic Expansion Curves",
            diagramKey: "pv_isothermal_adiabatic",
            caption: "An adiabatic curve falls steeper than an isothermal curve starting from the same state (P₁, V₁).",
          },
          {
            type: "comparison_table",
            title: "Four Thermodynamic Processes",
            headers: ["Process", "Constant", "Work Done $W$", "Heat $Q$ / Note"],
            rows: [
              ["Isochoric", "$V$ ($dV=0$)", "$0$", "$Q = \\Delta U = nC_v\\Delta T$"],
              ["Isobaric", "$P$", "$P(V_2 - V_1) = nR\\Delta T$", "$Q = nC_p\\Delta T$"],
              ["Isothermal", "$T$ ($\\Delta U=0$)", "$nRT\\ln(V_2/V_1)$", "$Q = W$"],
              ["Adiabatic", "$Q = 0$", "$\\frac{P_1 V_1 - P_2 V_2}{\\gamma - 1}$", "$W = -\\Delta U$ (cooling on expansion)"],
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Adiabatic Temperature Drop",
            problemStatement:
              "A monoatomic ideal gas ($\\gamma = 5/3$) initially at $T_1 = 400\\text{ K}$ expands adiabatically to $8$ times its original volume. Find its final temperature $T_2$.",
            steps: [
              "Given: $\\gamma = 5/3$, $T_1 = 400\\text{ K}$, $V_2 = 8V_1$.",
              "Formula for adiabatic process: $T_1 V_1^{\\gamma - 1} = T_2 V_2^{\\gamma - 1}$.",
              "Compute $\\gamma - 1 = \\frac{5}{3} - 1 = \\frac{2}{3}$.",
              "$T_2 = T_1 (V_1/V_2)^{2/3} = 400 \\times (1/8)^{2/3} = 400 \\times (1/2)^2 = 100\\text{ K}$.",
            ],
            finalAnswer: "$T_2 = 100\\text{ K}$ ($-173^\\circ\\text{C}$).",
          },
          {
            type: "knowledge_check",
            id: "kc-thermo-1",
            prompt: "A Carnot engine operates between a source at $327^\\circ\\text{C}$ and a sink at $27^\\circ\\text{C}$. Its maximum efficiency is:",
            options: ["50%", "91.7%", "25%", "60%"],
            correctIndex: 0,
            explanation: "Convert to Kelvin: $T_1 = 327 + 273 = 600\\text{ K}$, $T_2 = 27 + 273 = 300\\text{ K}$. Efficiency $\\eta = 1 - \\frac{300}{600} = 0.5 = 50\\%$.",
          },
          {
            type: "knowledge_check",
            id: "kc-thermo-2",
            prompt: "If the Kelvin temperature of an ideal blackbody doubles, the rate of total thermal radiation emitted increases by:",
            options: ["16 times", "8 times", "4 times", "2 times"],
            correctIndex: 0,
            explanation: "By Stefan-Boltzmann law $P = e\\sigma A T^4 \\propto T^4 \\implies 2^4 = 16\\times$.",
          },
          {
            type: "knowledge_check",
            id: "kc-thermo-3",
            prompt: "Which thermometer uses Stefan's fourth-power radiation law to measure furnace temperatures above $1000^\\circ\\text{C}$ without contact?",
            options: ["Optical / Radiation Pyrometer", "Platinum Resistance Thermometer", "Constant-Volume Gas Thermometer", "Alcohol Thermometer"],
            correctIndex: 0,
            explanation: "Radiation pyrometers compare radiant intensity ($\\propto T^4$) without physical contact.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Thermodynamics — Key Traps & Constants",
      subtitle: "High-frequency numerical checks",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Critical Thermodynamic Relationships",
          points: [
            "Internal energy $U$ of an ideal gas is a function of **temperature only** (independent of $P$ and $V$).",
            "Refrigerator COP $\\beta = \\frac{T_2}{T_1 - T_2} = \\frac{1 - \\eta}{\\eta}$.",
            "In Second Law: total entropy of an isolated system increases in every irreversible natural process ($\\Delta S \\ge 0$).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-thermo-1",
          front: "What fraction of total heat $dQ$ goes into work $dW$ during isobaric heating of a diatomic gas ($\\gamma = 7/5$)?",
          back: "$\\frac{dW}{dQ} = \\frac{R}{C_p} = 1 - \\frac{1}{\\gamma} = 1 - \\frac{5}{7} = \\frac{2}{7} \\approx 28.6\\%$.",
          hint: "Compare $dW = nRdT$ with $dQ = nC_p dT$.",
        },
        {
          type: "flashcard",
          id: "fc-thermo-2",
          front: "What happens when a circular metal plate with a central hole is heated?",
          back: "Both outer radius AND inner hole diameter EXPAND at the same coefficient $\\alpha$ (photographic enlargement!).",
          hint: "Thermal expansion scales every linear gap outward equally.",
        },
      ],
    },
  },
  {
    chapterSlug: "waves-and-optics",
    title: "Waves and Optics — Acoustics, Lenses & Wave Interference",
    summaryIntro:
      "Master sound velocity, open/closed organ pipes, Doppler effect, spherical mirrors/lenses, chromatic aberration, YDSE interference, diffraction, and Brewster polarization.",
    learningObjectives: [
      "Contrast closed vs open organ pipe harmonics and apply Doppler frequency shift signs cleanly.",
      "Solve thin-lens, mirror, and dispersion/achromatism problems using Cartesian sign convention.",
      "Calculate fringe width in YDSE, grating maxima, and Brewster's polarizing angle.",
    ],
    importanceNote: "8 out of 50 Physics questions; organ pipe ratios, lens combinations, and YDSE $\\beta$ are MEC staples.",
    estimatedReadingMinutes: 16,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Laplace correction for sound in gas: $v = \\sqrt{\\gamma P / \\rho} = \\sqrt{\\gamma R T / M}$ ($v \\propto \\sqrt{T}$, independent of pressure at constant $T$).",
        "Closed organ pipe yields **odd harmonics only** ($1:3:5$, $f_1 = v/4L$); open pipe yields **all harmonics** ($1:2:3$, $f_1 = v/2L$).",
        "YDSE intensity ratio: $I_{\\max}/I_{\\min} = (\\sqrt{I_1} + \\sqrt{I_2})^2 / (\\sqrt{I_1} - \\sqrt{I_2})^2$.",
        "Brewster's Law: $\\mu = \\tan i_p$; reflected & refracted rays are perpendicular ($i_p + r = 90^\\circ$).",
      ],
      mustKnowFormulas: [
        { title: "Doppler Shift", latex: "$$f' = f \\left(\\frac{v \\pm v_o}{v \\mp v_s}\\right)$$", unit: "Hz" },
        { title: "Lensmaker's Formula", latex: "$$\\frac{1}{f} = \\left(\\frac{\\mu_g}{\\mu_m} - 1\\right)\\left(\\frac{1}{R_1} - \\frac{1}{R_2}\\right)$$", unit: "m⁻¹" },
        { title: "YDSE Fringe Width", latex: "$$\\beta = \\frac{\\lambda D}{d}$$", unit: "m" },
      ],
      mnemonics: [
        {
          title: "Doppler Sign Convention",
          hook: "Observer Top (Closer = +), Source Bottom (Closer = −)",
          meaning: "Whenever motion brings source & observer closer, numerator increases (+) or denominator decreases (−) so pitch rises.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Waves and Acoustics",
        sectionType: "concept",
        subtitle: "Sound speed, standing waves in pipes/strings & Doppler effect",
        shortSummary: "Progressive waves, organ pipe resonances, loudness dB scale, and Doppler shifts.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "comparison_table",
            title: "Open Organ Pipe vs Closed Organ Pipe",
            headers: ["Feature", "Open Pipe (Both Ends Open)", "Closed Pipe (One End Closed)"],
            rows: [
              ["Boundary Nodes/Antinodes", "Antinodes at both ends", "Node at closed end, Antinode at open end"],
              ["Fundamental Frequency", "$f_1 = \\frac{v}{2L}$", "$f_1 = \\frac{v}{4L}$ (half of open pipe of same $L$)"],
              ["Harmonics Present", "All harmonics ($1:2:3:4\\dots$)", "Odd harmonics only ($1:3:5:7\\dots$)"],
              ["End Correction ($e$)", "$L_{\\text{eff}} = L + 2e$", "$L_{\\text{eff}} = L + e$ ($e \\approx 0.6r$)"],
            ],
          },
          {
            type: "diagram",
            title: "SHM Energy Balance: Kinetic vs Potential",
            diagramKey: "shm_energy_graph",
            caption: "Wave sources oscillating in SHM split total energy ½kA² equally between KE and PE at displacement ±A/√2.",
          },
          {
            type: "bullet_card",
            title: "Sound Properties & Doppler Effect",
            bullets: [
              "**Intensity vs Loudness:** $I \\propto A^2 f^2$; Sound level $\\beta = 10\\log_{10}(I/I_0)\\text{ dB}$ (+10 dB means $10\\times$ intensity).",
              "**Quality / Timbre** depends on number and relative amplitude of overtones.",
              "**Humidity Effect:** Moist air has lower density than dry air ($M_{\\text{H}_2\\text{O}} < M_{\\text{air}}$), so sound travels **faster** in humid air.",
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Closed vs Open Organ Pipe Frequencies",
            problemStatement:
              "A closed organ pipe has fundamental frequency $200\\text{ Hz}$. Find (a) its first overtone frequency and (b) the fundamental frequency of an open pipe of the exact same length.",
            steps: [
              "For closed pipe: fundamental $f_c = v/(4L) = 200\\text{ Hz}$; first overtone is the 3rd harmonic $3f_c = 3 \\times 200 = 600\\text{ Hz}$.",
              "For open pipe of same length $L$: $f_o = v/(2L) = 2f_c = 2 \\times 200 = 400\\text{ Hz}$.",
            ],
            finalAnswer: "(a) $600\\text{ Hz}$, (b) $400\\text{ Hz}$.",
          },
        ],
      },
      {
        topicTitle: "Geometrical and Wave Optics",
        sectionType: "visual",
        subtitle: "Mirrors, lenses, dispersion, YDSE, diffraction & polarization",
        shortSummary: "Ray optics imaging, chromatic achromatism, YDSE interference, diffraction grating, and Brewster angle.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "diagram",
            title: "Convex Lens Real Image Formation",
            diagramKey: "ray_optics_lens",
            caption: "An object at 2F₁ produces a real, inverted image of equal size at 2F₂.",
          },
          {
            type: "diagram",
            title: "Young's Double-Slit Interference (YDSE)",
            diagramKey: "young_double_slit",
            caption: "Central maxima occurs at zero path difference; immersing the setup in liquid of index μ shrinks β to β/μ.",
          },
          {
            type: "formula_card",
            title: "Achromatic Lens Pair & Brewster's Law",
            formulaLatex: "$$\\frac{\\omega_1}{f_1} + \\frac{\\omega_2}{f_2} = 0 \\quad | \\quad \\mu = \\tan i_p$$",
            variables: [
              { symbol: "$\\omega_1, \\omega_2$", meaning: "Dispersive powers of lenses (always positive)" },
              { symbol: "$f_1, f_2$", meaning: "Focal lengths (one must be convex +, one concave −)" },
              { symbol: "$i_p$", meaning: "Polarizing angle (completely polarized reflected ray)" },
            ],
            examTip: "Diffraction grating equation: $d\\sin\\theta = n\\lambda$. Smaller aperture width widens the central diffraction maximum ($2\\lambda D/a$).",
          },
          {
            type: "knowledge_check",
            id: "kc-optics-1",
            prompt: "In YDSE, if the apparatus is submerged in water ($\\mu = 4/3$), the fringe width $\\beta$ becomes:",
            options: ["3/4 of original", "4/3 of original", "Unchanged", "Zero"],
            correctIndex: 0,
            explanation: "Wavelength in medium decreases to $\\lambda' = \\lambda/\\mu$, so $\\beta' = \\beta/\\mu = \\frac{3}{4}\\beta$.",
          },
          {
            type: "knowledge_check",
            id: "kc-optics-2",
            prompt: "A converging lens ($f = +20\\text{ cm}$) is kept in contact with a diverging lens ($f = -40\\text{ cm}$). The combined focal length is:",
            options: ["$+40\\text{ cm}$ (Converging)", "$-40\\text{ cm}$ (Diverging)", "$+20\\text{ cm}$", "$\\infty$ (Plane slab)"],
            correctIndex: 0,
            explanation: "$\\frac{1}{F} = \\frac{1}{20} + \\frac{1}{-40} = \\frac{1}{40} \\implies F = +40\\text{ cm}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-optics-3",
            prompt: "Which optical phenomenon directly proves that light waves are transverse rather than longitudinal?",
            options: ["Polarization", "Interference", "Diffraction", "Dispersion"],
            correctIndex: 0,
            explanation: "Interference and diffraction occur in sound waves too, whereas only transverse waves can be polarized.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Waves & Optics — MEC Exam Traps",
      subtitle: "Sign conventions and wave checks",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Optics & Waves Traps to Avoid",
          points: [
            "Immersing a **lens** changes its focal length ($\\mu_g/\\mu_m - 1$ changes), whereas immersing a **spherical mirror** does NOT change $f = R/2$!",
            "Total Internal Reflection requires light travelling from **denser to rarer** medium with $i > \\theta_c = \\sin^{-1}(1/\\mu)$.",
            "Sound waves in air are longitudinal and **cannot be polarized**; transverse light waves can be polarized.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-optics-1",
          front: "What is the minimum distance between a real object and its real image formed by a thin convex lens of focal length $f$?",
          back: "$4f$ (when $u = 2f$ and $v = 2f$, symmetric magnification $m = -1$).",
          hint: "Check $D = u + v$ at $u = v = 2f$.",
        },
        {
          type: "flashcard",
          id: "fc-optics-2",
          front: "Why does sky appear blue and setting sun appear reddish?",
          back: "Rayleigh scattering intensity $I \\propto 1/\\lambda^4$: short blue wavelengths scatter strongly overhead, leaving red at horizon.",
          hint: "Particle size $a \\ll \\lambda$.",
        },
      ],
    },
  },
  {
    chapterSlug: "current-electricity-and-magnetism",
    title: "Current Electricity and Magnetism — Circuits, AC & EMI",
    summaryIntro:
      "Master Kirchhoff's laws, Wheatstone bridge, potentiometer, galvanometer conversion, Seebeck/Peltier thermoelectricity, LRC AC resonance, dia/para/ferromagnetism, Lorentz force, Hall effect, and Faraday induction.",
    learningObjectives: [
      "Solve Wheatstone bridge, potentiometer cell-comparison, and ammeter/voltmeter shunt/multiplier problems.",
      "Analyze LRC series resonance impedance, phase angle, power factor, and Q-factor.",
      "Apply Biot-Savart / Ampere results, Lorentz force, Faraday-Lenz laws, and transformer ratios.",
    ],
    importanceNote: "9 out of 50 Physics questions (18% of Physics paper); circuit meters and LRC resonance are top priorities.",
    estimatedReadingMinutes: 17,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Stretching wire to $n$ times length (same volume): resistance becomes $n^2 R$; cutting into $n$ equal pieces makes each $R/n$.",
        "Ammeter = Galvanometer + low Shunt in parallel ($S = \\frac{I_g G}{I - I_g}$); Voltmeter = G + high Resistance in series ($R = \\frac{V}{I_g} - G$).",
        "In LRC resonance ($X_L = X_C$): impedance is minimum ($Z = R$), current maximum, power factor $\\cos\\phi = 1$, $f_r = \\frac{1}{2\\pi\\sqrt{LC}}$.",
        "Lenz's law enforces energy conservation; ideal transformer $\\frac{V_s}{V_p} = \\frac{N_s}{N_p} = \\frac{I_p}{I_s}$.",
      ],
      mustKnowFormulas: [
        { title: "Impedance (Series LRC)", latex: "$$Z = \\sqrt{R^2 + (X_L - X_C)^2}$$", unit: "$\\Omega$" },
        { title: "Solenoid Magnetic Field", latex: "$$B = \\mu_0 n I$$", unit: "T" },
        { title: "Inductor Stored Energy", latex: "$$U = \\frac{1}{2} L I^2$$", unit: "J" },
      ],
      mnemonics: [
        {
          title: "AC Phase Leading/Lagging",
          hook: "CIVIL",
          meaning: "In Capacitor (C), current I leads Voltage V; in Inductor (L), Voltage V leads current I.",
        },
      ],
      quickTable: {
        title: "Dia-, Para-, vs Ferromagnetic Materials",
        headers: ["Property", "Diamagnetic (Bi, Cu, Water)", "Paramagnetic (Al, O₂, Na)", "Ferromagnetic (Fe, Co, Ni)"],
        rows: [
          ["Susceptibility $\\chi$", "Small negative ($-10^{-5}$)", "Small positive ($+10^{-5}$)", "Very large positive ($\\gg 1$)"],
          ["Relative Permeability $\\mu_r$", "$0 \\le \\mu_r < 1$", "$\\mu_r > 1$", "$\\mu_r \\gg 1$"],
          ["Temp Dependence", "Independent of $T$", "Curie law $\\chi \\propto 1/T$", "Curie-Weiss law above $T_c$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "DC Circuits, Thermoelectricity & AC",
        sectionType: "visual",
        subtitle: "Kirchhoff, Wheatstone, meters, Seebeck/Peltier, LRC & rectification",
        shortSummary: "Circuit balances, thermoelectric couples, AC RMS/Q-factor, and bridge rectifier.",
        estimatedMinutes: 9,
        blocks: [
          {
            type: "diagram",
            title: "Wheatstone Bridge Null Circuit",
            diagramKey: "wheatstone_bridge",
            caption: "Balanced bridge condition P/Q = R/S eliminates current through the central galvanometer G.",
          },
          {
            type: "bullet_card",
            title: "Thermoelectricity & AC Circuits",
            keyTerm: "Seebeck & LRC",
            bullets: [
              "**Seebeck Effect:** Emf in closed loop of two dissimilar metals with junctions at different temperatures ($E = \\alpha T + \\frac{1}{2}\\beta T^2$). Maximum emf occurs at **Neutral Temperature $T_n$**; polarity reverses at **Inversion Temperature $T_i$** ($T_n = \\frac{T_c + T_i}{2}$).",
              "**Peltier Effect:** Reversible heating/cooling at junction when current passes across dissimilar metals.",
              "**AC Values:** $I_{\\text{rms}} = I_0 / \\sqrt{2}$, $I_{\\text{avg (half cycle)}} = 2 I_0 / \\pi$.",
              "**Quality Factor ($Q$):** $Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}}$ measures sharpness of resonance.",
              "**Full-Wave Bridge Rectifier:** Uses 4 diodes; output ripple frequency is $2f_{\\text{AC}}$.",
            ],
          },
          {
            type: "diagram",
            title: "Series LCR Resonance Tuning Curve",
            diagramKey: "kirchhoff_lrc_resonance",
            caption: "At resonance frequency f₀ = 1/(2π√LC), XL = XC and RMS current peaks at V/R with unity power factor.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Galvanometer to Ammeter Shunt",
            problemStatement:
              "A galvanometer of coil resistance $G = 99\\,\\Omega$ shows full-scale deflection at $I_g = 1\\text{ mA}$. Calculate the shunt resistance $S$ needed to convert it into an ammeter of range $I = 100\\text{ mA}$.",
            steps: [
              "Given: $G = 99\\,\\Omega$, $I_g = 1\\text{ mA}$, desired $I = 100\\text{ mA}$.",
              "Apply parallel shunt formula: $S = \\frac{I_g G}{I - I_g}$.",
              "Substitute: $S = \\frac{1 \\times 99}{100 - 1} = \\frac{99}{99} = 1\\,\\Omega$.",
            ],
            finalAnswer: "Connect a $1\\,\\Omega$ shunt resistor in **parallel** with the galvanometer.",
          },
        ],
      },
      {
        topicTitle: "Magnetism and Electromagnetic Induction",
        sectionType: "concept",
        subtitle: "Magnetic domains, Lorentz force, Hall effect, Faraday/Lenz & transformers",
        shortSummary: "Conductors in B-fields, hysteresis, eddy currents, and mutual inductance.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "formula_card",
            title: "Magnetic Fields, Lorentz Force & Hall Voltage",
            formulaLatex: "$$B_{\\text{straight}} = \\frac{\\mu_0 I}{2\\pi r} \\quad | \\quad B_{\\text{coil centre}} = \\frac{\\mu_0 N I}{2R} \\quad | \\quad \\vec{F} = q(\\vec{v}\\times\\vec{B})$$",
            siUnit: "T (Tesla)",
            variables: [
              { symbol: "$\\mu_0$", meaning: "$4\\pi \\times 10^{-7}$", unit: "T·m/A" },
              { symbol: "$v_H$", meaning: "Hall voltage $\\frac{BI}{nqt}$ identifies majority carrier sign (+ vs −)" },
            ],
            examTip: "Charged particle entering $\\perp$ to uniform $\\vec{B}$ moves in circle of radius $r = mv/(qB)$ with time period $T = 2\\pi m/(qB)$ independent of speed!",
          },
          {
            type: "knowledge_check",
            id: "kc-em-1",
            prompt: "A transformer core is laminated primarily to reduce energy loss caused by:",
            options: ["Eddy currents", "Copper resistance", "Magnetic flux leakage", "Hysteresis loss"],
            correctIndex: 0,
            explanation: "Laminations insulate thin iron sheets from one another, increasing resistance to circulating eddy currents (while soft iron reduces hysteresis loss).",
          },
          {
            type: "knowledge_check",
            id: "kc-em-2",
            prompt: "A copper wire of resistance $4\\,\\Omega$ is stretched uniformly to double its original length at constant volume. Its new resistance is:",
            options: ["$16\\,\\Omega$", "$8\\,\\Omega$", "$2\\,\\Omega$", "$1\\,\\Omega$"],
            correctIndex: 0,
            explanation: "At constant volume ($A \\to A/n$ when $L \\to nL$), $R' = n^2 R = 2^2 \\times 4 = 16\\,\\Omega$.",
          },
          {
            type: "knowledge_check",
            id: "kc-em-3",
            prompt: "A proton enters perpendicular to a uniform magnetic field $\\vec{B}$ with speed $v$. What is the work done by the magnetic Lorentz force in one full circle?",
            options: ["Zero", "$qvBR$", "$\\frac{1}{2}mv^2$", "$2\\pi R q v B$"],
            correctIndex: 0,
            explanation: "Magnetic force $\\vec{F} = q(\\vec{v}\\times\\vec{B})$ is always perpendicular to velocity $\\vec{v}$, so $W = \\vec{F}\\cdot\\vec{ds} = 0$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Current Electricity & Magnetism — Key MEC Values",
      subtitle: "Instruments & AC pitfalls",
      blocks: [
        {
          type: "exam_fact",
          category: "confusion",
          title: "Ideal Meters & Potentiometer",
          points: [
            "Ideal Ammeter has **zero** resistance; Ideal Voltmeter has **infinite** resistance.",
            "Potentiometer is superior to a voltmeter because it draws **zero current** at null balance point, measuring true EMF.",
            "In pure inductive or capacitive AC circuit, average power consumed is **zero** ($\\cos 90^\\circ = 0$, wattless current).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-em-1",
          front: "What is the relationship between Neutral ($T_n$), Cold ($T_c$), and Inversion ($T_i$) temperatures in a thermocouple?",
          back: "$T_n = \\frac{T_c + T_i}{2}$ ($T_n$ is fixed for a pair of metals; $T_i$ shifts if cold junction $T_c$ changes).",
          hint: "Seebeck thermo-emf is a symmetric parabola peaking at $T_n$.",
        },
        {
          type: "flashcard",
          id: "fc-em-2",
          front: "What is the power factor $\\cos\\phi$ of a purely resistive vs series-resonant LRC AC circuit?",
          back: "Both have $\\cos\\phi = R/Z = 1$ (maximum active power dissipation $P = V_{\\text{rms}} I_{\\text{rms}}$).",
          hint: "At resonance $X_L = X_C \\implies Z = R$.",
        },
      ],
    },
  },
  {
    chapterSlug: "electrostatics-and-capacitors",
    title: "Electrostatics and Capacitors — Gauss Law & Dielectrics",
    summaryIntro:
      "Master electrostatic induction, Coulomb's law, electric field/potential relationships, Gauss's theorem, parallel-plate capacitors, series/parallel combinations, energy density, and dielectrics.",
    learningObjectives: [
      "Apply Coulomb's inverse-square law and superposition in vacuum vs dielectric media ($F_m = F_0/K$).",
      "Distinguish conservative electrostatic force ($W = q\\Delta V$) from electric field flux ($\\Phi = Q_{\\text{in}}/\\varepsilon_0$).",
      "Compare electric field $E$ and potential $V$ inside vs outside spherical conductors and dipoles.",
      "Solve capacitor network combinations and dielectric insertion with battery connected vs disconnected.",
    ],
    importanceNote: "4 out of 50 Physics questions (8% Physics weight); dielectric insertion, shell E/V profiles, and Gauss flux are ultra-predictable.",
    estimatedReadingMinutes: 18,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Coulomb force in medium of dielectric constant $K$: $F_m = \\frac{F_0}{K}$ while $q_1, q_2$ & separation $r$ remain fixed.",
        "Gauss's Law: $\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{enc}}}{\\varepsilon_0}$ (shape/size independent; charge at corner of cube contributes $q/(8\\varepsilon_0)$).",
        "Inside hollow charged conductor: $E = 0$ everywhere, while potential $V = \\frac{kQ}{R}$ stays constant equal to surface value.",
        "Field & potential: $E = -\\frac{dV}{dr}$; equipotential surfaces are always perpendicular to $\\vec{E}$ lines ($W = 0$ along equipotential).",
        "Energy density in electric field: $u = \\frac{1}{2}K\\varepsilon_0 E^2$ ($\\text{J/m}^3$); sharing charges between two capacitors always dissipates heat energy.",
      ],
      mustKnowFormulas: [
        { title: "Coulomb Force", latex: "$$F = \\frac{1}{4\\pi\\varepsilon_0 K}\\frac{q_1 q_2}{r^2}$$", unit: "N" },
        { title: "Electric Field & Potential", latex: "$$E = \\frac{kQ}{r^2},\\quad V = \\frac{kQ}{r},\\quad E = -\\frac{dV}{dr}$$", unit: "V/m & V" },
        { title: "Gauss Flux & Sphere C", latex: "$$\\Phi_E = \\frac{q_{\\text{in}}}{\\varepsilon_0},\\quad C_{\\text{sphere}} = 4\\pi\\varepsilon_0 R$$", unit: "N·m²/C & F" },
        { title: "Parallel-Plate Capacitor", latex: "$$C = \\frac{K\\varepsilon_0 A}{d}$$", unit: "F (Farad)" },
        { title: "Energy Stored & Density", latex: "$$U = \\frac{1}{2}CV^2 = \\frac{Q^2}{2C},\\quad u = \\frac{1}{2}\\varepsilon_0 E^2$$", unit: "J & J/m³" },
        { title: "Heat Lost on Sharing", latex: "$$\\Delta U = \\frac{1}{2}\\frac{C_1 C_2}{C_1 + C_2}(V_1 - V_2)^2$$", unit: "J" },
      ],
      mnemonics: [
        {
          title: "Series vs Parallel Capacitors vs Resistors",
          hook: "Capacitors Flip Resistors",
          meaning: "Series capacitors add reciprocals ($1/C_{\\text{eq}} = \\sum 1/C_i$, same $Q$); parallel capacitors add directly ($C_{\\text{eq}} = \\sum C_i$, same $V$).",
        },
        {
          title: "Conductor Cavity Rule",
          hook: "Zero Field, Flat Voltage",
          meaning: "Inside a spherical metal shell $E = 0$, so potential $V$ cannot change ($dV/dr = 0 \\implies V = V_{\\text{surface}}$).",
        },
      ],
      quickTable: {
        title: "Quick Dielectric Insertion Summary (Battery Disconnected vs Connected)",
        headers: ["Parameter", "Battery Disconnected ($Q$ fixed)", "Battery Connected ($V$ fixed)"],
        rows: [
          ["Capacitance $C$", "Increases ($K C_0$)", "Increases ($K C_0$)"],
          ["Charge $Q$", "Constant ($Q_0$)", "Increases ($K Q_0$)"],
          ["Voltage $V$", "Decreases ($V_0 / K$)", "Constant ($V_0$)"],
          ["Electric Field $E$", "Decreases ($E_0 / K$)", "Constant ($E_0$)"],
          ["Stored Energy $U$", "Decreases ($U_0 / K$)", "Increases ($K U_0$)"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Electrostatics Concept Map",
        sectionType: "overview",
        subtitle: "How Coulomb force, field, potential, Gauss law & capacitors connect",
        shortSummary: "Big-picture roadmap connecting all four MEC Electrostatics & Capacitors concepts.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Electrostatics Conceptual Progression",
            layout: "linear",
            nodes: [
              { label: "1. Electric Charge & Coulomb's Law", detail: "Quantization $q = ne$ & inverse-square force $F \\propto 1/r^2$" },
              { label: "2. Field $E$ & Potential $V$", detail: "Vector force/charge ($\\vec{E}$) vs scalar work/charge ($V$), linked by $E = -dV/dr$" },
              { label: "3. Gauss's Theorem", detail: "Shortcut for symmetric fields via $\\Phi = q_{\\text{in}}/\\varepsilon_0$" },
              { label: "4. Capacitors & Dielectrics", detail: "Storing electrostatic energy $U = \\frac{1}{2}CV^2$ & dielectric polarization ($K$)" },
            ],
            caption: "Master how scalar potential $V$ simplifies vector field $E$ calculations across MEC numericals.",
          },
          {
            type: "bullet_card",
            title: "Fundamental Electrostatic Constants & Properties",
            keyTerm: "Charge Quantization",
            bullets: [
              "**Quantization of charge:** Total charge $q = \\pm ne$, where $e = 1.6 \\times 10^{-19}\\text{ C}$. Quarks carry fractional charges ($\\pm e/3, \\pm 2e/3$) but never exist free in isolation.",
              "**Charge vs Mass:** Charge is **invariant** with speed ($q$ is independent of relativistic velocity), whereas relativistic mass $m$ increases with speed.",
              "**Electrostatic force is central and conservative:** Work done around any closed loop in a static electric field is strictly zero ($\\oint \\vec{E}\\cdot d\\vec{l} = 0$).",
            ],
            highlightNote: "Coulomb's constant in vacuum: $k = \\frac{1}{4\\pi\\varepsilon_0} = 9 \\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2$ with $\\varepsilon_0 = 8.85 \\times 10^{-12}\\text{ C}^2/(\\text{N}\\cdot\\text{m}^2)$.",
          },
        ],
      },
      {
        topicTitle: "Electric Charge, Induction & Coulomb's Law",
        sectionType: "concept",
        subtitle: "Charging methods, permittivity $\\varepsilon_r$, superposition & equilibrium",
        shortSummary: "Core rules for electrostatic induction, Coulomb's law in dielectrics, and null-point equilibrium.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "bullet_card",
            title: "Induction, Permittivity & Null-Point Rules",
            keyTerm: "Electrostatic Induction",
            bullets: [
              "**Electrostatic induction** redistributes charges on a neutral conductor without physical contact, inducing an **opposite charge on the nearer face**.",
              "**Gold-leaf electroscope:** Measures magnitude and detects polarity of static charge by divergence of conducting leaves.",
              "**Relative permittivity ($\\varepsilon_r = K$):** Always $\\ge 1$ ($K_{\\text{air}} \\approx 1.0006$, $K_{\\text{water}} \\approx 80$, $K_{\\text{metal}} = \\infty$).",
              "**Equilibrium third charge:** For two **like charges** $q_1, q_2$ separated by $r$, the third null-point charge lies **between them** at distance $x = \\frac{r}{1 + \\sqrt{q_2/q_1}}$ from $q_1$.",
            ],
            highlightNote: "Two oppositely charged identical spheres briefly touched and separated to the same distance acquire the algebraic mean charge $(q_1 + q_2)/2$ each.",
          },
          {
            type: "formula_card",
            title: "Coulomb's Law & Permittivity Dimensions",
            formulaLatex: "$$F = \\frac{1}{4\\pi\\varepsilon_0 K}\\frac{|q_1 q_2|}{r^2} \\quad \\text{with} \\quad [\\varepsilon_0] = [M^{-1}L^{-3}T^4A^2]$$",
            siUnit: "N (Force), C²/(N·m²) (ε₀)",
            dimensions: "$[M^{-1}L^{-3}T^4A^2]$ for $\\varepsilon_0$",
            variables: [
              { symbol: "$q_1, q_2$", meaning: "Point charges", unit: "C" },
              { symbol: "$r$", meaning: "Separation between charge centres", unit: "m" },
              { symbol: "$K (\\varepsilon_r)$", meaning: "Dielectric constant of surrounding medium ($1$ for vacuum)", unit: "dimensionless" },
            ],
            examTip: "In water ($K \\approx 80$), electrostatic force between two ions drops to $1/80$ of its vacuum value.",
          },
          {
            type: "comparison_table",
            title: "Charging Methods Compared (Conduction vs Induction)",
            headers: ["Feature", "Charging by Friction", "Charging by Conduction", "Charging by Induction"],
            rows: [
              ["Physical contact needed?", "Yes (rubbing)", "Yes (direct touch)", "No (near proximity only)"],
              ["Polarity of acquired charge", "Opposite on both bodies", "Same polarity as source", "Opposite on near face"],
              ["Source charge change", "Decreases / transfers", "Decreases (shared)", "Remains unchanged"],
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Null Point Between Two Like Charges",
            problemStatement:
              "Two point charges $+4\\,\\mu\\text{C}$ and $+16\\,\\mu\\text{C}$ are placed $30\\text{ cm}$ apart in air. Where should a third charge be placed on the line joining them so that it experiences zero net force?",
            steps: [
              "Since both charges have the **same sign**, the zero-field / null point lies **between** them at distance $x$ from the smaller charge ($q_1 = 4\\,\\mu\\text{C}$).",
              "Apply the shortcut formula: $x = \\frac{r}{1 + \\sqrt{q_2 / q_1}}$.",
              "Substitute $r = 30\\text{ cm}$ and $q_2 / q_1 = 16 / 4 = 4 \\implies \\sqrt{4} = 2$.",
              "Compute $x = \\frac{30}{1 + 2} = 10\\text{ cm}$ from the $+4\\,\\mu\\text{C}$ charge (and $20\\text{ cm}$ from $+16\\,\\mu\\text{C}$).",
            ],
            finalAnswer: "$x = 10\\text{ cm}$ from $+4\\,\\mu\\text{C}$ (independent of the sign and magnitude of the third charge!).",
          },
          {
            type: "knowledge_check",
            id: "kc-elec-coulomb-1",
            prompt: "Two charges separated by distance $d$ in air experience repulsive force $F$. If submerged in a liquid of dielectric constant $K = 4$ at separation $d/2$, the new force becomes:",
            options: ["$F$", "$F/4$", "$4F$", "$16F$"],
            correctIndex: 0,
            explanation: "$F' = \\frac{F_0}{K (d'/d)^2} = \\frac{F}{4 \\times (1/2)^2} = \\frac{F}{4 \\times 1/4} = F$.",
          },
        ],
      },
      {
        topicTitle: "Electric Field, Potential and Capacitors",
        sectionType: "numerical",
        subtitle: "Field gradient $E = -dV/dr$, Gauss's theorem & spherical conductors",
        shortSummary: "Master field-potential calculus, equipotentials, hollow shell graphs, and Gaussian surface symmetry.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "bullet_card",
            title: "Electric Field, Potential & Equipotential Principles",
            keyTerm: "Gauss's Theorem",
            bullets: [
              "**Field from potential:** $E = -\\frac{dV}{dr}$; electric field always points in the direction of **steepest potential decrease**.",
              "**Equipotential surfaces:** Two equipotentials can **never intersect** (would imply two $E$ directions at one point), and electric field lines always cross them at $90^\\circ$.",
              "**Electric dipole decay:** Along axial and equatorial lines at $r \\gg a$, $E_{\\text{axial}} = 2 E_{\\text{eq}} \\propto 1/r^3$, whereas potential $V_{\\text{eq}} = 0$ and $V_{\\text{axial}} \\propto 1/r^2$.",
              "**Gauss symmetry shortcut:** Charge $q$ placed at **centre** of cube $\\implies \\Phi_{\\text{face}} = \\frac{q}{6\\varepsilon_0}$; at **one corner** of cube $\\implies \\Phi_{\\text{cube}} = \\frac{q}{8\\varepsilon_0}$.",
            ],
            highlightNote: "Zero potential does NOT automatically guarantee zero electric field (e.g., equatorial line of an electric dipole: $V = 0$ while $E \\neq 0$).",
          },
          {
            type: "formula_card",
            title: "Gauss's Theorem, Potential Energy & Spherical Capacitance",
            formulaLatex: "$$\\Phi_E = \\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{in}}}{\\varepsilon_0} \\quad | \\quad U = \\frac{kq_1 q_2}{r} \\quad | \\quad C_{\\text{sphere}} = 4\\pi\\varepsilon_0 R$$",
            siUnit: "$\\text{N}\\cdot\\text{m}^2/\\text{C}$ (flux), $\\text{J}$ (energy), $\\text{F}$ (capacitance)",
            variables: [
              { symbol: "$q_{\\text{in}}$", meaning: "Total enclosed net charge inside Gaussian surface", unit: "C" },
              { symbol: "$\\varepsilon_0$", meaning: "Permittivity of free space ($8.85 \\times 10^{-12}$)", unit: "F/m" },
              { symbol: "$R$", meaning: "Radius of isolated conducting sphere", unit: "m" },
            ],
            examTip: "Work done moving a charge anywhere on an equipotential surface is strictly $W = q\\Delta V = 0$.",
          },
          {
            type: "chart",
            title: "Charged Spherical Conducting Shell: $E$ vs $V$ Profile ($R = 2\\text{ m}$)",
            chartType: "line",
            xKey: "r",
            xLabel: "Distance r (m) from centre",
            yLabel: "Normalized Magnitude",
            series: [
              { key: "E", label: "Electric Field E", color: "#2563eb" },
              { key: "V", label: "Electric Potential V", color: "#059669" },
            ],
            data: [
              { r: "0", E: 0, V: 10 },
              { r: "1", E: 0, V: 10 },
              { r: "2 (R)", E: 10, V: 10 },
              { r: "4 (2R)", E: 2.5, V: 5 },
              { r: "6 (3R)", E: 1.1, V: 3.3 },
            ],
            caption: "Inside $r < R$: $E = 0$ and $V = V_{\\text{surface}}$ stays flat; outside $r > R$: $E \\propto 1/r^2$ drops steeper than $V \\propto 1/r$.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Flux Through a Cube Face",
            problemStatement:
              "A point charge $q = 8.85\\,\\mu\\text{C}$ sits exactly at the centre of a closed cube of side $10\\text{ cm}$. Find the electric flux passing through **one single face** of the cube.",
            steps: [
              "Total flux exiting all $6$ symmetric faces is $\\Phi_{\\text{total}} = \\frac{q}{\\varepsilon_0}$.",
              "By cube symmetry, one face carries $\\Phi_{\\text{face}} = \\frac{q}{6\\varepsilon_0}$.",
              "Substitute $q = 8.85 \\times 10^{-6}\\text{ C}$ and $\\varepsilon_0 = 8.85 \\times 10^{-12}\\text{ F/m}$: $\\frac{q}{\\varepsilon_0} = 10^6\\text{ N}\\cdot\\text{m}^2/\\text{C}$.",
              "Divide by $6$: $\\Phi_{\\text{face}} = \\frac{10^6}{6} \\approx 1.67 \\times 10^5\\text{ N}\\cdot\\text{m}^2/\\text{C}$.",
            ],
            finalAnswer: "$\\Phi_{\\text{face}} \\approx 1.67 \\times 10^5\\text{ N}\\cdot\\text{m}^2/\\text{C}$ (notice side length $10\\text{ cm}$ is irrelevant!).",
          },
          {
            type: "knowledge_check",
            id: "kc-elec-2",
            prompt: "A cube encloses an electric dipole consisting of charges $+q$ and $-q$ separated by distance $2a$. The total electric flux exiting the cube is:",
            options: ["Zero", "$2q/\\varepsilon_0$", "$q/\\varepsilon_0$", "$q/(6\\varepsilon_0)$"],
            correctIndex: 0,
            explanation: "Net enclosed charge $q_{\\text{in}} = +q + (-q) = 0$, so by Gauss's law total flux $= 0$.",
          },
          {
            type: "knowledge_check",
            id: "kc-elec-3",
            prompt: "Inside a uniformly charged hollow metallic sphere of radius $R$ and potential $V_0$ at its surface, the electric field and potential at the centre are:",
            options: ["$E = 0$, $V = V_0$", "$E = 0$, $V = 0$", "$E = V_0/R$, $V = 0$", "$E = \\infty$, $V = V_0$"],
            correctIndex: 0,
            explanation: "No charge resides inside a conductor so $E = 0$, making potential constant everywhere inside equal to $V_0$.",
          },
        ],
      },
      {
        topicTitle: "Parallel-Plate Capacitors & Dielectrics",
        sectionType: "visual",
        subtitle: "Dielectric constant $K$, capacitor networks & energy sharing",
        shortSummary: "Visual capacitor dielectric effects, series/parallel combinations, and energy loss on charge sharing.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "Parallel-Plate Capacitor & Dielectric Insertion",
            diagramKey: "capacitor_dielectric",
            caption: "Inserting a dielectric slab of constant K increases capacitance by K times.",
          },
          {
            type: "comparison_table",
            title: "Dielectric Insertion: Battery Disconnected vs Connected",
            headers: ["Quantity", "Battery Disconnected", "Battery Remains Connected"],
            rows: [
              ["Charge $Q$", "Constant ($Q_0$)", "Increases to $KQ_0$"],
              ["Voltage $V$", "Decreases to $V_0 / K$", "Constant ($V_0$)"],
              ["Capacitance $C$", "Increases to $KC_0$", "Increases to $KC_0$"],
              ["Electric Field $E$", "Decreases to $E_0 / K$", "Constant ($V_0/d$)"],
              ["Stored Energy $U$", "Decreases to $U_0 / K$", "Increases to $KU_0$"],
            ],
          },
          {
            type: "formula_card",
            title: "Partial Dielectric Slab & Cylindrical / Coalescing Drops",
            formulaLatex: "$$C = \\frac{\\varepsilon_0 A}{d - t + t/K} \\quad | \\quad C_{\\text{big drop}} = n^{1/3} C_{\\text{small}},\\; V_{\\text{big}} = n^{2/3} V_{\\text{small}}$$",
            siUnit: "F (Farad), V (Volt)",
            variables: [
              { symbol: "$t$", meaning: "Thickness of dielectric slab inserted ($t \\le d$)", unit: "m" },
              { symbol: "$n$", meaning: "Number of identical spherical liquid drops coalescing", unit: "dimensionless" },
            ],
            examTip: "If $n = 8$ identical charged drops merge, capacitance doubles ($8^{1/3} = 2$) and potential quadruples ($8^{2/3} = 4$).",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Energy Lost on Capacitor Sharing",
            problemStatement:
              "A $2\\,\\mu\\text{F}$ capacitor charged to $100\\text{ V}$ is disconnected and connected across an uncharged identical $2\\,\\mu\\text{F}$ capacitor. Calculate the electrostatic energy dissipated as heat.",
            steps: [
              "Given: $C_1 = C_2 = 2\\,\\mu\\text{F}$, $V_1 = 100\\text{ V}$, $V_2 = 0\\text{ V}$.",
              "Formula: $\\Delta U = \\frac{1}{2} \\frac{C_1 C_2}{C_1 + C_2} (V_1 - V_2)^2$.",
              "Substitute: $\\Delta U = \\frac{1}{2} \\left(\\frac{2 \\times 2}{2 + 2}\\right) \\mu\\text{F} \\times (100 - 0)^2\\text{ V}^2 = 0.5 \\times 1 \\times 10^4\\,\\mu\\text{J} = 5000\\,\\mu\\text{J} = 5\\text{ mJ}$.",
            ],
            finalAnswer: "$\\Delta U = 5\\text{ mJ}$ (exactly 50% of initial $10\\text{ mJ}$ energy).",
          },
          {
            type: "knowledge_check",
            id: "kc-elec-1",
            prompt: "Two identical capacitors of capacitance $C$ are connected in series and then in parallel. What is the ratio $C_{\\text{series}} : C_{\\text{parallel}}$?",
            options: ["1 : 4", "1 : 2", "2 : 1", "4 : 1"],
            correctIndex: 0,
            explanation: "$C_{\\text{series}} = C/2$ and $C_{\\text{parallel}} = 2C$, so ratio is $(C/2)/(2C) = 1:4$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Electrostatics & Capacitors — Exam Focus & Traps",
      subtitle: "High-yield values, confused concepts & induction rules",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Conductors, Shielding & Induction Essentials",
          points: [
            "Electrostatic induction charges the near face with opposite polarity without contact; a soap bubble always **expands** whether given $+Q$ or $-Q$ charge (outward electrostatic pressure $P = \\sigma^2 / 2\\varepsilon_0$).",
            "Electrostatic shielding (`Faraday cage`): hollow metallic cavity protects sensitive instruments from external static electric fields.",
          ],
        },
        {
          type: "exam_fact",
          category: "trap",
          title: "Common MECEE-BL Examiner Traps",
          points: [
            "**Trap 1:** Mixing up resistor vs capacitor formulas — cutting capacitor plates in area halves $C$, whereas halving plate spacing $d$ **doubles** $C$.",
            "**Trap 2:** Assuming $V = 0 \\implies E = 0$. Counterexample: midway between $+q$ and $-q$, $V = 0$ yet $E = 2kq/a^2 \\neq 0$.",
            "**Trap 3:** Assuming metallic slab ($K = \\infty$) inside capacitor acts like vacuum — a metal slab of thickness $t$ acts as zero resistance inside, reducing effective gap to $(d - t)$ so $C = \\frac{\\varepsilon_0 A}{d - t}$!",
          ],
        },
        {
          type: "flashcard",
          id: "fc-elec-1",
          front: "How many $1\\,\\mu\\text{F}$ capacitors (rated max $200\\text{ V}$ each) are needed to get $1\\,\\mu\\text{F}$ able to withstand $600\\text{ V}$?",
          back: "$9$ capacitors: $3$ in series per row (handles $600\\text{ V}$, gives $1/3\\,\\mu\\text{F}$) $\\times 3$ rows in parallel ($3 \\times 1/3 = 1\\,\\mu\\text{F}$).",
          hint: "Compute $n$ rows $\\times$ $m$ columns.",
        },
        {
          type: "flashcard",
          id: "fc-elec-2",
          front: "What is the dielectric constant $K$ of an ideal metal conductor?",
          back: "$K = \\infty$ (electric field inside a conductor in electrostatic equilibrium is zero!).",
          hint: "Think $E = E_0 / K = 0$.",
        },
        {
          type: "flashcard",
          id: "fc-elec-3",
          front: "What happens to the capacitance of a parallel-plate capacitor when a metal sheet of thickness $t$ is slipped between its plates?",
          back: "$C = \\frac{\\varepsilon_0 A}{d - t}$ (capacitance **increases** because metal reduces effective separation, corresponding to $K = \\infty$ in $\\frac{\\varepsilon_0 A}{d - t + t/K}$).",
          hint: "Set $t/K \\to 0$ as $K \\to \\infty$.",
        },
        {
          type: "flashcard",
          id: "fc-elec-4",
          front: "If $27$ identical charged water drops of radius $r$ coalesce into one big drop, by what factor does surface potential increase?",
          back: "$9$ times ($V_{\\text{big}} = n^{2/3} V_{\\text{small}} = 27^{2/3} = 3^2 = 9$).",
          hint: "Use $V \\propto Q/R$ with $Q' = nQ$ and $R' = n^{1/3}r$.",
        },
      ],
    },
  },
  {
    chapterSlug: "modern-physics",
    title: "Modern Physics — Nuclear, Photoelectric, X-Rays, Semiconductors & Quarks",
    summaryIntro:
      "Highest-yield Modern Physics chapter (12 Qs): nuclear binding energy, Millikan/Thomson electron experiments, photoelectric effect, Bohr H-atom spectra, X-rays, radioactivity, p-n semiconductors, logic gates, quarks, and Big Bang cosmology.",
    learningObjectives: [
      "Calculate photoelectric threshold/stopping potential and radioactive half-life decay.",
      "Compare Lyman/Balmer/Paschen spectral transitions, Bragg X-ray diffraction, and binding energy curves.",
      "Evaluate p-n junction bias, Boolean logic gates (AND/OR/NOT/NOR/NAND), and quark/lepton particle families.",
    ],
    importanceNote: "12 out of 50 Physics questions (single highest-weight Physics chapter in MECEE-BL!).",
    estimatedReadingMinutes: 18,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Nuclear radius $R = R_0 A^{1/3}$ ($R_0 \\approx 1.2\\text{ fm}$); nuclear density $\\rho$ is **constant & independent of $A$**.",
        "Einstein photoelectric equation: $K_{\\max} = eV_0 = h\\nu - \\phi_0$; intensity controls **photocurrent**, frequency controls **$K_{\\max}$**.",
        "Radioactivity: $N = N_0 (1/2)^n$ where $n = t/T_{1/2}$; Mean life $\\tau = 1/\\lambda = 1.44\\,T_{1/2}$.",
        "NAND & NOR are universal logic gates; Hubble's law $v = H_0 d$ supports expanding Big Bang universe.",
      ],
      mustKnowFormulas: [
        { title: "Photoelectric Stopping Potential", latex: "$$eV_0 = \\frac{hc}{\\lambda} - \\phi_0$$", unit: "J (or eV)" },
        { title: "de Broglie Wavelength", latex: "$$\\lambda = \\frac{h}{p} = \\frac{12.27}{\\sqrt{V}}\\text{ \\AA (for } e^-\\text{)}$$", unit: "m" },
        { title: "Bragg's X-ray Law", latex: "$$2d\\sin\\theta = n\\lambda$$", unit: "m" },
      ],
      mnemonics: [
        {
          title: "Hydrogen Spectral Regions",
          hook: "Ly-UV, Bal-Vis, Pas-Bra-Pfund-IR",
          meaning: "Lyman ($n\\to1$) UV, Balmer ($n\\to2$) Visible, Paschen/Brackett/Pfund ($n\\ge3$) Infrared.",
        },
      ],
      quickTable: {
        title: "Truth Table Summary of Logic Gates",
        headers: ["Inputs ($A, B$)", "AND ($A\\cdot B$)", "OR ($A+B$)", "NAND ($\\overline{A\\cdot B}$)", "NOR ($\\overline{A+B}$)", "NOT $A$ ($\\bar{A}$)"],
        rows: [
          ["0, 0", "0", "0", "1", "1", "1"],
          ["0, 1", "0", "1", "1", "0", "1"],
          ["1, 0", "0", "1", "1", "0", "0"],
          ["1, 1", "1", "1", "0", "0", "0"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Nuclear Physics and Electron",
        sectionType: "concept",
        subtitle: "Nucleus binding energy, Thomson/Millikan & photoelectric effect",
        shortSummary: "Binding energy per nucleon ($E=mc^2$), Millikan oil drop, and Einstein photoelectric laws.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "bullet_card",
            title: "Nuclear Stability, Electron Measurement & Photons",
            keyTerm: "6 High-Yield Qs",
            bullets: [
              "**Nuclear Mass Defect:** $\\Delta m = Zm_p + (A-Z)m_n - M$; Binding Energy $= \\Delta m c^2$ ($1\\text{ u} \\approx 931.5\\text{ MeV}$); $^{56}\\text{Fe}$ has peak BE/nucleon ($\\approx 8.8\\text{ MeV}$).",
              "**J.J. Thomson ($e/m$) & Millikan ($e$):** Balance $qE = qvB \\implies v = E/B$; Millikan quantized charge $q = ne$ ($e = 1.6 \\times 10^{-19}\\text{ C}$).",
              "**Photoelectric Laws:** Zero time lag ($<10^{-9}\\text{ s}$); $K_{\\max}$ depends linearly on frequency above threshold $\\nu_0$; saturation current is $\\propto$ intensity.",
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Photoelectric Stopping Potential",
            problemStatement:
              "Work function of a metal is $2.0\\text{ eV}$. Light of photon energy $5.0\\text{ eV}$ strikes it. Find maximum kinetic energy and stopping potential.",
            steps: [
              "Apply Einstein's relation: $K_{\\max} = h\\nu - \\phi_0 = 5.0 - 2.0 = 3.0\\text{ eV}$.",
              "Stopping potential $V_0 = K_{\\max} / e = 3.0\\text{ V}$.",
            ],
            finalAnswer: "$K_{\\max} = 3.0\\text{ eV}$, $V_0 = 3.0\\text{ V}$.",
          },
        ],
      },
      {
        topicTitle: "Atomic Physics, Radioactivity, Electronics & Particle Physics",
        sectionType: "visual",
        subtitle: "Bohr spectrum, X-rays, decay, semiconductors, logic gates & cosmology",
        shortSummary: "Visual Bohr energy levels, p-n junction depletion, digital gates, quarks, and Hubble law.",
        estimatedMinutes: 10,
        blocks: [
          {
            type: "diagram",
            title: "Bohr Hydrogen Spectral Transitions",
            diagramKey: "bohr_hydrogen_spectrum",
            caption: "Radius rn = 0.529 n²/Z Å and Energy En = −13.6 Z²/n² eV.",
          },
          {
            type: "diagram",
            title: "p-n Junction Depletion Layer",
            diagramKey: "pn_junction_diode",
            caption: "Doping with pentavalent P/As forms n-type; trivalent B/In/Al forms p-type.",
          },
          {
            type: "bullet_card",
            title: "Particle Physics & Cosmology (Recent MEC Additions)",
            keyTerm: "Quarks & Big Bang",
            bullets: [
              "**Leptons vs Quarks:** Leptons ($e^-, \\mu, \\tau$ and neutrinos) feel weak/EM force, NOT strong nuclear force. Hadrons are made of **Quarks** (Proton = $uud$, Neutron = $udd$; fractional charges $+2e/3, -e/3$).",
              "**Higgs Boson:** Spin-0 scalar boson giving fundamental particles mass via the Higgs field.",
              "**Cosmology:** Redshift proves galaxies recede; **Hubble's Law** $v = H_0 d$; **Big Bang** supported by Cosmic Microwave Background (~2.7 K).",
            ],
          },
          {
            type: "diagram",
            title: "Logic Gates & Universal NAND / NOR Blocks",
            diagramKey: "logic_gates_truth",
            caption: "AND, OR, NOT and universal NAND/NOR symbols obeying De Morgan's boolean identities.",
          },
          {
            type: "formula_card",
            title: "Radioactive Decay Law & Half-Life",
            formulaLatex: "$$N = N_0 e^{-\\lambda t} = N_0\\left(\\frac{1}{2}\\right)^{t/T_{1/2}} \\quad | \\quad T_{1/2} = \\frac{0.693}{\\lambda} = 0.693\\tau$$",
            siUnit: "$\\text{Bq}$ (1 decay/s)",
            variables: [
              { symbol: "$\\lambda$", meaning: "Disintegration constant (independent of $T, P$)", unit: "s⁻¹" },
              { symbol: "$\\tau$", meaning: "Mean life $= 1/\\lambda$", unit: "s" },
            ],
            examTip: "Activity $A = \\lambda N$; 1 Curie ($\\text{Ci}$) $= 3.7 \\times 10^{10}\\text{ Bq}$.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: de Broglie Electron Wavelength",
            problemStatement:
              "An electron starting from rest is accelerated through a potential difference of $V = 100\\text{ V}$. Find its de Broglie wavelength in Angstroms.",
            steps: [
              "Given: Accelerating voltage $V = 100\\text{ V}$ for an electron.",
              "Shortcut formula: $\\lambda = \\frac{12.27}{\\sqrt{V}}\\,\\text{\\AA}$ (derived from $h/\\sqrt{2meV}$).",
              "Substitute $V = 100$: $\\lambda = \\frac{12.27}{\\sqrt{100}} = \\frac{12.27}{10} = 1.227\\,\\text{\\AA}$.",
            ],
            finalAnswer: "$\\lambda = 1.227\\,\\text{\\AA}$ ($0.1227\\text{ nm}$).",
          },
          {
            type: "knowledge_check",
            id: "kc-mod-1",
            prompt: "After 3 half-lives, what fraction of a radioactive sample remains undecayed?",
            options: ["1/8 (12.5%)", "1/3 (33.3%)", "7/8 (87.5%)", "1/6 (16.7%)"],
            correctIndex: 0,
            explanation: "Remaining fraction = $(1/2)^3 = 1/8$. The decayed fraction is $1 - 1/8 = 7/8$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mod-2",
            prompt: "Which spectral transition in the hydrogen atom emits the longest wavelength (lowest energy) photon in the Balmer series?",
            options: ["$n = 3 \\to n = 2$", "$n = 4 \\to n = 2$", "$n = \\infty \\to n = 2$", "$n = 2 \\to n = 1$"],
            correctIndex: 0,
            explanation: "Smallest energy step ending at $n=2$ is $n=3 \\to n=2$ ($H_\\alpha$ red, $656\\text{ nm}$); $2\\to 1$ belongs to UV Lyman.",
          },
          {
            type: "knowledge_check",
            id: "kc-mod-3",
            prompt: "Adding a trivalent impurity (Indium or Boron) to pure Silicon produces:",
            options: ["p-type semiconductor with holes as majority carriers", "n-type semiconductor with electrons as majority carriers", "Intrinsic superconductor", "Insulator with widened band gap"],
            correctIndex: 0,
            explanation: "Trivalent group-13 dopants create electron-deficient acceptor holes making a p-type extrinsic semiconductor.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Modern Physics — High-Yield Radiations & Gates",
      subtitle: "Must-know MEC recall points",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Alpha, Beta, Gamma & X-Ray Facts",
          points: [
            "Minimum X-ray wavelength $\\lambda_{\\min} = \\frac{12400}{V}\\text{ \\AA}$ depends ONLY on accelerating voltage $V$, not target metal.",
            "Beta decay emits continuous spectrum due to **antineutrino/neutrino** sharing energy; $^{14}\\text{C}$ dating ($T_{1/2} \\approx 5730\\text{ yr}$) dates organic remains.",
            "In extrinsic semiconductors, $n_e n_h = n_i^2$ holds at thermal equilibrium; pure Si/Ge has **negative** temperature coefficient of resistance.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mod-1",
          front: "What is the quark composition of a Proton vs a Neutron?",
          back: "Proton $= uud$ ($+\\frac{2}{3} + \\frac{2}{3} - \\frac{1}{3} = +1$); Neutron $= udd$ ($+\\frac{2}{3} - \\frac{1}{3} - \\frac{1}{3} = 0$).",
          hint: "Up quark $+2e/3$, Down quark $-e/3$.",
        },
        {
          type: "flashcard",
          id: "fc-mod-2",
          front: "How is a NOT gate constructed using a single 2-input NAND or NOR gate?",
          back: "Tie both inputs together ($A = B$) — output becomes $\\overline{A\\cdot A} = \\bar{A}$ (or $\\overline{A+A} = \\bar{A}$).",
          hint: "Boolean idempotent law $A\\cdot A = A$.",
        },
      ],
    },
  },
];
