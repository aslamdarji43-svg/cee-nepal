-- Seed 7 comprehensive, Sections A–G structured digital-textbook lessons
-- across all 5 CEE / MECEE-BL subjects (Physics, Chemistry, Zoology, Botany, MAT).
-- Idempotent via ON CONFLICT (topic_id, slug) DO NOTHING.

INSERT INTO public.lessons (
  topic_id,
  slug,
  title,
  description,
  written_content,
  duration_minutes,
  display_order,
  is_published,
  is_free_sample,
  structured_content
)
VALUES
(
  '49fc04ae-3182-4568-8d14-d921534178a2',
  'kinematics-and-projectile-motion',
  'Kinematics, Equations of Motion & Projectile Trajectory',
  'Master scalar-vector kinematics, SUVAT equations under constant acceleration, graphical interpretations, and complete 2D projectile motion for MECEE-BL.',
  'Complete MEC Unit 1 Physics lesson covering uniformly accelerated 1D motion, motion-time graphs, and 2D projectile motion ($R$, $H_{\max}$, $T$) with worked numericals and common exam traps.',
  25,
  1,
  true,
  false,
  $lesson_json${
    "title": "Kinematics, Equations of Motion & Projectile Trajectory",
    "summary_intro": "Kinematics forms the quantitative foundation of Mechanics (10 MEC questions). Breaking 2D motion into independent horizontal ($a_x = 0$) and vertical ($a_y = -g$) components unlocks almost every projectile and free-fall problem in under 45 seconds.",
    "importance_note": "Unit 1 Mechanics carries 10 questions in MECEE-BL Group I (50 Physics total). Kinematics graphs, free-fall ratios, and complementary-angle projectile identities appear regularly.",
    "estimated_reading_minutes": 25,
    "learning_objectives": [
      "Distinguish distance vs displacement and average speed vs instantaneous velocity cleanly.",
      "Apply SUVAT equations strictly when acceleration is constant in both magnitude and direction.",
      "Analyze projectile apex velocity, time of flight, maximum height, and horizontal range.",
      "Interpret slopes and areas of position-time, velocity-time, and acceleration-time graphs."
    ],
    "sections": [
      {
        "id": "kin-sec-1",
        "section_type": "overview",
        "title": "Section A & B: Core Quantities & Constant-Acceleration Laws",
        "subtitle": "Prerequisites: Basic algebra, trigonometry ($\\sin\\theta, \\cos\\theta$), and unit conversions ($\\text{km/h} \\to \\text{m/s}$).",
        "short_summary": "Scalar vs vector motion descriptors and the four SUVAT equations.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "bullet_card",
            "title": "Distance vs Displacement & Speed vs Velocity",
            "keyTerm": "Kinematics Basics",
            "bullets": [
              "**Displacement ($\\vec{s}$)** is the shortest straight-line vector from initial to final position ($|\\Delta \\vec{r}| \\le \\text{distance}$).",
              "**Galileo's Law of Odd Numbers:** Starting from rest ($u=0$) under constant acceleration, distances covered in successive equal time intervals stand in the ratio **$1 : 3 : 5 : 7 \\dots$**.",
              "Multiply speed in $\\text{km/h}$ by **$\\frac{5}{18}$** to convert cleanly into SI units ($\\text{m/s}$)."
            ],
            "highlightNote": "Zero displacement does not imply zero distance: an object completing one circular revolution has $\\Delta r = 0$ but distance $2\\pi R$."
          },
          {
            "type": "formula_card",
            "title": "Stopping Distance Relation ($v^2 = u^2 - 2as$)",
            "formulaLatex": "$$s_{\\text{stop}} = \\frac{u^2}{2a}$$",
            "siUnit": "m",
            "dimensions": "$[L]$",
            "variables": [
              { "symbol": "$u$", "meaning": "Initial speed before braking", "unit": "m/s" },
              { "symbol": "$a$", "meaning": "Uniform deceleration magnitude", "unit": "m/s²" }
            ],
            "examTip": "Doubling the speed of a vehicle increases braking distance by $4\\times$ ($s \\propto u^2$)."
          }
        ]
      },
      {
        "id": "kin-sec-2",
        "section_type": "visual",
        "title": "Section C: 2D Projectile Trajectory & Labelled Visual",
        "subtitle": "Independence of orthogonal components $u_x = u\\cos\\theta$ and $u_y = u\\sin\\theta$.",
        "short_summary": "Interactive projectile trajectory diagram and parameter formulas.",
        "estimated_minutes": 8,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Ground-to-Ground Projectile Trajectory",
            "diagramKey": "projectile_motion",
            "caption": "At the highest point (apex), vertical velocity $v_y = 0$, leaving horizontal speed $v_x = u\\cos\\theta$ intact and acceleration pointing strictly downward ($g$)."
          },
          {
            "type": "comparison_table",
            "title": "Horizontal vs Vertical Components in Projectile Motion",
            "headers": ["Parameter", "Horizontal ($x$-axis)", "Vertical ($y$-axis)"],
            "rows": [
              ["Initial velocity", "$u\\cos\\theta$", "$u\\sin\\theta$"],
              ["Acceleration", "$a_x = 0$ (air drag neglected)", "$a_y = -g$ (constant downward)"],
              ["Velocity at apex", "$u\\cos\\theta$ (minimum net speed)", "$0$"],
              ["Time of flight ($T$)", "Shared ($T = \\frac{2u\\sin\\theta}{g}$)", "Governs $T$ via $y = 0$"]
            ]
          }
        ]
      },
      {
        "id": "kin-sec-3",
        "section_type": "numerical",
        "title": "Section D & F: Worked Numerical & MEC Exam Traps",
        "subtitle": "Step-by-step problem solving and high-yield distinctions.",
        "short_summary": "Concept Builder numerical and frequent MECEE-BL traps.",
        "estimated_minutes": 6,
        "content_blocks": [
          {
            "type": "step_by_step",
            "title": "Worked Numerical: Range vs Maximum Height",
            "problemStatement": "A stone is thrown at speed $u$ such that its horizontal range $R$ equals $4$ times its maximum height $H_{\\max}$. Find the angle of projection $\\theta$.",
            "steps": [
              "Write standard formulas: $R = \\frac{u^2 \\sin(2\\theta)}{g} = \\frac{2u^2 \\sin\\theta \\cos\\theta}{g}$ and $H_{\\max} = \\frac{u^2 \\sin^2\\theta}{2g}$.",
              "Apply the ratio identity $\\frac{H_{\\max}}{R} = \\frac{\\tan\\theta}{4}$.",
              "Substitute $R = 4 H_{\\max}$: $\\frac{H_{\\max}}{4 H_{\\max}} = \\frac{\\tan\\theta}{4} \\implies \\tan\\theta = 1$.",
              "Conclude $\\theta = 45^{\\circ}$."
            ],
            "finalAnswer": "$\\theta = 45^{\\circ}$"
          },
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Classic Projectile Exam Traps",
            "points": [
              "**Kinetic energy at the apex is NOT zero:** $K_{\\text{apex}} = \\frac{1}{2}m(u\\cos\\theta)^2 = E_0 \\cos^2\\theta$. At $\\theta = 45^{\\circ}$, $K_{\\text{apex}} = \\frac{E_0}{2}$.",
              "**Complementary angles $\\theta$ and $(90^{\\circ} - \\theta)$** yield identical horizontal range $R$, NOT identical time of flight ($T_1 / T_2 = \\tan\\theta$) or height ($H_1 / H_2 = \\tan^2\\theta$)."
            ]
          }
        ]
      },
      {
        "id": "kin-sec-4",
        "section_type": "revision",
        "title": "Section E & G: Active Recall Flashcards & Concept Check",
        "subtitle": "Test immediate understanding and save flashcards to D1–D30.",
        "short_summary": "Self-check recall before solving Chapter MCQs.",
        "estimated_minutes": 4,
        "content_blocks": [
          {
            "type": "flashcard",
            "id": "fc-kin-1",
            "front": "What is the angle between velocity and acceleration at the highest point of an oblique projectile?",
            "back": "$90^{\\circ}$ — velocity is purely horizontal ($u\\cos\\theta$) while acceleration ($g$) acts vertically downward.",
            "hint": "Look at $v_y$ at $H_{\\max}$."
          },
          {
            "type": "knowledge_check",
            "id": "kc-kin-1",
            "prompt": "For a body projected with kinetic energy $E$ at $60^{\\circ}$ to the horizontal, what is its kinetic energy at the highest point?",
            "options": ["$0$", "$E/4$", "$E/2$", "$3E/4$"],
            "correctIndex": 1,
            "explanation": "At apex $v = u\\cos 60^{\\circ} = u/2$, so $K_{\\text{apex}} = E\\cos^2(60^{\\circ}) = E \\times (1/2)^2 = E/4$."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "Displacement $\\le$ Distance; velocity is tangent slope of $x$-$t$ curve.",
        "Projectile horizontal velocity remains constant ($u\\cos\\theta$); vertical undergoes $-g$.",
        "$R = 4 H_{\\max} \\cot\\theta$; maximum range occurs at $\\theta = 45^{\\circ}$."
      ],
      "mustKnowFormulas": [
        { "title": "Time of Flight", "latex": "$$T = \\frac{2u\\sin\\theta}{g}$$", "unit": "s" },
        { "title": "Maximum Height", "latex": "$$H_{\\max} = \\frac{u^2\\sin^2\\theta}{2g}$$", "unit": "m" },
        { "title": "Horizontal Range", "latex": "$$R = \\frac{u^2\\sin(2\\theta)}{g}$$", "unit": "m" }
      ],
      "mnemonics": [
        {
          "title": "Range-Height Shortcut",
          "hook": "4H = R tan θ",
          "meaning": "Instant ratio connecting maximum height H, range R, and launch angle θ."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  '3c9fc9f1-6e0b-4346-a4ee-a31277243aea',
  'photons-and-photoelectric-effect',
  'Quantum Nature of Light, Photoelectric Effect & Atomic Spectra',
  'Understand Planck energy quanta, Einstein photoelectric equation, stopping potential, de Broglie wavelength, and Bohr hydrogen transitions.',
  'Complete MEC Modern Physics lesson covering photon energy $E = hc/\\lambda$, threshold frequency, stopping potential curves, and Bohr radius/energy scaling.',
  24,
  1,
  true,
  false,
  $lesson_json${
    "title": "Quantum Nature of Light, Photoelectric Effect & Atomic Spectra",
    "summary_intro": "Modern Physics carries the highest chapter weight in CEE Physics (12 out of 50 questions). Mastering the photoelectric effect and Bohr quantization converts formula-based MCQs into high-accuracy scores.",
    "importance_note": "Unit 6 Modern Physics accounts for 12 questions in MECEE-BL Group I. Photoelectric thresholds, stopping potential graphs, and Bohr spectral series are high-yield core topics.",
    "estimated_reading_minutes": 24,
    "learning_objectives": [
      "Compute photon energy in $\\text{eV}$ cleanly using the $1240\\text{ eV}\\cdot\\text{nm}$ shortcut.",
      "Apply Einstein's photoelectric equation $K_{\\max} = h\\nu - \\phi_0 = eV_0$.",
      "Distinguish how intensity controls photocurrent while frequency controls maximum kinetic energy.",
      "Calculate Bohr radius ($r_n \\propto n^2/Z$) and energy ($E_n \\propto -Z^2/n^2$) for hydrogen-like species."
    ],
    "sections": [
      {
        "id": "mod-sec-1",
        "section_type": "overview",
        "title": "Section A & C: Historical Breakthroughs & Photon Energy",
        "subtitle": "From classical wave failure to quantized energy packets.",
        "short_summary": "Quantum timeline and photon energy conversions.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "timeline",
            "title": "Birth of Quantum & Atomic Physics",
            "events": [
              { "eraOrYear": "1900", "title": "Max Planck — Energy Quanta", "detail": "Resolved blackbody ultraviolet catastrophe via discrete energy $E = nh\\nu$." },
              { "eraOrYear": "1905", "title": "Albert Einstein — Photoelectric Quanta", "detail": "Proposed light photons of energy $h\\nu$ eject electrons instantaneously above $\\nu_0$." },
              { "eraOrYear": "1913", "title": "Niels Bohr — Hydrogen Quantization", "detail": "Quantized angular momentum $L = n\\frac{h}{2\\pi}$ explained Balmer & Lyman lines." },
              { "eraOrYear": "1924", "title": "Louis de Broglie — Matter Waves", "detail": "Linked momentum $p$ to wavelength $\\lambda = h/p$ for all moving particles." }
            ]
          },
          {
            "type": "formula_card",
            "title": "Einstein's Photoelectric Equation",
            "formulaLatex": "$$eV_0 = K_{\\max} = h\\nu - \\phi_0 = \\frac{hc}{\\lambda} - \\frac{hc}{\\lambda_0}$$",
            "siUnit": "J (or eV)",
            "dimensions": "$[ML^2T^{-2}]$",
            "variables": [
              { "symbol": "$V_0$", "meaning": "Stopping potential", "unit": "V" },
              { "symbol": "$\\phi_0$", "meaning": "Metal work function ($h\\nu_0$)", "unit": "eV" }
            ],
            "examTip": "Use $hc \\approx 1240\\text{ eV}\\cdot\\text{nm}$ ($12400\\text{ eV}\\cdot\\text{\\AA}$) for rapid mental calculation."
          }
        ]
      },
      {
        "id": "mod-sec-2",
        "section_type": "visual",
        "title": "Section B & C: Bohr Hydrogen Spectrum & Intensity vs Frequency",
        "subtitle": "How hydrogen spectral lines map cleanly to transitions.",
        "short_summary": "Bohr transition diagram and photoelectric variable effects table.",
        "estimated_minutes": 8,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Bohr Hydrogen Energy Levels & Spectral Series",
            "diagramKey": "bohr_hydrogen_spectrum",
            "caption": "Lyman ($n_1=1$, UV), Balmer ($n_1=2$, Visible), and Paschen ($n_1=3$, Infrared) transitions obey $\\Delta E = 13.6\\left(\\frac{1}{n_1^2} - \\frac{1}{n_2^2}\\right)\\text{ eV}$."
          },
          {
            "type": "comparison_table",
            "title": "Effect of Increasing Light Intensity vs Increasing Frequency",
            "headers": ["Observable Quantity", "Increase Intensity ($\\nu$ fixed)", "Increase Frequency ($\\nu > \\nu_0$)"],
            "rows": [
              ["Photons arriving per second", "Increases linearly", "Decreases for fixed beam power"],
              ["Saturation photocurrent", "Increases proportionally", "Unchanged (at constant photon flux)"],
              ["Maximum Kinetic Energy ($K_{\\max}$)", "Unchanged", "Increases linearly ($\\text{slope} = h$)"],
              ["Stopping Potential ($V_0$)", "Unchanged", "Increases linearly ($\\text{slope} = h/e$)"]
            ]
          }
        ]
      },
      {
        "id": "mod-sec-3",
        "section_type": "numerical",
        "title": "Section D & F: Worked Problem & Exam Traps",
        "subtitle": "Rapid calculation and common misconception checks.",
        "short_summary": "Worked stopping potential problem and photon mass traps.",
        "estimated_minutes": 5,
        "content_blocks": [
          {
            "type": "step_by_step",
            "title": "Calculating Stopping Potential from Wavelength",
            "problemStatement": "Radiation of wavelength $\\lambda = 310\\text{ nm}$ strikes a metal surface of work function $\\phi_0 = 2.5\\text{ eV}$. Calculate the stopping potential $V_0$.",
            "steps": [
              "Compute incident photon energy: $E = \\frac{hc}{\\lambda} = \\frac{1240\\text{ eV}\\cdot\\text{nm}}{310\\text{ nm}} = 4.0\\text{ eV}$.",
              "Apply $K_{\\max} = E - \\phi_0 = 4.0\\text{ eV} - 2.5\\text{ eV} = 1.5\\text{ eV}$.",
              "Convert $eV_0 = 1.5\\text{ eV} \\implies V_0 = 1.5\\text{ V}$."
            ],
            "finalAnswer": "$V_0 = 1.5\\text{ V}$"
          },
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Photoelectric & de Broglie Traps",
            "points": [
              "**Rest mass of a photon is strictly $0$**, whereas its dynamic mass is $m = \\frac{h}{c\\lambda}$.",
              "For a proton vs electron accelerated through the **same potential difference $V$**, $\\lambda = \\frac{h}{\\sqrt{2mqV}} \\implies$ the lighter electron has the **longer** de Broglie wavelength."
            ]
          }
        ]
      },
      {
        "id": "mod-sec-4",
        "section_type": "revision",
        "title": "Section E & G: Active Recall & Summary",
        "subtitle": "Flashcards and quick conceptual check.",
        "short_summary": "Verify quantum equations before practicing MCQs.",
        "estimated_minutes": 4,
        "content_blocks": [
          {
            "type": "flashcard",
            "id": "fc-mod-1",
            "front": "What does the slope of a Stopping Potential ($V_0$) vs Frequency ($\\nu$) graph represent?",
            "back": "$\\frac{h}{e}$ (Planck's constant divided by elementary charge) — identical for ALL photosensitive metals!",
            "hint": "Rewrite $eV_0 = h\\nu - \\phi_0$ in $y = mx + c$ form."
          },
          {
            "type": "knowledge_check",
            "id": "kc-mod-1",
            "prompt": "Which hydrogen spectral transition emits a photon in the visible region (Balmer series)?",
            "options": ["$n=2 \\to n=1$", "$n=3 \\to n=2$", "$n=4 \\to n=3$", "$n=5 \\to n=3$"],
            "correctIndex": 1,
            "explanation": "Balmer transitions terminate at $n_1 = 2$ ($n=3 \\to n=2$ gives the red $\\text{H}_\\alpha$ visible line at $656\\text{ nm}$)."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "Photon energy $E = \\frac{hc}{\\lambda} \\approx \\frac{1240}{\\lambda(\\text{nm})}\\text{ eV}$.",
        "No photoemission occurs if $\\lambda > \\lambda_0$ regardless of intensity.",
        "Bohr scaling: $r_n = 0.529\\frac{n^2}{Z}\\text{ \\AA}$, $E_n = -13.6\\frac{Z^2}{n^2}\\text{ eV}$."
      ],
      "mustKnowFormulas": [
        { "title": "de Broglie (Volt-Accelerated)", "latex": "$$\\lambda_{\\text{e}^-} \\approx \\frac{12.27}{\\sqrt{V}}\\text{ \\AA}$$", "unit": "Å" },
        { "title": "Bohr Energy Level", "latex": "$$E_n = -13.6\\frac{Z^2}{n^2}\\text{ eV}$$", "unit": "eV" }
      ],
      "mnemonics": [
        {
          "title": "Hydrogen Series Order",
          "hook": "Lyman-Balmer-Paschen-Brackett-Pfund (1-2-3-4-5)",
          "meaning": "Final states $n_1 = 1$ (UV), $2$ (Visible), $3, 4, 5$ (Infrared)."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  '77a501c4-29a2-4ae4-b293-d63063bdc463',
  'chemical-kinetics-and-rate-laws',
  'Chemical Kinetics: Rate Laws, Half-Life & Arrhenius Equation',
  'Master reaction rates, order vs molecularity, integrated zero/first-order equations, half-life scaling, and catalyst activation energy profiles.',
  'Complete Physical Chemistry Kinetics lesson featuring unit rules for $k$, $t_{1/2}$ proportionality, energy barrier diagrams, and numericals.',
  25,
  1,
  true,
  false,
  $lesson_json${
    "title": "Chemical Kinetics: Rate Laws, Half-Life & Arrhenius Equation",
    "summary_intro": "Physical Chemistry accounts for 17 of 50 Chemistry questions in MECEE-BL. Chemical Kinetics tests rate-constant units, first-order half-life constancy, and how catalysts alter activation energy without shifting equilibrium.",
    "importance_note": "Unit 1 Physical Chemistry carries 17 questions in Group I. Rate constant units, $t_{1/2}$ dependence on $[A]_0$, and $E_a$ diagrams are staple numerical and conceptual topics.",
    "estimated_reading_minutes": 25,
    "learning_objectives": [
      "Relate stoichiometric appearance/disappearance rates accurately in $\\ce{aA + bB -> cC}$.",
      "Distinguish reaction order (experimental) from molecularity (elementary step count).",
      "Compute $n$-th order rate constant units using $\\text{mol}^{1-n}\\text{L}^{n-1}\\text{s}^{-1}$.",
      "Apply $t_{1/2} = \\frac{0.693}{k}$ and Arrhenius temperature dependence."
    ],
    "sections": [
      {
        "id": "kinchem-sec-1",
        "section_type": "overview",
        "title": "Section A & B: Reaction Rate, Order vs Molecularity",
        "subtitle": "Rate expression stoichiometry and fundamental distinctions.",
        "short_summary": "Differential rate relations and order vs molecularity table.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "bullet_card",
            "title": "Instantaneous Stoichiometric Rate",
            "keyTerm": "Differential Rate",
            "bullets": [
              "For $\\ce{N2 + 3H2 -> 2NH3}$, the overall rate is $r = -\\frac{d[\\ce{N2}]}{dt} = -\\frac{1}{3}\\frac{d[\\ce{H2}]}{dt} = +\\frac{1}{2}\\frac{d[\\ce{NH3}]}{dt}$.",
              "**Rate constant unit rule ($n$-th order):** $\\text{mol}^{1-n}\\text{L}^{n-1}\\text{s}^{-1}$ (for $n=0 \\to \\text{mol}\\cdot\\text{L}^{-1}\\text{s}^{-1}$; for $n=1 \\to \\text{s}^{-1}$)."
            ]
          },
          {
            "type": "comparison_table",
            "title": "Order vs Molecularity (High-Yield Distinction)",
            "headers": ["Feature", "Order of Reaction", "Molecularity"],
            "rows": [
              ["Definition", "Sum of concentration exponents in rate law", "Colliding species in an elementary step"],
              ["Allowed values", "Zero, integer, or fractional ($0, 1, 1.5, 2$)", "Strictly positive integers ($1, 2$, rarely $3$)"],
              ["Determination", "Strictly experimental", "Theoretical (from mechanism step)"],
              ["Zero value possible?", "Yes (e.g., $\\ce{NH3}$ on Pt surface at high $P$)", "Never zero"]
            ]
          }
        ]
      },
      {
        "id": "kinchem-sec-2",
        "section_type": "visual",
        "title": "Section C: Catalysts, Energy Profile & Order Equations",
        "subtitle": "Visualizing activation energy lowering and integrated rate laws.",
        "short_summary": "Catalyzed vs uncatalyzed barrier diagram and half-life formulas.",
        "estimated_minutes": 8,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Activation Energy Profile & Catalyst Effect",
            "diagramKey": "chemical_equilibrium_catalyst",
            "caption": "A positive catalyst provides an alternate pathway with lower $E_a$ for both forward and reverse reactions while leaving $\\Delta H$ and equilibrium $K_c$ unchanged."
          },
          {
            "type": "formula_card",
            "title": "First-Order Integrated Rate & Half-Life",
            "formulaLatex": "$$k = \\frac{2.303}{t}\\log_{10}\\left(\\frac{[A]_0}{[A]_t}\\right), \\quad t_{1/2} = \\frac{0.693}{k}$$",
            "siUnit": "s⁻¹",
            "dimensions": "$[T^{-1}]$",
            "variables": [
              { "symbol": "$[A]_0$", "meaning": "Initial reactant concentration", "unit": "mol/L" },
              { "symbol": "$t_{1/2}$", "meaning": "Half-life (independent of $[A]_0$!)", "unit": "s" }
            ],
            "examTip": "In a first-order reaction, $t_{99.9\\%} \\approx 10 \\times t_{1/2}$ and $t_{75\\%} = 2 \\times t_{1/2}$."
          }
        ]
      },
      {
        "id": "kinchem-sec-3",
        "section_type": "numerical",
        "title": "Section D & F: Worked First-Order Problem & Traps",
        "subtitle": "Concept Builder steps and rate-constant pitfalls.",
        "short_summary": "Worked half-life calculation and Arrhenius traps.",
        "estimated_minutes": 6,
        "content_blocks": [
          {
            "type": "step_by_step",
            "title": "Finding Time for 75% Completion",
            "problemStatement": "A first-order reaction has $t_{1/2} = 15\\text{ minutes}$. How many minutes are required for $75\\%$ completion?",
            "steps": [
              "Recognize $75\\%$ completion means $[A]_t = 25\\% [A]_0 = \\frac{[A]_0}{4}$.",
              "Note $\\frac{1}{4} = \\left(\\frac{1}{2}\\right)^2$, representing exactly **$2$ half-lives**.",
              "Multiply $t_{75\\%} = 2 \\times t_{1/2} = 2 \\times 15 = 30\\text{ minutes}$."
            ],
            "finalAnswer": "$30\\text{ minutes}$"
          },
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Kinetics Exam Traps",
            "points": [
              "**Radioactive decay** is always **first-order**, regardless of nuclei mass or pressure.",
              "**Half-life scaling rule ($n$-th order):** $t_{1/2} \\propto [A]_0^{1-n}$. Thus zero-order $t_{1/2} \\propto [A]_0$, first-order is independent, and second-order $t_{1/2} \\propto 1/[A]_0$."
            ]
          }
        ]
      },
      {
        "id": "kinchem-sec-4",
        "section_type": "revision",
        "title": "Section E & G: Recall Flashcards & Concept Check",
        "subtitle": "Active recall for units, half-lives, and catalysts.",
        "short_summary": "Quick self-check before Kinetics MCQs.",
        "estimated_minutes": 4,
        "content_blocks": [
          {
            "type": "flashcard",
            "id": "fc-kinchem-1",
            "front": "What are the SI/molar units of rate constant $k$ for a second-order reaction?",
            "back": "$\\text{L}\\cdot\\text{mol}^{-1}\\cdot\\text{s}^{-1}$ (from general rule $\\text{mol}^{1-n}\\text{L}^{n-1}\\text{s}^{-1}$ with $n=2$).",
            "hint": "Recall $1-n = -1$."
          },
          {
            "type": "knowledge_check",
            "id": "kc-kinchem-1",
            "prompt": "For a reaction where the rate constant unit is $\\text{mol}\\cdot\\text{L}^{-1}\\cdot\\text{s}^{-1}$, what is the reaction order?",
            "options": ["Zero order", "First order", "Second order", "Half order"],
            "correctIndex": 0,
            "explanation": "Zero-order reaction rate is independent of reactant concentration ($r = k$), so $k$ takes the exact units of rate: $\\text{mol}\\cdot\\text{L}^{-1}\\cdot\\text{s}^{-1}$."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "Unit of $k$: $\\text{mol}^{1-n}\\text{L}^{n-1}\\text{s}^{-1}$; $n=1$ has unit $\\text{s}^{-1}$.",
        "First-order $t_{1/2} = 0.693/k$ is strictly independent of initial concentration.",
        "Arrhenius equation: $k = A e^{-E_a/(RT)}$; raising $T$ or adding a catalyst boosts $k$."
      ],
      "mustKnowFormulas": [
        { "title": "Half-Life (1st Order)", "latex": "$$t_{1/2} = \\frac{0.693}{k}$$", "unit": "s" },
        { "title": "Arrhenius Form", "latex": "$$\\ln\\left(\\frac{k_2}{k_1}\\right) = \\frac{E_a}{R}\\left(\\frac{1}{T_1} - \\frac{1}{T_2}\\right)$$", "unit": "dimensionless" }
      ],
      "mnemonics": [
        {
          "title": "1st-Order Percentage Shortcuts",
          "hook": "50% = 1t, 75% = 2t, 87.5% = 3t, 99.9% ≈ 10t",
          "meaning": "Instant multiple of half-life t_{1/2} for common 1st-order completion fractions."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  'ce307130-8e1a-4b84-98c4-a831851bea0d',
  'electronic-effects-and-sn1-sn2',
  'General Organic Chemistry: Electronic Effects & SN1 vs SN2',
  'Understand inductive/resonance effects, carbocation stability, nucleophilicity, and SN1 vs SN2 substitution mechanisms with stereochemistry.',
  'Complete MEC Organic Chemistry foundational lesson covering carbocation stability, aromaticity ($4n+2$), reaction pathways, and SN1 vs SN2 inversion/racemization.',
  25,
  1,
  true,
  false,
  $lesson_json${
    "title": "General Organic Chemistry: Electronic Effects & SN1 vs SN2",
    "summary_intro": "Organic Chemistry carries 17 of 50 Chemistry questions in MECEE-BL. Nearly all organic reactivity — acidity, basicity, elimination, and haloalkane substitution — follows electronic stability ($+I$, $+M$, hyperconjugation) and steric hindrance.",
    "importance_note": "Unit 3 Organic Chemistry holds 17 questions. Understanding carbocation order ($3^{\\circ} > 2^{\\circ} > 1^{\\circ}$), resonance stabilization, and $S_N1$ vs $S_N2$ solvent/stereochemical rules solves dozens of reaction MCQs reliably.",
    "estimated_reading_minutes": 25,
    "learning_objectives": [
      "Rank carbocation, carbanion, and free-radical stability via inductive, resonance, and hyperconjugation effects.",
      "Compare acidic strength of substituted phenols and carboxylic acids using $-I / -M$ vs $+I / +M$.",
      "Differentiate $S_N1$ and $S_N2$ kinetics, stereochemistry, substrate order, and solvent preference.",
      "Identify electrophiles vs nucleophiles accurately across haloalkane substitutions."
    ],
    "sections": [
      {
        "id": "org-sec-1",
        "section_type": "overview",
        "title": "Section A & B: Electronic Effects & Reactive Intermediates",
        "subtitle": "How electrons move through $\\sigma$ (inductive) and $\\pi$ (resonance) bonds.",
        "short_summary": "Carbocation/carbanion stability and acidity rules.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "bullet_card",
            "title": "Reactive Intermediate Stability Hierarchy",
            "keyTerm": "Carbocations vs Carbanions",
            "bullets": [
              "**Carbocation stability ($sp^2$ planar):** Stabilized by electron-donating groups ($+M > \\text{hyperconjugation} > +I$): Benzyl $\\approx$ Allyl $> 3^{\\circ} > 2^{\\circ} > 1^{\\circ} > \\text{CH}_3^+$.",
              "**Carbanion stability:** Opposite order — stabilized by electron-withdrawing groups ($-M, -I$): $\\text{CH}_3^- > 1^{\\circ} > 2^{\\circ} > 3^{\\circ}$.",
              "**Acid strength rule ($K_a$):** Any group that stabilizes the conjugate base anion increases acidity ($\\ce{-NO2 > -CN > -F > -Cl}$)."
            ]
          }
        ]
      },
      {
        "id": "org-sec-2",
        "section_type": "visual",
        "title": "Section C: SN1 vs SN2 Substitution Mechanisms",
        "subtitle": "Two-step carbocation pathway vs concerted backside attack.",
        "short_summary": "Visual mechanism diagram, comparison table, and reaction pathway.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "SN1 Two-Step Racemization vs SN2 Concerted Inversion",
            "diagramKey": "sn1_vs_sn2_mechanism",
            "caption": "SN2 proceeds in a single step through a pentacoordinate transition state with 100% Walden inversion; SN1 passes through a planar $sp^2$ carbocation intermediate causing racemization."
          },
          {
            "type": "comparison_table",
            "title": "Complete SN1 vs SN2 Comparison for Haloalkanes",
            "headers": ["Property", "SN1 (Unimolecular)", "SN2 (Bimolecular)"],
            "rows": [
              ["Rate law", "$r = k[R-X]$ (1st order)", "$r = k[R-X][Nu^-]$ (2nd order)"],
              ["Halide reactivity", "$3^{\\circ} > 2^{\\circ} > 1^{\\circ} > \\text{CH}_3\\text{X}$", "$\\text{CH}_3\\text{X} > 1^{\\circ} > 2^{\\circ} > 3^{\\circ}$"],
              ["Intermediate", "Planar $sp^2$ carbocation (rearranges!)", "None (single transition state)"],
              ["Stereochemistry", "Racemization ($d + l$ mixture)", "Complete inversion (Walden inversion)"],
              ["Favored solvent", "Polar protic ($\\ce{H2O}$, $\\ce{EtOH}$)", "Polar aprotic (DMSO, acetone, DMF)"]
            ]
          },
          {
            "type": "reaction_pathway",
            "title": "Haloalkane Nucleophilic Conversion Pathways",
            "steps": [
              { "substrate": "$\\ce{R-Br}$", "reagent": "$\\ce{aq. KOH}$", "condition": "Heat / Polar protic", "product": "$\\ce{R-OH}$", "note": "Substitution ($S_N$)" },
              { "substrate": "$\\ce{R-Br}$", "reagent": "$\\ce{alc. KOH}$", "condition": "Heat ($\\Delta$)", "product": "Alkene", "note": "Dehydrohalogenation ($E_2$)" },
              { "substrate": "$\\ce{R-Br}$", "reagent": "$\\ce{AgCN}$", "condition": "EtOH / $\\Delta$", "product": "$\\ce{R-NC}$", "note": "Isocyanide (N-attack!)" }
            ]
          }
        ]
      },
      {
        "id": "org-sec-3",
        "section_type": "exam_facts",
        "title": "Section D, E & G: Ambident Traps & Active Recall",
        "subtitle": "High-yield organic reagent distinctions and quick quiz.",
        "short_summary": "Classic KCN vs AgCN and $S_N$ traps.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Frequently Tested Organic Traps",
            "points": [
              "**$\\ce{KCN}$ vs $\\ce{AgCN}$:** Ionic $\\ce{KCN}$ yields alkyl **cyanides** ($\\ce{R-CN}$), whereas predominantly covalent $\\ce{AgCN}$ yields alkyl **isocyanides** ($\\ce{R-NC}$).",
              "**Leaving group reactivity order:** $\\ce{R-I > R-Br > R-Cl > R-F}$ in BOTH $S_N1$ and $S_N2$ due to weaker $\\text{C}-\\text{I}$ bond."
            ]
          },
          {
            "type": "flashcard",
            "id": "fc-org-1",
            "front": "Why do aryl halides ($\\ce{C6H5-Cl}$) resist $S_N1$ and $S_N2$ under ordinary conditions?",
            "back": "Partial double-bond character of $\\ce{C-Cl}$ due to $+M$ resonance, $sp^2$ carbon holds electrons tightly, and phenyl cation is highly unstable.",
            "hint": "Think about lone-pair delocalization into the benzene ring."
          },
          {
            "type": "knowledge_check",
            "id": "kc-org-1",
            "prompt": "Which solvent class strongly accelerates an $S_N2$ reaction between bromoethane and sodium iodide?",
            "options": ["Pure water", "Dry acetone (polar aprotic)", "Ethanol (polar protic)", "Formic acid"],
            "correctIndex": 1,
            "explanation": "Polar aprotic solvents (acetone, DMSO) solvate cations without hydrogen-bonding the nucleophile ($\\ce{I^-}$), keeping the nucleophile reactive for rapid $S_N2$ attack."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "Carbocation stability: Benzyl / Allyl > $3^\\circ > 2^\\circ > 1^\\circ > CH_3^+$.",
        "$S_N1$: $3^\\circ > 2^\\circ > 1^\\circ$, planar carbocation, racemization, polar protic.",
        "$S_N2$: $\\text{CH}_3\\text{X} > 1^\\circ > 2^\\circ$, backside attack, 100% inversion, polar aprotic."
      ],
      "mustKnowFormulas": [],
      "mnemonics": [
        {
          "title": "SN1 vs SN2 Solvent Trick",
          "hook": "SN1 = 1 carbocation loves Protic; SN2 = 2 together love Aprotic",
          "meaning": "Polar protic stabilizes carbocation in SN1; polar aprotic leaves nucleophile free in SN2."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  'f16c96ff-d6c2-44f8-a0f8-c17c114ff23f',
  'human-heart-cardiac-cycle-and-ecg',
  'Human Heart, Conduction Pathway, Cardiac Cycle & ECG',
  'Master the four chambers and heart valves, intrinsic SA-to-Purkinje electrical conduction, double circulation, cardiac output, and P-QRS-T ECG interpretation.',
  'Complete MEC Zoology Human Physiology lesson (Circulatory System) with labelled heart diagram, pacemaker flowchart, artery vs vein table, cardiac output formula, and recall checks.',
  26,
  1,
  true,
  false,
  $lesson_json${
    "title": "Human Heart, Conduction Pathway, Cardiac Cycle & ECG",
    "summary_intro": "Human Biology and Physiology alone represents 15 of 40 Zoology questions in MECEE-BL — the single largest Biology unit. Understanding blood flow direction, valve closure sounds, and the P-QRS-T electrocardiogram makes circulatory physiology questions intuitive.",
    "importance_note": "Zoology Unit 5 carries 15 questions in Group I (148 published PYQs in bank). Cardiac conduction, double circulation, blood pressure, and fetal/adult shunts appear frequently.",
    "estimated_reading_minutes": 26,
    "learning_objectives": [
      "Trace systemic and pulmonary circuits through all four chambers and four valves.",
      "Sequence intrinsic cardiac excitation from the SA node (pacemaker) to Purkinje fibres.",
      "Correlate heart sounds ('Lub' and 'Dub') with specific valve closures during the $0.8\\text{ s}$ cardiac cycle.",
      "Interpret P wave, QRS complex, and T wave on a normal ECG."
    ],
    "sections": [
      {
        "id": "zoo-sec-1",
        "section_type": "overview",
        "title": "Section A & C: Chambers, Valves & Pacemaker Conduction",
        "subtitle": "Myogenic origin of heartbeat and one-way valve mechanics.",
        "short_summary": "Interactive human heart diagram and conduction flowchart.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Human Heart Chambers, Valves & Great Vessels",
            "diagramKey": "human_heart_chambers",
            "caption": "Deoxygenated blood enters the right atrium via venae cavae and exits via the pulmonary artery; oxygenated blood returns via pulmonary veins into the left atrium and thick-walled left ventricle."
          },
          {
            "type": "flowchart",
            "title": "Intrinsic Cardiac Conduction Pathway",
            "layout": "linear",
            "nodes": [
              { "label": "SA Node (Pacemaker)", "detail": "Right upper wall of Right Atrium (~70–75 impulses/min)", "condition": "Atrial depolarization" },
              { "label": "AV Node", "detail": "Lower left corner of Right Atrium ($0.1\\text{ s}$ delay allows atrial emptying)" },
              { "label": "Bundle of His", "detail": "Only muscular electrical bridge across fibrous skeleton into septum" },
              { "label": "Purkinje Fibres", "detail": "Subendocardial network contracting both ventricles from apex upward" }
            ],
            "caption": "AV delay ensures ventricles finish filling before systolic ejection begins."
          }
        ]
      },
      {
        "id": "zoo-sec-2",
        "section_type": "concept",
        "title": "Section B: Cardiac Cycle ($0.8\\text{ s}$), Output & Vessels",
        "subtitle": "Heart sounds, stroke volume, and structural blood vessel comparisons.",
        "short_summary": "Cardiac output formula card and artery vs vein comparison.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "formula_card",
            "title": "Cardiac Output Relation",
            "formulaLatex": "$$\\text{CO} = \\text{SV} \\times \\text{HR} \\approx 70\\text{ mL} \\times 72\\text{ min}^{-1} \\approx 5.04\\text{ L/min}$$",
            "siUnit": "L/min (m³/s SI)",
            "variables": [
              { "symbol": "$\\text{SV}$", "meaning": "Stroke Volume ejected per ventricle per beat", "unit": "mL" },
              { "symbol": "$\\text{HR}$", "meaning": "Heart Rate (beats per minute)", "unit": "min⁻¹" }
            ],
            "examTip": "Both right and left ventricles eject the same ~70 mL stroke volume per beat, though left ventricle develops much higher systemic pressure."
          },
          {
            "type": "comparison_table",
            "title": "Systemic Arteries vs Systemic Veins (Exceptions Highlighted)",
            "headers": ["Feature", "Arteries", "Veins"],
            "rows": [
              ["Direction of flow", "Away from heart", "Toward heart"],
              ["Blood type (systemic)", "Oxygenated (except **Pulmonary & Umbilical arteries**)", "Deoxygenated (except **Pulmonary & Umbilical veins**)"],
              ["Wall thickness & lumen", "Thick elastic tunica media, narrow lumen", "Thin wall, wider lumen"],
              ["Internal semilunar valves", "Absent (high pressure maintains forward flow)", "Present (prevent venous backflow)"]
            ]
          }
        ]
      },
      {
        "id": "zoo-sec-3",
        "section_type": "exam_facts",
        "title": "Section D & E: ECG Waves, Heart Sounds & Active Recall",
        "subtitle": "Frequently tested distinctions and concept check.",
        "short_summary": "ECG wave definitions and recall check.",
        "estimated_minutes": 8,
        "content_blocks": [
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Common Cardiac Cycle & ECG Exam Traps",
            "points": [
              "**Lub ($S_1$)** marks the closure of **AV valves (tricuspid + bicuspid/mitral)** at the start of ventricular systole; **Dub ($S_2$)** marks closure of **semilunar valves** at the start of ventricular diastole.",
              "**T wave** on ECG represents **ventricular repolarization** (NOT contraction); atrial repolarization is hidden inside the large **QRS complex**."
            ]
          },
          {
            "type": "flashcard",
            "id": "fc-zoo-heart-1",
            "front": "Which valve guards the opening between the left atrium and left ventricle?",
            "back": "The Bicuspid (Mitral) valve (2 cusps); the right AV opening is guarded by the Tricuspid valve (3 cusps).",
            "hint": "Think 'Left = Mitral/Bicuspid'."
          },
          {
            "type": "knowledge_check",
            "id": "kc-zoo-heart-1",
            "prompt": "In a standard electrocardiogram (ECG), what electrical event directly precedes ventricular contraction?",
            "options": ["P wave", "QRS complex", "T wave", "S-T elevation only"],
            "correctIndex": 1,
            "explanation": "The QRS complex represents ventricular depolarization, triggering ventricular systole immediately afterwards."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "Human heart is myogenic; SA node sets normal sinus rhythm (~72 bpm).",
        "Cardiac cycle = 0.8 s (Atrial systole 0.1 s, Ventricular systole 0.3 s, Joint diastole 0.4 s).",
        "First sound Lub = AV valve closure; Second sound Dub = Semilunar valve closure."
      ],
      "mustKnowFormulas": [
        { "title": "Cardiac Output", "latex": "$$\\text{CO} = \\text{Stroke Volume} \\times \\text{Heart Rate}$$", "unit": "mL/min" }
      ],
      "mnemonics": [
        {
          "title": "Right vs Left AV Valves",
          "hook": "Try Before You Buy (Tricuspid -> Bicuspid)",
          "meaning": "Blood passes the Tricuspid (Right) before reaching the Bicuspid/Mitral (Left) side."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  'ee451d7b-5e6f-4f81-a21f-3df61b200d5d',
  'dna-structure-replication-and-genetic-code',
  'Molecular Genetics: DNA Structure, Replication & Genetic Code',
  'Understand antiparallel DNA helix rules, Chargaff base ratios, Meselson-Stahl proof, replication fork enzymes, and features of the genetic code.',
  'Complete MEC Botany Genetics lesson covering historical DNA proof timeline, semi-conservative replication fork diagram, leading vs lagging enzymes, and genetic code properties.',
  25,
  1,
  true,
  false,
  $lesson_json${
    "title": "Molecular Genetics: DNA Structure, Replication & Genetic Code",
    "summary_intro": "Genetics holds 6 questions in Botany and links directly to molecular biology, DNA technology, and inheritance. Mastering Chargaff's rules, leading vs lagging strand enzyme polarity ($5' \\to 3'$), and codon properties removes guesswork on molecular MCQs.",
    "importance_note": "Botany Unit 5 (Genetics) carries 6 questions in MECEE-BL Group I (69 verified MCQs in bank). Replication fork enzymes and genetic code properties are tested consistently.",
    "estimated_reading_minutes": 25,
    "learning_objectives": [
      "Trace experimental proof establishing DNA (not protein) as the transforming genetic material.",
      "Apply Chargaff's ratios ($A = T$, $G = C$) to double-stranded DNA numericals.",
      "Assign exact enzymatic functions at the DNA replication fork ($5' \\to 3'$ polymerization).",
      "State key properties of the triplet genetic code (degenerate, unambiguous, nearly universal, comma-less)."
    ],
    "sections": [
      {
        "id": "gen-sec-1",
        "section_type": "overview",
        "title": "Section A & B: DNA Discovery Timeline & Chargaff Rules",
        "subtitle": "How nucleic acids replaced proteins as the recognized hereditary molecule.",
        "short_summary": "Timeline of genetic material proof and DNA structure rules.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "timeline",
            "title": "Experimental Discovery of DNA as Genetic Material",
            "events": [
              { "eraOrYear": "1928", "title": "Frederick Griffith — Transformation", "detail": "Heat-killed S-strain *Streptococcus pneumoniae* transformed live non-virulent R-strain." },
              { "eraOrYear": "1944", "title": "Avery, MacLeod & McCarty", "detail": "Proved DNase (not protease or RNase) abolished transformation, identifying DNA." },
              { "eraOrYear": "1952", "title": "Hershey & Chase ($^{32}\\text{P}$ & $^{35}\\text{S}$)", "detail": "Bacteriophage DNA ($^{32}\\text{P}$), not capsid protein ($^{35}\\text{S}$), entered *E. coli*." },
              { "eraOrYear": "1958", "title": "Meselson & Stahl ($^{15}\\text{N}/^{14}\\text{N}$)", "detail": "CsCl gradient centrifugation proved semi-conservative DNA replication." }
            ]
          },
          {
            "type": "formula_card",
            "title": "B-DNA & Chargaff Quantitative Rules",
            "formulaLatex": "$$[A] = [T], \\quad [G] = [C], \\quad \\frac{A + G}{T + C} = 1$$",
            "variables": [
              { "symbol": "Pitch", "meaning": "One complete helix turn ($10$ bp)", "unit": "3.4 nm (34 Å)" },
              { "symbol": "H-bonds", "meaning": "$A=T$ ($2$ bonds), $G \\equiv C$ ($3$ bonds)", "unit": "count" }
            ],
            "examTip": "Ratio $(A+T)/(G+C)$ stays constant within a species and serves as a taxonomic signature; in single-stranded viral DNA, $A \\neq T$!"
          }
        ]
      },
      {
        "id": "gen-sec-2",
        "section_type": "visual",
        "title": "Section C: DNA Replication Fork & Strand Comparison",
        "subtitle": "Why synthesis always proceeds $5' \\to 3'$, creating leading and lagging strands.",
        "short_summary": "Replication fork SVG visual and leading vs lagging comparison.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Semi-Conservative DNA Replication Fork",
            "diagramKey": "dna_replication_fork",
            "caption": "Helicase unwinds parental strands; DNA Polymerase III adds nucleotides exclusively to the free $3'\\text{-OH}$ end, forming a continuous leading strand and Okazaki-fragmented lagging strand."
          },
          {
            "type": "comparison_table",
            "title": "Leading Strand vs Lagging Strand Synthesis",
            "headers": ["Feature", "Leading Strand", "Lagging Strand"],
            "rows": [
              ["Template polarity read", "$3' \\to 5'$", "$5' \\to 3'$ (looped backwards)"],
              ["New synthesis polarity", "$5' \\to 3'$ (toward fork)", "$5' \\to 3'$ (away from fork)"],
              ["RNA primers needed", "Only $1$ primer at origin", "Multiple RNA primers (1 per Okazaki fragment)"],
              ["DNA Ligase required?", "No (continuous)", "Yes (joins Okazaki fragments after DNA Pol I removes primers)"]
            ]
          }
        ]
      },
      {
        "id": "gen-sec-3",
        "section_type": "exam_facts",
        "title": "Section D, E & G: Genetic Code Properties & Active Recall",
        "subtitle": "Codon rules, degenerate traps, and quick quiz.",
        "short_summary": "Genetic code exam traps and recall cards.",
        "estimated_minutes": 9,
        "content_blocks": [
          {
            "type": "exam_fact",
            "category": "fact",
            "title": "Essential Genetic Code Facts ($64$ Codons)",
            "points": [
              "**Start codon:** **AUG** codes for Methionine in eukaryotes (formyl-Methionine in prokaryotes).",
              "**Stop (nonsense) codons:** **UAA, UAG, UGA** do NOT bind any aminoacyl-tRNA; they trigger release factors.",
              "**Unambiguous vs Degenerate:** One codon specifies strictly **one** amino acid (unambiguous), while one amino acid (except Met & Trp) can be coded by **multiple** codons (degenerate)."
            ]
          },
          {
            "type": "flashcard",
            "id": "fc-gen-1",
            "front": "Which enzyme relieves supercoiling tension ahead of the replication fork?",
            "back": "Topoisomerase (DNA Gyrase in prokaryotes) cuts and reseals strands ahead of Helicase.",
            "hint": "Helicase unzips; another enzyme prevents overwinding."
          },
          {
            "type": "knowledge_check",
            "id": "kc-gen-1",
            "prompt": "If a double-stranded DNA sample contains $22\\%$ Adenine, what percentage of Cytosine does it contain?",
            "options": ["$22\\%$", "$28\\%$", "$44\\%$", "$56\\%$"],
            "correctIndex": 1,
            "explanation": "By Chargaff's rule, $A = T = 22\\%$, so $A + T = 44\\%$. The remaining $56\\%$ splits equally between $G$ and $C$, giving $C = 28\\%$."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "All DNA polymerases synthesize strictly in $5' \\to 3'$ direction and require a $3'\\text{-OH}$ RNA primer.",
        "61 sense codons code for 20 amino acids; UAA, UAG, UGA are stop codons.",
        "DNA Pol I removes RNA primers in prokaryotes; DNA Ligase seals nicks via phosphodiester bonds."
      ],
      "mustKnowFormulas": [
        { "title": "B-DNA Length", "latex": "$$L = \\text{Total bp} \\times 0.34\\text{ nm}$$", "unit": "nm" }
      ],
      "mnemonics": [
        {
          "title": "Stop Codons",
          "hook": "U Are Annoying (UAA), U Are Gone (UAG), U Go Away (UGA)",
          "meaning": "All three termination codons start with U and signal ribosome release."
        }
      ]
    }
  }$lesson_json$::jsonb
),
(
  '19e544b1-08b1-45e8-84fd-713c5e3ebabc',
  'percentage-ratios-and-series-shortcuts',
  'MAT Numerical Reasoning: Percentages, Ratios, Work & Data Interpretation',
  'Solve CEE Mental Agility Test (MAT) numericals rapidly using successive percentage change, reciprocal work rates, mixture ratios, and pie-chart data interpretation.',
  'Complete MEC Mental Agility Test (MAT) Numerical Reasoning lesson featuring DI pie/ratio SVG visual, time-saving arithmetic formulas, worked stepwise examples, and active recall checks.',
  20,
  1,
  true,
  false,
  $lesson_json${
    "title": "MAT Numerical Reasoning: Percentages, Ratios, Work & Data Interpretation",
    "summary_intro": "Mental Agility Test (MAT) contributes 20 guaranteed marks in MECEE-BL Group I (5 questions specifically on Numerical Reasoning). Speed and accuracy come from turning multi-line word problems into 2-line ratio and percentage identities.",
    "importance_note": "Unit 2 Numerical Reasoning accounts for 5 questions in the MAT section (20 MAT questions total in CEE). Percentages, Work-Time, Ratio/Mixture, and Data Interpretation appear in every cycle.",
    "estimated_reading_minutes": 20,
    "learning_objectives": [
      "Compute successive percentage changes in one line without picking arbitrary numbers.",
      "Solve two-person and three-person Time & Work problems via LCM total-unit method.",
      "Extract ratios and sector angles accurately from pie charts ($360^{\\circ} \\equiv 100\\%$).",
      "Avoid base-value reversal traps in percentage-more vs percentage-less questions."
    ],
    "sections": [
      {
        "id": "mat-sec-1",
        "section_type": "reasoning",
        "title": "Section A & B: High-Speed Quantitative Formulas",
        "subtitle": "Algebraic shortcuts that prevent calculation bottlenecks under exam pressure.",
        "short_summary": "Successive change and LCM work methods.",
        "estimated_minutes": 7,
        "content_blocks": [
          {
            "type": "formula_card",
            "title": "Successive Percentage Change ($a\\%$ then $b\\%$)",
            "formulaLatex": "$$\\text{Net \\% Change} = a + b + \\frac{ab}{100}$$",
            "variables": [
              { "symbol": "$a, b$", "meaning": "Percentage changes ($+$ for increase, $-$ for decrease)", "unit": "%" }
            ],
            "examTip": "If a quantity increases by $x\\%$ and decreases by $x\\%$, net change is ALWAYS a decrease of $\\frac{x^2}{100}\\%$."
          },
          {
            "type": "bullet_card",
            "title": "Fraction-to-Percentage Instant Equivalents",
            "keyTerm": "Speed Table",
            "bullets": [
              "$\\frac{1}{2} = 50\\%$, $\\frac{1}{3} = 33.33\\%$, $\\frac{1}{4} = 25\\%$, $\\frac{1}{5} = 20\\%$",
              "$\\frac{1}{6} = 16.67\\%$, $\\frac{1}{8} = 12.5\\%$, $\\frac{1}{9} = 11.11\\%$, $\\frac{1}{11} = 9.09\\%$"
            ],
            "highlightNote": "Base reversal shortcut: If $A$ is $\\frac{1}{n}$ more than $B$ (e.g., $+25\\% = +1/4$), then $B$ is $\\frac{1}{n+1}$ less than $A$ ($-1/5 = -20\\%$)."
          }
        ]
      },
      {
        "id": "mat-sec-2",
        "section_type": "visual",
        "title": "Section C & F: Data Interpretation & Stepwise Numerical",
        "subtitle": "Converting pie sectors, percentages, and time-work word problems cleanly.",
        "short_summary": "Pie chart interpretation visual and LCM work example.",
        "estimated_minutes": 8,
        "content_blocks": [
          {
            "type": "diagram",
            "title": "Pie Chart Degrees vs Percentage Ratio",
            "diagramKey": "mat_di_pie_ratio",
            "caption": "Convert any pie sector angle $\\theta$ directly using $1\\% = 3.6^{\\circ}$ ($10\\% = 36^{\\circ}$) without computing total population when only ratios are asked."
          },
          {
            "type": "step_by_step",
            "title": "LCM Method for Time & Work Problems",
            "problemStatement": "$A$ completes a job in $12$ days and $B$ in $18$ days. Working together, how many days do they take?",
            "steps": [
              "Take $\\text{LCM}(12, 18) = 36$ units as total work.",
              "Daily work rates: $A = \\frac{36}{12} = 3\\text{ units/day}$, $B = \\frac{36}{18} = 2\\text{ units/day}$.",
              "Combined rate $= 3 + 2 = 5\\text{ units/day}$.",
              "Total time $= \\frac{36}{5} = 7.2\\text{ days}$ ($7\\text{ days } 4.8\\text{ hours}$)."
            ],
            "finalAnswer": "$7.2\\text{ days}$"
          }
        ]
      },
      {
        "id": "mat-sec-3",
        "section_type": "revision",
        "title": "Section D, E & G: MAT Traps, Flashcard & Recall Check",
        "subtitle": "Common traps and instant verification.",
        "short_summary": "Verify MAT arithmetic traps before practicing.",
        "estimated_minutes": 5,
        "content_blocks": [
          {
            "type": "exam_fact",
            "category": "trap",
            "title": "Common MAT Calculation Traps",
            "points": [
              "**Average speed trap:** Equal distances at speeds $v_1$ and $v_2$ have harmonic mean average $\\frac{2v_1v_2}{v_1 + v_2}$, NOT arithmetic mean $\\frac{v_1+v_2}{2}$!",
              "**Percentage base check:** 'What percent MORE' divides by the *smaller* value; 'What percent LESS' divides by the *larger* value."
            ]
          },
          {
            "type": "flashcard",
            "id": "fc-mat-num-1",
            "front": "A shopkeeper increases price by $20\\%$ and then gives a $20\\%$ discount. What is the net percentage profit or loss?",
            "back": "$4\\%$ net loss ($+20 - 20 - \\frac{400}{100} = -4\\%$).",
            "hint": "Apply $a + b + ab/100$ with $a=+20, b=-20$."
          },
          {
            "type": "knowledge_check",
            "id": "kc-mat-num-1",
            "prompt": "A student walks to class at $4\\text{ km/h}$ and returns along the same route at $6\\text{ km/h}$. What is the average speed for the round trip?",
            "options": ["$5.0\\text{ km/h}$", "$4.8\\text{ km/h}$", "$4.5\\text{ km/h}$", "$5.2\\text{ km/h}$"],
            "correctIndex": 1,
            "explanation": "For equal distances, $v_{\\text{avg}} = \\frac{2 \\times 4 \\times 6}{4 + 6} = \\frac{48}{10} = 4.8\\text{ km/h}$."
          }
        ]
      }
    ],
    "one_page_revision": {
      "summaryBullets": [
        "$1\\% = 3.6^{\\circ}$ on any pie chart; sector ratio equals value ratio.",
        "Successive $+x\\%$ and $-x\\%$ always yields $-x^2/100\\%$ net decrease.",
        "Equal-distance average speed is $\\frac{2v_1v_2}{v_1+v_2}$ (always less than arithmetic mean)."
      ],
      "mustKnowFormulas": [
        { "title": "Successive % Change", "latex": "$$\\Delta\\% = a + b + \\frac{ab}{100}$$", "unit": "%" },
        { "title": "Equal-Distance Avg Speed", "latex": "$$v_{\\text{avg}} = \\frac{2v_1 v_2}{v_1 + v_2}$$", "unit": "m/s" }
      ],
      "mnemonics": [
        {
          "title": "Pie Angle Converter",
          "hook": "10% = 36°, 25% = 90°",
          "meaning": "Multiply any percentage by 3.6 to get degrees, or divide degrees by 3.6 to get %."
        }
      ]
    }
  }$lesson_json$::jsonb
)
ON CONFLICT (topic_id, slug) DO NOTHING;
