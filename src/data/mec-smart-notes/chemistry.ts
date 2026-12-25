import type { ChapterSmartNoteSeed } from "./types";

export const CHEMISTRY_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "physical-chemistry",
    title: "Physical Chemistry — Stoichiometry, Equilibrium, Kinetics & Electrochemistry",
    summaryIntro:
      "Highest-weight Physical Chemistry core (17 Qs): mole concept, Bohr/quantum numbers, periodic trends chart, VSEPR hybridization, redox, gas/liquid/solid states, equilibrium & buffers, kinetics, electrochemistry, thermodynamics, and nuclear chemistry.",
    learningObjectives: [
      "Master mole, normality/molarity equivalence, and buffer pH (Henderson equation) calculations.",
      "Compare periodic trends, VSEPR molecular shapes, and 7 crystal systems.",
      "Apply first-order half-life, Galvanic EMF / Nernst ideas, and Hess / Gibbs spontaneity criteria.",
    ],
    importanceNote: "17 out of 50 Chemistry questions (34% of the Chemistry section!).",
    estimatedReadingMinutes: 22,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Quantum rules: $n$ (shell), $l = 0..n-1$ (subshell), $m_l = -l..+l$, $m_s = \\pm 1/2$; orbital nodes $= n - l - 1$.",
        "Equilibrium: $K_p = K_c(RT)^{\\Delta n_g}$; spontaneity $\\Delta G = \\Delta H - T\\Delta S < 0$.",
        "Zero-order $t_{1/2} = \\frac{[A]_0}{2k}$ ($\\propto [A]_0$); First-order $t_{1/2} = \\frac{0.693}{k}$ (independent of $[A]_0$).",
        "Normality $= \\text{Molarity} \\times n\\text{-factor}$; Equivalence $N_1V_1 = N_2V_2$.",
      ],
      mustKnowFormulas: [
        { title: "Henderson Buffer Equation", latex: "$$\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$$", unit: "pH" },
        { title: "First-Order Half-Life", latex: "$$t_{1/2} = \\frac{0.693}{k}$$", unit: "s" },
        { title: "Gibbs & Equilibrium", latex: "$$\\Delta G^\\circ = -RT\\ln K$$", unit: "J/mol" },
      ],
      mnemonics: [
        {
          title: "Electrochemical Polarity",
          hook: "LOAN (Galvanic) vs PANIC (Electrolytic)",
          meaning: "Galvanic: Left Oxidation Anode Negative. Cathode ALWAYS hosts Reduction in both cells!",
        },
      ],
      quickTable: {
        title: "Hybridization & Ideal VSEPR Shapes",
        headers: ["Hybridization", "Bond Angle", "Geometry (0 LP)", "Example"],
        rows: [
          ["$sp$", "$180^\\circ$", "Linear", "$\\ce{CO2}, \\ce{BeCl2}$"],
          ["$sp^2$", "$120^\\circ$", "Trigonal Planar", "$\\ce{BF3}, \\ce{C2H4}$"],
          ["$sp^3$", "$109.5^\\circ$", "Tetrahedral", "$\\ce{CH4}, \\ce{NH4+}$"],
          ["$sp^3d$", "$90^\\circ, 120^\\circ$", "Trigonal Bipyramidal", "$\\ce{PCl5}$"],
          ["$sp^3d^2$", "$90^\\circ$", "Octahedral", "$\\ce{SF6}$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Physical Chemistry Concept Map",
        sectionType: "overview",
        subtitle: "Connecting Mole Stoichiometry, Quantum Shells, States, Equilibrium, Kinetics & Electrochemistry",
        shortSummary: "Roadmap unifying physical constants, equilibrium shifts, rate laws, and thermodynamic spontaneity.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Physical Chemistry Problem-Solving Flow",
            layout: "linear",
            nodes: [
              { label: "Stoichiometry & Solutions", detail: "Convert g/L into moles ($n$), Molarity ($M$), Normality ($N = M\\times n$)" },
              { label: "Atomic Structure & Bonding", detail: "Quantum $(n,l,m_l,m_s)$, VSEPR geometry, dipole $\\mu$" },
              { label: "States & Equilibrium", detail: "$PV = nRT$, $K_p = K_c(RT)^{\\Delta n_g}$, Buffer $\\text{pH}$, $K_{sp}$" },
              { label: "Kinetics, Thermo & Cells", detail: "$t_{1/2} = 0.693/k$, $\\Delta G = \\Delta H - T\\Delta S$, Nernst $E_{\\text{cell}}$" },
            ],
            caption: "Over one-third of all CEE Chemistry marks derive from Physical Chemistry rules and 1-step numericals.",
          },
          {
            type: "bullet_card",
            title: "Universal Gas Constant ($R$) Units & Equivalents",
            keyTerm: "Constants Trap",
            bullets: [
              "**Use $R = 0.0821\\text{ L}\\cdot\\text{atm}/(\\text{mol}\\cdot\\text{K})$** in $PV = nRT$ when pressure is in atm and volume in litres.",
              "**Use $R = 8.314\\text{ J}/(\\text{mol}\\cdot\\text{K})$** (or $\\approx 2\\text{ cal}/(\\text{mol}\\cdot\\text{K})$) in $\\Delta G^\\circ = -RT\\ln K$, activation energy $E_a$, and RMS speed.",
              "**Temperature-Independent Concentrations:** **Molality ($m$)** and **Mole fraction ($\\chi$)** depend on mass only, so they never change with temperature (unlike Molarity $M$ or Normality $N$).",
            ],
            highlightNote: "1 Equivalent Weight $= \\frac{\\text{Molar Mass}}{n\\text{-factor}}$, where $n$-factor is electron change in redox or $\\text{H}^+/\\text{OH}^-$ exchanged in acid-base.",
          },
        ],
      },
      {
        topicTitle: "Basic Concepts and Stoichiometry",
        sectionType: "numerical",
        subtitle: "Mole concept, empirical formula, limiting reagent & percentage yield",
        shortSummary: "Fast stoichiometric ratios, limiting reactant rule, and mass-mole conversions.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "step_by_step",
            title: "Worked Example: Limiting Reagent",
            problemStatement:
              "$4\\text{ g}$ of $\\ce{H2}$ reacts with $32\\text{ g}$ of $\\ce{O2}$ to form water ($\\ce{2H2 + O2 -> 2H2O}$). Find moles of $\\ce{H2O}$ produced.",
            steps: [
              "Moles of $\\ce{H2} = 4/2 = 2\\text{ mol}$; moles of $\\ce{O2} = 32/32 = 1\\text{ mol}$.",
              "Reaction ratio is $2:1$, so both reactants finish completely with $2\\text{ mol}$ $\\ce{H2O}$ ($36\\text{ g}$) formed.",
            ],
            finalAnswer: "$2\\text{ mol}$ ($36\\text{ g}$) of water.",
          },
          {
            type: "formula_card",
            title: "Concentration, Dilution & Equivalence Relations",
            formulaLatex: "$$N = M \\times n\\text{-factor} \\quad | \\quad M_1 V_1 = M_2 V_2 \\quad | \\quad N_1 V_1 = N_2 V_2$$",
            siUnit: "mol/L (Molarity), eq/L (Normality)",
            variables: [
              { symbol: "$m$", meaning: "Molality $= \\frac{\\text{moles solute}}{\\text{kg solvent}}$ (Temp-independent)", unit: "mol/kg" },
              { symbol: "$\\chi_A$", meaning: "Mole fraction $\\frac{n_A}{n_A + n_B}$ ($\\sum \\chi_i = 1$)", unit: "dimensionless" },
            ],
            examTip: "To find the limiting reagent in 5 seconds, divide given moles of each reactant by its stoichiometric coefficient — the SMALLEST ratio runs out first!",
          },
        ],
      },
      {
        topicTitle: "Atomic Structure and Periodicity",
        sectionType: "visual",
        subtitle: "Bohr spectrum, quantum numbers & Period 2 periodic trends chart",
        shortSummary: "Quantum rules ($n, l, m, s$), Aufbau exceptions (Cr, Cu), and ionization energy jumps.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "Atomic Orbital Shapes (s, p, d) & Nodal Planes",
            diagramKey: "atomic_orbitals_shapes",
            caption: "Radial nodes = n − l − 1; Angular nodal planes = l.",
          },
          {
            type: "chart",
            title: "First Ionization Enthalpy Across Period 2 (kJ/mol)",
            chartType: "line",
            xKey: "el",
            xLabel: "Element",
            yLabel: "IE₁ (kJ/mol)",
            series: [{ key: "ie", label: "IE₁", color: "#7C3AED" }],
            data: [
              { el: "Li", ie: 520 },
              { el: "Be", ie: 899 },
              { el: "B", ie: 801 },
              { el: "C", ie: 1086 },
              { el: "N", ie: 1402 },
              { el: "O", ie: 1314 },
              { el: "F", ie: 1681 },
              { el: "Ne", ie: 2081 },
            ],
            caption: "Note Be > B (filled 2s² stability) and N > O (half-filled 2p³ stability) — classic MEC exceptions!",
          },
        ],
      },
      {
        topicTitle: "Chemical Bonding and Redox Reactions",
        sectionType: "concept",
        subtitle: "Ionic/covalent/H-bonding, VSEPR, hybridization & redox balancing",
        shortSummary: "Hydrogen bond effects on boiling point, dipole moment cancellations, and oxidation number shifts.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "bullet_card",
            title: "Bonding & Redox Highlights",
            bullets: [
              "**Dipole Moment:** Symmetrical $\\ce{CO2, BF3, CCl4, SF6}$ have $\\mu = 0$ despite polar bonds; $\\ce{NH3}$ ($1.47\\text{ D}$) $>$ $\\ce{NF3}$ ($0.24\\text{ D}$).",
              "**Hydrogen Bonding:** $\\ce{H2O}$ is liquid while $\\ce{H2S}$ is gas due to intermolecular H-bonding; *o*-nitrophenol has intramolecular H-bond (steam volatile).",
              "**Redox Disproportionation:** $\\ce{Cl2 + 2OH- -> Cl- + ClO- + H2O}$ (Cl goes from $0$ to $-1$ and $+1$).",
            ],
          },
        ],
      },
      {
        topicTitle: "States of Matter",
        sectionType: "concept",
        subtitle: "Kinetic theory, van der Waals real gases, viscosity & 14 Bravais lattices",
        shortSummary: "Real gas $Z = PV/nRT$ compressibility, efflorescence vs deliquescence, and unit cell atoms.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "comparison_table",
            title: "Cubic Unit Cell Packing Fractions",
            headers: ["Cell Type", "Atoms ($Z$)", "Relation ($r$ vs $a$)", "Packing Efficiency"],
            rows: [
              ["Simple Cubic (SC)", "1", "$r = a/2$", "52.4%"],
              ["Body-Centred (BCC)", "2", "$r = \\sqrt{3}a/4$", "68.0%"],
              ["Face-Centred (FCC / CCP)", "4", "$r = a/(2\\sqrt{2})$", "74.0%"],
            ],
          },
          {
            type: "formula_card",
            title: "Real Gas Compressibility & Colligative Elevation",
            formulaLatex: "$$Z = \\frac{PV}{nRT} \\quad | \\quad \\left(P + \\frac{an^2}{V^2}\\right)(V - nb) = nRT \\quad | \\quad \\Delta T_b = i K_b m$$",
            siUnit: "Z = 1 (Ideal gas)",
            variables: [
              { symbol: "$a$", meaning: "Intermolecular attraction parameter (high $a \\implies$ easier liquefaction)", unit: "atm·L²/mol²" },
              { symbol: "$i$", meaning: "van 't Hoff factor ($2$ for NaCl, $3$ for $\\ce{CaCl2}$)", unit: "dimensionless" },
            ],
            examTip: "Gases deviate least from ideality (behave most ideal) at **High Temperature and Low Pressure**.",
          },
        ],
      },
      {
        topicTitle: "Chemical and Ionic Equilibrium",
        sectionType: "numerical",
        subtitle: "Le Chatelier, volumetric normality, $K_{sp}$, buffers & salt hydrolysis",
        shortSummary: "Solubility product precipitation rules, pH buffers, and common-ion suppression.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "bullet_card",
            title: "Equilibrium & Acid-Base Rules",
            bullets: [
              "**Acid-Base Theories:** Arrhenius ($\\text{H}^+/\\text{OH}^-$), Brønsted-Lowry (proton donor/acceptor), Lewis ($\\text{e}^-$ pair acceptor = acid, e.g. $\\ce{BF3, AlCl3}$).",
              "**Common Ion Effect & Precipitation:** Precipitate forms only when ionic product $Q_{sp} > K_{sp}$.",
              "**Salt Hydrolysis:** Salt of strong base + weak acid ($\\ce{CH3COONa}$) gives basic $\\text{pH} > 7$; $\\ce{NH4Cl}$ gives acidic $\\text{pH} < 7$.",
            ],
          },
          {
            type: "formula_card",
            title: "Equilibrium Constants & Buffer Equation",
            formulaLatex: "$$K_p = K_c (RT)^{\\Delta n_g} \\quad | \\quad \\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]} \\quad | \\quad K_{sp}(\\ce{AB2}) = 4s^3$$",
            siUnit: "mol/L (solubility $s$)",
            variables: [
              { symbol: "$\\Delta n_g$", meaning: "Moles of gaseous products minus gaseous reactants" },
              { symbol: "$s$", meaning: "Molar solubility in saturated solution", unit: "mol/L" },
            ],
            examTip: "Equilibrium constant $K_{\\text{eq}}$ depends ONLY on temperature — never on catalyst, concentration, or pressure!",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Buffer pH & Le Chatelier Yield",
            problemStatement:
              "An acidic buffer contains $0.2\\text{ M}$ acetic acid ($\\text{p}K_a = 4.74$) and $0.2\\text{ M}$ sodium acetate. Find the $\\text{pH}$ of this buffer.",
            steps: [
              "Apply Henderson-Hasselbalch: $\\text{pH} = \\text{p}K_a + \\log\\frac{[\\text{Salt}]}{[\\text{Acid}]}$.",
              "Since $[\\text{Salt}] = [\\text{Acid}] = 0.2\\text{ M}$, the ratio is $0.2/0.2 = 1$ and $\\log(1) = 0$.",
              "Therefore $\\text{pH} = 4.74 + 0 = 4.74$ (maximum buffer capacity condition!).",
            ],
            finalAnswer: "$\\text{pH} = 4.74$ (half-neutralization point: $\\text{pH} = \\text{p}K_a$).",
          },
        ],
      },
      {
        topicTitle: "Chemical Kinetics, Electrochemistry, Thermodynamics & Nuclear",
        sectionType: "visual",
        subtitle: "Order/molecularity, Daniell cell, Hess's law, Gibbs energy & radiocarbon",
        shortSummary: "Rate laws, galvanic cell diagram, fuel cell, enthalpy changes, and nuclear half-life.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "diagram",
            title: "Galvanic (Daniell) Electrochemical Cell",
            diagramKey: "electrochemical_cell",
            caption: "Anode Zn undergoes oxidation (−); Cathode Cu undergoes reduction (+); Salt bridge maintains electrical neutrality.",
          },
          {
            type: "diagram",
            title: "Activation Energy Profile With & Without Catalyst",
            diagramKey: "chemical_equilibrium_catalyst",
            caption: "Catalyst lowers activation barrier Ea equally for forward and backward steps without changing ΔH or K_eq.",
          },
          {
            type: "formula_card",
            title: "Faraday's Laws, Nernst & Arrhenius Equations",
            formulaLatex: "$$m = \\frac{E I t}{96500} \\quad | \\quad E_{\\text{cell}} = E^\\circ - \\frac{0.0591}{n}\\log Q \\quad | \\quad k = A e^{-E_a / RT}$$",
            siUnit: "$\\text{V}$ (EMF), $1\\text{ F} = 96500\\text{ C/mol } e^-$",
            variables: [
              { symbol: "$E$", meaning: "Equivalent mass ($M / n\\text{-factor}$)", unit: "g/eq" },
              { symbol: "$Q$", meaning: "Reaction quotient $[\\text{Products}]/[\\text{Reactants}]$" },
            ],
            examTip: "At $25^\\circ\\text{C}$ ($298\\text{ K}$), $\\frac{2.303 RT}{F} = 0.0591\\text{ V}$.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: First-Order Half-Life & Dilution pH",
            problemStatement:
              "A first-order reaction is $75\\%$ complete in $40\\text{ min}$. Find its half-life $t_{1/2}$ and time required for $87.5\\%$ completion.",
            steps: [
              "$75\\%$ completion leaves $25\\% = (1/2)^2$ remaining $\\implies 2$ half-lives $= 40\\text{ min}$.",
              "Therefore $t_{1/2} = 40 / 2 = 20\\text{ min}$.",
              "$87.5\\%$ completion leaves $12.5\\% = (1/2)^3$ remaining $\\implies 3$ half-lives $= 3 \\times 20 = 60\\text{ min}$.",
            ],
            finalAnswer: "$t_{1/2} = 20\\text{ min}$; $t_{87.5\\%} = 60\\text{ min}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-physchem-1",
            prompt: "For an endothermic reaction with negative entropy change ($\\Delta H > 0, \\Delta S < 0$), the reaction is:",
            options: ["Non-spontaneous at all temperatures", "Spontaneous at all temperatures", "Spontaneous only at high T", "Spontaneous only at low T"],
            correctIndex: 0,
            explanation: "Since $\\Delta G = \\Delta H - T\\Delta S$, with $\\Delta H > 0$ and $-T\\Delta S > 0$, $\\Delta G$ is always positive at every $T$.",
          },
          {
            type: "knowledge_check",
            id: "kc-physchem-2",
            prompt: "What is the $\\text{pH}$ of a $10^{-8}\\text{ M}$ aqueous $\\ce{HCl}$ solution at $25^\\circ\\text{C}$?",
            options: ["Between $6.95$ and $7.00$ (slightly acidic)", "$8.00$ (basic)", "Exactly $7.00$", "$6.00$"],
            correctIndex: 0,
            explanation: "Water auto-ionization contributes $10^{-7}\\text{ M}$ $\\ce{H+}$ alongside $10^{-8}\\text{ M}$ from HCl, making $\\text{pH} \\approx 6.96$ (never $>7$ for an acid!).",
          },
          {
            type: "knowledge_check",
            id: "kc-physchem-3",
            prompt: "In an FCC crystal lattice, how many atoms ($Z$) reside per unit cell and what is its packing efficiency?",
            options: ["$Z = 4$, $74\\%$", "$Z = 2$, $68\\%$", "$Z = 1$, $52.4\\%$", "$Z = 6$, $74\\%$"],
            correctIndex: 0,
            explanation: "FCC has 8 corners ($8\\times 1/8 = 1$) + 6 faces ($6\\times 1/2 = 3$) = 4 atoms with $74\\%$ packing.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Physical Chemistry — MEC Formulas & Traps",
      subtitle: "High-frequency constants",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Top Physical Chemistry Pitfalls",
          points: [
            "Pure water $\\text{pH} = 7$ **only at $25^\\circ\\text{C}$** ($K_w = 10^{-14}$). At $90^\\circ\\text{C}$, $K_w$ increases so neutral water has $\\text{pH} < 7$ (still neutral because $[\\text{H}^+] = [\\text{OH}^-]$!).",
            "Catalyst lowers $E_a$ equally for forward and reverse steps — it speeds up attainment of equilibrium but **does not alter $K_{\\text{eq}}$ or $\\Delta H$**.",
            "Zero-order units = $\\text{mol L}^{-1}\\text{s}^{-1}$; First-order = $\\text{s}^{-1}$; Second-order = $\\text{L mol}^{-1}\\text{s}^{-1}$.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-physchem-1",
          front: "How many radial and angular nodes are present in a $3p$ orbital?",
          back: "Radial nodes $= n - l - 1 = 3 - 1 - 1 = 1$; Angular nodes $= l = 1$ (total $n - 1 = 2$ nodes).",
          hint: "For p subshell, $l = 1$.",
        },
        {
          type: "flashcard",
          id: "fc-physchem-2",
          front: "Why does first ionization enthalpy $\\text{IE}_1$ of Nitrogen exceed Oxygen?",
          back: "Nitrogen ($1s^2 2s^2 2p^3$) has an extra-stable symmetrically **half-filled** $2p^3$ subshell compared to Oxygen ($2p^4$).",
          hint: "Compare Hund's exchange energy.",
        },
        {
          type: "flashcard",
          id: "fc-physchem-3",
          front: "How does molar solubility $s$ relate to $K_{sp}$ for $\\ce{Ag2CrO4}$ ($A_2B$ type)?",
          back: "$K_{sp} = (2s)^2 (s) = 4s^3 \\implies s = (K_{sp}/4)^{1/3}$ (compare $\\ce{AgCl}$: $K_{sp} = s^2$).",
          hint: "Count cation and anion stoichiometry ($2\\text{ Ag}^+ + 1\\text{ CrO}_4^{2-}$).",
        },
        {
          type: "flashcard",
          id: "fc-physchem-4",
          front: "Using Faraday's First Law, how many Faradays of charge reduce $1\\text{ mol}$ $\\ce{Al^{3+}}$ to Al metal?",
          back: "$3\\text{ Faradays}$ ($3 \\times 96500\\text{ C}$) because $\\ce{Al^{3+} + 3e- -> Al}$ needs 3 moles of electrons.",
          hint: "Check ion charge $n = 3$.",
        },
      ],
    },
  },
  {
    chapterSlug: "inorganic-chemistry",
    title: "Inorganic Chemistry — Non-Metals, Metallurgy, d-Block & Bio-Metals",
    summaryIntro:
      "10 MEC Questions: hydrogen/ozone/ammonia/halogens/sulphuric acid, extractive metallurgy (calcination vs roasting, zone refining), alkali & 3d transition CFT complexes, Cu/Zn/Hg/Ag/Fe compounds, and biological ion pumps & metal toxicity.",
    learningObjectives: [
      "Contrast metallurgy concentration, calcination vs roasting, smelting, and refining methods.",
      "Identify crystal field splitting ($t_{2g}, e_g$) and common inorganic pigments/salts (blue vitriol, calomel, corrosive sublimate).",
      "Recall biological roles of $\\text{Na}^+/\\text{K}^+$, Mg, Fe, Zn, and toxicity of As, Hg, Pb, Cd.",
    ],
    importanceNote: "10 out of 50 Chemistry questions; direct recall + metallurgical tables win fast marks.",
    estimatedReadingMinutes: 16,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Halogen acid strength in water: $\\ce{HI > HBr > HCl > HF}$ (weakest bond wins); H-bonding makes $\\ce{HF}$ liquid.",
        "Calcination = heating carbonate ore in **limited/absent air**; Roasting = heating sulphide ore in **excess air**.",
        "Vitriols: Blue $\\ce{CuSO4.5H2O}$, White $\\ce{ZnSO4.7H2O}$, Green $\\ce{FeSO4.7H2O}$; Calomel $\\ce{Hg2Cl2}$ vs Corrosive Sublimate $\\ce{HgCl2}$.",
        "Metal toxicity: $\\ce{Hg}$ $\\to$ Minamata, $\\ce{Cd}$ $\\to$ Itai-Itai, $\\ce{As}$ $\\to$ Blackfoot, $\\ce{Pb}$ $\\to$ Plumbism/anemia.",
      ],
      mustKnowFormulas: [
        { title: "Sodium-Potassium Pump Ratio", latex: "$$3\\,\\ce{Na+}\\text{ out} : 2\\,\\ce{K+}\\text{ in per } 1\\,\\text{ATP}$$", unit: "ion ratio" },
      ],
      mnemonics: [
        {
          title: "Calcination vs Roasting",
          hook: "Carbonates Calcination (No air); Sulphides Roasting (O₂)",
          meaning: "Both convert concentrated ores into metal oxides prior to reduction.",
        },
      ],
      quickTable: {
        title: "Common Vitriols, Mercury Salts & Alloys",
        headers: ["Common Name", "Chemical Formula / Composition", "Key MEC Fact"],
        rows: [
          ["Blue Vitriol", "$\\ce{CuSO4.5H2O}$", "4 $\\ce{H2O}$ coordinated, 1 H-bonded (anhydrous is white)"],
          ["White / Green Vitriol", "$\\ce{ZnSO4.7H2O}$ / $\\ce{FeSO4.7H2O}$", "Heptahydrate crystals"],
          ["Calomel vs Corr. Sublimate", "$\\ce{Hg2Cl2}$ vs $\\ce{HgCl2}$", "Insoluble mild mercurous vs soluble toxic mercuric"],
          ["Brass vs Bronze", "Cu + Zn (Brass) vs Cu + Sn (Bronze)", "German silver has Cu + Zn + Ni (**ZERO Ag**!)"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Inorganic Chemistry Map",
        sectionType: "overview",
        subtitle: "Unifying Non-Metal Trends, Metallurgy, CFT Complexes & Bio-Inorganic Pumps",
        shortSummary: "Roadmap connecting periodic anomalies, extraction workflows, and trace-element biochemistry.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Inorganic Chemistry Concept Pillars",
            layout: "linear",
            nodes: [
              { label: "Periodic Trends & Anomalies", detail: "Electronegativity ($F$), Electron Gain ($Cl > F$), Inert pair effect ($Tl^+, Pb^{2+}$)" },
              { label: "Non-Metals & Oxoacids", detail: "$\\ce{H2SO4, HNO3, NH3, O3}$, acidic vs amphoteric vs neutral oxides" },
              { label: "Extractive Metallurgy & CFT", detail: "Concentration $\\to$ Roasting/Calcination $\\to$ Smelting $\\to$ Refining; $t_{2g}/e_g$" },
              { label: "Bio-Inorganic & Toxicity", detail: "$3\\ce{Na+}/2\\ce{K+}$ pump, $\\ce{Mg}$ (Chl), $\\ce{Fe}$ (Hb), Hg/Cd/Pb/As poisoning" },
            ],
            caption: "Memorizing 6 transition-metal salts and 4 heavy-metal toxicities covers nearly half of direct Inorganic MCQs.",
          },
          {
            type: "bullet_card",
            title: "Inert Pair Effect & Diagonal Relationships",
            keyTerm: "Periodicity Exceptions",
            bullets: [
              "**Inert Pair Effect:** Down Groups 13, 14, 15, reluctance of $ns^2$ electrons to participate makes lower oxidation states ($\\text{Tl}^+, \\text{Pb}^{2+}, \\text{Bi}^{3+}$) more stable than $+3, +4, +5$.",
              "**Diagonal Relationship:** $\\ce{Li} \\leftrightarrow \\ce{Mg}$, $\\ce{Be} \\leftrightarrow \\ce{Al}$, $\\ce{B} \\leftrightarrow \\ce{Si}$ share similar ionic charge/radius polarizing power.",
            ],
            highlightNote: "Electron affinity order in Halogens: $\\ce{Cl > F > Br > I}$ (compact $2p$ orbital on F causes inter-electronic repulsion).",
          },
        ],
      },
      {
        topicTitle: "Chemistry of Non-Metals",
        sectionType: "concept",
        subtitle: "Hydrogen isotopes, oxides, ozone, ammonia, nitric acid, halogens & H₂SO₄",
        shortSummary: "Nascent hydrogen, acidic/basic/amphoteric oxides, halogen oxoacids, and SO₂/H₂SO₄.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "diagram",
            title: "Periodic Table Trends, s/p/d Blocks & Anomalies",
            diagramKey: "periodic_trends_blocks",
            caption: "Ionization energy and electronegativity rise across a period while atomic radius expands down a group.",
          },
          {
            type: "comparison_table",
            title: "Important Oxides & Acids Classification",
            headers: ["Type / Acid", "Examples", "Key Feature / Test"],
            rows: [
              ["Amphoteric Oxides", "$\\ce{Al2O3, ZnO, PbO, SnO, BeO}$", "React with BOTH strong acids and strong alkalis"],
              ["Neutral Oxides", "$\\ce{CO, NO, N2O}$", "Do not form salts with acids or bases"],
              ["Ozone ($\\ce{O3}$)", "Bent ($116.8^\\circ$), diamagnetic", "Tails mercury (loses meniscus); turns KI-starch paper blue"],
              ["Carbon Monoxide ($\\ce{CO}$)", "Triple-bonded neutral gas", "Binds Hb ~200–250× stronger than $\\ce{O2}$ (carboxyhemoglobin)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Chemistry of Metals",
        sectionType: "visual",
        subtitle: "Metallurgical flowchart, s-block, 3d CFT, Cu/Zn/Hg/Ag/Fe",
        shortSummary: "Ore concentration-to-refining pipeline, octahedral CFT splitting, and steel manufacturing.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "flowchart",
            title: "General Extractive Metallurgy Sequence",
            layout: "linear",
            nodes: [
              { label: "Ore Concentration", detail: "Froth flotation (sulphides), magnetic, leaching", condition: "Remove gangue" },
              { label: "Oxidation", detail: "Roasting (sulphides + O₂) or Calcination (carbonates)", condition: "Convert to oxide" },
              { label: "Reduction (Smelting)", detail: "C/CO (blast furnace), Al (thermite), or electrolysis", condition: "Add flux → slag" },
              { label: "Refining", detail: "Poling (Cu), Zone refining (ultra-pure Si/Ge), Electro-refining", condition: "99.9%+ pure metal" },
            ],
          },
          {
            type: "bullet_card",
            title: "3d Transition Metals & Crystal Field Theory (CFT)",
            bullets: [
              "**CFT Octahedral Splitting:** Five degenerate $d$-orbitals split into lower-energy $t_{2g}$ ($d_{xy}, d_{yz}, d_{zx}$) and higher-energy $e_g$ ($d_{x^2-y^2}, d_{z^2}$).",
              "**Strong Field Ligands** ($\\ce{CO > CN- > NH3}$): large $\\Delta_o > P$ $\\to$ low-spin complexes; **Weak Field** ($\\ce{H2O > F- > Cl- > Br- > I-}$): high-spin.",
              "**Corrosion (Rusting):** Electrochemical oxidation forming hydrated iron(III) oxide $\\ce{Fe2O3.xH2O}$; prevented by galvanizing (Zn sacrificial anode).",
            ],
          },
        ],
      },
      {
        topicTitle: "Bio-Inorganic Chemistry",
        sectionType: "concept",
        subtitle: "Micronutrients, Na⁺/K⁺ pump & heavy-metal toxicity",
        shortSummary: "Metalloenzymes (Mg in chlorophyll, Fe in Hb, Zn in carbonic anhydrase) and heavy-metal poisoning.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "comparison_table",
            title: "Biological Roles & Heavy-Metal Toxicities",
            headers: ["Metal", "Biological / Toxic Role", "Key Target / Disease"],
            rows: [
              ["$\\ce{Na+, K+}$", "Active $3\\ce{Na+}/2\\ce{K+}$-ATPase & $\\ce{Na+}$-glucose cotransport", "Nerve impulse resting potential ($\\ce{K+}$ inside, $\\ce{Na+}$ outside)"],
              ["$\\ce{Mg^{2+}}, \\ce{Fe^{2+}}$", "Central ion in Chlorophyll ($\\ce{Mg}$); Hemoglobin ($\\ce{Fe}$)", "Also ATP-kinase cofactor ($\\ce{Mg}$), cytochromes ($\\ce{Fe}$/Cu)"],
              ["$\\ce{Hg}, \\ce{Cd}, \\ce{Pb}, \\ce{As}$", "Bind enzyme $-\\text{SH}$ thiol groups, inhibit heme synthesis", "Minamata (Hg), Itai-Itai (Cd), Lead encephalopathy (Pb), Blackfoot (As)"],
            ],
          },
          {
            type: "formula_card",
            title: "Spin-Only Magnetic Moment of 3d Ions",
            formulaLatex: "$$\\mu = \\sqrt{n(n + 2)}\\text{ BM}$$",
            siUnit: "BM (Bohr Magneton)",
            variables: [
              { symbol: "$n$", meaning: "Number of unpaired electrons in d-subshell ($0 \\to 5$)" },
            ],
            examTip: "Check crystal field strength first: weak-field ligands keep high spin, while $\\ce{CN-/CO}$ pair up $t_{2g}$ electrons.",
          },
          {
            type: "step_by_step",
            title: "Worked Example: Spin-Only Magnetic Moment of $\\ce{Fe^{2+}}$ vs $\\ce{Fe^{3+}}$",
            problemStatement:
              "Compare the spin-only magnetic moments of aqueous high-spin $\\ce{Fe^{2+}}$ ($Z=26$) and $\\ce{Fe^{3+}}$ ions.",
            steps: [
              "Neutral Fe ($[\\text{Ar}] 3d^6 4s^2$) loses $4s^2$ electrons first: $\\ce{Fe^{2+}} = 3d^6$ ($4$ unpaired electrons), $\\ce{Fe^{3+}} = 3d^5$ ($5$ unpaired electrons).",
              "Compute $\\mu(\\ce{Fe^{2+}}) = \\sqrt{4(4+2)} = \\sqrt{24} \\approx 4.90\\text{ BM}$.",
              "Compute $\\mu(\\ce{Fe^{3+}}) = \\sqrt{5(5+2)} = \\sqrt{35} \\approx 5.92\\text{ BM}$.",
            ],
            finalAnswer: "$\\ce{Fe^{3+}}$ ($5.92\\text{ BM}$) is more strongly paramagnetic than $\\ce{Fe^{2+}}$ ($4.90\\text{ BM}$).",
          },
          {
            type: "reaction_pathway",
            title: "Balanced Blast Furnace & Extraction Equations",
            steps: [
              { substrate: "$\\ce{2ZnS + 3O2}$", reagent: "Heat (excess air)", condition: "Roasting", product: "$\\ce{2ZnO + 2SO2}$", note: "Sulphide ore" },
              { substrate: "$\\ce{Fe2O3 + 3CO}$", reagent: "Blast furnace", condition: "500–800 K", product: "$\\ce{2Fe + 3CO2}$", note: "Haematite reduction" },
              { substrate: "$\\ce{CaO + SiO2}$", reagent: "Flux + Acidic gangue", product: "$\\ce{CaSiO3}$ (Slag)", note: "Floats over molten Fe" },
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-inorg-1",
            prompt: "Which of the following is the correct order of acid strength in aqueous solution?",
            options: ["$\\ce{HI > HBr > HCl > HF}$", "$\\ce{HF > HCl > HBr > HI}$", "$\\ce{HCl > HF > HBr > HI}$", "$\\ce{HBr > HI > HCl > HF}$"],
            correctIndex: 0,
            explanation: "As bond length increases down Group 17, $\\text{H-X}$ bond dissociation enthalpy drops, making $\\ce{HI}$ the strongest acid.",
          },
          {
            type: "knowledge_check",
            id: "kc-inorg-2",
            prompt: "The sodium-potassium ATPase pump actively transports ions across the plasma membrane in the ratio:",
            options: ["$3\\,\\ce{Na+}$ out : $2\\,\\ce{K+}$ in", "$2\\,\\ce{Na+}$ out : $3\\,\\ce{K+}$ in", "$1\\,\\ce{Na+}$ out : $1\\,\\ce{K+}$ in", "$3\\,\\ce{K+}$ out : $2\\,\\ce{Na+}$ in"],
            correctIndex: 0,
            explanation: "Each ATP hydrolyzed pumps 3 $\\ce{Na+}$ ions outward and 2 $\\ce{K+}$ ions inward, maintaining negative resting potential.",
          },
          {
            type: "knowledge_check",
            id: "kc-inorg-3",
            prompt: "Which industrial reagent is Nessler's reagent, used to detect trace ammonia ($\\ce{NH3}$)?",
            options: ["Alkaline $\\ce{K2[HgI4]}$", "Acidified $\\ce{AgNO3}$", "Fehling's A + B", "Aqueous $\\ce{Na2S2O3}$"],
            correctIndex: 0,
            explanation: "Alkaline potassium tetraiodomercurate(II) gives a brown precipitate or colour with $\\ce{NH3} / \\ce{NH4+}$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Inorganic Chemistry — Quick Salts & Ores Recall",
      subtitle: "Direct MEC facts",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Must-Memorize Inorganic Formulas",
          points: [
            "Lunar caustic = $\\ce{AgNO3}$; Philosopher's wool = $\\ce{ZnO}$; Nessler's reagent = alkaline $\\ce{K2[HgI4]}$ (brown ppt with $\\ce{NH3}$).",
            "Copper matte = molten $\\ce{Cu2S + FeS}$ produced during Bessemerization; Blister copper gets blisters from escaping $\\ce{SO2}$.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-inorg-1",
          front: "Why does ozone ($\\ce{O3}$) cause mercury to lose its meniscus ('tailing of mercury')?",
          back: "Ozone oxidizes liquid Hg surface to mercurous oxide ($\\ce{Hg2O}$), which dissolves in Hg and sticks to glass walls.",
          hint: "Shaking with water restores the meniscus.",
        },
        {
          type: "flashcard",
          id: "fc-inorg-2",
          front: "Compare Calomel vs Corrosive Sublimate formula & solubility.",
          back: "Calomel = $\\ce{Hg2Cl2}$ (insoluble mild mercurous salt); Corrosive Sublimate = $\\ce{HgCl2}$ (water-soluble toxic mercuric salt).",
          hint: "Higher oxidation state $\\text{Hg}^{2+}$ is more covalent/toxic.",
        },
        {
          type: "flashcard",
          id: "fc-inorg-3",
          front: "How much Silver (Ag) is present in German Silver alloy?",
          back: "**0% Silver!** German silver is purely Copper (~50%) + Zinc (~30%) + Nickel (~20%).",
          hint: "Watch the classic naming trap.",
        },
        {
          type: "flashcard",
          id: "fc-inorg-4",
          front: "Which heavy metal causes Itai-Itai disease vs Minamata disease?",
          back: "**Cadmium ($\\ce{Cd}$)** causes Itai-Itai bone softening; **Methylmercury ($\\ce{Hg}$)** causes Minamata neurological disease.",
          hint: "Also check Lead (Plumbism) & Arsenic (Blackfoot).",
        },
      ],
    },
  },
  {
    chapterSlug: "organic-chemistry",
    title: "Organic Chemistry — GOC, Hydrocarbons, Alcohols, Carbonyls & Amines",
    summaryIntro:
      "Equally highest-weighted Chemistry chapter (17 Qs): IUPAC/isomerism, inductive/resonance effects, hydrocarbons & fuel octane/cetane numbers, benzene EAS, SN1 vs SN2 haloalkanes, alcohols/phenols/ethers, aldehydes/ketones/acids, nitro compounds, amines, and Grignard reagents.",
    learningObjectives: [
      "Rank carbocation/carbanion stability using $+I/-I$ and resonance ($+M/-M$) effects.",
      "Predict regioselectivity and products for Markovnikov, ozonolysis, SN1/SN2, aldol, Cannizzaro, and diazonium reactions.",
      "Compare basicity order of primary/secondary/tertiary amines and Grignard synthetic routes.",
    ],
    importanceNote: "17 out of 50 Chemistry questions; reaction maps and isomer counting drive top Chemistry scores.",
    estimatedReadingMinutes: 22,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Carbocation stability: $3^\\circ > 2^\\circ > 1^\\circ > \\text{CH}_3^+$ (stabilized by $+I$ and hyperconjugation); carbanions reverse.",
        "Hückel aromaticity: planar, cyclic, conjugated, $(4n + 2)\\pi$ electrons (Benzene $6\\pi$).",
        "Octane number benchmark: *n*-heptane = 0, **isooctane** = 100; Cetane benchmark: **hexadecane (cetane)** = 100 (diesel).",
        "Carboxylic derivative reactivity (nucleophilic acyl substitution): Acyl chloride $>$ Anhydride $>$ Ester $>$ Amide.",
      ],
      mustKnowFormulas: [
        { title: "Grignard Reaction", latex: "$$\\ce{R-MgX} + \\ce{H2O} \\to \\ce{R-H} + \\ce{Mg(OH)X}$$", unit: "Alkane synthesis" },
      ],
      mnemonics: [
        {
          title: "Ortho/Para vs Meta Directors on Benzene",
          hook: "R-O-N-X Activate Ortho/Para (Halogens Deactivate Ortho/Para)",
          meaning: "$-\\text{OH}, -\\text{NH}_2, -\\text{OCH}_3, -\\text{CH}_3$ activate & direct o/p; $-\\text{NO}_2, -\\text{CHO}, -\\text{COOH}, -\\text{CN}$ deactivate & direct meta.",
        },
      ],
      quickTable: {
        title: "Named Organic Distinction Tests",
        headers: ["Test / Reagent", "Positive Functional Group", "Key Visible Observation"],
        rows: [
          ["Lucas Reagent ($\\ce{ZnCl2/HCl}$)", "$3^\\circ > 2^\\circ > 1^\\circ$ Alcohols", "Immediate ($3^\\circ$), 5 min ($2^\\circ$), none ($1^\\circ$) cloudiness"],
          ["Tollens' ($\\ce{[Ag(NH3)2]+}$)", "All Aldehydes (Aliphatic + Aromatic)", "Silver mirror on test-tube wall"],
          ["Fehling's / Benedict's", "Aliphatic Aldehydes (NOT benzaldehyde)", "Brick-red $\\ce{Cu2O}$ precipitate"],
          ["Iodoform ($\\ce{I2 + NaOH}$)", "$\\ce{CH3CO-}$ & $\\ce{CH3CH(OH)-}$ groups", "Yellow $\\ce{CHI3}$ antiseptic crystals"],
          ["Carbylamine ($\\ce{CHCl3 + KOH}$)", "$1^\\circ$ Amines ONLY (aliphatic/aromatic)", "Foul-smelling isocyanide ($\\ce{R-NC}$) vapour"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Organic Chemistry Map",
        sectionType: "overview",
        subtitle: "Linking GOC Electronic Effects, Hydrocarbons, Halides, Oxygen & Nitrogen Functions",
        shortSummary: "Synthetic reaction roadmap from basic hydrocarbon cracking to functionalized carbonyls and amines.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Organic Synthesis & Reactivity Roadmap",
            layout: "linear",
            nodes: [
              { label: "GOC & Isomerism", detail: "Hybridization ($sp\\to sp^3$), $+I/+M$ stability, chirality ($R/S$, cis/trans)" },
              { label: "Hydrocarbons & Benzene", detail: "Markovnikov ($\\ce{HX}$), ozonolysis, Benzene EAS ($\\text{o/p}$ vs $\\text{meta}$)" },
              { label: "Haloalkanes & Alcohols", detail: "$S_N1$ vs $S_N2$, Williamsons ether, Phenol Reimer-Tiemann" },
              { label: "Carbonyls, Acids & Amines", detail: "Nucleophilic addition, Aldol/Cannizzaro, Diazonium couplings" },
            ],
            caption: "Track electrophile vs nucleophile polarity at every functional carbon to predict mechanisms accurately.",
          },
          {
            type: "bullet_card",
            title: "Carbocation Stability, Acid Strength & Acidity Order",
            keyTerm: "GOC Core Rank",
            bullets: [
              "**Acidic Hydrogen Order:** $-\\text{SO}_3\\text{H} > -\\text{COOH} > \\text{Phenol} > \\text{H}_2\\text{O} > \\text{ROH} > \\text{HC}\\equiv\\text{CH} > \\text{NH}_3 > \\text{Alkane}$.",
              "**Alcohol Reactivity Order:** Esterification & Na-metal (acidic $\\text{O-H}$ cleavage): $1^\\circ > 2^\\circ > 3^\\circ$; Lucas / HX dehydration ($\\text{C-O}$ cleavage): $3^\\circ > 2^\\circ > 1^\\circ$.",
              "**Phenol Acidity:** Electron-withdrawing $-\\text{NO}_2$ boosts acidity (**picric acid** 2,4,6-trinitrophenol decomposes $\\ce{NaHCO3}$ cleanly!).",
            ],
            highlightNote: "Electron-donating groups ($-\\text{CH}_3, -\\text{OCH}_3$) **weaken** carboxylic acid/phenol strength and **boost** aniline basicity.",
          },
        ],
      },
      {
        topicTitle: "General Organic Chemistry",
        sectionType: "concept",
        subtitle: "IUPAC, isomerism, bond fission & electronic effects",
        shortSummary: "Inductive vs resonance effects, electrophiles/nucleophiles, and stereoisomer rules.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "comparison_table",
            title: "Inductive ($I$) vs Resonance ($R / M$) Effects",
            headers: ["Feature", "Inductive Effect", "Resonance / Mesomeric Effect"],
            rows: [
              ["Orbitals Involved", "$\\sigma$-electrons (permanent displacement)", "$\\pi$-electrons / lone pairs (delocalization)"],
              ["Distance Dependence", "Drops sharply after 3–4 carbons", "Transmitted equally along conjugated system"],
              ["Strength Order", "Weak, baseline", "Generally dominates over inductive (except halogens)"],
            ],
          },
          {
            type: "formula_card",
            title: "Degree of Unsaturation (Double Bond Equivalents)",
            formulaLatex: "$$\\text{DU} = C + 1 - \\frac{H + X - N}{2}$$",
            variables: [
              { symbol: "$C, H$", meaning: "Number of Carbon and Hydrogen atoms" },
              { symbol: "$X, N$", meaning: "Number of Halogens ($X$) and Nitrogen ($N$) atoms (ignore Oxygen!)" },
            ],
            examTip: "Each ring OR $\\pi$-bond adds $+1$ to DU (Benzene $\\ce{C6H6}$ has $\\text{DU} = 6+1-3 = 4$: 1 ring + 3 double bonds!).",
          },
        ],
      },
      {
        topicTitle: "Hydrocarbons and Aromatic Hydrocarbons",
        sectionType: "visual",
        subtitle: "Fuel octane/cetane, alkanes, alkenes, alkynes & benzene EAS",
        shortSummary: "Cracking/reforming, Markovnikov vs anti-Markovnikov, terminal alkyne acidity, and benzene reactions.",
        estimatedMinutes: 7,
        blocks: [
          {
            type: "reaction_pathway",
            title: "High-Yield Hydrocarbon & Benzene Transformations",
            steps: [
              { substrate: "Propene ($\\ce{CH3CH=CH2}$)", reagent: "$\\ce{HBr}$ (dark)", condition: "Ionic", product: "2-Bromopropane (Markovnikov)", note: "Carbocation $2^\\circ$" },
              { substrate: "Propene ($\\ce{CH3CH=CH2}$)", reagent: "$\\ce{HBr + R2O2}$", condition: "Peroxide", product: "1-Bromopropane (Anti-Markovnikov)", note: "Free-radical (HBr only)" },
              { substrate: "Ethyne ($\\ce{HC#CH}$)", reagent: "Ammoniacal $\\ce{AgNO3}$", condition: "Test", product: "White ppt $\\ce{Ag2C2}$", note: "Terminal alkyne acidity" },
              { substrate: "Benzene", reagent: "Conc. $\\ce{HNO3 + H2SO4}$", condition: "330 K", product: "Nitrobenzene", note: "Electrophile $\\ce{NO2+}$" },
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Example 1: Reductive Ozonolysis Back-Calculation",
            problemStatement:
              "An alkene undergoes reductive ozonolysis ($\\ce{O3}$, $\\ce{Zn/H2O}$) to yield an equimolar mixture of **acetaldehyde** ($\\ce{CH3CHO}$) and **acetone** ($\\ce{(CH3)2C=O}$). Identify the starting alkene.",
            steps: [
              "Write carbonyl products facing each other: $\\ce{CH3-CH=O}$ and $\\ce{O=C(CH3)2}$.",
              "Remove the two oxygen atoms and fuse the doubly bonded carbons directly together.",
              "Result: $\\ce{CH3-CH=C(CH3)2}$, whose IUPAC name is **2-methylbut-2-ene**.",
            ],
            finalAnswer: "**2-Methylbut-2-ene** ($\\ce{(CH3)2C=CHCH3}$).",
          },
        ],
      },
      {
        topicTitle: "Haloalkanes, Oxygen-Containing & Nitrogen-Containing Functions",
        sectionType: "visual",
        subtitle: "SN1 vs SN2, alcohols/phenols, carbonyls, carboxylic acids, amines & Grignard",
        shortSummary: "Mechanism tables, spirit grades, Tollens/Fehling/iodoform tests, Hoffmann amine separation, and Grignard routes.",
        estimatedMinutes: 9,
        blocks: [
          {
            type: "diagram",
            title: "SN1 Racemization vs SN2 Backside Inversion",
            diagramKey: "sn1_vs_sn2_mechanism",
            caption: "Planar sp² carbocation in SN1 allows front/back attack (± racemic), whereas SN2 forces 180° Walden inversion.",
          },
          {
            type: "comparison_table",
            title: "$S_N1$ vs $S_N2$ Mechanisms",
            headers: ["Property", "$S_N1$ (Unimolecular)", "$S_N2$ (Bimolecular)"],
            rows: [
              ["Rate Law", "Rate $= k[\\text{RX}]$ (1st order)", "Rate $= k[\\text{RX}][\\text{Nu}^-]$ (2nd order)"],
              ["Substrate Reactivity", "$3^\\circ > 2^\\circ > 1^\\circ > \\text{CH}_3\\text{X}$", "$\\text{CH}_3\\text{X} > 1^\\circ > 2^\\circ > 3^\\circ$"],
              ["Intermediate & Solvent", "Planar carbocation; polar protic", "Single transition state (no carbocation); polar aprotic"],
              ["Stereochemistry", "Racemization", "100% Walden inversion"],
            ],
          },
          {
            type: "reaction_pathway",
            title: "Aldehydes, Ketones, Amines & Grignard Master Map",
            steps: [
              { substrate: "$\\ce{CH3CHO}$ (has $\\alpha$-H)", reagent: "Dil. $\\ce{NaOH}$", product: "Aldol ($\\ce{CH3CH(OH)CH2CHO}$)", note: "Aldol condensation" },
              { substrate: "$\\ce{HCHO}$ / $\\ce{C6H5CHO}$ (no $\\alpha$-H)", reagent: "Conc. $\\ce{NaOH}$", product: "$\\ce{CH3OH + HCOONa}$", note: "Cannizzaro disproportionation" },
              { substrate: "$\\ce{R-CONH2}$", reagent: "$\\ce{Br2 + 4KOH}$", product: "$\\ce{R-NH2}$ (1 less C)", note: "Hoffmann bromamide degradation" },
              { substrate: "Aniline", reagent: "$\\ce{CHCl3 + alc. KOH}$", product: "Phenyl isocyanide (foul smell)", note: "Carbylamine test (1° amine only)" },
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Example 2: Victor Meyer Test & Diazonium Synthesis",
            problemStatement:
              "How does the Victor Meyer sequence ($\\ce{P/I2} \\to \\ce{AgNO2} \\to \\ce{HNO2} \\to \\ce{KOH}$) distinguish $1^\\circ, 2^\\circ, 3^\\circ$ alcohols?",
            steps: [
              "Convert $\\ce{ROH} \\to \\ce{RI} \\to \\ce{RNO2}$ (nitroalkane).",
              "React with nitrous acid ($\\ce{HNO2}$): $1^\\circ$ forms **nitrolic acid** (turns **blood red** in alkali); $2^\\circ$ forms **pseudonitrol** (turns **blue**); $3^\\circ$ stays **colourless**.",
            ],
            finalAnswer: "$1^\\circ$ Red, $2^\\circ$ Blue, $3^\\circ$ Colourless (**RBC = Red-Blue-Colourless**).",
          },
          {
            type: "knowledge_check",
            id: "kc-org-1",
            prompt: "Which spirit contains 95.6% ethanol and 4.4% water by mass (constant-boiling azeotrope)?",
            options: ["Rectified spirit", "Absolute alcohol", "Methylated spirit", "Power alcohol"],
            correctIndex: 0,
            explanation: "Rectified spirit is ~95.6% ethanol; absolute alcohol is ~99.5–100% ethanol; methylated spirit adds poisonous methanol; power alcohol mixes ~20% ethanol with petrol.",
          },
          {
            type: "knowledge_check",
            id: "kc-org-2",
            prompt: "Which compound reacts fastest with Lucas reagent (conc. $\\ce{HCl} + \\text{anhydrous }\\ce{ZnCl2}$) to give immediate turbidity?",
            options: ["2-Methylpropan-2-ol ($3^\\circ$)", "Butan-2-ol ($2^\\circ$)", "Butan-1-ol ($1^\\circ$)", "Methanol"],
            correctIndex: 0,
            explanation: "Lucas reaction proceeds via carbocation intermediate: tertiary alcohols form stable $3^\\circ$ carbocations yielding immediate cloudiness.",
          },
          {
            type: "knowledge_check",
            id: "kc-org-3",
            prompt: "Which reagent distinguishes a terminal alkyne (ethyne / propyne) from 2-butyne by forming a white precipitate?",
            options: ["Ammoniacal $\\ce{AgNO3}$ (Tollens' reagent)", "Bromine water", "Neutral $\\ce{FeCl3}$", "Sodium metal only"],
            correctIndex: 0,
            explanation: "Terminal $\\equiv\\text{C-H}$ acidic hydrogen forms insoluble white silver acetylide ($\\ce{R-C#C-Ag}$), whereas internal alkynes lack acidic H.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Organic Chemistry — Name Reactions & Distinction Tests",
      subtitle: "Instant MCQ discriminators",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Key Distinction Tests",
          points: [
            "**Alcohols ($1^\\circ, 2^\\circ, 3^\\circ$):** Lucas reagent (anhydrous $\\ce{ZnCl2}$ + conc. $\\ce{HCl}$): $3^\\circ$ turbidity immediate, $2^\\circ$ ~5 min, $1^\\circ$ no turbidity at room temp.",
            "**Aldehydes vs Ketones:** Tollens' (silver mirror) and Fehling's (red $\\ce{Cu2O}$) positive for aliphatic aldehydes (benzaldehyde fails Fehling's!).",
            "**Iodoform Test ($\\ce{I2 + NaOH} \\to$ yellow $\\ce{CHI3}$):** Given by methyl ketones ($\\ce{CH3CO-}$), acetaldehyde, ethanol, and $2^\\circ$ methyl alcohols.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-org-1",
          front: "What is the order of basic strength of methyl-substituted amines ($\\ce{CH3NH2}, \\ce{(CH3)2NH}, \\ce{(CH3)3N}$) in aqueous solution vs gas phase?",
          back: "In aqueous water: $2^\\circ > 1^\\circ > 3^\\circ > \\ce{NH3}$ (solvation + steric balance). In gas phase: $3^\\circ > 2^\\circ > 1^\\circ > \\ce{NH3}$.",
          hint: "For ethylamines in water: $2^\\circ > 3^\\circ > 1^\\circ > \\ce{NH3}$.",
        },
        {
          type: "flashcard",
          id: "fc-org-2",
          front: "Which aldehyde undergoes Cannizzaro disproportionation instead of Aldol condensation with conc. $\\ce{NaOH}$?",
          back: "Aldehydes with NO $\\alpha$-hydrogen ($\\ce{HCHO}$, $\\ce{C6H5CHO}$, $\\ce{(CH3)3CCHO}$): half oxidized to salt, half reduced to alcohol.",
          hint: "Count hydrogens on the carbon attached to $-\\text{CHO}$.",
        },
        {
          type: "flashcard",
          id: "fc-org-3",
          front: "Which reagent gives Phenols a violet/purple complex and reacts with $2,4$-DNP differently from alcohols?",
          back: "**Neutral $\\ce{FeCl3}$** gives a characteristic **violet colour** with Phenol (whereas Ethanol does not); $2,4$-DNP detects aldehydes/ketones (orange/red hydrazone).",
          hint: "Enolic $-\\text{OH}$ complexes with Fe(III).",
        },
        {
          type: "flashcard",
          id: "fc-org-4",
          front: "How can $1^\\circ, 2^\\circ, 3^\\circ$ amines be separated cleanly in the lab (Hoffmann vs Hinsberg)?",
          back: "**Hoffmann method** uses diethyl oxalate ($1^\\circ$ solid oxamide, $2^\\circ$ liquid oxamic ester, $3^\\circ$ no reaction); **Hinsberg reagent** ($\ce{C6H5SO2Cl}$) separates via KOH solubility.",
          hint: "$1^\\circ$ sulfonamide has acidic N-H soluble in KOH.",
        },
      ],
    },
  },
  {
    chapterSlug: "applied-chemistry",
    title: "Applied Chemistry — Industrial Processes, Polymers & Health Chemicals",
    summaryIntro:
      "3 MEC Questions: continuous vs batch chemical plant operations, Haber/Contact/Ostwald/Solvay industrial processes, uses of industrial inorganic & organic chemicals (formalin, chloropicrin, chloretone, Grignard), polymers, dyes, drugs, fertilizers, and colloids.",
    learningObjectives: [
      "Match major industrial processes (Haber, Contact, Ostwald, Solvay, Diaphragm cell) to their catalysts and products.",
      "Recall exact uses and formulas of formalin, chloropicrin, chloretone, polymers, and fertilizers.",
    ],
    importanceNote: "3 out of 50 Chemistry questions; super scoring because questions test crisp catalyst/process matching.",
    estimatedReadingMinutes: 10,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Haber ($\\ce{NH3}$): Fe + Mo; Contact ($\\ce{H2SO4}$): $\\ce{V2O5}$; Ostwald ($\\ce{HNO3}$): Pt-Rh gauze; Solvay: $\\ce{Na2CO3}$ (NOT $\\ce{K2CO3}$ since $\\ce{KHCO3}$ is too soluble!).",
        "Formalin = 40% aqueous $\\ce{HCHO}$; Chloropicrin = $\\ce{CCl3NO2}$ (tear gas from $\\ce{CHCl3 + HNO3}$); Chloretone = $\\ce{(CH3)2C(OH)CCl3}$ (hypnotic from acetone + $\\ce{CHCl3}$).",
        "Diaphragm / Nelson cell produces $\\ce{NaOH}$ + $\\ce{Cl2}$ + $\\ce{H2}$ from brine; Urea $\\ce{NH2CONH2}$ (~46.6% N) made via ammonium carbamate.",
      ],
      mustKnowFormulas: [
        { title: "Chloropicrin & Chloretone", latex: "$$\\ce{CHCl3 + HNO3 -> CCl3NO2} \\quad | \\quad \\ce{(CH3)2CO + CHCl3 -> Chloretone}$$", unit: "Industrial/Clinical" },
      ],
      mnemonics: [
        {
          title: "Catalysts at a Glance",
          hook: "Ha-Fe, Con-V, Ost-Pt",
          meaning: "Haber uses Fe, Contact uses V₂O₅, Ostwald uses Pt-Rh.",
        },
      ],
      quickTable: {
        title: "Common Polymers, Monomers & Applied Reagents",
        headers: ["Polymer / Material", "Monomer / Ingredients", "Medical / Industrial Use"],
        rows: [
          ["Nylon-6,6", "Adipic acid + Hexamethylenediamine", "Condensation polyamide; surgical sutures & bristles"],
          ["Bakelite", "Phenol + Formaldehyde", "Cross-linked thermosetting electrical insulator"],
          ["Teflon (PTFE)", "Tetrafluoroethene ($\\ce{CF2=CF2}$)", "Chemically inert non-stick coating"],
          ["Natural Rubber / Neoprene", "cis-1,4-Polyisoprene / Chloroprene", "Vulcanized with 3–5% S for elasticity"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Applied Chemistry Map",
        sectionType: "overview",
        subtitle: "Connecting Heavy Chemical Plants, Polymers, Clinical Reagents, Colloids & Radioisotopes",
        shortSummary: "Industrial manufacturing catalysts paired with polymers, pharmaceuticals, and medical radioisotopes.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "From Raw Feedstock to Applied Healthcare & Industry",
            layout: "linear",
            nodes: [
              { label: "Catalytic Gas Plants", detail: "Haber ($\\ce{NH3}$), Contact ($\\ce{H2SO4}$), Ostwald ($\\ce{HNO3}$)" },
              { label: "Bulk Solids & Brine", detail: "Solvay ($\\ce{Na2CO3}$), Diaphragm ($\\ce{NaOH/Cl2}$), Urea ($46.6\\%$ N), Cement" },
              { label: "Polymers, Dyes & Drugs", detail: "Nylon-6,6, Bakelite, Aspirin, Chloropicrin, Chloretone" },
              { label: "Colloids & Radioisotopes", detail: "Hardy-Schulze rule, isotonic saline, $^{60}\\text{Co}$, $^{131}\\text{I}$" },
            ],
            caption: "Look for direct monomer-to-polymer matching and catalyst-to-process questions in MEC Applied Chemistry.",
          },
          {
            type: "bullet_card",
            title: "Clinical Radioisotopes, Colloids & Drug Classes",
            keyTerm: "Medical Applications",
            bullets: [
              "**Radioisotopes:** $^{131}\\text{I}$ treats thyroid goitre/cancer; $^{60}\\text{Co}$ radiotherapy; $^{99m}\\text{Tc}$ diagnostic imaging.",
              "**Hardy-Schulze Coagulation Rule:** Higher charge on oppositely charged flocculating ion causes stronger precipitation ($\\ce{Al^{3+} > Ba^{2+} > Na+}$ for negative sols like $\\ce{As2S3}$).",
              "**Gold Number:** Smaller Gold Number indicates **stronger** protective colloid power (**Gelatin** has very tiny gold number = strongest protector!).",
            ],
            highlightNote: "DDT and BHC are organochlorine pesticides; NPK fertilizers supply Nitrogen, Phosphorus, and Potassium.",
          },
        ],
      },
      {
        topicTitle: "Chemical Industry and Industrial Manufacturing",
        sectionType: "visual",
        subtitle: "Continuous vs batch, cement, paper/pulp & 6 named chemical processes",
        shortSummary: "Side-by-side table of Haber, Contact, Ostwald, Diaphragm cell, Solvay, and Ammonium carbamate processes.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "comparison_table",
            title: "Major Industrial Processes Reference",
            headers: ["Process", "Raw Materials", "Catalyst / Key Step", "Final Product"],
            rows: [
              ["Haber Process", "$\\ce{N2 + 3H2}$", "Fe + Mo promoter, 200 atm, 450°C", "$\\ce{NH3}$"],
              ["Ostwald Process", "$\\ce{NH3 + O2}$", "Pt–Rh gauze, 800°C", "$\\ce{HNO3}$"],
              ["Contact Process", "$\\ce{SO2 + O2}$", "$\\ce{V2O5}$ (vanadium pentoxide)", "$\\ce{H2SO4}$ (via oleum)"],
              ["Solvay Process", "Brine + $\\ce{NH3 + CO2}$", "$\\ce{NaHCO3}$ ppt → calcination", "$\\ce{Na2CO3}$"],
              ["Diaphragm Cell", "Aqueous $\\ce{NaCl}$ brine", "Electrolysis (asbestos diaphragm)", "$\\ce{NaOH + Cl2 + H2}$"],
              ["Ammonium Carbamate", "$\\ce{2NH3 + CO2}$", "High $P$, dehydration", "Urea $\\ce{NH2CONH2}$"],
            ],
          },
          {
            type: "reaction_pathway",
            title: "Balanced Industrial Synthesis Reactions",
            steps: [
              { substrate: "$\\ce{N2 + 3H2}$", reagent: "Fe + Mo, 450°C, 200 atm", product: "$\\ce{2NH3}$ ($\\Delta H < 0$)", note: "Haber Process" },
              { substrate: "$\\ce{2SO2 + O2}$", reagent: "$\\ce{V2O5}$, 450°C", product: "$\\ce{2SO3}$", note: "Contact Process" },
              { substrate: "$\\ce{SO3 + H2SO4}$", reagent: "Oleum $\\ce{H2S2O7}$", condition: "+ $\\ce{H2O}$", product: "$\\ce{2H2SO4}$", note: "Avoids acid mist" },
            ],
          },
        ],
      },
      {
        topicTitle: "Applications of Chemicals and Chemistry in Service to Mankind",
        sectionType: "concept",
        subtitle: "Industrial chemicals (black/red Cu oxide, formalin, chloropicrin), polymers & colloids",
        shortSummary: "Key applications of heavy water, H₂O₂, CuO/Cu₂O, polymers, drugs, fertilizers, and osmotic pressure.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "Industrial Polymers, Monomers & Elastomers Map",
            diagramKey: "polymer_monomer_map",
            caption: "Distinguish zero-loss addition chains (Polythene, PVC, Teflon) from condensation step-growth polymers (Nylon-6,6, Bakelite).",
          },
          {
            type: "bullet_card",
            title: "Applied Inorganic, Organic & Health Chemicals",
            bullets: [
              "**Copper Oxides:** Red oxide ($\\ce{Cu2O}$, brick-red ppt in Fehling's/Benedict's test, ruby glass); Black oxide ($\\ce{CuO}$, oxidizing & ceramic pigment).",
              "**Heavy Water ($\\ce{D2O}$) & $\\ce{H2O2}$:** $\\ce{D2O}$ used as nuclear reactor moderator; $\\ce{H2O2}$ acts as antiseptic, rocket propellant, and both oxidant/reductant.",
              "**Polymers & Drugs:** Nylon-6,6 (hexamethylenediamine + adipic acid); Bakelite (phenol + formaldehyde); Aspirin (analgesic/antipyretic); Paracetamol.",
              "**Colloids & Osmotic Pressure:** Tyndall scattering & Brownian movement; isotonic solutions ($\\Pi_1 = \\Pi_2$, 0.9% w/v NaCl saline) prevent RBC hemolysis/crenation.",
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Nitrogen Percentage in Urea Fertilizer",
            problemStatement:
              "Calculate the theoretical mass percentage of Nitrogen in pure Urea ($\\ce{NH2CONH2}$; atomic masses $\\text{N}=14, \\text{C}=12, \\text{O}=16, \\text{H}=1$).",
            steps: [
              "Molar mass of $\\ce{NH2CONH2} = 14 + 2(1) + 12 + 16 + 14 + 2(1) = 60\\text{ g/mol}$.",
              "Total mass of Nitrogen atoms ($2\\times 14$) $= 28\\text{ g}$.",
              "$\\text{Percentage of } N = \\frac{28}{60}\\times 100 = 46.67\\%$.",
            ],
            finalAnswer: "$46.67\\%$ Nitrogen (highest solid N fertilizer).",
          },
          {
            type: "knowledge_check",
            id: "kc-app-1",
            prompt: "Why cannot Potassium Carbonate ($\\ce{K2CO3}$) be manufactured by the Solvay ammonia-soda process?",
            options: ["$\\ce{KHCO3}$ is too soluble in water to precipitate", "$\\ce{KCl}$ does not dissolve in brine", "$\\ce{NH3}$ reacts irreversibly with $\\ce{K+}$", "$\\ce{K2CO3}$ decomposes at room temperature"],
            correctIndex: 0,
            explanation: "Unlike sparingly soluble $\\ce{NaHCO3}$, potassium bicarbonate ($\\ce{KHCO3}$) stays dissolved so filtration fails.",
          },
          {
            type: "knowledge_check",
            id: "kc-app-2",
            prompt: "What happens when red blood cells (RBCs) are placed in a hypertonic $2\\%$ NaCl solution?",
            options: ["They shrink (crenation) due to exosmosis", "They swell and burst (hemolysis)", "No net osmotic movement", "Solute crystallizes inside nucleus"],
            correctIndex: 0,
            explanation: "Normal saline is $0.9\\%$ w/v NaCl (isotonic). Water moves out of RBCs into hypertonic $2\\%$ solution, causing crenation.",
          },
          {
            type: "knowledge_check",
            id: "kc-app-3",
            prompt: "Why is small amount of Gypsum ($\\ce{CaSO4.2H2O}$) mixed into Portland cement clinker?",
            options: ["To retard flash setting time", "To double compressive hardness immediately", "To make cement waterproof", "To lower kiln fuel cost"],
            correctIndex: 0,
            explanation: "Gypsum slows down rapid hydration of tricalcium aluminate so builders have workable setting time.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Applied Chemistry — Exam Checklist",
      subtitle: "Quick facts",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Cement & Paper Essentials",
          points: [
            "Gypsum ($\\ce{CaSO4.2H2O}$) is added to Portland cement clinker to **slow down setting time**.",
            "Kraft (sulphate) process removes lignin from wood pulp using $\\ce{NaOH + Na2S}$.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-app-1",
          front: "Write the chemical reaction and use of Chloropicrin vs Chloretone.",
          back: "Chloropicrin ($\\ce{CCl3NO2}$, from $\\ce{CHCl3 + HNO3}$) = tear gas/insecticide; Chloretone ($\\ce{(CH3)2C(OH)CCl3}$, from acetone + $\\ce{CHCl3}$) = hypnotic drug.",
          hint: "Both derive from chloroform ($\\ce{CHCl3}$).",
        },
        {
          type: "flashcard",
          id: "fc-app-2",
          front: "What is Formalin?",
          back: "$40\\%$ aqueous solution of formaldehyde ($\\ce{HCHO}$), used to preserve biological specimens.",
          hint: "Also contains ~8% methanol stabilizer.",
        },
        {
          type: "flashcard",
          id: "fc-app-3",
          front: "Which radioisotope treats thyroid gland disorders and which emits therapeutic $\\gamma$-rays for tumours?",
          back: "Iodine-131 ($^{131}\\text{I}$) for thyroid; Cobalt-60 ($^{60}\\text{Co}$) for cancer radiotherapy.",
          hint: "Thyroid concentrates iodine.",
        },
        {
          type: "flashcard",
          id: "fc-app-4",
          front: "Differentiate Antipyretic vs Analgesic vs Antibiotic using one drug example each.",
          back: "**Paracetamol/Aspirin** = Analgesic (pain) + Antipyretic (fever); **Penicillin/Amoxicillin** = Antibiotic (kills bacteria).",
          hint: "Aspirin also acts as antiplatelet blood thinner.",
        },
      ],
    },
  },
  {
    chapterSlug: "analytical-chemistry",
    title: "Analytical Chemistry — Qualitative Tests, Separation & Titrations",
    summaryIntro:
      "3 MEC Questions: acidic/basic radical qualitative analysis, unsaturation/functional/Lassaigne's hetero-element tests, biomolecule tests, filtration/distillation/chromatography/atmolysis, and acid-base/redox/complexometric titrations.",
    learningObjectives: [
      "Assign cations to Qualitative Groups I–VI with their group reagents and flame colors.",
      "Perform Lassaigne's extract tests for N, S, and halogens plus carbohydrate/protein/fat lab tests.",
      "Choose indicators by pH equivalence and differentiate iodometry vs iodimetry vs EDTA.",
    ],
    importanceNote: "3 out of 50 Chemistry questions; analytical test exceptions appear regularly.",
    estimatedReadingMinutes: 10,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Lassaigne's test fuses organic compound with metallic **Na**: Prussian blue ($\\ce{Fe4[Fe(CN)6]3}$) confirms N; violet with sodium nitroprusside confirms S; Blood red $\\ce{[Fe(SCN)]^{2+}}$ confirms N + S together.",
        "Iodimetric titration uses standard $\\ce{I2}$ directly; Iodometric titration liberates $\\ce{I2}$ from $\\ce{KI}$ and titrates with $\\ce{Na2S2O3}$.",
        "Complexometric EDTA titration measures water hardness ($\\ce{Ca^{2+}, Mg^{2+}}$) using Eriochrome Black T indicator.",
      ],
      mustKnowFormulas: [
        { title: "Atmolysis (Graham's Law)", latex: "$$\\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}$$", unit: "Gas separation" },
      ],
      mnemonics: [
        {
          title: "Indicator Selection",
          hook: "Phenolphthalein loves Strong Base; Methyl Orange loves Strong Acid",
          meaning: "Weak acid + Strong base (equiv pH > 7) → Phenolphthalein (8.3–10); Strong acid + Weak base (equiv pH < 7) → Methyl Orange (3.1–4.4).",
        },
      ],
      quickTable: {
        title: "Qualitative Cation Groups I–V Summary",
        headers: ["Cation Group", "Group Reagent", "Precipitate Form & Example"],
        rows: [
          ["Group I", "Dilute $\\ce{HCl}$", "White Chlorides ($\\ce{AgCl, PbCl2, Hg2Cl2}$)"],
          ["Group II", "$\\ce{H2S}$ in acidic dil. $\\ce{HCl}$", "Sulphides ($\\ce{CuS}$ black, $\\ce{CdS}$ yellow, $\\ce{Sb2S3}$ orange)"],
          ["Group III", "$\\ce{NH4OH + NH4Cl}$", "Hydroxides ($\\ce{Fe(OH)3}$ reddish-brown, $\\ce{Al(OH)3}$ white gelatinous)"],
          ["Group IV", "$\\ce{H2S}$ in basic $\\ce{NH4OH}$", "Sulphides ($\\ce{ZnS}$ white, $\\ce{MnS}$ buff, $\\ce{NiS/CoS}$ black)"],
          ["Group V", "$\\ce{(NH4)2CO3}$ in $\\ce{NH4OH}$", "White Carbonates ($\\ce{BaCO3, SrCO3, CaCO3}$); **flame colours!**"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Analytical Chemistry Map",
        sectionType: "overview",
        subtitle: "Qualitative Cation/Hetero-Element Tests, Separation Methods & Volumetric Titrations",
        shortSummary: "Diagnostic workflow connecting wet qualitative groups, chromatographic Rf, and titration equivalence.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Analytical Chemistry Identification Sequence",
            layout: "linear",
            nodes: [
              { label: "Purify & Separate Mixture", detail: "Sublimation, fractional/vacuum distillation, chromatography ($R_f$)" },
              { label: "Preliminary & Flame Tests", detail: "Volatile chlorides reveal $\\ce{Na, K, Ca, Ba, Cu}$ emission colours" },
              { label: "Wet Cation Groups & Lassaigne", detail: "Groups I–V ($K_{sp}$ control); Na-fusion for N, S, X; Molisch/Biuret" },
              { label: "Quantitative Volumetric Titration", detail: "$N_1 V_1 = N_2 V_2$: KMnO₄, Iodometry, EDTA hardness" },
            ],
            caption: "Common ion effect ($\text{NH}_4\text{Cl} + \text{NH}_4\text{OH}$ suppressing $[\text{OH}^-]$) ensures Group III precipitates before Group IV/Mg!",
          },
          {
            type: "bullet_card",
            title: "Beilstein & Silver Halide Precipitation Checks",
            keyTerm: "Halogen Analysis",
            bullets: [
              "**Beilstein Test:** Copper wire gives green flame with halogen compounds (but **urea** also gives false positive!).",
              "**Lassaigne's Halogen Precipitates ($\ce{AgNO3 + HNO3}$):** $\\ce{AgCl}$ = curdy white (soluble in $\\ce{NH4OH}$); $\\ce{AgBr}$ = pale yellow (sparingly soluble); $\\ce{AgI}$ = bright yellow (insoluble in $\\ce{NH4OH}$).",
            ],
            highlightNote: "Always acidify Lassaigne's extract with dil. $\\ce{HNO3}$ and boil before adding $\\ce{AgNO3}$ to expel $\\ce{HCN}$ / $\\ce{H2S}$ interference!",
          },
        ],
      },
      {
        topicTitle: "Chemical Tests",
        sectionType: "visual",
        subtitle: "Acid/basic radicals, Lassaigne's extract & biomolecule tests",
        shortSummary: "Cation groups, Lassaigne's nitrogen/sulphur/halogen colors, and Molisch/Biuret/Sudan tests.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "diagram",
            title: "Flame Test Colors & Wet Cation Groups I–IV",
            diagramKey: "qualitative_flame_cation",
            caption: "Concentrated HCl converts metal salts to volatile chlorides showing characteristic Bunsen flame spectra.",
          },
          {
            type: "comparison_table",
            title: "Biomolecule & Lassaigne's Analytical Tests",
            headers: ["Test Name", "Detects", "Positive Observation"],
            rows: [
              ["Molisch Test", "All carbohydrates", "Violet ring at acid junction ($\\alpha$-naphthol + $\\ce{H2SO4}$)"],
              ["Benedict's / Fehling's", "Reducing sugars (glucose, maltose; NOT sucrose)", "Brick-red $\\ce{Cu2O}$ precipitate"],
              ["Biuret / Xanthoproteic", "Proteins / peptide bonds", "Violet color (Biuret); Yellow (conc. $\\ce{HNO3}$)"],
              ["Sudan III / Acrolein", "Fats & Lipids (glycerol)", "Red droplets (Sudan III); pungent acrolein with $\\ce{KHSO4}$"],
              ["Lassaigne's Prussian Blue", "Nitrogen in organic compound", "Blue colour with $\\ce{FeSO4 / FeCl3 / HCl}$"],
            ],
          },
        ],
      },
      {
        topicTitle: "Separation Techniques",
        sectionType: "concept",
        subtitle: "Crystallization, distillation types, paper chromatography & atmolysis",
        shortSummary: "Matching boiling point gaps, thermal sensitivity, and Rf paper chromatography.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Purification & Chromatography Matching",
            bullets: [
              "**Sublimation:** Solids directly to vapour (camphor, naphthalene, $\\ce{I2}$, benzoic acid).",
              "**Distillation:** Simple ($\\Delta\\text{BP} > 25^\\circ\\text{C}$); Fractional ($\\Delta\\text{BP} < 25^\\circ\\text{C}$); **Vacuum (reduced pressure)** for liquids decomposing near BP (glycerol).",
              "**Paper Chromatography:** Partition principle; $R_f = \\frac{\\text{Distance moved by solute}}{\\text{Distance moved by solvent front}} \\le 1$.",
              "**Atmolysis:** Separates gases based on diffusion rates ($\\ce{^{235}UF6}$ vs $\\ce{^{238}UF6}$).",
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Paper Chromatography Retention Factor ($R_f$)",
            problemStatement:
              "In ascending paper chromatography, the solvent front travels $12.0\\text{ cm}$ above the baseline while Amino Acid A moves $4.5\\text{ cm}$ and Amino Acid B moves $9.0\\text{ cm}$. Find their $R_f$ values.",
            steps: [
              "Apply $R_f = \\frac{\\text{Distance moved by component}}{\\text{Distance moved by solvent front}}$.",
              "For Amino Acid A: $R_f(A) = \\frac{4.5}{12.0} = 0.375$.",
              "For Amino Acid B: $R_f(B) = \\frac{9.0}{12.0} = 0.75$.",
            ],
            finalAnswer: "$R_f(A) = 0.375$, $R_f(B) = 0.75$ ($R_f$ is unitless and always $\\le 1$).",
          },
        ],
      },
      {
        topicTitle: "Titration",
        sectionType: "concept",
        subtitle: "Acid-base indicators, permanganometric, iodometric & EDTA titration",
        shortSummary: "Self-indicator $\\ce{KMnO4}$, starch-$\\ce{I2}$, and complexometric hardness titration.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Titration Methods",
            bullets: [
              "**Permanganometric:** $\\ce{KMnO4}$ acts as **self-indicator** in dilute $\\ce{H2SO4}$ medium ($\\ce{MnO4- + 8H+ + 5e- -> Mn^{2+} + 4H2O}$). Never use $\\ce{HCl}$ (oxidized to $\\ce{Cl2}$!).",
              "**Brown Ring Test ($\\ce{NO3-}$):** Fresh $\\ce{FeSO4}$ + conc. $\\ce{H2SO4}$ gives $\\ce{[Fe(H2O)5(NO)]^{2+}}$.",
            ],
          },
          {
            type: "formula_card",
            title: "Volumetric Normality Law & Paper Chromatography Rf",
            formulaLatex: "$$N_1 V_1 = N_2 V_2 \\quad | \\quad R_f = \\frac{\\text{Distance moved by solute}}{\\text{Distance moved by solvent front}}$$",
            siUnit: "Normality (eq/L), $R_f \\le 1$ (dimensionless)",
            variables: [
              { symbol: "$N = M \\times n$", meaning: "$n$-factor = electron change (redox) or ionizable H⁺/OH⁻" },
            ],
            examTip: "In acidic medium, $n$-factor of $\\ce{KMnO4}$ ($\\text{Mn}^{+7} \\to \\text{Mn}^{2+}$) is **$5$**; neutral is **$3$**; strongly basic is **$1$**.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical: Permanganometric Titration Equivalence",
            problemStatement:
              "Find the volume of $0.02\\text{ M}$ acidic $\\ce{KMnO4}$ needed to completely oxidize $25\\text{ mL}$ of $0.05\\text{ M}$ oxalic acid ($\\ce{H2C2O4}$, $n$-factor $= 2$).",
            steps: [
              "Acidic $\\ce{KMnO4}$ has $n\\text{-factor} = 5 \\implies N_1 = 0.02 \\times 5 = 0.10\\text{ N}$.",
              "Oxalic acid ($\\ce{C2O4^{2-} -> 2CO2 + 2e-}$) has $n\\text{-factor} = 2 \\implies N_2 = 0.05 \\times 2 = 0.10\\text{ N}$.",
              "Apply $N_1 V_1 = N_2 V_2 \\implies 0.10 \\times V_1 = 0.10 \\times 25 \\implies V_1 = 25\\text{ mL}$.",
            ],
            finalAnswer: "$25\\text{ mL}$ of $0.02\\text{ M } \\ce{KMnO4}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-ana-1",
            prompt: "In Lassaigne's sodium fusion test, formation of a blood-red colour on adding $\\ce{FeCl3}$ confirms the presence of:",
            options: ["Both Nitrogen and Sulphur together ($\\ce{SCN-}$)", "Nitrogen alone", "Sulphur alone", "Chlorine and Bromine"],
            correctIndex: 0,
            explanation: "Both N and S fuse with Na to form sodium thiocyanate ($\\ce{NaSCN}$), forming blood-red $\\ce{[Fe(SCN)]^{2+}}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-ana-2",
            prompt: "Which separation method purifies high-boiling organic liquids like glycerol that decompose below their normal boiling point?",
            options: ["Distillation under reduced pressure (vacuum distillation)", "Simple distillation", "Sublimation", "Fractional crystallization"],
            correctIndex: 0,
            explanation: "Lowering external pressure reduces boiling temperature safely below the thermal decomposition point.",
          },
          {
            type: "knowledge_check",
            id: "kc-ana-3",
            prompt: "Why is dilute $\\ce{H2SO4}$ (never $\\ce{HCl}$) used to acidify $\\ce{KMnO4}$ titrations?",
            options: ["$\\ce{KMnO4}$ oxidizes $\\ce{HCl}$ into $\\ce{Cl2}$ gas", "$\\ce{HCl}$ forms insoluble $\\ce{KCl}$", "$\\ce{H2SO4}$ acts as an indicator", "$\\ce{HCl}$ turns phenolphthalein red"],
            correctIndex: 0,
            explanation: "Permanganate ions oxidize chloride ions ($\\ce{Cl- -> Cl2}$), distorting the titration volume.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Analytical Chemistry — Flame Colors & Group Reagents",
      subtitle: "Quick recall",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Characteristic Flame Test Colours",
          points: [
            "Sodium ($\\ce{Na+}$): Golden yellow | Potassium ($\\ce{K+}$): Lilac/Violet | Calcium ($\\ce{Ca^{2+}}$): Brick red | Strontium ($\\ce{Sr^{2+}}$): Crimson red | Barium ($\\ce{Ba^{2+}}$): Apple green | Copper ($\\ce{Cu^{2+}}$): Bluish-green.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-ana-1",
          front: "Differentiate Iodimetric vs Iodometric titrations.",
          back: "Iodimetry uses a standard $\\ce{I2}$ solution directly to titrate reducing agents; Iodometry titrates $\\ce{I2}$ liberated indirectly from excess $\\ce{KI}$ by oxidants against thiosulphate.",
          hint: "Both use Starch as indicator (blue → colourless).",
        },
        {
          type: "flashcard",
          id: "fc-ana-2",
          front: "What indicator & titrant measure permanent/total hardness of water via complexometry?",
          back: "Standard $\\ce{EDTA}$ titrant with **Eriochrome Black T (EBT)** indicator at $\\text{pH } 10$ buffer (wine-red $\\to$ steel blue endpoint).",
          hint: "Chelates $\\ce{Ca^{2+}}$ and $\\ce{Mg^{2+}}$.",
        },
        {
          type: "flashcard",
          id: "fc-ana-3",
          front: "Why is $\\ce{NH4Cl}$ added along with $\\ce{NH4OH}$ in Qualitative Group III?",
          back: "Common $\\ce{NH4+}$ ions suppress $\\ce{NH4OH}$ ionization so low $[\\ce{OH-}]$ precipitates only low-$K_{sp}$ hydroxides ($\\ce{Fe^{3+}, Al^{3+}, Cr^{3+}}$) without precipitating $\\ce{Mg(OH)2}$!",
          hint: "Classic Common Ion Effect application.",
        },
        {
          type: "flashcard",
          id: "fc-ana-4",
          front: "Which indicator is used when titrating a weak acid ($\\ce{CH3COOH}$) against a strong base ($\\ce{NaOH}$)?",
          back: "**Phenolphthalein** (transitions around pH 8.3–10.0, matching the basic hydrolysis pH ~8.7 at equivalence point).",
          hint: "Methyl orange changes in acidic pH 3.1–4.4 and misses the steep jump.",
        },
      ],
    },
  },
];
