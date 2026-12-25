import type { ChapterSmartNoteSeed } from "./types";

export const BOTANY_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "botany-basic-components",
    title: "Basic Components of Life — Carbohydrates, Lipids, Proteins & Enzymes",
    summaryIntro:
      "2 MEC Questions: glycosidic/ester/peptide biomolecules, reducing vs non-reducing sugars, phospholipids, mineral macronutrients/micronutrients, enzyme lock-and-key vs induced fit, and inhibition.",
    learningObjectives: [
      "Classify carbohydrates (mono/di/polysaccharides), saturated vs unsaturated lipids, and protein 1°–4° levels.",
      "Compare competitive vs non-competitive enzyme inhibition and mineral deficiency symptoms in plants.",
    ],
    importanceNote: "Foundation chapter worth 2 Qs out of 40 Botany questions.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Sucrose** is a non-reducing disaccharide ($\\alpha$-glucose + $\\beta$-fructose linked by $\\alpha 1\\to\\beta 2$); **Maltose** & **Lactose** are reducing.",
        "**Cellulose** ($\\beta$-1,4-glucose) is structural in plant cell walls; **Starch** ($\\alpha$-1,4 / $\\alpha$-1,6) is plant storage; **Glycogen** is animal/fungal storage.",
        "Competitive inhibitor increases apparent $K_m$ without changing $V_{\\max}$; Non-competitive lowers $V_{\\max}$ while $K_m$ stays unchanged.",
      ],
      mustKnowFormulas: [
        { title: "Michaelis-Menten Kinetics", latex: "$$v = \\frac{V_{\\max}[S]}{K_m + [S]}$$", unit: "Enzyme rate" },
      ],
      mnemonics: [
        {
          title: "Plant Micronutrients",
          hook: "B-Cu-Mn-Zn-Fe-Cl-Mo-Ni",
          meaning: "Essential trace micronutrients vs C, H, O, N, P, K, Ca, Mg, S macronutrients.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Biomolecules and Minerals",
        sectionType: "visual",
        subtitle: "Carbohydrates, lipids, minerals, proteins & enzyme kinetics",
        shortSummary: "Biomolecule comparison chart + Michaelis-Menten saturation curve + mineral roles.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "comparison_table",
            title: "Core Biomolecules Comparison",
            headers: ["Class", "Monomer & Bond", "Examples", "Biological Role"],
            rows: [
              ["Carbohydrates", "Monosaccharides; Glycosidic bond", "Glucose, Sucrose, Starch, Cellulose", "Immediate energy ($\\sim 4\\text{ kcal/g}$) & structural wall"],
              ["Lipids", "Glycerol + Fatty acids; Ester bond", "Triglycerides, Phospholipids", "Long-term energy ($\\sim 9\\text{ kcal/g}$) & bilayer membranes"],
              ["Proteins", "Amino acids; Peptide bond ($-\\text{CONH}-$)", "RuBisCO, Hemoglobin, Collagen", "Enzymes, transport, receptors, cytoskeleton"],
              ["Enzymes", "Protein catalysts (+ ribozymes)", "Amylase, Ligase, Catalase", "Lower activation energy ($E_a$) without altering $\\Delta G$"],
            ],
          },
          {
            type: "chart",
            title: "Enzyme Velocity vs Substrate Concentration [S]",
            chartType: "line",
            xKey: "s",
            xLabel: "Substrate [S] (mM)",
            yLabel: "Velocity (V)",
            series: [
              { key: "normal", label: "Normal Enzyme", color: "#059669" },
              { key: "comp", label: "+ Competitive Inhibitor", color: "#D97706" },
            ],
            data: [
              { s: 0, normal: 0, comp: 0 },
              { s: 2, normal: 33, comp: 17 },
              { s: 5, normal: 55, comp: 33 },
              { s: 10, normal: 72, comp: 50 },
              { s: 25, normal: 86, comp: 72 },
              { s: 50, normal: 92, comp: 83 },
            ],
            caption: "At high [S], competitive inhibition is overcome so both converge toward the same V_max!",
          },
          {
            type: "knowledge_check",
            id: "kc-biomol-1",
            prompt: "Which disaccharide is non-reducing (fails Benedict's and Fehling's tests)?",
            options: ["Sucrose ($\\alpha 1\\to\\beta 2$ linkage)", "Maltose", "Lactose", "Cellobiose"],
            correctIndex: 0,
            explanation: "Both anomeric carbons of glucose (C1) and fructose (C2) are tied in the glycosidic bond in sucrose, leaving no free aldehyde/ketone group.",
          },
          {
            type: "knowledge_check",
            id: "kc-biomol-2",
            prompt: "In presence of a competitive enzyme inhibitor, what happens to kinetic parameters $K_m$ and $V_{\\max}$?",
            options: ["Apparent $K_m$ increases while $V_{\\max}$ stays unchanged", "Both $K_m$ and $V_{\\max}$ decrease", "$K_m$ stays unchanged while $V_{\\max}$ decreases", "Both $K_m$ and $V_{\\max}$ increase"],
            correctIndex: 0,
            explanation: "High substrate concentration $[S]$ outcompetes the inhibitor so $V_{\\max}$ can still be reached, though more substrate (higher apparent $K_m$) is needed.",
          },
          {
            type: "knowledge_check",
            id: "kc-biomol-3",
            prompt: "Which is the simplest optically inactive $\\alpha$-amino acid?",
            options: ["Glycine", "Alanine", "Serine", "Valine"],
            correctIndex: 0,
            explanation: "Glycine has two hydrogen atoms attached to its $\\alpha$-carbon, so it lacks a chiral centre.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Biomolecules — MEC Key Facts",
      subtitle: "Direct recall points",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Biomolecule Superlatives",
          points: [
            "**RuBisCO** is the most abundant protein in the whole biosphere; **Collagen** is most abundant in animals.",
            "Glycine is the simplest optically **inactive** amino acid (has two H atoms on $\\alpha$-carbon).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-biomol-1",
          front: "Differentiate Starch vs Cellulose glycosidic bonds.",
          back: "Starch = $\\alpha$-D-glucose ($\\alpha$-1,4 / $\\alpha$-1,6; coiled digestibles, iodine blue); Cellulose = $\\beta$-D-glucose ($\\beta$-1,4 linear cell wall fibrils).",
          hint: "Human amylase hydrolyzes $\\alpha$-1,4 bonds only.",
        },
        {
          type: "flashcard",
          id: "fc-biomol-2",
          front: "Which cofactor element is essential for nitrate reductase vs water-splitting OEC in chloroplasts?",
          back: "Molybdenum ($\\text{Mo}$) for nitrate reductase / nitrogenase; Manganese ($\\text{Mn}^{2+}$) + Chloride ($\\text{Cl}^-$) for oxygen-evolving photolysis of water.",
          hint: "Both are essential plant micronutrients.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-biodiversity",
    title: "Biodiversity — Classification, Microbes, Plant Groups & Medicinal Plants of Nepal",
    summaryIntro:
      "Highest-weight Botany chapter (9 Qs!): Whittaker 5-kingdom vs Woese 3-domain, bacteria & viruses, Fungi (Yeast/Mucor/Lichens), Algae (Spirogyra), Bryophyta (Marchantia), Pteridophyta (Dryopteris), Gymnosperms (Pinus), Angiosperms + 4 families, and 5 Medicinal Plants of Nepal.",
    learningObjectives: [
      "Contrast Five-Kingdom vs Three-Domain classification and viral/bacterial structures.",
      "Compare Algae, Bryophytes, Pteridophytes, Gymnosperms, and Angiosperms life cycles & dominant generations.",
      "Memorize floral formulas of Brassicaceae, Solanaceae, Fabaceae, Liliaceae and 5 Medicinal Plants of Nepal.",
    ],
    importanceNote: "9 out of 40 Botany questions — master the plant group comparison & floral formulas!",
    estimatedReadingMinutes: 22,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Dominant phase shifts: **Gametophyte** in Algae & Bryophytes; **Sporophyte** in Pteridophytes, Gymnosperms & Angiosperms.",
        "Bacteria have peptidoglycan wall & 70S ribosomes; **Mycoplasma** lacks cell wall.",
        "**Lichens** (Phycobiont + Mycobiont) act as $\\text{SO}_2$ air pollution indicators.",
        "Double fertilization + endosperm ($3n$) is unique to **Angiosperms**; Gymnosperm endosperm is **haploid ($n$)** formed BEFORE fertilization!",
      ],
      mustKnowFormulas: [
        { title: "Brassicaceae (Mustard)", latex: "$$\\oplus \\; \\text{Bisexual} \\; K_{2+2} \\; C_4 \\; A_{2+4} \\; \\underline{G}_{(2)}$$", unit: "Tetradynamous" },
        { title: "Fabaceae (Pea)", latex: "$$\\% \\; \\text{Bisexual} \\; K_{(5)} \\; C_{1+2+(2)} \\; A_{(9)+1} \\; \\underline{G}_1$$", unit: "Diadelphous" },
      ],
      mnemonics: [
        {
          title: "Medicinal Plants of Nepal (MEC 5)",
          hook: "N-S-Y-T-Z (Neem, Sarpagandha, Yarsagumba, Tulasi, Zingiber)",
          meaning: "Azadirachta (Neem), Rauwolfia (reserpine BP), Ophiocordyceps (caterpillar fungus tonic), Ocimum (Tulasi), Zingiber (ginger).",
        },
      ],
      quickTable: {
        title: "Four Official MEC Plant Families",
        headers: ["Family", "Symmetry", "Androecium", "Gynoecium & Placentation", "Example"],
        rows: [
          ["Brassicaceae", "Actinomorphic", "$A_{2+4}$ (Tetradynamous)", "$\\underline{G}_{(2)}$, Parietal (replum)", "Mustard (*Brassica*)"],
          ["Solanaceae", "Actinomorphic", "$A_5$ (Epipetalous)", "$\\underline{G}_{(2)}$, Axile (swollen placenta)", "Potato, Tomato, Brinjal"],
          ["Fabaceae", "Zygomorphic", "$A_{(9)+1}$ (Diadelphous)", "$\\underline{G}_1$, Marginal", "Pea (*Pisum*)"],
          ["Liliaceae", "Actinomorphic", "$A_{3+3}$ (Epiphyllous $P_{(3+3)}$)", "$\\underline{G}_{(3)}$, Axile", "Onion, Garlic, Aloe"],
        ],
      },
    },
    topicSections: [
      {
        topicTitle: "Classification Systems",
        sectionType: "concept",
        subtitle: "Two-kingdom, Five-kingdom (Whittaker) & Three-domain (Woese)",
        shortSummary: "Taxonomic hierarchy (KPCOFGS), binomial nomenclature (ICBN), and 5-kingdom criteria.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Whittaker's Five Kingdoms",
            headers: ["Kingdom", "Cell Type", "Cell Wall", "Mode of Nutrition"],
            rows: [
              ["Monera", "Prokaryotic", "Peptidoglycan (non-cellulosic)", "Autotrophic / Heterotrophic"],
              ["Protista", "Eukaryotic (unicellular)", "Present in some", "Photosynthetic / Heterotrophic"],
              ["Fungi", "Eukaryotic", "Chitin + polysaccharides", "Heterotrophic (absorptive/saprophytic)"],
              ["Plantae", "Eukaryotic", "Cellulose", "Autotrophic (photosynthetic)"],
              ["Animalia", "Eukaryotic", "Absent", "Holozoic heterotrophic"],
            ],
          },
        ],
      },
      {
        topicTitle: "Monera and Viruses",
        sectionType: "concept",
        subtitle: "Bacterial nutrition, growth curve, cyanobacteria & TMV/bacteriophage viruses",
        shortSummary: "Gram stain, cyanobacteria heterocysts (N₂ fixation), and viral nucleic acid core.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Bacteria, Cyanobacteria & Viruses",
            bullets: [
              "**Bacteria:** Circular dsDNA nucleoid + plasmids; shapes: coccus, bacillus, vibrio, spirillum; **Nostoc/Anabaena** fix $\\text{N}_2$ in thick-walled **heterocysts**.",
              "**Viruses:** Acellular obligate intracellular parasites; DNA or RNA genome (never both) inside protein **capsid** (capsomeres). TMV has **ssRNA**; T4 bacteriophage has **dsDNA**.",
            ],
          },
        ],
      },
      {
        topicTitle: "Fungi and Lichens",
        sectionType: "concept",
        subtitle: "4 fungal classes, Yeast fermentation, Mucor zygospore & lichens",
        shortSummary: "Phycomycetes to Deuteromycetes comparison plus Yeast vs Mucor reproduction.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Four Classes of Fungi",
            headers: ["Class", "Mycelium", "Sexual Spores / Note", "Examples"],
            rows: [
              ["Phycomycetes (Algal fungi)", "Aseptate, coenocytic", "Zygospore / Oospore", "*Mucor*, *Rhizopus*, *Albugo*"],
              ["Ascomycetes (Sac fungi)", "Septate, branched", "Ascospores (8 in ascus)", "*Saccharomyces* (Yeast), *Penicillium*, *Neurospora*"],
              ["Basidiomycetes (Club fungi)", "Septate (clamp connections)", "Basidiospores (exogenous)", "*Agaricus* (Mushroom), *Puccinia* (Rust)"],
              ["Deuteromycetes (Imperfect)", "Septate", "Sexual stage unknown (conidia only)", "*Alternaria*, *Trichoderma*"],
            ],
          },
        ],
      },
      {
        topicTitle: "Algae",
        sectionType: "concept",
        subtitle: "Chlorophyceae, Phaeophyceae, Rhodophyceae & Spirogyra conjugation",
        shortSummary: "Pigments, stored food, and scalariform/lateral conjugation in Spirogyra.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "comparison_table",
            title: "Three Algal Classes",
            headers: ["Class", "Pigments", "Stored Food", "Flagella"],
            rows: [
              ["Chlorophyceae (Green)", "Chl $a, b$", "Starch", "2–8 equal, apical"],
              ["Phaeophyceae (Brown)", "Chl $a, c$ + Fucoxanthin", "Laminarin & Mannitol", "2 unequal, lateral"],
              ["Rhodophyceae (Red)", "Chl $a, d$ + Phycoerythrin", "Floridean starch", "Absent (non-motile)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Bryophytes",
        sectionType: "concept",
        subtitle: "Hepaticopsida, Anthocerotopsida, Bryopsida & Marchantia",
        shortSummary: "Amphibians of plant kingdom; gemma cups & elaters in Marchantia.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Bryophytes & Marchantia Highlights",
            bullets: [
              "Non-vascular embryophytes requiring water for biflagellate antherozoids to reach archegonium.",
              "**Marchantia:** Dioecious thallus with **gemma cups** (vegetative reproduction), antheridiophore/archegoniophore, and hygroscopic **elaters** helping spore dispersal.",
            ],
          },
          {
            type: "diagram",
            title: "Haplodiplontic Alternation in Bryophytes",
            diagramKey: "bryophyte_life_cycle",
            caption: "Dominant photosynthetic gametophyte (n) supports the attached sporophyte (foot, seta, capsule).",
          },
        ],
      },
      {
        topicTitle: "Pteridophytes",
        sectionType: "concept",
        subtitle: "Vascular cryptogams, Dryopteris (fern) sorus & prothallus",
        shortSummary: "Sporophyte dominance, circinate vernation, sori/indusium, and heart-shaped prothallus.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "flowchart",
            title: "Dryopteris Alternation of Generations",
            layout: "cycle",
            nodes: [
              { label: "Sporophyte ($2n$)", detail: "Rhizome + pinnate fronds (circinate vernation)" },
              { label: "Sori & Sporangia", detail: "Meiosis produces haploid homospores ($n$)" },
              { label: "Prothallus ($n$)", detail: "Monoecious green heart-shaped gametophyte" },
              { label: "Zygote ($2n$)", detail: "Water-borne antherozoid fertilizes archegonium" },
            ],
          },
        ],
      },
      {
        topicTitle: "Gymnosperms",
        sectionType: "concept",
        subtitle: "Naked ovules, Pinus mycorrhiza, winged pollen & haploid endosperm",
        shortSummary: "Cone morphology, polyembryony, and winged sulphur-shower pollen in Pinus.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Pinus Morphology & Reproduction",
            bullets: [
              "Roots have ectotrophic **mycorrhiza** (fungal association); stem shows dimorphic branches (long shoots + dwarf shoots with needles).",
              "Microspores (winged pollen grains) release in yellow cloud (**Sulphur shower**); **endosperm ($n$) develops before fertilization**.",
            ],
          },
        ],
      },
      {
        topicTitle: "Angiosperms and Plant Families",
        sectionType: "visual",
        subtitle: "Root/stem/leaf/inflorescence/fruit morphology & 4 official MEC families",
        shortSummary: "Flower symmetry/placentation diagram and Brassicaceae/Solanaceae/Fabaceae/Liliaceae comparisons.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "bullet_card",
            title: "Inflorescence, Placentation & Fruit Types",
            bullets: [
              "**Racemose** (indefinite apical growth, acropetal flowers) vs **Cymose** (apical bud terminates in flower, basipetal).",
              "**Hypogynous** (superior ovary: mustard, pea), **Perigynous** (half-inferior: rose, plum), **Epigynous** (inferior ovary: guava, sunflower).",
            ],
          },
        ],
      },
      {
        topicTitle: "Economic Importance and Medicinal Plants of Nepal",
        sectionType: "concept",
        subtitle: "Economic roles + Azadirachta, Rauwolfia, Ophiocordyceps, Ocimum & Zingiber",
        shortSummary: "Identification and active medicinal uses of Nepal's 5 official MEC plants.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "comparison_table",
            title: "Five Official Medicinal Plants of Nepal",
            headers: ["Botanical Name", "Local Name", "Plant Part / Group", "Major Medicinal Use"],
            rows: [
              ["*Azadirachta indica*", "Neem", "Leaves, bark, seed oil", "Antimicrobial, antifungal, skin & dental care"],
              ["*Rauwolfia serpentina*", "Sarpagandha", "Roots (Reserpine alkaloid)", "Antihypertensive (high BP) & sedative"],
              ["*Ophiocordyceps sinensis*", "Yarsagumba", "Parasitic ascomycete fungus on ghost moth larva", "Alpine immunomodulator & vitality tonic"],
              ["*Ocimum sanctum*", "Tulasi", "Leaves (Eugenol oil)", "Antitussive, anti-inflammatory, respiratory herb"],
              ["*Zingiber officinale*", "Aduwa (Ginger)", "Underground rhizome", "Carminative, anti-nausea, digestive aid"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-biodiv-1",
            prompt: "Yarsagumba (*Ophiocordyceps sinensis*), prized as a Himalayan medicinal resource in Nepal, belongs biologically to:",
            options: ["Ascomycetes (Fungi)", "Bryophyta", "Pteridophyta", "Gymnosperms"],
            correctIndex: 0,
            explanation: "It is an entomopathogenic Ascomycete fungus parasitizing caterpillar larvae of *Thitarodes* ghost moths.",
          },
          {
            type: "knowledge_check",
            id: "kc-biodiv-2",
            prompt: "How does Gymnosperm (*Pinus*) endosperm differ from Angiosperm endosperm in ploidy?",
            options: ["Gymnosperm endosperm is haploid ($n$), formed before fertilization", "Gymnosperm endosperm is triploid ($3n$)", "Both are always diploid ($2n$)", "Gymnosperms lack endosperm completely"],
            correctIndex: 0,
            explanation: "In Gymnosperms, female gametophyte tissue directly develops into haploid ($n$) nutritive endosperm before fertilization, whereas Angiosperm endosperm is $3n$ post-triple fusion.",
          },
          {
            type: "knowledge_check",
            id: "kc-biodiv-3",
            prompt: "Tetradynamous stamens ($A_{2+4}$, two short outer + four long inner) and siliqua fruit characterize which family?",
            options: ["Brassicaceae (*Brassica*)", "Fabaceae (*Pisum*)", "Solanaceae (*Solanum*)", "Liliaceae (*Allium*)"],
            correctIndex: 0,
            explanation: "Brassicaceae (Cruciferae) has cruciform corolla ($C_4$), tetradynamous stamens ($A_{2+4}$), and replum-partitioned siliqua fruit.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Biodiversity — High-Yield Plant Exceptions",
      subtitle: "Frequently confused facts",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Plant Kingdom Traps",
          points: [
            "*Ophiocordyceps sinensis* (Yarsagumba) is NOT a plant — it is an **Ascomycete fungus** parasitizing a Himalayan moth larva!",
            "*Spirogyra* undergoes **zygotic meiosis** (haplontic life cycle), whereas *Pinus* and Angiosperms have diplontic life cycles.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-biodiv-1",
          front: "Which plant group is called 'Amphibians of the Plant Kingdom' and why?",
          back: "Bryophytes — they live on terrestrial soil but strictly require an external **water film** for flagellated antherozoids to swim to the archegonium.",
          hint: "Gametophyte ($n$) is dominant and lacks true vascular xylem/phloem.",
        },
        {
          type: "flashcard",
          id: "fc-biodiv-2",
          front: "Why are Lichens sensitive bio-indicators of $\\text{SO}_2$ air pollution?",
          back: "Lichens lack protective cuticle/roots and absorb rainwater directly across the thallus, making $\\text{SO}_2$ destroy phycobiont chlorophyll rapidly.",
          hint: "Mutualism between phycobiont (alga) and mycobiont (fungus).",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-ecology-vegetation",
    title: "Ecology and Vegetation — Ecosystems, Cycles, Pollution & Forests of Nepal",
    summaryIntro:
      "4 MEC Questions: pond/forest ecosystem energetics, biotic interactions, carbon/nitrogen cycles, greenhouse/acid rain/ozone depletion, ecological succession (hydrosere/xerosere), biological invasion, and Forest Types of Nepal.",
    learningObjectives: [
      "Trace 10% energy pyramid vs inverted biomass pyramid in pond ecosystems.",
      "Classify forest belts of Nepal (Tropical Sal → Subtropical → Temperate → Subalpine → Alpine) and succession stages.",
    ],
    importanceNote: "4 out of 40 Botany questions; biogeochemical cycles & Nepal forest zones are core MEC targets.",
    estimatedReadingMinutes: 12,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Lindeman's 10% law: Energy pyramids are **always upright**; biomass pyramid of pond/ocean can be **inverted**.",
        "Succession pioneers: **Phytoplankton** (Hydrosere) and **Crustose lichens** (Xerosere) leading to **Climax forest**.",
        "Montreal Protocol (1987) targets CFC ozone depletion; Kyoto Protocol targets greenhouse gases.",
      ],
      mustKnowFormulas: [
        { title: "Net Primary Productivity", latex: "$$\\text{NPP} = \\text{GPP} - R$$", unit: "kcal/m²/yr" },
      ],
      mnemonics: [
        {
          title: "Nepal Altitudinal Forest Belts",
          hook: "T-S-T-S-A (Tropical <1000m → Subtropical 1000-2000m → Temperate 2000-3000m → Subalpine 3000-4000m → Alpine >4000m)",
          meaning: "*Shorea robusta* (Sal) dominates Terai Tropical; *Pinus/Schima* Subtropical; *Quercus/Rhododendron* Temperate; *Abies/Betula* Subalpine.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Ecosystem Ecology",
        sectionType: "concept",
        subtitle: "Pond vs forest structure, biotic interactions (+/−/0)",
        shortSummary: "Mutualism, commensalism, parasitism, predation, competition, and ecological pyramids.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "comparison_table",
            title: "Population Biotic Interactions",
            headers: ["Interaction", "Species A", "Species B", "Example"],
            rows: [
              ["Mutualism", "$+$", "$+$", "Lichen, *Rhizobium* + Legume, Mycorrhiza"],
              ["Commensalism", "$+$", "$0$", "Orchid epiphyte on mango branch"],
              ["Parasitism / Predation", "$+$", "$-$", "*Cuscuta* on hedge, *Plasmodium* in human"],
              ["Amensalism", "$-$", "$0$", "*Penicillium* secreting penicillin inhibiting bacteria"],
            ],
          },
        ],
      },
      {
        topicTitle: "Biogeochemical Cycles and Ecological Imbalances",
        sectionType: "visual",
        subtitle: "Carbon & Nitrogen cycles, greenhouse gases, acid rain & ozone hole",
        shortSummary: "Nitrogen fixation-nitrification-denitrification chain and atmospheric pollutants.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "flowchart",
            title: "Nitrogen Cycle Microbial Steps",
            layout: "linear",
            nodes: [
              { label: "N₂ Fixation", detail: "*Rhizobium*, *Azotobacter*, *Nostoc*", condition: "Nitrogenase → NH₃" },
              { label: "Ammonification", detail: "Dead organic N → NH₄⁺", condition: "Saprophytes" },
              { label: "Nitrification", detail: "NH₄⁺ → NO₂⁻ (*Nitrosomonas*) → NO₃⁻ (*Nitrobacter*)", condition: "Aerobic chemoautotrophs" },
              { label: "Denitrification", detail: "NO₃⁻ → N₂ gas", condition: "*Pseudomonas*, *Thiobacillus*" },
            ],
          },
        ],
      },
      {
        topicTitle: "Vegetation and Adaptation",
        sectionType: "concept",
        subtitle: "Forest types of Nepal, invasion, hydrosere/xerosere & xerophytic/hydrophytic traits",
        shortSummary: "Sunken stomata (xerophytes), aerenchyma (hydrophytes), invasive weeds (*Lantana*, *Eichhornia*), and Nepal vegetation.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "bullet_card",
            title: "Succession & Plant Adaptations",
            bullets: [
              "**Hydrosere:** Phytoplankton → Submerged → Floating → Reed-swamp → Marsh-meadow → Scrub → Climax forest.",
              "**Hydrophytes (*Hydrilla*, *Eichhornia*):** Presence of buoyant **aerenchyma**, poorly developed mechanical/xylem tissue, absent cuticle in submerged leaves.",
              "**Xerophytes (*Opuntia*, *Nerium*):** Thick cuticle, sunken stomata, phylloclade/cladode stem, CAM photosynthesis.",
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-ecol-1",
            prompt: "According to Lindeman's $10\\%$ energy transfer law, if producers fix $10,000\\text{ kJ}$ GPP (and NPP is $1,000\\text{ kJ}$ passed up), how much reaches tertiary consumers ($T_4$)?",
            options: ["$1\\text{ kJ}$", "$100\\text{ kJ}$", "$10\\text{ kJ}$", "$0.1\\text{ kJ}$"],
            correctIndex: 0,
            explanation: "$T_1 = 1000\\text{ kJ} \\to T_2 = 100\\text{ kJ} \\to T_3 = 10\\text{ kJ} \\to T_4 = 1\\text{ kJ}$.",
          },
          {
            type: "knowledge_check",
            id: "kc-ecol-2",
            prompt: "Stratospheric ozone layer thickness is measured in:",
            options: ["Dobson Units (DU)", "Decibels (dB)", "Parts per billion (ppb) only", "Becquerels (Bq)"],
            correctIndex: 0,
            explanation: "1 Dobson Unit equals a $0.01\\text{ mm}$ column of pure ozone at STP.",
          },
          {
            type: "knowledge_check",
            id: "kc-ecol-3",
            prompt: "Which anatomical adaptation provides buoyancy and internal oxygen diffusion in free-floating & submerged hydrophytes like *Hydrilla*?",
            options: ["Aerenchyma (large air cavities)", "Thick cuticular wax", "Sunken stomata", "Extensive cork cambium"],
            correctIndex: 0,
            explanation: "Spongy aerenchyma stores $O_2$ and keeps leaves/stems buoyant near sunlight.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Ecology — Ozone & Pollution Facts",
      subtitle: "Quick facts",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Global Environmental Metrics",
          points: [
            "Ozone layer sits in the **Stratosphere** (thickness measured in **Dobson Units**, 1 DU = 0.01 mm pure $\\text{O}_3$ at STP).",
            "Acid rain has $\\text{pH} < 5.6$ primarily due to $\\ce{H2SO4}$ and $\\ce{HNO3}$ from $\\ce{SO2}$ and $\\ce{NO_x}$.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-ecol-1",
          front: "Which ecological pyramid is ALWAYS upright across every natural ecosystem?",
          back: "Pyramid of **Energy** (due to 2nd law of thermodynamics & 10% transfer loss; biomass can invert in marine phytoplankton→zooplankton!).",
          hint: "Energy never flows backwards up trophic levels.",
        },
        {
          type: "flashcard",
          id: "fc-ecol-2",
          front: "Contrast pioneer vs climax community in Hydrosere succession.",
          back: "Pioneer = Phytoplankton/unicellular algae; Seral stages = submerged → floating → reed swamp → marsh → scrub; Climax = Mesophytic Forest.",
          hint: "Water depth decreases steadily as humus builds.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-cell-biology",
    title: "Cell Biology — Prokaryote/Eukaryote, Organelles & Mitosis/Meiosis",
    summaryIntro:
      "5 MEC Questions: cell theory, Fluid Mosaic membrane, ER-Golgi endomembrane system, Mitochondria/Chloroplasts endosymbiosis, 70S vs 80S ribosomes, chromosomes, cilia/flagella (9+2), and Mitosis vs Meiosis.",
    learningObjectives: [
      "Identify structure & marker functions of every eukaryotic organelle with single/double/no-membrane counts.",
      "Compare Mitosis (equational) vs Meiosis I & II (reductional crossing over at pachytene).",
    ],
    importanceNote: "5 out of 40 Botany questions; organelle membranes and prophase-I sub-stages are heavily tested.",
    estimatedReadingMinutes: 14,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Double membrane:** Nucleus, Mitochondria, Plastids. **Single membrane:** ER, Golgi, Lysosome, Vacuole, Peroxisome. **Membraneless:** Ribosome, Centrosome, Nucleolus.",
        "9+2 microtubule axoneme in eukaryotic cilia/flagella; **9+0** arrangement in centriole/basal body.",
        "S-phase duplicates DNA ($2C\\to4C$) & centrioles without changing chromosome number ($2n$).",
        "Meiosis I **Pachytene** hosts crossing over (recombinase); **Diplotene** forms chiasmata.",
      ],
      mustKnowFormulas: [
        { title: "Meiotic Division Yield", latex: "$$1\\text{ Meiocyte } (2n) \\xrightarrow{\\text{Meiosis I + II}} 4\\text{ Haploid Gametes } (n)$$", unit: "Gametogenesis" },
      ],
      mnemonics: [
        {
          title: "Prophase I Sub-stages Order",
          hook: "L-Z-P-D-D (Lazy Zebra Pushed Down Door)",
          meaning: "Leptotene (condense) → Zygotene (synapsis) → Pachytene (crossing over) → Diplotene (chiasmata) → Diakinesis (terminalization).",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Cell Fundamentals",
        sectionType: "concept",
        subtitle: "Prokaryotic vs eukaryotic cells & cell theory",
        shortSummary: "Schleiden-Schwann-Virchow cell theory and 70S vs 80S organization.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Prokaryotic vs Eukaryotic Cells",
            headers: ["Feature", "Prokaryotic Cell", "Eukaryotic Cell"],
            rows: [
              ["Nucleus & Histones", "Nucleoid (naked DNA, no nuclear envelope)", "True double-membrane nucleus + histones"],
              ["Ribosomes", "70S ($50\\text{S} + 30\\text{S}$)", "80S ($60\\text{S} + 40\\text{S}$) cytoplasm; 70S in mito/chloro"],
              ["Organelles", "No membrane-bound organelles (mesosomes present)", "Membrane-bound ER, Golgi, Mito, Plastids"],
            ],
          },
        ],
      },
      {
        topicTitle: "Cell Organelles",
        sectionType: "visual",
        subtitle: "Cell wall, fluid-mosaic membrane, mitochondria, chloroplast, ER, Golgi & nucleus",
        shortSummary: "Interactive Mitochondria & Chloroplast diagrams + organelle enzyme markers.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "diagram",
            title: "Mitochondrion Ultrastructure",
            diagramKey: "mitochondria_atp",
            caption: "Semiautonomous powerhouse containing circular DNA, 70S ribosomes, and cristae F₀–F₁ oxysomes.",
          },
          {
            type: "diagram",
            title: "Chloroplast Thylakoid & Stroma Organization",
            diagramKey: "chloroplast_photosynthesis",
            caption: "Light reactions occur on thylakoid grana membranes; Calvin carbon fixation occurs in the stroma.",
          },
        ],
      },
      {
        topicTitle: "Cell Division",
        sectionType: "visual",
        subtitle: "Cell cycle (G₁, S, G₂, M), amitosis, mitosis & meiosis I/II",
        shortSummary: "Cell cycle checkpoints, metaphase plate, anaphase centromere splitting vs chiasmata separation.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "comparison_table",
            title: "Mitosis vs Meiosis",
            headers: ["Feature", "Mitosis", "Meiosis"],
            rows: [
              ["Ploidy Outcome", "Equational ($2n \\to 2n$, 2 daughter cells)", "Reductional ($2n \\to n$, 4 haploid cells)"],
              ["Synapsis & Crossing Over", "Absent", "Present in Zygotene/Pachytene of Prophase I"],
              ["Anaphase Separation", "Sister chromatids split at centromere", "Anaphase I separates homologous chromosomes (centromeres intact); Anaphase II splits chromatids"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-cell-1",
            prompt: "Crossing over and genetic recombination occur during which sub-stage of Prophase I?",
            options: ["Pachytene", "Zygotene", "Leptotene", "Diakinesis"],
            correctIndex: 0,
            explanation: "Homologous pairing (synapsis) happens in Zygotene, crossing over in Pachytene, and chiasmata become visible in Diplotene.",
          },
          {
            type: "knowledge_check",
            id: "kc-cell-2",
            prompt: "During which phase of the eukaryotic cell cycle does DNA replication occur (content doubles from $2C$ to $4C$ while chromosome number $2n$ stays constant)?",
            options: ["S (Synthetic) phase", "G₁ phase", "G₂ phase", "M phase"],
            correctIndex: 0,
            explanation: "DNA doubles in S-phase ($2C \\to 4C$), while centromeres do not split until Anaphase so ploidy count remains $2n$.",
          },
          {
            type: "knowledge_check",
            id: "kc-cell-3",
            prompt: "Which organelle synthesizes glycolipids/glycoproteins, forms the sperm acrosome, and lays down cell plate vesicles in plants?",
            options: ["Golgi apparatus", "Peroxisome", "Smooth ER only", "Centrosome"],
            correctIndex: 0,
            explanation: "The Golgi complex modifies, sorts, and packages proteins/lipids into secretory vesicles, acrosomes, and phragmoplast cell plates.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Cell Biology — MEC Quick Facts",
      subtitle: "Organelle functions",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Key Organelle Roles",
          points: [
            "**Golgi apparatus:** Glycosylation (glycoproteins/glycolipids), acrosome formation in sperm, middle lamella pectins in plants.",
            "**Lysosomes** ('suicidal bags') operate at acidic $\\text{pH} \\approx 4.5-5$ driven by $\\text{H}^+$-ATPase proton pumps.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-cell-1",
          front: "Why are Mitochondria and Chloroplasts called semi-autonomous organelles?",
          back: "Both carry double membranes, **circular dsDNA**, **70S ribosomes**, and self-replicate via binary fission (endosymbiotic origin).",
          hint: "Yet most of their proteins still come encoded by nuclear DNA.",
        },
        {
          type: "flashcard",
          id: "fc-cell-2",
          front: "Contrast Anaphase I of Meiosis with Anaphase of Mitosis.",
          back: "Meiosis Anaphase I separates **homologous chromosomes** (centromeres stay intact, halves $2n\\to n$); Mitosis Anaphase splits centromeres separating **sister chromatids**.",
          hint: "Anaphase II behaves identically to Mitosis Anaphase.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-genetics",
    title: "Genetics — DNA/RNA, Mendel, Linkage, Sex-Linked & Syndromes",
    summaryIntro:
      "6 MEC Questions: Watson-Crick DNA, semiconservative replication fork, Central Dogma & genetic code, Mendelian extensions (1:2:1 incomplete dominance, codominance), linkage/crossing over, colour blindness/*Drosophila*, mutation/polyploidy, and human genetic disorders.",
    learningObjectives: [
      "Trace DNA replication enzymes (Helicase, Primase, DNA Pol III, Ligase) & leading/lagging strands.",
      "Solve dihybrid/incomplete-dominance/X-linked pedigree ratios.",
      "Differentiate Down's, Turner's, Edward's, Klinefelter's, Albinism, and Haemophilia karyotypes.",
    ],
    importanceNote: "6 out of 40 Botany questions; chromosomal syndromes and replication fork enzymes appear reliably.",
    estimatedReadingMinutes: 16,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Chargaff's rule (dsDNA): $A = T$, $G = C$, $A+G = T+C$; pitch $= 3.4\\text{ nm}$ ($10\\text{ bp}$), distance per bp $= 0.34\\text{ nm}$.",
        "Genetic code is triplet, universal, unambiguous, non-overlapping, degenerate (**AUG** start/Met; **UAA, UAG, UGA** stop).",
        "Incomplete dominance (*Mirabilis jalapa*): both phenotypic & genotypic ratios are **$1:2:1$**.",
        "Morgan's *Drosophila*: X-linked inheritance exhibits criss-cross pattern (affected father → carrier daughter → 50% grandsons).",
      ],
      mustKnowFormulas: [
        { title: "Map Distance & Recombination", latex: "$$1\\%\\text{ Recombination} = 1\\text{ centiMorgan (cM)}$$", unit: "Map unit" },
      ],
      mnemonics: [
        {
          title: "Human Trisomies & Sex Aneuploidies",
          hook: "D-21, E-18, K-47(XXY), T-45(XO)",
          meaning: "Down's = Trisomy 21; Edward's = Trisomy 18; Klinefelter = 47,XXY; Turner = 45,XO.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Genetic Material",
        sectionType: "visual",
        subtitle: "DNA/RNA structure, replication fork diagram, central dogma & genetic code",
        shortSummary: "Interactive DNA replication fork diagram plus transcription/translation summary.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "DNA Replication Fork (5' → 3' Synthesis)",
            diagramKey: "dna_replication_fork",
            caption: "DNA Polymerase always adds nucleotides at the 3'-OH end; Okazaki fragments on lagging strand are sealed by Ligase.",
          },
        ],
      },
      {
        topicTitle: "Mendelian Genetics",
        sectionType: "concept",
        subtitle: "Laws of inheritance, incomplete dominance & codominance",
        shortSummary: "Monohybrid/dihybrid test-cross ratios, snapdragon $1:2:1$, and ABO blood-group codominance.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Mendel & Extensions",
            bullets: [
              "**Monohybrid Test Cross** ($Tt \\times tt$): $1:1$; **Dihybrid Test Cross** ($RrYy \\times rryy$): $1:1:1:1$.",
              "**Codominance ($I^A I^B$):** Both alleles express equally in AB blood group (whereas multiple allelism in ABO has 3 alleles $I^A, I^B, i$ and 6 genotypes).",
            ],
          },
        ],
      },
      {
        topicTitle: "Linkage and Crossing Over",
        sectionType: "concept",
        subtitle: "Complete vs incomplete linkage, cis/trans & crossing over significance",
        shortSummary: "Strength of linkage is inversely proportional to physical distance between genes on chromosome.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Linkage Principles",
            bullets: [
              "**Complete Linkage** (e.g. male *Drosophila*): produces 100% parental combinations, zero recombinants.",
              "**Incomplete Linkage:** Produces $>50\\%$ parental and $<50\\%$ recombinant offspring via crossing over.",
            ],
          },
        ],
      },
      {
        topicTitle: "Sex-Linked Inheritance",
        sectionType: "concept",
        subtitle: "X-linked colour blindness & Drosophila eye colour",
        shortSummary: "Criss-cross inheritance where males are hemizygous ($X^c Y$) and show recessive traits with a single allele.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "step_by_step",
            title: "Worked Cross: Carrier Woman × Normal Man",
            problemStatement:
              "A carrier woman for red-green colour blindness ($X^C X^c$) marries a man with normal vision ($X^C Y$). Find child probabilities.",
            steps: [
              "Gametes: Mother ($X^C, X^c$); Father ($X^C, Y$).",
              "Daughters: $50\\%$ normal ($X^C X^C$), $50\\%$ carrier ($X^C X^c$) — **0% affected daughters**.",
              "Sons: $50\\%$ normal ($X^C Y$), $50\\%$ colour blind ($X^c Y$) — **50% of sons affected**.",
            ],
            finalAnswer: "25% of all children (50% of sons) are colour blind.",
          },
        ],
      },
      {
        topicTitle: "Mutation and Polyploidy",
        sectionType: "concept",
        subtitle: "Point mutations, chromosomal aberrations & autopolyploidy vs allopolyploidy",
        shortSummary: "Frameshift vs missense point mutations and colchicine-induced polyploidy (*Triticum* wheat).",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Mutations & Polyploidy",
            bullets: [
              "**Colchicine** blocks spindle microtubule polymerization, arresting cells in metaphase and inducing **polyploidy**.",
              "**Allopolyploid:** Combining genomes of two species (e.g. bread wheat *Triticum aestivum*, hexaploid $2n=6x=42$; *Raphanobrassica*).",
            ],
          },
        ],
      },
      {
        topicTitle: "Genetic Disorders",
        sectionType: "visual",
        subtitle: "Down's, Turner's, Edward's, Klinefelter's, Albinism & Haemophilia",
        shortSummary: "Complete MEC human genetic syndromes table.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "diagram",
            title: "Lac Operon Inducible Gene Regulation",
            diagramKey: "lac_operon_model",
            caption: "Allolactose inducer binds and inactivates the repressor protein, allowing RNA polymerase to transcribe lacZ, lacY, and lacA.",
          },
          {
            type: "comparison_table",
            title: "Official MEC Chromosomal & Mendelian Disorders",
            headers: ["Disorder", "Genetic Cause / Karyotype", "Key Clinical Features"],
            rows: [
              ["Down's Syndrome", "Trisomy 21 ($47, +21$)", "Short stature, flat nasal bridge, simian palm crease, intellectual disability"],
              ["Edward's Syndrome", "Trisomy 18 ($47, +18$)", "Micrognathia, clenched overlapping fingers, severe congenital anomalies"],
              ["Turner's Syndrome", "Monosomy X ($45, XO$ female)", "Sterile, webbed neck, rudimentary ovaries, absent Barr body"],
              ["Klinefelter's Syndrome", "$47, XXY$ male", "Tall, gynecomastia, sterile small testes, **1 Barr body**"],
              ["Albinism", "Autosomal recessive (tyrosinase defect)", "Absence of melanin in skin, hair, iris"],
              ["Haemophilia", "X-linked recessive (Clotting factor VIII/IX)", "Failure of blood clotting; lethal in homozygous females normally"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-gen-1",
            prompt: "How many Barr bodies are seen in the somatic neutrophils of a patient with Klinefelter's syndrome ($47, XXY$)?",
            options: ["1", "0", "2", "3"],
            correctIndex: 0,
            explanation: "Barr body count $= N_{\\text{X chromosomes}} - 1 = 2 - 1 = 1$. Turner syndrome ($XO$) has $0$.",
          },
          {
            type: "knowledge_check",
            id: "kc-gen-2",
            prompt: "During DNA replication, Okazaki fragments on the lagging strand are synthesized in the $5' \\to 3'$ direction and later joined by:",
            options: ["DNA Ligase", "DNA Helicase", "Topoisomerase", "Primase"],
            correctIndex: 0,
            explanation: "DNA Ligase seals phosphodiester nicks between adjacent Okazaki fragments after RNA primers are replaced.",
          },
          {
            type: "knowledge_check",
            id: "kc-gen-3",
            prompt: "A carrier mother ($X^H X^h$) marries a normal male ($X^H Y$). What percentage of their **sons** will suffer from haemophilia?",
            options: ["50%", "0%", "25%", "100%"],
            correctIndex: 0,
            explanation: "Sons inherit $Y$ from father and either $X^H$ (50% normal) or $X^h$ (50% haemophilic) from mother.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Genetics — Barr Body & DNA Checks",
      subtitle: "Quick exam rules",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Barr Body & Polypeptide Rules",
          points: [
            "Number of **Barr bodies** = $(N_{\\text{X chromosomes}} - 1)$: Normal female $XX = 1$; Normal male $XY = 0$; Klinefelter $XXY = 1$; Turner $XO = 0$.",
            "An mRNA with 300 nucleotides up to the stop codon (inclusive) encodes $(300/3) - 1 = 99$ amino acids because the stop codon adds no amino acid.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-gen-1",
          front: "What are the three Stop (nonsense) codons in mRNA and the Start codon?",
          back: "Start codon = **$AUG$** (Methionine); Stop codons = **$UAA$** (ochre), **$UAG$** (amber), **$UGA$** (opal).",
          hint: "Stop codons have no matching tRNA anticodon.",
        },
        {
          type: "flashcard",
          id: "fc-gen-2",
          front: "State Chargaff's DNA Base Pairing Rule ($A+G = T+C$).",
          back: "In dsDNA, $[A]=[T]$ and $[G]=[C]$, so $\\frac{A+G}{T+C} = 1$, whereas $(A+T)/(G+C)$ is species-specific!",
          hint: "Single-stranded DNA/RNA does not obey $[A]=[T]$.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-plant-anatomy",
    title: "Plant Anatomy — Tissues, Vascular Bundles & Monocot/Dicot Sections",
    summaryIntro:
      "3 MEC Questions: meristematic vs permanent tissues (parenchyma, collenchyma, sclerenchyma, xylem, phloem), vascular bundle types (radial, conjoint collateral/bicollateral, concentric), and T.S./L.S. comparisons of monocot vs dicot root, stem, and leaf.",
    learningObjectives: [
      "Distinguish parenchyma, collenchyma, sclerenchyma, xylem vessels/tracheids, and phloem sieve/companion cells.",
      "Identify T.S. of monocot vs dicot root, stem, and leaf instantly on exam clues.",
    ],
    importanceNote: "3 out of 40 Botany questions; vascular bundle & monocot/dicot comparison tables win rapid marks.",
    estimatedReadingMinutes: 10,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Roots** always have **radial** vascular bundles with **exarch** protoxylem; **Stems** have **conjoint** bundles with **endarch** protoxylem.",
        "Dicot stem bundles are **open** (cambium present, arranged in a ring) enabling secondary growth; Monocot stem bundles are **closed** (scattered, skull-shaped with lysigenous water cavity).",
        "Dicot leaf = **dorsiventral** (differentiated palisade + spongy mesophyll, reticulate venation); Monocot leaf = **isobilateral** (undifferentiated mesophyll, **bulliform motor cells** in upper epidermis for leaf rolling).",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Protoxylem Position",
          hook: "R-Ex, S-En (Root = Exarch, Stem = Endarch)",
          meaning: "Exarch = protoxylem faces periphery; Endarch = protoxylem faces pith centre.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Plant Tissues and Vascular Bundles",
        sectionType: "concept",
        subtitle: "Simple/complex permanent tissues & radial/conjoint/concentric bundles",
        shortSummary: "Living vs dead plant tissues, gymnosperm lack of vessels/companion cells, and bundle arrangements.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "comparison_table",
            title: "Simple Permanent Plant Tissues",
            headers: ["Tissue", "Cell Status & Wall", "Key Function & Location"],
            rows: [
              ["Parenchyma", "Living; thin cellulose wall", "Storage, photosynthesis (chlorenchyma), buoyancy (aerenchyma)"],
              ["Collenchyma", "Living; corner-thickened pectin/cellulose", "Flexible tensile mechanical support in dicot herbaceous stems (absent in monocots/roots)"],
              ["Sclerenchyma", "Dead at maturity; thick lignified wall", "Rigid strength (fibres & stone-cell sclereids in pear grit/seed coats)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Internal Anatomy of Organs",
        sectionType: "visual",
        subtitle: "T.S. of Monocot vs Dicot Root, Stem & Leaf",
        shortSummary: "Master anatomy diagnostic matrix separating monocots from dicots across every organ.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "T.S. Dicot Stem vs Monocot Stem",
            diagramKey: "monocot_vs_dicot_stem",
            caption: "Dicot stems have open vascular bundles in a ring with cambium; monocot stems have scattered closed bundles without secondary growth.",
          },
          {
            type: "comparison_table",
            title: "Monocot vs Dicot Internal Anatomy (T.S.)",
            headers: ["Organ / Feature", "Dicotyledon", "Monocotyledon"],
            rows: [
              ["Root Xylem Bundles", "Diarch to tetrarch (2–6); small pith; secondary growth", "Polyarch (>6–8); large well-developed pith; no secondary growth"],
              ["Stem Vascular Bundles", "Conjoint, collateral, **open** (cambium present), arranged in ring", "Conjoint, collateral, **closed** (no cambium), **scattered**, bundle sheath"],
              ["Leaf Anatomy", "Dorsiventral (palisade + spongy); hypostomatic stomata", "Isobilateral (uniform mesophyll); amphistomatic; **bulliform cells** present"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-anat-1",
            prompt: "Water-impermeable suberin Casparian strips occur in which layer of a young root?",
            options: ["Endodermis", "Pericycle", "Epiblema", "Pith"],
            correctIndex: 0,
            explanation: "Endodermal radial/tangential walls bear suberized Casparian strips forcing water across living membranes into the symplast.",
          },
          {
            type: "knowledge_check",
            id: "kc-anat-2",
            prompt: "Monocot stems lack secondary growth in thickness primarily because their vascular bundles are:",
            options: ["Closed (lack fascicular cambium)", "Bicollateral", "Exarch", "Radial"],
            correctIndex: 0,
            explanation: "Without cambium between xylem and phloem (closed bundles), secondary xylem and phloem cannot form.",
          },
          {
            type: "knowledge_check",
            id: "kc-anat-3",
            prompt: "Large empty epidermal **bulliform (motor) cells** help monocot grass leaves curl inward under drought stress; they are located on the:",
            options: ["Upper (adaxial) epidermis", "Spongy mesophyll", "Root piliferous layer", "Phloem companion cells"],
            correctIndex: 0,
            explanation: "Flaccid bulliform cells on the adaxial grass epidermis cause leaf rolling to curb transpiration.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Plant Anatomy — Anatomical Exceptions",
      subtitle: "Direct recall checks",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Casparian Strips & Vascular Exceptions",
          points: [
            "**Casparian strips** (suberin waterproofing) are found in root **endodermis**, forcing water through symplast.",
            "Sieve tube elements in angiosperms lack a nucleus at maturity and rely on adjacent **companion cells**; gymnosperms have sieve cells + albuminous cells instead.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-anat-1",
          front: "Differentiate Exarch vs Endarch protoxylem arrangement.",
          back: "**Exarch** (protoxylem outward toward periphery) = **Roots**; **Endarch** (protoxylem inward toward pith) = **Stems**.",
          hint: "Roots = Exarch; Stems = Endarch.",
        },
        {
          type: "flashcard",
          id: "fc-anat-2",
          front: "Which living mechanical vs dead mechanical simple tissues support growing vs mature plant parts?",
          back: "**Collenchyma** (living, corner pectin-cellulose thickenings, bends without breaking in young dicot petioles) vs **Sclerenchyma** (dead, lignified walls: fibres & sclereids).",
          hint: "Parenchyma is thin-walled thin storage tissue.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-plant-physiology",
    title: "Plant Physiology — Water Relations, Photosynthesis, Respiration & PGRs",
    summaryIntro:
      "6 MEC Questions: DPD/water potential, osmosis/plasmolysis, transpiration/guttation, C3 vs C4 photosynthesis & photorespiration, Glycolysis/Krebs/ETS ATP balance, auxins/gibberellins/cytokinins, and seed dormancy.",
    learningObjectives: [
      "Solve DPD = OP − TP and $\\Psi_w = \\Psi_s + \\Psi_p$ water-movement directional problems.",
      "Compare C3 (Calvin), C4 (Hatch-Slack Kranz anatomy), and Photorespiration ($C_2$ cycle).",
      "Compute net ATP yields of glycolysis, Krebs cycle, and ETS oxidative phosphorylation.",
    ],
    importanceNote: "6 out of 40 Botany questions; DPD equations, C3 vs C4, and hormone bioassays are MEC favourites.",
    estimatedReadingMinutes: 18,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Water flows from **higher** water potential $\\Psi_w$ (less negative; pure water $= 0$) to **lower** (more negative) $\\Psi_w$, or from **lower DPD** to **higher DPD**.",
        "Guttation = loss of **liquid droplets** via leaf-margin **hydathodes** driven by positive **root pressure**.",
        "**C4 plants** (Maize, Sugarcane) show **Kranz anatomy**, initial $\\text{CO}_2$ fixation via **PEPcase** (mesophyll) $\\to$ **RuBisCO** (bundle sheath), avoiding photorespiration.",
        "Glycolysis (cytoplasm) nets **2 ATP + 2 NADH**; Krebs cycle (matrix) produces **6 NADH + 2 FADH₂ + 2 GTP** per glucose.",
      ],
      mustKnowFormulas: [
        { title: "DPD & Water Potential", latex: "$$\\text{DPD} = \\text{OP} - \\text{TP} \\quad | \\quad \\Psi_w = \\Psi_s + \\Psi_p$$", unit: "bar / MPa" },
      ],
      mnemonics: [
        {
          title: "Plant Growth Regulators (PGRs)",
          hook: "Auxin-Apical, GA-Bolt/Malt, CK-Divide/Delay",
          meaning: "Auxin = apical dominance & rooting; Gibberellin = internode bolting & $\\alpha$-amylase malting; Cytokinin = cytokinesis & anti-senescence (Richmond-Lang).",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Water Relations",
        sectionType: "concept",
        subtitle: "DPD, osmosis, plasmolysis, water potential, transpiration & ascent of sap",
        shortSummary: "Cohesion-tension transpiration pull (Dixon-Joly) and cell water potential gradients.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "step_by_step",
            title: "Worked Example: Direction of Water Flow",
            problemStatement:
              "Cell A has $\\text{OP} = 10\\text{ atm}, \\text{TP} = 4\\text{ atm}$; Cell B has $\\text{OP} = 8\\text{ atm}, \\text{TP} = 5\\text{ atm}$. Which way does water move?",
            steps: [
              "Compute $\\text{DPD}_A = 10 - 4 = 6\\text{ atm}$.",
              "Compute $\\text{DPD}_B = 8 - 5 = 3\\text{ atm}$.",
              "Water always moves from **lower DPD to higher DPD** (more thirsty cell A).",
            ],
            finalAnswer: "Water flows from **Cell B to Cell A**.",
          },
        ],
      },
      {
        topicTitle: "Photosynthesis",
        sectionType: "visual",
        subtitle: "PS I/II, non-cyclic Z-scheme, C3 Calvin vs C4 Hatch-Slack & photorespiration",
        shortSummary: "Photolysis of water (Mn²⁺, Cl⁻), C3 vs C4 comparison, and C2 glycolate pathway.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "comparison_table",
            title: "C3 Plants vs C4 Plants",
            headers: ["Feature", "C3 Plants (Rice, Wheat)", "C4 Plants (Maize, Sugarcane)"],
            rows: [
              ["Leaf Anatomy", "Normal mesophyll", "**Kranz anatomy** (bundle sheath ring)"],
              ["Primary $\\text{CO}_2$ Acceptor", "5C **RuBP** (RuBisCO)", "3C **PEP** (PEP carboxylase in mesophyll)"],
              ["First Stable Product", "3C **3-PGA**", "4C **Oxaloacetic acid (OAA)**"],
              ["Photorespiration", "High at warm $T$ / high $\\text{O}_2$", "Negligible (high efficiency!)"],
              ["ATP per $\\text{CO}_2$ Fixed", "3 ATP + 2 NADPH", "5 ATP + 2 NADPH"],
            ],
          },
        ],
      },
      {
        topicTitle: "Respiration",
        sectionType: "visual",
        subtitle: "Glycolysis, link reaction, Krebs TCA cycle & ETS oxidative phosphorylation",
        shortSummary: "Site, oxygen requirement, RQ values, and step-by-step metabolic flowchart.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "flowchart",
            title: "Aerobic Cellular Respiration Pathway",
            layout: "linear",
            nodes: [
              { label: "Glycolysis (EMP)", detail: "Cytoplasm; Glucose → 2 Pyruvate", condition: "2 ATP + 2 NADH (O₂ indep.)" },
              { label: "Link Reaction", detail: "Matrix; Pyruvate → Acetyl-CoA + CO₂", condition: "2 NADH / glucose" },
              { label: "Krebs (TCA) Cycle", detail: "Mitochondrial Matrix", condition: "6 NADH + 2 FADH₂ + 2 GTP" },
              { label: "ETS & Chemiosmosis", detail: "Inner Membrane Cristae (O₂ final acceptor)", condition: "~32–34 ATP" },
            ],
          },
        ],
      },
      {
        topicTitle: "Plant Growth",
        sectionType: "concept",
        subtitle: "Auxins, Gibberellins, Cytokinins, seed germination & dormancy",
        shortSummary: "Phytohormones physiological roles, epigeal/hypogeal/viviparous germination.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Hormones & Seed Germination",
            bullets: [
              "**Auxin (IAA, 2,4-D):** Apical dominance, rooting in stem cuttings, prevents premature fruit drop; **2,4-D** kills dicot weeds in cereal fields.",
              "**Gibberellin ($\\text{GA}_3$):** Breaks dormancy, promotes bolting in rosette plants & seedless grapes.",
              "**Cytokinin (Kinetin, Zeatin):** Promotes cell division, overcomes apical dominance, delays leaf senescence.",
              "**Germination:** Epigeal (cotyledons pushed above soil: bean, castor); Hypogeal (cotyledons remain below: pea, maize); Vivipary in mangroves (*Rhizophora*).",
            ],
          },
          {
            type: "diagram",
            title: "Chloroplast Light & Calvin Stroma Compartments",
            diagramKey: "chloroplast_photosynthesis",
            caption: "PS II photolysis and ATP/NADPH generation occur across thylakoid grana; CO₂ fixation (RuBisCO) occurs in stroma.",
          },
          {
            type: "knowledge_check",
            id: "kc-pphys-1",
            prompt: "What is the Respiratory Quotient ($\\text{RQ} = \\text{CO}_2\\text{ evolved} / \\text{O}_2\\text{ consumed}$) during aerobic respiration of tripalmitin fat?",
            options: ["$\\approx 0.7$ (less than 1)", "$1.0$", "$1.33$ (greater than 1)", "$\\infty$"],
            correctIndex: 0,
            explanation: "Fats require more $O_2$ per $CO_2$ released, giving $\\text{RQ} \\approx 0.7$ ($<1$). Carbohydrates $= 1.0$; organic acids $>1$.",
          },
          {
            type: "knowledge_check",
            id: "kc-pphys-2",
            prompt: "Which synthetic plant hormone (herbicide) selectively eliminates broad-leaved dicot weeds from cereal grass fields?",
            options: ["2,4-D (Synthetic Auxin)", "Gibberellin ($\\text{GA}_3$)", "Abscisic Acid (ABA)", "Ethylene"],
            correctIndex: 0,
            explanation: "2,4-Dichlorophenoxyacetic acid is a widely used synthetic auxin selectively toxic to dicot weeds.",
          },
          {
            type: "knowledge_check",
            id: "kc-pphys-3",
            prompt: "How does water potential $\\Psi_w$ of a pure water beaker compare to an isotonic plant cell or a sucrose solution at atmospheric pressure?",
            options: ["Pure water $\\Psi_w = 0$ (maximum); solutions always have negative $\\Psi_w$", "Pure water $\\Psi_w = +100\\text{ MPa}$", "Adding solute increases $\\Psi_w$ above zero", "$\\Psi_w = \\Psi_s - \\Psi_p$ always"],
            correctIndex: 0,
            explanation: "Water potential of pure water at STP is zero; solute potential $\\Psi_s$ is negative so $\\Psi_w = \\Psi_s + \\Psi_p$.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Plant Physiology — RQ & ETS Values",
      subtitle: "Quick exam constants",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Respiratory Quotient ($\\text{RQ} = \\text{CO}_2/\\text{O}_2$)",
          points: [
            "Carbohydrates: $1.0$ | Fats/Proteins: $< 1$ ($\\sim 0.7 / 0.9$) | Organic acids (malic acid): $> 1$ ($\\sim 1.33$) | Anaerobic respiration: $\\infty$.",
            "Cyanide blocks Complex IV (**Cytochrome c oxidase**), halting aerobic ETS.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-pphys-1",
          front: "Which plant hormone induces 'bolting' (internode elongation before flowering) in rosette plants & malting in barley?",
          back: "**Gibberellins ($\\text{GA}_3$)** — also breaks seed dormancy and produces seedless/elongated grapes.",
          hint: "Discovered from *Gibberella fujikuroi* ('foolish seedling' rice disease).",
        },
        {
          type: "flashcard",
          id: "fc-pphys-2",
          front: "Contrast $\\text{C}_3$ vs $\\text{C}_4$ (Kranz anatomy) first $\\text{CO}_2$ acceptor & enzyme.",
          back: "$\\text{C}_3$: **RuBP** (5C) + **RuBisCO** $\\to$ 3-PGA (3C). $\\text{C}_4$ (maize/sugarcane): Mesophyll **PEP** (3C) + **PEPcase** $\\to$ OAA (4C), minimizing photorespiration!",
          hint: "PEPcase has no oxygenase affinity!",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-developmental-botany",
    title: "Developmental Botany — Sporogenesis, Pollination, Double Fertilization & Embryo",
    summaryIntro:
      "2 MEC Questions: asexual reproduction, microsporogenesis & megasporogenesis (Polygonum 7-celled 8-nucleate embryo sac), pollination types, double fertilization ($2n$ zygote + $3n$ PEN), dicot vs monocot embryo, and endosperm types.",
    learningObjectives: [
      "Count cells/nuclei in mature Polygonum embryo sac and angiosperm pollen grain.",
      "Distinguish syngamy vs triple fusion and nuclear/cellular/helobial endosperms.",
    ],
    importanceNote: "2 out of 40 Botany questions; embryo sac cell counts and endosperm ploidy are crisp marks.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "1 microspore mother cell ($2n$) $\\to$ 4 pollen grains; 1 functional megaspore ($n$) undergoes 3 mitoses $\\to$ **7-celled, 8-nucleate** embryo sac.",
        "Double fertilization = **Syngamy** (male gamete $n$ + egg $n$ $\\to$ $2n$ zygote) + **Triple fusion** (male gamete $n$ + 2 polar nuclei $n+n$ $\\to$ $3n$ primary endosperm nucleus).",
        "**Scutellum** is the single shield-shaped cotyledon in monocot (grass) embryo.",
      ],
      mustKnowFormulas: [
        { title: "Double Fertilization Ploidy", latex: "$$\\text{Zygote } (2n) + \\text{Endosperm PEN } (3n)$$", unit: "Angiosperm unique" },
      ],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Reproduction and Embryology of Angiosperms",
        sectionType: "visual",
        subtitle: "Micro/megasporogenesis, pollination, double fertilization, dicot/monocot embryo & endosperm",
        shortSummary: "Embryology flowchart plus nuclear/cellular/helobial endosperm comparison.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "flowchart",
            title: "Angiosperm Pollination to Seed Formation",
            layout: "linear",
            nodes: [
              { label: "Sporogenesis", detail: "Anther pollen (2/3-celled) & Ovule 7-celled embryo sac" },
              { label: "Pollination", detail: "Autogamy, Geitonogamy, Xenogamy (wind/insect/water)" },
              { label: "Double Fertilization", detail: "Syngamy ($2n$ zygote) + Triple Fusion ($3n$ PEN)" },
              { label: "Embryo & Endosperm", detail: "PEN → Nuclear (coconut water) / Cellular / Helobial endosperm" },
            ],
          },
          {
            type: "diagram",
            title: "L.S. Complete Angiosperm Flower",
            diagramKey: "flower_floral_parts",
            caption: "Essential reproductive whorls: Androecium (anther + filament) and Gynoecium (stigma, style, ovary with ovules).",
          },
          {
            type: "knowledge_check",
            id: "kc-devbot-1",
            prompt: "If an angiosperm leaf cell has $2n = 16$ chromosomes, what is the chromosome number in its endosperm?",
            options: ["24", "16", "8", "32"],
            correctIndex: 0,
            explanation: "If $2n = 16$, haploid $n = 8$. Angiosperm endosperm is triploid ($3n$) = $3 \\times 8 = 24$.",
          },
          {
            type: "knowledge_check",
            id: "kc-devbot-2",
            prompt: "Which cellular structure inside the embryo sac guides the growing pollen tube chemically into one of the synergids?",
            options: ["Filiform apparatus", "Antipodal cells", "Polar nuclei", "Funicle"],
            correctIndex: 0,
            explanation: "Finger-like wall thickenings called the filiform apparatus at the micropylar end of synergids secrete chemotropic attractants.",
          },
          {
            type: "knowledge_check",
            id: "kc-devbot-3",
            prompt: "Transfer of pollen grains from the anther to the stigma of **another flower on the SAME plant** is termed:",
            options: ["Geitonogamy (functionally cross-, genetically self-pollination)", "Xenogamy", "Autogamy", "Cleistogamy"],
            correctIndex: 0,
            explanation: "Geitonogamy involves an ecological pollinator between two flowers on one plant (genetically identical pollen).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Developmental Botany — Key Traps",
      subtitle: "Quick check",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Outbreeding & Embryology Terms",
          points: [
            "**Filiform apparatus** in **synergids** guides the pollen tube into the embryo sac.",
            "Coconut water is free-nuclear liquid endosperm ($3n$); white edible coconut kernel is cellular endosperm.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-devbot-1",
          front: "How many cells and nuclei are in a mature typical *Polygonum*-type Angiosperm embryo sac?",
          back: "**7 cells and 8 nuclei**: 3 antipodals (chalazal), 1 central cell with **2 polar nuclei**, and egg apparatus (1 egg + 2 synergids) at micropylar end.",
          hint: "Formed via monosporic megasporogenesis.",
        },
        {
          type: "flashcard",
          id: "fc-devbot-2",
          front: "Distinguish True Fruit vs False Fruit (Pseudocarp) vs Parthenocarpic Fruit.",
          back: "True = ripened ovary only (mango); False = thalamus/floral parts also swell (apple, strawberry, cashew); Parthenocarpic = seedless without fertilization (banana).",
          hint: "Check which floral whorl enlarges alongside ovary.",
        },
      ],
    },
  },
  {
    chapterSlug: "botany-applied-botany",
    title: "Applied Botany — Tissue Culture, Genetic Engineering, Biofertilizers & Breeding",
    summaryIntro:
      "3 MEC Questions: plant tissue culture (totipotency, micropropagation, meristem virus-free culture), genetic engineering/rDNA tools, bio-engineering, biofertilizers (*Rhizobium*, *Azolla*-*Anabaena*, mycorrhiza), plant breeding, and food safety/security.",
    learningObjectives: [
      "Trace tissue culture steps (explant → callus → organogenesis via auxin/cytokinin ratio).",
      "Identify restriction endonucleases, vectors (Ti plasmid *Agrobacterium*), biofertilizers, and green manures.",
    ],
    importanceNote: "3 out of 40 Botany questions; Ti plasmid, *Azolla*, and auxin/cytokinin ratios are exam staples.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Totipotency:** Ability of a single plant cell to regenerate an entire plant (demonstrated by Steward).",
        "**High Cytokinin / Auxin** induces **shoot** differentiation; **High Auxin / Cytokinin** induces **rooting**.",
        "**Meristem tip culture** yields virus-free plants because apical meristem lacks vascular bundles and divides faster than viral spread.",
        "***Agrobacterium tumefaciens*** (**Ti plasmid**) acts as natural genetic engineer for dicot transgenic plants (Bt cotton, Golden Rice).",
      ],
      mustKnowFormulas: [],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Plant Biotechnology and Agriculture",
        sectionType: "visual",
        subtitle: "Tissue culture, rDNA genetic engineering, biofertilizers & breeding",
        shortSummary: "Tissue culture regeneration flowchart + biofertilizers vs green manures.",
        estimatedMinutes: 8,
        blocks: [
          {
            type: "flowchart",
            title: "Micropropagation & Callus Organogenesis",
            layout: "linear",
            nodes: [
              { label: "Explant Sterilization", detail: "Surface-sterilized leaf/node/meristem", condition: "Aseptic MS medium" },
              { label: "Callus / Proliferation", detail: "Unorganized mass of dividing cells", condition: "Balanced Auxin + Cytokinin" },
              { label: "Shoot & Root Induction", detail: "High CK → Shoots; High Auxin → Roots", condition: "Organogenesis" },
              { label: "Hardening", detail: "Acclimatize plantlets in greenhouse → field" },
            ],
          },
          {
            type: "comparison_table",
            title: "Major Biofertilizers & Green Manures",
            headers: ["Agent", "Organism / Crop", "Agricultural Role"],
            rows: [
              ["Symbiotic N₂ Fixer", "*Rhizobium* in legume root nodules", "Fixes atmospheric N₂ via leghaemoglobin-protected nitrogenase"],
              ["Fern–Cyanobacterium Symbiosis", "*Azolla pinnata* + *Anabaena azollae*", "Rapid organic N biofertilizer in flooded rice paddies"],
              ["Mycorrhiza (VAM)", "*Glomus* fungi + plant roots", "Boosts Phosphorus absorption, drought & root-pathogen tolerance"],
              ["Green Manuring", "*Sesbania* (Dhaincha), *Crotalaria* (Sunnhemp)", "Ploughed fresh into soil to enrich organic humus and nitrogen"],
            ],
          },
          {
            type: "diagram",
            title: "PCR DNA Amplification Thermal Cycling",
            diagramKey: "pcr_thermal_cycle",
            caption: "Used in plant genetic transformation verification, GM screening, and marker-assisted selection.",
          },
          {
            type: "knowledge_check",
            id: "kc-appbot-1",
            prompt: "Which fern-cyanobacterium symbiotic pair serves as a classic biofertilizer in flooded Himalayan & Terai rice paddies?",
            options: ["*Azolla pinnata* + *Anabaena azollae*", "*Rhizobium* + *Cycas*", "*Glomus* + *Pinus*", "*Nostoc* + *Cuscuta*"],
            correctIndex: 0,
            explanation: "*Anabaena azollae* resides inside dorsal leaf cavities of the aquatic fern *Azolla* and fixes atmospheric $\\text{N}_2$.",
          },
          {
            type: "knowledge_check",
            id: "kc-appbot-2",
            prompt: "Golden Rice is biofortified through genetic engineering to produce high levels of $\\beta$-carotene, a precursor of:",
            options: ["Vitamin A (retinol)", "Vitamin C", "Vitamin D", "Vitamin K"],
            correctIndex: 0,
            explanation: "Provitamin A ($\\beta$-carotene) targets childhood blindness caused by Vitamin A deficiency.",
          },
          {
            type: "knowledge_check",
            id: "kc-appbot-3",
            prompt: "Which bacterial plasmid vector is naturally engineered ('natural genetic engineer') to deliver foreign T-DNA into dicot plant cells?",
            options: ["Ti plasmid of *Agrobacterium tumefaciens*", "F plasmid of *E. coli*", "lambda phage", "Mitochondrial plasmid"],
            correctIndex: 0,
            explanation: "Disarmed Ti (Tumour-inducing) plasmid from *Agrobacterium tumefaciens* transfers desired transgenes cleanly into plant genomes.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Applied Botany — Genetic Tools & Breeding",
      subtitle: "Quick checks",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Biotech & Food Security Key Points",
          points: [
            "**Restriction endonucleases** ('molecular scissors', e.g. *EcoRI*) cut palindromic DNA sequences; **DNA Ligase** joins fragments.",
            "**Golden Rice** is engineered with $\\beta$-carotene (Provitamin A) genes to combat Vitamin A deficiency.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-appbot-1",
          front: "What defines **Totipotency** in plant tissue culture, and why are apical meristems used to obtain virus-free plants?",
          back: "Totipotency = capacity of a single living explant cell to regenerate an entire plant; apical/axillary **meristems** divide faster than viral spread so they stay virus-free!",
          hint: "Discovered/refined by Haberlandt & Steward.",
        },
        {
          type: "flashcard",
          id: "fc-appbot-2",
          front: "What does VAM (Vesicular-Arbuscular Mycorrhiza, *Glomus*) mainly absorb for host plants?",
          back: "**Phosphorus ($\\text{PO}_4^{3-}$)** alongside boosting drought tolerance and root disease resistance.",
          hint: "Fungal hyphae extend far beyond root-hair depletion zones.",
        },
      ],
    },
  },
];
