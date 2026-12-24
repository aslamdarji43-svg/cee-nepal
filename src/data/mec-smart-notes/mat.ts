import type { ChapterSmartNoteSeed } from "./types";

export const MAT_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "mat-verbal-reasoning",
    title: "Verbal Reasoning — Analogy, Odd-One-Out, Coding & Direction Methods",
    summaryIntro:
      "5 out of 20 MAT Questions. Official MEC specifies Verbal Reasoning weight (5 Qs); the strategy breakdowns below are organizational study guides.",
    learningObjectives: [
      "Solve word analogies using exact bridge relationships (cause-effect, tool-user, intensity, medical-specialty).",
      "Decode letter-shift (EJOTY) puzzles and track N/E/S/W compass vectors cleanly.",
    ],
    importanceNote: "5 out of 20 MAT questions; clean accuracy raises your overall percentile rapidly.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Use **EJOTY** ($E=5, J=10, O=15, T=20, Y=25$) to convert letters to numbers in seconds.",
        "Reverse alphabet pair sum is always **27** ($A=1, Z=26 \\implies 1+26=27$).",
        "Direction problems: draw $+$, label N/E/S/W, combine opposite moves ($N-S$, $E-W$), and apply Pythagoras $\\sqrt{\\Delta x^2 + \\Delta y^2}$ for shortest distance.",
      ],
      mustKnowFormulas: [
        { title: "Pythagorean Shortest Distance", latex: "$$d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$$", unit: "Direction sense" },
      ],
      mnemonics: [
        {
          title: "Alphabet Anchor Positions",
          hook: "E-J-O-T-Y = 5-10-15-20-25",
          meaning: "Plus C-F-I-L-O-R-U-X (3-6-9-12-15-18-21-24) gives instant letter offsets.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Verbal Reasoning (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Analogies, Odd-One-Out, Coding-Decoding & Directions",
        shortSummary: "Step-by-step verbal decoding frameworks and worked MEC-style reasoning examples.",
        estimatedMinutes: 8,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "step_by_step",
            title: "Worked Example: Letter Shift Coding & Direction Sense",
            problemStatement:
              "If `DOCTOR` is coded as `FQEVQT`, how is `NURSE` coded? Also, if a student walks 3 km North then 4 km East, find shortest distance from start.",
            steps: [
              "Compare positions: $D(+2)\\to F$, $O(+2)\\to Q$, $C(+2)\\to E$, $T(+2)\\to V$, $O(+2)\\to Q$, $R(+2)\\to T$. Rule is $+2$ per letter.",
              "Apply $+2$ to `NURSE`: $N\\to P$, $U\\to W$, $R\\to T$, $S\\to U$, $E\\to G$ (`PWTUG`).",
              "Distance: $\\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\text{ km}$ North-East.",
            ],
            finalAnswer: "`PWTUG`; 5 km North-East.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-verb-1",
            prompt: "Cardiology : Heart :: Nephrology : ?",
            options: ["Kidney", "Liver", "Brain", "Lungs"],
            correctIndex: 0,
            explanation: "Cardiology is the medical study of the heart; Nephrology is the study of the kidneys (nephrons).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Verbal Reasoning — Speed Tips",
      subtitle: "Accuracy habits",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Organizational Study Note",
          points: [
            "Official MEC PDF specifies the 5-question Verbal Reasoning category weight without fixed subtopic limits — practice varied bridges carefully.",
          ],
        },
      ],
    },
  },
  {
    chapterSlug: "mat-numerical-reasoning",
    title: "Numerical Reasoning — Percentages, Ratios, Work-Time & Data Interpretation",
    summaryIntro:
      "5 out of 20 MAT Questions. Fast arithmetic tricks for percentages, successive discounts, work/rate, speed/distance/average-speed, and table/chart DI.",
    learningObjectives: [
      "Use fraction-percentage equivalents ($1/8 = 12.5\\%$, $1/6 = 16.67\\%$) for 15-second calculations.",
      "Apply average-speed harmonic mean and combined work-day LCM shortcuts.",
    ],
    importanceNote: "5 out of 20 MAT questions; mastering 5 core shortcuts cuts solving time in half.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Net % change for $+a\\%$ then $+b\\%$: $a + b + \\frac{ab}{100}$; equal $+x\\%$ and $-x\\%$ ALWAYS yields net loss of $\\frac{x^2}{100}\\%$.",
        "Equal-distance two-leg average speed $= \\frac{2 v_1 v_2}{v_1 + v_2}$ (harmonic mean, NEVER arithmetic mean!).",
        "Work rate: If A finishes in $a$ days and B in $b$ days, together $= \\frac{ab}{a + b}$ days.",
      ],
      mustKnowFormulas: [
        { title: "Successive % Change", latex: "$$\\Delta\\% = a + b + \\frac{ab}{100}$$", unit: "%" },
        { title: "Equal-Distance Avg Speed", latex: "$$v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}$$", unit: "km/h" },
      ],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Numerical Reasoning (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Percentages, Ratios, Time/Work/Speed & DI",
        shortSummary: "Fraction shortcuts, LCM work method, and quick DI checks.",
        estimatedMinutes: 8,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "step_by_step",
            title: "Worked Numerical: Work & Successive Change",
            problemStatement:
              "Pipe A fills a tank in 12 h and Pipe B in 15 h. If both open together, how long do they take?",
            steps: [
              "Take $\\text{LCM}(12, 15) = 60\\text{ units}$ capacity.",
              "Rate of A $= 60/12 = 5\\text{ u/h}$; Rate of B $= 60/15 = 4\\text{ u/h}$.",
              "Combined rate $= 5 + 4 = 9\\text{ u/h} \\implies \\text{Time} = 60/9 = 6\\frac{2}{3}\\text{ h} = 6\\text{ h } 40\\text{ min}$.",
            ],
            finalAnswer: "6 hours 40 minutes.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-num-1",
            prompt: "A shopkeeper raises prices by 20% and then gives a 20% discount. The net change is:",
            options: ["4% loss", "No profit, no loss", "4% gain", "2% loss"],
            correctIndex: 0,
            explanation: "$\\Delta\\% = +20 - 20 + \\frac{(20)(-20)}{100} = -4\\%$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Numerical Reasoning — Traps",
      subtitle: "Speed checks",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Average Speed Pitfall",
          points: [
            "Driving $40\\text{ km/h}$ out and $60\\text{ km/h}$ back over the same distance gives $\\frac{2(40)(60)}{40+60} = 48\\text{ km/h}$, NOT $50\\text{ km/h}$!",
          ],
        },
      ],
    },
  },
  {
    chapterSlug: "mat-logical-sequencing",
    title: "Logical Sequencing — Number/Letter Series & Deductive Syllogisms",
    summaryIntro:
      "5 out of 20 MAT Questions. Identify second-difference, prime, $n^2\\pm n$, alternating series, syllogisms, and blood-relation ordering.",
    learningObjectives: [
      "Compute 1st and 2nd differences immediately when a number series slows or accelerates.",
      "Draw quick Venn diagrams for 'All / Some / No' logical syllogisms.",
    ],
    importanceNote: "5 out of 20 MAT questions; systematic difference checking catches almost every series.",
    estimatedReadingMinutes: 8,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Series checklist: (1) Constant difference $\\to$ (2) Second difference $\\to$ (3) Ratio / $\\times k \\pm c$ $\\to$ (4) Squares/Cubes $n^2\\pm 1, n^3\\pm n$ $\\to$ (5) Alternating twin series.",
        "Always check **difference of differences** before guessing complex formulas.",
      ],
      mustKnowFormulas: [],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Logical Sequencing (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Number/Letter progressions & deductive ordering",
        shortSummary: "Flowchart for cracking any series in <30 seconds + Venn syllogism check.",
        estimatedMinutes: 7,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "flowchart",
            title: "Series Pattern Diagnosis Flowchart",
            layout: "linear",
            nodes: [
              { label: "Check 1st Differences", detail: "Subtract consecutive terms", condition: "Smooth growth" },
              { label: "Check 2nd Differences / Primes", detail: "Differences of differences, or 2,3,5,7,11...", condition: "Quadratic/AP" },
              { label: "Check ×k ± c or Squares/Cubes", detail: "$n^2 \\pm 1$, $n^3 \\pm n$, $2, 6, 12, 20, 30$ ($n(n+1)$)", condition: "Rapid jump" },
              { label: "Split Odd/Even Positions", detail: "Two interleaved sequences", condition: "Up-down oscillation" },
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-mat-seq-1",
            prompt: "Find the next term in the sequence: $2, 6, 12, 20, 30, ?$",
            options: ["42", "40", "44", "38"],
            correctIndex: 0,
            explanation: "First differences are $+4, +6, +8, +10$, so next difference is $+12 \\implies 30 + 12 = 42$ (also $n(n+1) = 6\\times 7 = 42$).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Logical Sequencing — Check Rules",
      subtitle: "Quick tips",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Syllogism Safety Rule",
          points: [
            "Never assume a 'Some A are B' conclusion implies 'Some A are NOT B' unless forced by an explicit negative premise.",
          ],
        },
      ],
    },
  },
  {
    chapterSlug: "mat-spatial-abstract-reasoning",
    title: "Spatial & Abstract Reasoning — Cube Nets, Mirror/Water Images & Matrices",
    summaryIntro:
      "5 out of 20 MAT Questions. Interactive cube-folding spatial rules, clock/mirror symmetry ($180^\\circ$ horizontal flip vs vertical flip), and figure matrix rotation tracking.",
    learningObjectives: [
      "Identify opposite faces in unfolded 6-face cube nets using the alternate-square jump rule.",
      "Apply mirror ($11:60 - T$) and water-image ($18:30 - T$) flip rules cleanly.",
    ],
    importanceNote: "5 out of 20 MAT questions; alternate-face cube rules prevent mental-rotation mistakes.",
    estimatedReadingMinutes: 8,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Cube Opposite Faces Rule:** In any straight strip of 3 faces $A - B - C$, $A$ and $C$ are ALWAYS opposite; opposite faces can NEVER be adjacent on a folded die!",
        "**Standard Die:** Opposite faces sum to $7$ ($1\\leftrightarrow 6, 2\\leftrightarrow 5, 3\\leftrightarrow 4$).",
        "**Mirror Image** flips Left $\\leftrightarrow$ Right (Top/Bottom unchanged); **Water Image** flips Top $\\leftrightarrow$ Bottom (Left/Right unchanged).",
      ],
      mustKnowFormulas: [
        { title: "Clock Mirror & Water Rules", latex: "$$\\text{Mirror} = 11:60 - T \\quad | \\quad \\text{Water} = 18:30 - T$$", unit: "Clock puzzles" },
      ],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Spatial Relation / Abstract Reasoning (Official Category — 5 Qs)",
        sectionType: "visual",
        subtitle: "Organizational breakdown: Cube folding nets, figure matrices & mirror/water symmetry",
        shortSummary: "Visual cube-folding strategy and pattern rotation tracking.",
        estimatedMinutes: 7,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "comparison_table",
            title: "Mirror vs Water Reflection Rules",
            headers: ["Transformation", "Horizontal (Left ↔ Right)", "Vertical (Top ↔ Bottom)", "Symmetrical Capital Letters"],
            rows: [
              ["Vertical Mirror", "Reverses", "Unchanged", "A, H, I, M, O, T, U, V, W, X, Y (11 letters)"],
              ["Water Reflection", "Unchanged", "Reverses", "B, C, D, E, H, I, K, O, X (9 letters)"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-mat-spat-1",
            prompt: "In a figure matrix where an arrow rotates $90^\\circ$ clockwise in each step across a row and swaps dot colour (Black ↔ White), what happens after 2 steps?",
            options: ["Points $180^\\circ$ opposite with same colour as start", "Points $180^\\circ$ opposite with swapped colour", "Returns to start orientation", "Rotates $90^\\circ$ anticlockwise"],
            correctIndex: 0,
            explanation: "$90^\\circ + 90^\\circ = 180^\\circ$ clockwise, and flipping colour twice returns to the original dot colour.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Spatial Reasoning — Cube Folding Guarantee",
      subtitle: "Quick check",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Cube Elimination Shortcut",
          points: [
            "Once you find the 3 opposite face pairs from a net, eliminate every answer option showing two opposite faces touching at a corner or edge!",
          ],
        },
      ],
    },
  },
];
