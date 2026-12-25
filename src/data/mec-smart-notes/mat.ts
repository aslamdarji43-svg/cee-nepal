import type { ChapterSmartNoteSeed } from "./types";

export const MAT_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "mat-verbal-reasoning",
    title: "Verbal Reasoning — Analogy, Odd-One-Out, Coding & Direction Methods",
    summaryIntro:
      "5 out of 20 MAT Questions. Official MEC specifies Verbal Reasoning weight (5 Qs); the strategy breakdowns below organize analogies, odd-one-out, coding-decoding, blood relations, and direction sense for rapid solving.",
    learningObjectives: [
      "Solve word analogies using exact bridge relationships (cause-effect, tool-user, intensity, medical-specialty).",
      "Decode letter-shift (EJOTY & reverse-27) ciphers in under 15 seconds.",
      "Resolve multi-step N/E/S/W compass walks into net $\\Delta x, \\Delta y$ components.",
      "Diagram speaker-based blood relation statements cleanly using generation notation.",
    ],
    importanceNote: "5 out of 20 MAT questions (25% of MAT); systematic visual/EJOTY rules prevent silly traps.",
    estimatedReadingMinutes: 14,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Use **EJOTY** ($E=5, J=10, O=15, T=20, Y=25$) to convert letters to alphabet indices instantly.",
        "Reverse alphabet pair sum is ALWAYS **27** ($A=1, Z=26 \\implies 1+26=27$; $M=13, N=14 \\implies 27$).",
        "Direction problems: resolve moves into $(N - S)$ and $(E - W)$, then compute shortest distance $d = \\sqrt{\\Delta x^2 + \\Delta y^2}$.",
        "Blood relations: always decode **backward** from the phrase `my / myself` rather than left-to-right.",
      ],
      mustKnowFormulas: [
        { title: "Pythagorean Shortest Distance", latex: "$$d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2}$$", unit: "Direction sense" },
        { title: "Opposite Letter Rule", latex: "$$\\text{Pos}(L) + \\text{Pos}(L') = 27$$", unit: "Coding-decoding" },
        { title: "Circular Right/Left Turns", latex: "$$4 \\times 90^\\circ = 360^\\circ \\; (\\text{Same Direction})$$", unit: "Orientation" },
      ],
      mnemonics: [
        {
          title: "Alphabet Anchor Positions",
          hook: "E-J-O-T-Y = 5-10-15-20-25",
          meaning: "Combined with CFILORUX (multiples of 3), you locate any letter offset immediately.",
        },
        {
          title: "Opposite Letters Hook",
          hook: "AZ BY CX DW EV FU GT HS IR JQ KP LO MN",
          meaning: "Every pair sums to $27$: A–Z, By, Six(CX), Dew(DW), Even(EV), Full(FU), GT, HighSchool(HS), IndianRail(IR), JackQueen(JQ), PK, Love(LO), Man(MN).",
        },
      ],
      quickTable: {
        title: "Verbal Reasoning Method Summary",
        headers: ["Category", "Core Principle", "20-Second Habit"],
        rows: [
          ["Word Analogy", "Exact grammatical bridge $A \\to B$", "Match singular/plural & part-whole role"],
          ["Coding-Decoding", "Shift ($\\pm k$), Reverse ($27-p$), or Cross-swap", "Write alphabet positions above letters first"],
          ["Direction Sense", "Net $\\Delta y = N - S$, $\\Delta x = E - W$", "Draw $+$; note shadow falls West at sunrise"],
          ["Blood Relations", "Tree with $+ / -$ polarity & generation rows", "Read backwards starting at speaker (`my`)"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Verbal Reasoning Map",
        sectionType: "overview",
        subtitle: "How MEC's 5 Verbal Reasoning formats divide into fast visual patterns",
        shortSummary: "Decision workflow for choosing analogy bridges, EJOTY ciphers, and compass vectors.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Verbal Reasoning Quick-Solve Strategy",
            layout: "linear",
            nodes: [
              { label: "Identify Question Type", detail: "Analogy / Odd-One-Out / Coding / Direction / Relation" },
              { label: "Convert Words to Structure", detail: "Exact bridge sentence, EJOTY numbers, or $+$ compass axes" },
              { label: "Eliminate Distractors", detail: "Reject reversed analogies ($B:A$ instead of $A:B$) & wrong gender" },
            ],
            caption: "Verbal MAT rewards structured conversion over mental guessing under exam time pressure.",
          },
          {
            type: "bullet_card",
            title: "Classification & Odd-One-Out Priority Order",
            keyTerm: "Bridge Sentence Rule",
            bullets: [
              "**Priority 1 (Biological/Medical Meaning):** Check organ-disease, vitamin deficiency, phyla, or scientific tool pairs before looking at letter counts.",
              "**Priority 2 (Numerical/Mathematical Property):** Primes, squares, cubes, or digit sums when words/alphanumerics carry numbers.",
              "**Sunrise & Sunset Shadows:** At **sunrise** (Sun in East), shadows fall **West**; if facing North, your shadow falls to your **left**.",
            ],
            highlightNote: "In CEE MAT analogies, medical/biological terminology pairs (e.g., *Mycology : Fungi*, *Nephron : Kidney*) appear frequently.",
          },
        ],
      },
      {
        topicTitle: "Verbal Reasoning (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Analogies, Odd-One-Out, Coding, Directions & Blood Relations",
        shortSummary: "Compass & pedigree diagram guide, EJOTY ciphers, and worked examples.",
        estimatedMinutes: 11,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "diagram",
            title: "Compass Displacement & Blood-Relation Tree Notation",
            diagramKey: "mat_direction_blood_tree",
            caption: "Resolve directional walks into net Δx/Δy legs and solve speaker-based relations using generation trees.",
          },
          {
            type: "formula_card",
            title: "EJOTY Letter Cipher & Compass Displacement",
            formulaLatex: "$$d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2} \\quad | \\quad \\text{Mirror Letter} = 27 - \\text{Pos}$$",
            variables: [
              { symbol: "$\\Delta x$", meaning: "Net East minus West distance", unit: "m or km" },
              { symbol: "$\\Delta y$", meaning: "Net North minus South distance", unit: "m or km" },
              { symbol: "Pos", meaning: "A=1, B=2, ..., E=5, J=10, O=15, T=20, Y=25", unit: "index" },
            ],
            examTip: "Always confirm whether the question asks 'direction FROM starting point' or 'direction he is FACING now'!",
          },
          {
            type: "comparison_table",
            title: "Common Verbal Reasoning Question Frameworks",
            headers: ["Question Type", "Fast Solving Strategy", "Classic MEC Pattern"],
            rows: [
              ["Word Analogy", "Build an exact bridge sentence before checking options", "Nephron : Kidney :: Neuron : Brain (functional unit)"],
              ["Odd-One-Out", "Check biological/chemical class first, then vowels/positions", "Scurvy, Rickets, Goitre, Malaria (3 deficiency vs 1 protozoan)"],
              ["Letter Coding", "Write EJOTY ($5,10,15,20,25$) numbers & check shifts/pair sum $= 27$", "Reverse pair A↔Z, B↔Y, C↔X, D↔W"],
              ["Blood Relations", "Draw $+$/$-$ family tree starting at speaker's `my` anchor", "'Only son of my father's sister' → Maternal/Paternal cousin"],
            ],
          },
          {
            type: "step_by_step",
            title: "Worked Example 1: Letter Shift Coding & Direction Sense",
            problemStatement:
              "If `DOCTOR` is coded as `FQEVQT`, how is `NURSE` coded? Also, a student walks $3\\text{ km}$ North then $4\\text{ km}$ East; find shortest distance from start.",
            steps: [
              "Compare positions: $D(+2)\\to F$, $O(+2)\\to Q$, $C(+2)\\to E$, $T(+2)\\to V$, $O(+2)\\to Q$, $R(+2)\\to T$. Rule is $+2$ per letter.",
              "Apply $+2$ to `NURSE`: $N\\to P$, $U\\to W$, $R\\to T$, $S\\to U$, $E\\to G$ (`PWTUG`).",
              "Compass displacement: $\\Delta y = +3\\text{ (N)}$, $\\Delta x = +4\\text{ (E)}$, so $d = \\sqrt{3^2 + 4^2} = \\sqrt{25} = 5\\text{ km}$ North-East.",
            ],
            finalAnswer: "`PWTUG`; $5\\text{ km}$ North-East.",
          },
          {
            type: "step_by_step",
            title: "Worked Example 2: Backward Blood Relation Decoding",
            problemStatement:
              "Introducing a man, Sita said: 'His mother is the only daughter of my father.' How is Sita related to the man?",
            steps: [
              "Start at `my father`: Sita's father.",
              "`Only daughter of my father`: Sita herself (since Sita is speaking and there is only one daughter).",
              "Substitute back: 'His mother is Sita.' Therefore, Sita is the man's **mother**.",
            ],
            finalAnswer: "Mother (watch carefully: 'How is Sita related to the man?' vs 'How is the man related to Sita?').",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-verb-1",
            prompt: "Cardiology : Heart :: Nephrology : ?",
            options: ["Kidney", "Liver", "Brain", "Lungs"],
            correctIndex: 0,
            explanation: "Cardiology is the medical study of the heart; Nephrology is the study of the kidneys (nephrons).",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-verb-2",
            prompt: "A boy walks $6\\text{ km}$ North, turns right and walks $8\\text{ km}$ East. How far and in which direction is he from the start?",
            options: ["$10\\text{ km}$ North-East", "$14\\text{ km}$ North-East", "$10\\text{ km}$ North-West", "$2\\text{ km}$ East"],
            correctIndex: 0,
            explanation: "$\\sqrt{6^2 + 8^2} = \\sqrt{100} = 10\\text{ km}$; net displacement $+N, +E \\implies$ North-East.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-verb-3",
            prompt: "Find the odd one out: Vitamin A, Vitamin D, Vitamin C, Vitamin K.",
            options: ["Vitamin C (Water-soluble)", "Vitamin A", "Vitamin D", "Vitamin K"],
            correctIndex: 0,
            explanation: "Vitamins A, D, E, K are fat-soluble; Vitamin C (ascorbic acid) is water-soluble.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Verbal Reasoning — Exam Focus & Speed Traps",
      subtitle: "Accuracy habits & quick rules",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Organizational Study & Analogy Scope",
          points: [
            "Official MEC syllabus lists the 5-question Verbal Reasoning weight without prescribing fixed subtopics — practice both medical-science and classic verbal coding puzzles.",
            "**Word-coding / Substitution trap:** When told 'white means black, black means red...', find the real-world answer first (`milk is white`), then apply ONLY one substitution step (`white means black`).",
          ],
        },
        {
          type: "exam_fact",
          category: "trap",
          title: "Direction & Relation Examiner Traps",
          points: [
            "**Trap 1:** Confusing 'In which direction is A from B?' vs 'In which direction is B from A?'. Always draw the origin at the word right after **from**.",
            "**Trap 2:** Assuming a person's gender from their name! Only infer gender from explicit words like `mother`, `brother`, `his/her`.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mat-verb-1",
          front: "What is the quick sum rule for reverse-alphabet coding pairs (A↔Z, G↔T)?",
          back: "Opposite alphabet position numbers ALWAYS sum to $27$ ($A=1, Z=26 \\to 27$; $G=7, T=20 \\to 27$).",
          hint: "Compute $27 - \\text{letter position}$.",
        },
        {
          type: "flashcard",
          id: "fc-mat-verb-2",
          front: "At sunrise (6 AM), two friends sit facing each other. If Ram's shadow falls exactly to his RIGHT, which direction is Ram facing?",
          back: "**South** (at sunrise Sun is East $\\implies$ all shadows fall West; facing South puts West on your right!).",
          hint: "Shadows fall West in the morning.",
        },
        {
          type: "flashcard",
          id: "fc-mat-verb-3",
          front: "How should you solve 'If Sky is called Sea, Sea is called Water, Water is called Air...' — where do fish live?",
          back: "**Air**! Real answer = Water $\\to$ substitute ONE link only ('Water is called Air').",
          hint: "Never chain multiple substitutions.",
        },
        {
          type: "flashcard",
          id: "fc-mat-verb-4",
          front: "If $A + B$ means $A$ is brother of $B$, $A \\times B$ means $A$ is mother of $B$, why can't you invert direction blindly?",
          back: "Gender & relationship belong strictly to the **first** named person ($A$) unless symmetric like sibling/spouse.",
          hint: "Always draw arrows carefully.",
        },
      ],
    },
  },
  {
    chapterSlug: "mat-numerical-reasoning",
    title: "Numerical Reasoning — Percentages, Ratios, Work-Time & Data Interpretation",
    summaryIntro:
      "5 out of 20 MAT Questions. Fast arithmetic tricks for percentages, successive discounts, work/rate, speed/distance/average-speed, probability, and pie/bar Data Interpretation.",
    learningObjectives: [
      "Use fraction-percentage equivalents ($1/8 = 12.5\\%$, $1/6 = 16.67\\%$) for 15-second mental calculations.",
      "Apply average-speed harmonic mean and LCM work-day shortcuts cleanly.",
      "Convert pie-chart sector angles directly to percentages ($3.6^\\circ = 1\\%$) without heavy arithmetic.",
    ],
    importanceNote: "5 out of 20 MAT questions (25% of MAT); fraction shortcuts cut calculation time in half.",
    estimatedReadingMinutes: 14,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Net % change for $+a\\%$ then $+b\\%$: $a + b + \\frac{ab}{100}$; equal $+x\\%$ and $-x\\%$ ALWAYS yields net loss of $\\frac{x^2}{100}\\%$.",
        "Equal-distance two-leg average speed $= \\frac{2 v_1 v_2}{v_1 + v_2}$ (harmonic mean, NEVER arithmetic mean!).",
        "Work rate: Take $\\text{LCM}$ of individual days as total work units; if A finishes in $a$ days and B in $b$ days, together $= \\frac{ab}{a + b}$ days.",
        "Pie-Chart Data Interpretation: $360^\\circ = 100\\% \\implies 1\\% = 3.6^\\circ$, $10\\% = 36^\\circ$, $25\\% = 90^\\circ$.",
      ],
      mustKnowFormulas: [
        { title: "Successive % Change", latex: "$$\\Delta\\% = a + b + \\frac{ab}{100}$$", unit: "%" },
        { title: "Equal-Distance Avg Speed", latex: "$$v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}$$", unit: "km/h" },
        { title: "Compound Interest (2 Yr)", latex: "$$CI - SI = P\\left(\\frac{R}{100}\\right)^2$$", unit: "Amount" },
        { title: "Relative Speed", latex: "$$v_{\\text{rel}} = v_1 + v_2\\;(\\text{opp.}),\\quad |v_1 - v_2|\\;(\\text{same})$$", unit: "m/s or km/h" },
      ],
      mnemonics: [
        {
          title: "km/h to m/s Conversion Anchor",
          hook: "5/18 Shrinks km/h → m/s",
          meaning: "Multiply km/h by $5/18$ (smaller fraction = smaller number, e.g., $72\\text{ km/h} = 20\\text{ m/s}$); multiply m/s by $18/5$ to go back to km/h.",
        },
        {
          title: "Price Hike vs Consumption Cut",
          hook: "Fraction Denominator Shifts +1",
          meaning: "If price rises by $1/n$ (e.g. $+25\\% = +1/4$), cut quantity by $1/(n+1)$ ($1/5 = 20\\%$) to keep spending equal!",
        },
      ],
      quickTable: {
        title: "Speed Fraction ↔ Percentage Table",
        headers: ["Fraction", "Percentage", "Decimal / Angle in Pie Chart"],
        rows: [
          ["$1/4$ | $3/4$", "$25\\%$ | $75\\%$", "$90^\\circ$ | $270^\\circ$"],
          ["$1/5$ | $2/5$", "$20\\%$ | $40\\%$", "$72^\\circ$ | $144^\\circ$"],
          ["$1/6$ | $1/8$", "$16.67\\%$ | $12.5\\%$", "$60^\\circ$ | $45^\\circ$"],
          ["$1/7$ | $1/9$", "$14.28\\%$ | $11.11\\%$", "$\\approx 51.4^\\circ$ | $40^\\circ$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Numerical Speed Toolkit",
        sectionType: "overview",
        subtitle: "Converting arithmetic word problems into 20-second ratios & LCM units",
        shortSummary: "Mental roadmap for percentages, ratios, ages, time-work-speed, and DI charts.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Arithmetic Simplification Pipeline",
            layout: "linear",
            nodes: [
              { label: "Convert % to Fractions", detail: "Turn $12.5\\% \\to 1/8$, $16.67\\% \\to 1/6$" },
              { label: "Choose LCM or Ratio Units", detail: "Avoid $x$ algebra where $\\text{LCM}$ of times gives integers" },
              { label: "Verify Unit Consistency", detail: "Check $\\text{km/h} \\leftrightarrow \\text{m/s}$ ($\\times 5/18$) and $CP$ vs $SP$ base" },
            ],
            caption: "Fraction substitution and LCM unit methods remove ugly decimals from MAT calculations.",
          },
          {
            type: "bullet_card",
            title: "Age, Ratio & Mixture Shortcuts",
            keyTerm: "Age Difference Invariant",
            bullets: [
              "**Age difference is constant forever:** If Ram is $6$ years older than Shyam today, he was $6$ years older 10 years ago too — scale ratios until gap matches!",
              "**Allegation (Mixture Rule):** Cross-subtract cheaper & dearer prices around target mean price to get mixing ratio immediately.",
              "**Partnership Ratio:** $\\text{Profit share} = \\text{Capital} \\times \\text{Time invested}$.",
            ],
            highlightNote: "In Pie-Chart ratio questions, compare degree angles directly ($54^\\circ : 36^\\circ = 3:2$) — never convert to raw totals first!",
          },
        ],
      },
      {
        topicTitle: "Numerical Reasoning (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Percentages, Ratios, Time/Work/Speed & Data Interpretation",
        shortSummary: "DI pie-angle chart, fraction shortcuts, LCM work method, and quick probability/train examples.",
        estimatedMinutes: 11,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "diagram",
            title: "Data Interpretation: Pie Chart Angle & Percentage Ratios",
            diagramKey: "mat_di_pie_ratio",
            caption: "Use 360° = 100% (1% = 3.6°) to read sector proportions and differences instantly.",
          },
          {
            type: "comparison_table",
            title: "Core MAT Arithmetic Domains & Anchor Formulas",
            headers: ["Topic", "Standard Formula / Method", "Common Trap"],
            rows: [
              ["Profit & Loss", "$\\text{Profit}\\% = \\frac{SP - CP}{CP}\\times 100$", "Dividing profit by $SP$ instead of $CP$"],
              ["Boats & Streams", "$v_{\\text{down}} = u + v$, $v_{\\text{up}} = u - v$; $u = \\frac{D + U}{2}$", "Forgetting stream speed subtracts upstream"],
              ["Trains Passing", "Pole: $L_{\\text{train}}$; Platform/Bridge: $L_{\\text{train}} + L_{\\text{bridge}}$", "Forgetting to convert km/h to m/s ($\\times 5/18$)"],
              ["Permutations & Prob.", "$P(\\text{at least 1}) = 1 - P(\\text{none})$", "Double-counting identical items"],
            ],
          },
          {
            type: "formula_card",
            title: "High-Speed Numerical Shortcuts",
            formulaLatex: "$$\\text{Profit } \% = \\frac{SP - CP}{CP}\\times 100 \\quad | \\quad \\frac{M_1 D_1 H_1}{W_1} = \\frac{M_2 D_2 H_2}{W_2}$$",
            variables: [
              { symbol: "$1/8 = 12.5\\%$", meaning: "$1/6 = 16.67\\%, 1/7 = 14.28\\%, 1/12 = 8.33\\%$" },
              { symbol: "$v_{\\text{m/s}}$", meaning: "$v_{\\text{km/h}} \\times \\frac{5}{18}$" },
            ],
            examTip: "Always compute Profit/Loss percentage on Cost Price ($CP$) and Discount percentage on Marked Price ($MP$).",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical 1: Work & LCM Capacity Method",
            problemStatement:
              "Pipe A fills a tank in $12\\text{ h}$, Pipe B fills in $15\\text{ h}$, and Pipe C empties it in $20\\text{ h}$. If all three run together, how long to fill the tank?",
            steps: [
              "Take $\\text{LCM}(12, 15, 20) = 60\\text{ units}$ tank capacity.",
              "Rates: $A = +60/12 = +5\\text{ u/h}$, $B = +60/15 = +4\\text{ u/h}$, $C = -60/20 = -3\\text{ u/h}$.",
              "Net rate $= 5 + 4 - 3 = +6\\text{ u/h} \\implies \\text{Time} = 60/6 = 10\\text{ hours}$.",
            ],
            finalAnswer: "$10\\text{ hours}$.",
          },
          {
            type: "step_by_step",
            title: "Worked Numerical 2: Pie-Chart Angle & Ratio DI",
            problemStatement:
              "In a budget pie chart totalling Rs. $72,000$, Science Books occupy $72^\\circ$ and Mock Tests occupy $54^\\circ$. Find the difference in spending between Science Books and Mock Tests.",
            steps: [
              "Compute angle difference directly: $72^\\circ - 54^\\circ = 18^\\circ$.",
              "Convert to fraction of whole circle: $\\frac{18^\\circ}{360^\\circ} = \\frac{1}{20} = 5\\%$.",
              "Multiply fraction by total: $\\frac{1}{20} \\times 72,000 = \\text{Rs. } 3,600$.",
            ],
            finalAnswer: "Rs. $3,600$ (solved without calculating either sector separately!).",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-num-1",
            prompt: "A shopkeeper raises prices by 20% and then gives a 20% discount. The net change is:",
            options: ["4% loss", "No profit, no loss", "4% gain", "2% loss"],
            correctIndex: 0,
            explanation: "$\\Delta\\% = +20 - 20 + \\frac{(20)(-20)}{100} = -4\\%$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-num-2",
            prompt: "12 workers complete a hospital ward renovation in 10 days. How many days will 15 workers take at the same rate?",
            options: ["8 days", "12.5 days", "6 days", "9 days"],
            correctIndex: 0,
            explanation: "$M_1 D_1 = M_2 D_2 \\implies 12 \\times 10 = 15 \\times D_2 \\implies D_2 = 120/15 = 8\\text{ days}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-num-3",
            prompt: "Two fair dice are rolled together. What is the probability of getting a sum equal to 7?",
            options: ["$1/6$", "$1/12$", "$7/36$", "$5/36$"],
            correctIndex: 0,
            explanation: "Favourable pairs out of $36$: $(1,6),(2,5),(3,4),(4,3),(5,2),(6,1) = 6/36 = 1/6$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Numerical Reasoning — Traps & Shortcuts",
      subtitle: "Speed checks & pitfalls",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Average Speed & Discount Pitfalls",
          points: [
            "Driving $40\\text{ km/h}$ out and $60\\text{ km/h}$ back over equal distance gives harmonic mean $\\frac{2(40)(60)}{40+60} = 48\\text{ km/h}$, NOT arithmetic mean $50\\text{ km/h}$!",
            "**Dishonest dealer using $900\\text{ g}$ weight per $1\\text{ kg}$:** Gain percentage is $\\frac{100}{900}\\times 100 = 11.11\\%$, NOT $10\\%$!",
          ],
        },
        {
          type: "exam_fact",
          category: "fact",
          title: "Zero-Algebra Unit Checking",
          points: [
            "In train-crossing problems, convert speed into $\\text{m/s}$ ($\\times 5/18$) immediately whenever lengths are in meters and times in seconds.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mat-num-1",
          front: "If an item's price increases by $25\\%$, by what percentage must consumption be reduced to keep total expenditure constant?",
          back: "$\\frac{r}{100+r}\\times 100 = \\frac{25}{125}\\times 100 = 20\\%$ reduction.",
          hint: "Think $1/4$ increase $\\leftrightarrow$ $1/5$ decrease!",
        },
        {
          type: "flashcard",
          id: "fc-mat-num-2",
          front: "A train $150\\text{ m}$ long runs at $54\\text{ km/h}$. How many seconds does it take to cross a $250\\text{ m}$ bridge?",
          back: "$54 \\times 5/18 = 15\\text{ m/s}$; total distance $= 150 + 250 = 400\\text{ m} \\implies t = 400/15 = 26.67\\text{ s}$.",
          hint: "Add train + bridge lengths.",
        },
        {
          type: "flashcard",
          id: "fc-mat-num-3",
          front: "If a sum doubles in $5$ years at Compound Interest, in how many years does it become $8$ times?",
          back: "$15\\text{ years}$ ($8 = 2^3$, so $3$ doubling cycles $\\times 5\\text{ yr} = 15\\text{ yr}$).",
          hint: "Use exponential multiplier powers.",
        },
        {
          type: "flashcard",
          id: "fc-mat-num-4",
          front: "What is the equivalent single discount for successive $20\\%$ and $10\\%$ discounts?",
          back: "$28\\%$ ($20 + 10 - \\frac{20\\times 10}{100} = 30 - 2 = 28\\%$, NOT $30\\%$!).",
          hint: "Subtract $ab/100$.",
        },
      ],
    },
  },
  {
    chapterSlug: "mat-logical-sequencing",
    title: "Logical Sequencing — Number/Letter Series, Seating & Deductive Syllogisms",
    summaryIntro:
      "5 out of 20 MAT Questions. Identify second-difference, prime, $n^2\\pm n$, alternating series, linear/circular seating arrangements, calendar/clock offsets, and Venn syllogisms.",
    learningObjectives: [
      "Compute 1st and 2nd differences immediately when a number series grows smoothly.",
      "Spot quadratic ($n^2\\pm 1$), cubic ($n^3\\pm n$), and interleaved odd/even patterns rapidly.",
      "Draw minimum-overlap Venn diagrams to test 'All / Some / No / Possibility' syllogisms.",
    ],
    importanceNote: "5 out of 20 MAT questions; systematic difference tables crack 90% of number sequences.",
    estimatedReadingMinutes: 13,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Series checklist: Constant difference $\\to$ Second difference $\\to$ Ratio / $\\times k \\pm c$ $\\to$ Squares/Cubes $n^2\\pm 1, n^3\\pm n$ $\\to$ Alternating twin series.",
        "Always check **difference of differences** before guessing complex formulas.",
        "In **Syllogisms**, 'Some A are B' NEVER forbids 'All A are B'; validate conclusions on the minimum-assumption Venn diagram first.",
        "Calendar leap-year check: Centuries must be divisible by **$400$** ($1900$ is NOT leap; $2000$ IS leap); ordinary year adds $+1$ odd day, leap year adds $+2$.",
      ],
      mustKnowFormulas: [
        { title: "Quadratic / AP Sum", latex: "$$T_n = a + (n-1)d \\quad | \\quad S_n = \\frac{n(n+1)}{2}$$", unit: "Series" },
        { title: "Cubic Sequence Signature", latex: "$$n^3 - n \\implies 0, 6, 24, 60, 120, 210$$", unit: "3rd-order gap" },
        { title: "Circular Arrangements", latex: "$$(n - 1)! \\; \\text{ways} \\quad (\\text{facing centre})$$", unit: "Seating" },
      ],
      mnemonics: [
        {
          title: "Series Pattern Scan Order",
          hook: "D-D2-M-S-A (Diff, 2nd-Diff, Multiply, Square/Cube, Alternate)",
          meaning: "Run this 5-step scan in 20 seconds on any number sequence before skipping.",
        },
      ],
      quickTable: {
        title: "Famous MEC Number Sequence Signatures",
        headers: ["Formula / Rule", "First 6 Terms", "How to Spot Fast"],
        rows: [
          ["Primes", "$2, 3, 5, 7, 11, 13, 17, 19$", "Watch for non-uniform $+2/+4$ gaps"],
          ["$n^2 \\pm 1$", "$2, 5, 10, 17, 26, 37$", "Compare each term with nearest perfect square"],
          ["$n(n+1)$", "$2, 6, 12, 20, 30, 42$", "Even 1st differences $+4, +6, +8, +10, +12$"],
          ["$n^3 \\pm n$", "$0, 6, 24, 60, 120, 210$", "Rapid jump; compare against $8, 27, 64, 125$"],
          ["Fibonacci", "$1, 1, 2, 3, 5, 8, 13, 21$", "Each term = sum of previous two"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Logical Deduction Strategy",
        sectionType: "overview",
        subtitle: "Diagnosing sequences, ranking puzzles, and deductive statements cleanly",
        shortSummary: "Systematic framework separating growth sequences, alternating series, and deductive logic.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Series Pattern Diagnosis Flowchart",
            layout: "linear",
            nodes: [
              { label: "Check 1st Differences", detail: "Subtract consecutive terms", condition: "Smooth growth" },
              { label: "Check 2nd Differences / Primes", detail: "Differences of differences, or 2,3,5,7,11...", condition: "Quadratic/AP" },
              { label: "Check ×k ± c or Squares/Cubes", detail: "$n^2 \\pm 1$, $n^3 \\pm n$, $2, 6, 12, 20, 30$", condition: "Rapid jump" },
              { label: "Split Odd/Even Positions", detail: "Two interleaved sequences", condition: "Up-down oscillation" },
            ],
            caption: "Look at the jump between the last two terms first: steep multiplier jumps ($>3\\times$) indicate $\\times k \\pm c$ or powers.",
          },
          {
            type: "bullet_card",
            title: "Ranking, Ordering & Calendar Quick Rules",
            keyTerm: "Row Ranking Identity",
            bullets: [
              "**Row Ranking Formula:** Total students $T = L + R - 1$ (subtract $1$ so the target student isn't counted twice!).",
              "**Left/Right in Seating:** Facing **centre** of a circle $\\implies$ Left is **clockwise**, Right is **anticlockwise**.",
              "**Either-Or in Syllogisms:** 'Some A are B' + 'No A is B' (or 'All A are B' + 'Some A are not B') with same subject & predicate forms a complementary Either/Or pair.",
            ],
            highlightNote: "Whenever terms fluctuate up and down ($5, 100, 10, 90, 15, 80$), test two separate alternating sequences immediately!",
          },
        ],
      },
      {
        topicTitle: "Logical Sequencing (Official Category — 5 Qs)",
        sectionType: "reasoning",
        subtitle: "Organizational breakdown: Number/Letter progressions, Seating & Syllogisms",
        shortSummary: "Venn diagram syllogisms, sequence signature table, and worked ranking/series problems.",
        estimatedMinutes: 10,
        isOfficialMec: false,
        needsAdminReview: true,
        blocks: [
          {
            type: "diagram",
            title: "Syllogism & Logical Venn Relations",
            diagramKey: "mat_venn_syllogism",
            caption: "Draw minimum-overlap Venn circles first to test 'All / Some / No' conclusions cleanly.",
          },
          {
            type: "comparison_table",
            title: "Syllogism Deduction Rules Matrix",
            headers: ["Premise Pair", "Valid Definite Conclusion", "Common Fallacy to Reject"],
            rows: [
              ["All A are B + All B are C", "All A are C; Some C are A", "'All C are A' is NOT guaranteed"],
              ["All A are B + No B is C", "No A is C; No C is A", "Never allow A inside C"],
              ["Some A are B + All B are C", "Some A are C; Some C are A", "'All A are C' is only a possibility"],
              ["Some A are B + Some B are C", "No guaranteed link between A and C", "Drawing A intersecting C as definite"],
            ],
          },
          {
            type: "formula_card",
            title: "Row Position & Seating Formulas",
            formulaLatex: "$$\\text{Total} = L + R - 1 \\quad | \\quad R = \\text{Total} - L + 1$$",
            variables: [
              { symbol: "$L$", meaning: "Rank counted from Left / Top end" },
              { symbol: "$R$", meaning: "Rank counted from Right / Bottom end" },
            ],
            examTip: "To find people strictly **between** $A$ and $B$ without overlap: $\\text{Total} - (L_A + R_B)$.",
          },
          {
            type: "step_by_step",
            title: "Worked Example 1: Syllogism & Second-Difference Series",
            problemStatement:
              "Statements: All surgeons are doctors. Some doctors are researchers. Evaluate Conclusion: 'Some researchers are surgeons.' Also find the next number in $3, 5, 9, 15, 23, ?$",
            steps: [
              "Venn Check: Surgeons circle sits inside Doctors circle; Researchers only needs to overlap Doctors — so Researchers might NOT touch Surgeons. Conclusion does **not** definitely follow.",
              "Series 1st differences: $+2, +4, +6, +8$; 2nd difference is $+2$, so next gap $= +10 \\implies 23 + 10 = 33$.",
            ],
            finalAnswer: "Syllogism: Does not follow; Next term: $33$.",
          },
          {
            type: "step_by_step",
            title: "Worked Example 2: Multiplier + Offset & Ranking",
            problemStatement:
              "Find the missing number in $4, 9, 20, 43, 90, ?$ Also, in a row of $40$ students, Gita is $14^{\\text{th}}$ from the left; find her rank from the right.",
            steps: [
              "Inspect multiplier growth: $4\\times 2 + 1 = 9$, $9\\times 2 + 2 = 20$, $20\\times 2 + 3 = 43$, $43\\times 2 + 4 = 90$.",
              "Apply next step $\\times 2 + 5$: $90\\times 2 + 5 = 185$.",
              "Gita's rank from right $= 40 - 14 + 1 = 27^{\\text{th}}$.",
            ],
            finalAnswer: "Next number $= 185$; Rank from right $= 27^{\\text{th}}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-seq-1",
            prompt: "Find the next term in the sequence: $2, 6, 12, 20, 30, ?$",
            options: ["42", "40", "44", "38"],
            correctIndex: 0,
            explanation: "First differences are $+4, +6, +8, +10$, so next difference is $+12 \\implies 30 + 12 = 42$ (also $n(n+1) = 6\\times 7 = 42$).",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-seq-2",
            prompt: "In a queue, Anish is $11^{\\text{th}}$ from the front and $19^{\\text{th}}$ from the back. How many people are in the queue?",
            options: ["29", "30", "28", "31"],
            correctIndex: 0,
            explanation: "$\\text{Total} = 11 + 19 - 1 = 29$.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-seq-3",
            prompt: "Find the next term in the alternating series: $5, 100, 10, 90, 15, 80, ?$",
            options: ["20", "70", "25", "75"],
            correctIndex: 0,
            explanation: "Odd positions increase $+5$ ($5, 10, 15, 20$) while even positions decrease $-10$ ($100, 90, 80$).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Logical Sequencing — Traps & Syllogism Safety",
      subtitle: "Quick deduction rules",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Syllogism & Sequence Verification Rules",
          points: [
            "Never assume a 'Some A are B' conclusion implies 'Some A are NOT B' unless forced by an explicit negative premise.",
            "Restatement check: A direct copy of a given premise (`Some doctors are researchers` given -> `Some doctors are researchers`) is considered **invalid** as a deduced inference in strict syllogisms unless allowed by standard convention — check `All/Some` conversion (`Some B are A`) instead.",
          ],
        },
        {
          type: "exam_fact",
          category: "trap",
          title: "Classic Leap-Year & 1-Off Counting Traps",
          points: [
            "**Trap 1:** Calling $1900$ or $2100$ a leap year — non-centuries divide by $4$, **centuries must divide by $400$** ($2000$ IS leap; $1900$ is NOT!).",
            "**Trap 2:** Forgetting $-1$ in `Total = L + R - 1`, or adding $+1$ erroneously when counting overlaps.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mat-seq-1",
          front: "What sequence follows the rule $n^3 - n$ for $n = 1, 2, 3, 4, 5$?",
          back: "$0, 6, 24, 60, 120$ (classic 3rd-order MEC cube-minus-root pattern!).",
          hint: "Check $1^3-1, 2^3-2, 3^3-3\\dots$",
        },
        {
          type: "flashcard",
          id: "fc-mat-seq-2",
          front: "In 'Some pens are books; Some books are tables', can we definitely conclude 'Some pens are tables'?",
          back: "**No** — 'Some + Some' creates NO definite bridge between the outer terms ($A$ and $C$ may be completely disjoint).",
          hint: "Try drawing circles with zero overlap between Pens and Tables.",
        },
        {
          type: "flashcard",
          id: "fc-mat-seq-3",
          front: "Why is $1700$ NOT a leap year even though $1700$ is divisible by $4$?",
          back: "Century years ending in `00` must be divisible by **$400$** ($1700 / 400$ leaves remainder).",
          hint: "Century divisibility rule.",
        },
        {
          type: "flashcard",
          id: "fc-mat-seq-4",
          front: "How many people stand in a line if $P$ is $8^{\\text{th}}$ from left, $Q$ is $12^{\\text{th}}$ from right, and $5$ people sit non-overlapping between them?",
          back: "$8 + 5 + 12 = 25$ people.",
          hint: "Simply sum Left + Between + Right in non-overlapping case.",
        },
      ],
    },
  },
  {
    chapterSlug: "mat-spatial-abstract-reasoning",
    title: "Spatial & Abstract Reasoning — Cube Nets, Mirror/Water Images & Matrices",
    summaryIntro:
      "5 out of 20 MAT Questions. Interactive cube-folding spatial rules, clock/mirror symmetry ($11:60 - T$ vs $18:30 - T$), embedded figures, paper folding/cutting, and triangle/square counting formulas.",
    learningObjectives: [
      "Identify opposite faces in unfolded 6-face cube nets using the alternate-square jump rule.",
      "Apply vertical mirror ($11:60 - T$) and horizontal water-image ($18:30 - T$) transformations cleanly.",
      "Count triangles, squares, and rotated matrix elements accurately without manual recount errors.",
    ],
    importanceNote: "5 out of 20 MAT questions; opposite-face cube elimination avoids mental rotation exhaustion.",
    estimatedReadingMinutes: 13,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Cube Opposite Faces Rule:** In any straight strip of 3 faces $A - B - C$, $A$ and $C$ are ALWAYS opposite; opposite faces can NEVER share an edge on a folded die!",
        "**Standard Die:** Opposite faces sum to $7$ ($1\\leftrightarrow 6, 2\\leftrightarrow 5, 3\\leftrightarrow 4$).",
        "**Mirror Image** flips Left $\\leftrightarrow$ Right (Top/Bottom unchanged); **Water Image** flips Top $\\leftrightarrow$ Bottom (Left/Right unchanged).",
        "**Painted Cube Cuts ($n \\times n \\times n$):** 3-face painted = **$8$ corners** (always $8$!), 2-face = $12(n-2)$, 1-face = $6(n-2)^2$, 0-face = $(n-2)^3$.",
      ],
      mustKnowFormulas: [
        { title: "Clock Mirror & Water Rules", latex: "$$\\text{Mirror} = 11:60 - T \\quad | \\quad \\text{Water} = 18:30 - T$$", unit: "Clock puzzles" },
        { title: "Hands Angle Formula", latex: "$$\\theta = \\left|30H - \\frac{11}{2}M\\right|$$", unit: "Degrees" },
        { title: "Diagonal Triangle Count", latex: "$$\\text{Triangles} = 2N \\quad (N = \\text{inner parts in square})$$", unit: "Counting" },
      ],
      mnemonics: [
        {
          title: "Mirror-Same Alphabet Count",
          hook: "A HI MOTU VWXY (11 Mirror Caps)",
          meaning: "Eleven symmetrical capitals remain identical in a vertical mirror; 9 letters (BCDEHIKOX) stay identical in water!",
        },
      ],
      quickTable: {
        title: "Painted Cube Cut Formulas ($n$ divisions per edge)",
        headers: ["Painted Faces Visible", "Location on Big Cube", "Exact Formula"],
        rows: [
          ["3 faces painted", "8 Corners", "Always **$8$** ($n \\ge 2$)"],
          ["2 faces painted", "12 Edges (excluding corners)", "$12(n - 2)$"],
          ["1 face painted", "6 Face centres", "$6(n - 2)^2$"],
          ["0 faces painted (inner)", "Hidden core", "$(n - 2)^3$"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Chapter Overview & Visual-Spatial Rules",
        sectionType: "overview",
        subtitle: "Four core non-verbal MAT pillars: Cubes, Symmetry, Figure Series & Counting",
        shortSummary: "Systematic visual checks for non-verbal abstract figures without slow trial-and-error.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "flowchart",
            title: "Non-Verbal Figure Matrix Elimination Pipeline",
            layout: "linear",
            nodes: [
              { label: "Track Rotation Angle", detail: "Follow main arrow/axis ($+45^\\circ, +90^\\circ, 180^\\circ$)" },
              { label: "Count Elements & Shading", detail: "Check dots, sides ($3\\to 4\\to 5$), or black/white toggle" },
              { label: "Apply Mirror / Fold Backwards", detail: "Unfold paper cuts step by step across crease line" },
            ],
            caption: "Tracking just two independent attributes (orientation + shading/count) eliminates 3 wrong options within 15 seconds.",
          },
          {
            type: "bullet_card",
            title: "Paper Folding, Cutting & Venn-Visual Rules",
            keyTerm: "Axis Reflection Rule",
            bullets: [
              "**Paper Cut Unfolding:** Every fold line acts as a plane **mirror** — holes punched near a folded corner reflect symmetrically across each crease back to the full sheet.",
              "**Row-wise vs Column-wise Matrices:** Check whether the 3rd column equals `Overlay(Col1, Col2)`, `XOR (cancel matching lines)`, or `Stepwise rotation`.",
              "**Counting Partitioned Triangles:** A single triangle split by $n$ vertical lines from apex has $\\frac{n(n+1)}{2}$ sub-triangles (where $n = $ base segments).",
            ],
            highlightNote: "When two views of a single die share **one common face**, rotate clockwise from that common face in both views to read all opposite pairs instantly!",
          },
        ],
      },
      {
        topicTitle: "Spatial Relation / Abstract Reasoning (Official Category — 5 Qs)",
        sectionType: "visual",
        subtitle: "Organizational breakdown: Cube folding nets, figure matrices, mirror/water symmetry & figure counts",
        shortSummary: "Interactive cube-folding schematic, mirror/water matrix, and worked spatial examples.",
        estimatedMinutes: 10,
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
            type: "diagram",
            title: "Unfolded Cube Net Opposite-Face Rules",
            diagramKey: "mat_cube_net_spatial",
            caption: "Alternate faces in a straight strip (1↔3, 2↔4) fold opposite each other and can never share an edge.",
          },
          {
            type: "formula_card",
            title: "Clock Angle, Mirror Time & Painted Cube Splits",
            formulaLatex: "$$\\theta = \\left|30H - \\frac{11}{2}M\\right| \\quad | \\quad \\text{3-face painted cubes} = 8$$",
            variables: [
              { symbol: "$H, M$", meaning: "Hour ($1–12$) and Minute ($0–59$) hand readings" },
              { symbol: "$n$", meaning: "Number of equal segments along each cube edge" },
            ],
            examTip: "If minutes exceed $30$ in water-image clock problems (e.g., $4:45$), subtract from $17:90$ instead of $18:30$!",
          },
          {
            type: "step_by_step",
            title: "Worked Example 1: Mirror Clock & Counting Triangles",
            problemStatement:
              "A clock shows $3:20$. What time does its vertical mirror image show? Also, find total triangles in a square with both diagonals drawn.",
            steps: [
              "Subtract from $11:60$: $11:60 - 3:20 = 8:40$.",
              "For a square split into $N = 4$ small triangles by two diagonals, total triangles $= 2N = 2 \\times 4 = 8$ ($4$ single + $4$ two-part).",
            ],
            finalAnswer: "Mirror time $= 8:40$; Triangles $= 8$.",
          },
          {
            type: "step_by_step",
            title: "Worked Example 2: Painted $4\\times 4\\times 4$ Cube Slicing",
            problemStatement:
              "A large cube painted blue on all outer faces is cut into $64$ identical small cubes. How many small cubes have **exactly two** painted faces?",
            steps: [
              "Determine edge divisions: $n^3 = 64 \\implies n = 4$.",
              "Use the 2-face edge formula: $\\text{Count}_{2\\text{-face}} = 12(n - 2)$.",
              "Substitute $n = 4$: $12(4 - 2) = 12 \\times 2 = 24$ small cubes.",
            ],
            finalAnswer: "$24$ small cubes ($8$ have 3 faces, $24$ have 1 face, and $(4-2)^3 = 8$ have 0 faces: $8+24+24+8 = 64$).",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-spat-1",
            prompt: "In a figure matrix where an arrow rotates $90^\\circ$ clockwise in each step across a row and swaps dot colour (Black ↔ White), what happens after 2 steps?",
            options: ["Points $180^\\circ$ opposite with same colour as start", "Points $180^\\circ$ opposite with swapped colour", "Returns to start orientation", "Rotates $90^\\circ$ anticlockwise"],
            correctIndex: 0,
            explanation: "$90^\\circ + 90^\\circ = 180^\\circ$ clockwise, and flipping colour twice returns to the original dot colour.",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-spat-2",
            prompt: "On the standard unfolded cube net (strip 1–2–3–4 with side tabs 5 and 6), which pair CANNOT appear side-by-side in any valid folded view?",
            options: ["Faces 1 and 3", "Faces 1 and 2", "Faces 2 and 5", "Faces 3 and 6"],
            correctIndex: 0,
            explanation: "1 and 3 are alternate squares on the strip so they are strictly opposite faces — they can never touch!",
          },
          {
            type: "knowledge_check",
            id: "kc-mat-spat-3",
            prompt: "How many capital English letters look completely identical in a vertical plane mirror?",
            options: ["11 (A, H, I, M, O, T, U, V, W, X, Y)", "9", "7", "13"],
            correctIndex: 0,
            explanation: "Eleven symmetrical capitals remain unchanged under Left↔Right horizontal mirror reversal.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Spatial Reasoning — Cube Folding & Symmetry Traps",
      subtitle: "Quick visual verification",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Cube Elimination & Paper-Cut Shortcuts",
          points: [
            "Once you find the 3 opposite face pairs from a cube net, eliminate every answer option showing two opposite faces touching at a corner or edge!",
            "**Die Common-Face Trap:** In two views sharing two common faces (e.g., `(1, 3, 5)` and `(1, 3, 6)`), the remaining third faces ($5$ and $6$) MUST be opposite each other.",
          ],
        },
        {
          type: "exam_fact",
          category: "fact",
          title: "Clock Overlap Fact",
          points: [
            "Hour and minute hands coincide (overlap at $0^\\circ$) **$11$ times** in $12$ hours ($22$ times in 24 hours), NOT 12 times — they skip one overlap between $11$ and $1$ (coinciding strictly at $12:00$).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-mat-spat-1",
          front: "What is the formula for the acute angle between hour and minute hands at $H:M$?",
          back: "$\\theta = \\left|30H - \\frac{11}{2}M\\right|$ (take $360^\\circ - \\theta$ if $>180^\\circ$).",
          hint: "Minute hand moves $6^\\circ$/min, hour hand $0.5^\\circ$/min.",
        },
        {
          type: "flashcard",
          id: "fc-mat-spat-2",
          front: "If a cube is cut into $125$ small cubes after red painting, how many cubes remain completely unpainted inside?",
          back: "$(n-2)^3 = (5-2)^3 = 3^3 = 27$ unpainted inner cubes.",
          hint: "$125 = 5^3 \\implies n = 5$.",
        },
        {
          type: "flashcard",
          id: "fc-mat-spat-3",
          front: "How many squares exist on a standard $4\\times 4$ grid?",
          back: "$1^2 + 2^2 + 3^2 + 4^2 = 1 + 4 + 9 + 16 = 30$ squares.",
          hint: "Sum $\\sum k^2$ from $1$ to $n$.",
        },
        {
          type: "flashcard",
          id: "fc-mat-spat-4",
          front: "How many times in 24 hours do a clock's hands point in exact opposite directions ($180^\\circ$ straight line)?",
          back: "$22$ times ($11$ times per 12 hours — missing one between 5 and 7 except at 6:00 exact).",
          hint: "Same 11-per-12h rule as coincidence!",
        },
      ],
    },
  },
];
