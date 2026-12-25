import type { ChapterSmartNoteSeed } from "./types";

export const ZOOLOGY_SMART_NOTES: ChapterSmartNoteSeed[] = [
  {
    chapterSlug: "zoology-evolutionary-biology",
    title: "Evolutionary Biology — Origin of Life, Evidences, Theories & Human Lineage",
    summaryIntro:
      "3 MEC Questions: Oparin-Haldane chemical evolution, Miller-Urey spark experiment, comparative evidences (homologous vs analogous, connecting links), Lamarckism/Darwinism/Neo-Darwinism, and Human Evolution sequence (*Ramapithecus* → *Homo sapiens*).",
    learningObjectives: [
      "Identify Miller-Urey primitive gases ($\\ce{CH4, NH3, H2, H2O}$) and resulting amino acids.",
      "Separate homologous (divergent) from analogous (convergent) organs and memorize human cranial capacities.",
    ],
    importanceNote: "3 out of 40 Zoology questions; human cranial capacities and homologous/analogous pairs are tested frequently.",
    estimatedReadingMinutes: 10,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Primitive Earth atmosphere was **reducing** (no free $\\text{O}_2$); Miller-Urey ($800^\\circ\\text{C}$, $\\ce{CH4:NH3:H2 = 2:1:2} + \\text{H}_2\\text{O}$) produced alanine, glycine & aspartic acid.",
        "**Homologous** = same origin/anatomy, different function (**Divergent evolution**, e.g. whale flipper & bat wing); **Analogous** = different origin, same function (**Convergent evolution**, e.g. insect wing & bird wing).",
        "**Connecting Links:** *Archaeopteryx* (Reptile–Bird), *Peripatus* (Annelida–Arthropoda), *Neopilina* (Annelida–Mollusca), *Ornithorhynchus* (Reptile–Mammal).",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Human Evolution Sequence",
          hook: "Rama Auto Habilis Erectus Neanderthal Cro-Magnon Sapiens",
          meaning: "*Ramapithecus* → *Australopithecus* (bipedal) → *Homo habilis* (tool maker, 700cc) → *H. erectus* (Java/Peking, fire, 900cc) → Neanderthal (1400cc, burial) → Cro-Magnon (1650cc, cave art) → *H. sapiens*.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Origin of Life",
        sectionType: "concept",
        subtitle: "Oparin-Haldane chemical evolution & Miller-Urey spark synthesis",
        shortSummary: "Coacervates, protobionts, and experimental abiotic amino acid synthesis.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Oparin-Haldane & Miller-Urey (1953)",
            bullets: [
              "Coacervates (Oparin) and Microspheres (Sidney Fox) acted as prebiotic membrane-bound aggregates.",
              "Energy sources on primitive Earth: UV radiation, lightning electrical discharges, and volcanic heat.",
            ],
          },
        ],
      },
      {
        topicTitle: "Evidences of Evolution",
        sectionType: "visual",
        subtitle: "Morphological, anatomical, paleontological, embryological & biochemical",
        shortSummary: "Homologous vs Analogous vs Vestigial comparison + Haeckel's Recapitulation & Cytochrome c.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Anatomical & Connecting Link Evidences",
            headers: ["Concept", "Evolution Type", "Classic MEC Examples"],
            rows: [
              ["Homologous Organs", "Divergent Evolution", "Forelimbs of human, whale, bat, cheetah; vertebrate hearts; *Bougainvillea* thorn & *Cucurbita* tendril"],
              ["Analogous Organs", "Convergent Evolution", "Wings of butterfly & bat; eye of *Octopus* & mammal; flipper of penguin & dolphin"],
              ["Vestigial Organs", "Reduced/non-functional remnants", "Human vermiform appendix, nictitating membrane, wisdom teeth, coccyx"],
            ],
          },
          {
            type: "diagram",
            title: "Homologous (Divergent) vs Analogous (Convergent) Organs",
            diagramKey: "homogeneous_vs_analogous",
            caption: "Same ancestral pentadactyl origin = homology (divergent); shared function from distinct origin = analogy (convergent).",
          },
        ],
      },
      {
        topicTitle: "Theories of Evolution",
        sectionType: "concept",
        subtitle: "Lamarckism, Darwinism & Neo-Darwinism (Modern Synthesis)",
        shortSummary: "Use/disuse vs Natural Selection vs Mutation + Recombination + Isolation + Genetic Drift.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Comparing Evolutionary Mechanisms",
            bullets: [
              "**Lamarckism:** Inheritance of acquired characters (disproved by Weismann's **germplasm theory**).",
              "**Darwinism:** Overproduction, struggle for existence, variations, **natural selection / survival of the fittest** (weakness: could not explain origin/heredity of variations).",
              "**Neo-Darwinism:** Integrates Mendelian genetics + Hugo de Vries **mutations** + gene flow + Hardy-Weinberg equilibrium.",
            ],
          },
        ],
      },
      {
        topicTitle: "Human Evolution",
        sectionType: "visual",
        subtitle: "Evolutionary sequence from Ramapithecus to modern Homo sapiens",
        shortSummary: "Hominid timeline comparing bipedalism, tool/fire use, and cranial capacity.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "flowchart",
            title: "Hominid Evolution Timeline",
            layout: "linear",
            nodes: [
              { label: "Ramapithecus", detail: "~14–15 mya; more man-like primate" },
              { label: "Australopithecus", detail: "450–600 cc; first true bipedal walkers" },
              { label: "Homo habilis", detail: "650–800 cc; 'Handy man' stone tools" },
              { label: "Homo erectus", detail: "~900 cc; upright, used fire & meat" },
              { label: "Neanderthal → Cro-Magnon → Modern Man", detail: "1400 cc → 1650 cc → 1350–1450 cc" },
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-evol-1",
            prompt: "Which gas mixture did Stanley Miller & Harold Urey spark at $800^\\circ\\text{C}$ to synthesize simple amino acids?",
            options: ["$\\ce{CH4, NH3, H2}$ and water vapour ($2:1:2$ + $\\ce{H2O}$)", "$\\ce{CO2, O2, N2}$ and $\\ce{H2O}$", "$\\ce{O3, SO2, CH4}$ and $\\ce{N2}$", "$\\ce{NH3, O2, CO}$ and $\\ce{H2}$"],
            correctIndex: 0,
            explanation: "Miller-Urey simulated Earth's reducing primordial atmosphere containing methane, ammonia, hydrogen, and water vapour (no free oxygen!).",
          },
          {
            type: "knowledge_check",
            id: "kc-evol-2",
            prompt: "Wings of an insect and wings of a bird are examples of:",
            options: ["Analogous organs (Convergent evolution)", "Homologous organs (Divergent evolution)", "Vestigial organs", "Atavism"],
            correctIndex: 0,
            explanation: "Insect wings are chitinous cuticle extensions whereas bird wings are modified vertebrate forelimbs — different origins, same function = Analogy.",
          },
          {
            type: "knowledge_check",
            id: "kc-evol-3",
            prompt: "Which extinct fossil acts as a classic connecting link showing toothed jaws & clawed wings (reptilian) alongside feathers (avian)?",
            options: ["*Archaeopteryx*", "*Peripatus*", "*Neopilina*", "*Latimeria*"],
            correctIndex: 0,
            explanation: "*Archaeopteryx lithographica* bridges Reptiles and Birds.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Evolution — Exam Facts",
      subtitle: "Instant checks",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Biogeography & Industrial Melanism",
          points: [
            "**Industrial melanism** (*Biston betularia* peppered moth) demonstrates **directional natural selection**.",
            "Darwin's **Galapagos finches** demonstrate **adaptive radiation** (divergent evolution from a seed-eating ancestor).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-evol-1",
          front: "Write the Hardy-Weinberg genetic equilibrium equations and the 5 factors that disturb it.",
          back: "$p + q = 1$ and $p^2 + 2pq + q^2 = 1$; Disturbed by Mutation, Gene flow, Genetic drift, Non-random mating, and Natural selection.",
          hint: "Applies to large, randomly mating populations without selection.",
        },
        {
          type: "flashcard",
          id: "fc-evol-2",
          front: "Compare cranial capacities of *Homo habilis*, *Homo erectus*, Neanderthal, and Cro-Magnon man.",
          back: "*H. habilis*: $650-800\\text{ cc}$; *H. erectus*: $\\sim 900\\text{ cc}$; Neanderthal: $\\sim 1400\\text{ cc}$; Cro-Magnon: $\\sim 1650\\text{ cc}$.",
          hint: "Brain size peaked in Cro-Magnon.",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-animal-diversity",
    title: "Animal Diversity and Classification — Non-Chordates & Chordata Matrix",
    summaryIntro:
      "4 MEC Questions: body symmetry/coelom/germ layers plus diagnostic characteristics and distinctive structures of Protozoa, Porifera, Coelenterata, Platyhelminthes, Nemathelminthes, Annelida, Arthropoda, Mollusca, Echinodermata, Hemichordata, and Chordata.",
    learningObjectives: [
      "Assign coelom type (acoelomate, pseudocoelomate, eucoelomate) and symmetry across all 11 phyla.",
      "Match unique diagnostic cells/organs (choanocytes, cnidoblasts, flame cells, Malpighian tubules, radula, tube feet).",
    ],
    importanceNote: "4 out of 40 Zoology questions; phylum diagnostic features are guaranteed MCQs.",
    estimatedReadingMinutes: 14,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Porifera:** Choanocytes & canal system; **Coelenterata:** Cnidoblasts/nematocysts & gastrovascular coelenteron; **Platyhelminthes:** Flame cells (solenocytes), acoelomate.",
        "**Nemathelminthes:** **Pseudocoelomate** with syncytial epidermis; **Annelida:** Metameric segmentation + nephridia + closed circulation.",
        "**Arthropoda** is largest phylum (~80% insects); chitinous exoskeleton, jointed appendages, Malpighian tubules, open circulation.",
        "**Echinodermata** shows **adult pentaradial** symmetry (larva bilateral!) and unique **water vascular system** with tube feet.",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Coelom Progression",
          hook: "Flatworms A-coelom, Roundworms Pseudo-coelom, Annelids-up True-coelom",
          meaning: "Platyhelminthes = Acoelomate; Aschelminthes = Pseudocoelomate; Annelida through Chordata = True Eucoelomate.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "General Characteristics and Classification of Animals",
        sectionType: "concept",
        subtitle: "Levels of organization, symmetry, diploblastic/triploblastic & coelom",
        shortSummary: "Core classification axes used across the animal kingdom.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Animal Classification Pillars",
            bullets: [
              "**Organization:** Cellular (Porifera), Tissue (Cnidaria/Ctenophora), Organ (Platyhelminthes), Organ-System (Aschelminthes upward).",
              "**Circulation:** Open (Arthropoda, non-cephalopod Mollusca, Hemichordata) vs Closed (Annelida, Cephalopoda like *Octopus*, Chordata).",
            ],
          },
        ],
      },
      {
        topicTitle: "Non-Chordate Phyla",
        sectionType: "visual",
        subtitle: "Protozoa through Hemichordata diagnostic comparison table",
        shortSummary: "Master comparison of all 10 non-chordate phyla + distinguishing excretory/locomotory features.",
        estimatedMinutes: 7,
        blocks: [
          {
            type: "comparison_table",
            title: "Non-Chordate Phyla Master Reference",
            headers: ["Phylum", "Coelom / Symmetry", "Unique Diagnostic Feature", "Examples"],
            rows: [
              ["Protozoa", "Unicellular eukaryotic", "Pseudopodia / Flagella / Cilia; Contractile vacuole", "*Amoeba*, *Paramoecium*, *Plasmodium*"],
              ["Porifera", "Asymmetrical; cellular", "Ostia, spongocoel, osculum, **Choanocytes**", "*Sycon*, *Spongilla*, *Euspongia*"],
              ["Coelenterata", "Radial; diploblastic", "**Cnidoblasts** (stinging cells); polyp & medusa metagenesis", "*Hydra*, *Obelia*, *Aurelia*"],
              ["Platyhelminthes", "Bilateral; **Acoelomate**", "**Flame cells**, dorsoventrally flat", "*Taenia*, *Fasciola*, *Planaria*"],
              ["Nemathelminthes", "Bilateral; **Pseudocoelomate**", "Unsegmented round body, complete gut, Renette cells", "*Ascaris*, *Wuchereria*"],
              ["Annelida", "Bilateral; Eucoelomate", "**Metamerism**, **Nephridia**, setae/parapodia", "*Pheretima*, *Nereis*, *Hirudinaria*"],
              ["Arthropoda", "Eucoelomate (Haemocoel)", "Jointed legs, chitin, Malpighian tubules / green gland", "*Periplaneta*, *Apis*, *Palaemon*"],
              ["Mollusca", "Eucoelomate (unsegmented)", "Muscular foot, visceral hump, mantle, **Radula**", "*Pila*, *Octopus*, *Unio*"],
              ["Echinodermata", "Larva bilateral; Adult radial", "Spiny skin, **Water vascular system**, tube feet", "*Asterias* (Starfish), *Echinus*"],
              ["Hemichordata", "Eucoelomate; stomochord", "Proboscis, collar, trunk; proboscis gland", "*Balanoglossus* (Acorn worm)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Phylum Chordata",
        sectionType: "concept",
        subtitle: "Four chordate hallmarks + Cyclostomata through Mammalia classes",
        shortSummary: "Notochord, dorsal hollow nerve cord, pharyngeal gill slits, post-anal tail, and Vertebrata classes.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "comparison_table",
            title: "Vertebrate Classes (Hearts & Special Features)",
            headers: ["Class", "Heart Chambers", "Thermoregulation & Key Trait"],
            rows: [
              ["Pisces (Chondrichthyes / Osteichthyes)", "2 (1A + 1V, venous)", "Poikilothermic; placoid/cycloid scales; operculum in bony fish"],
              ["Amphibia", "3 (2A + 1V)", "Poikilothermic; moist skin + lungs; tympanum"],
              ["Reptilia", "3 (incomplete septum; **4 in Crocodiles!**)", "Poikilothermic; dry epidermal scales; cleidoic eggs"],
              ["Aves", "4 (complete)", "Homeothermic; pneumatic bones, air sacs, syrinx"],
              ["Mammalia", "4 (complete)", "Homeothermic; mammary glands, hair, diaphragm, enucleated RBCs (except camel/llama)"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-div-1",
            prompt: "Which of the following is a **true fish** (Superclass Pisces)?",
            options: ["Dogfish (*Scoliodon*) / Seahorse (*Hippocampus*)", "Silverfish (*Lepisma*)", "Jellyfish (*Aurelia*)", "Starfish (*Asterias*)"],
            correctIndex: 0,
            explanation: "*Scoliodon* (cartilaginous dogfish) and *Hippocampus* (bony seahorse) are true Pisces; Silverfish is an insect, Jellyfish is Cnidaria, Starfish is Echinodermata.",
          },
          {
            type: "knowledge_check",
            id: "kc-div-2",
            prompt: "Which reptile is an exception to the 3-chambered reptilian heart by possessing a completely divided **4-chambered heart**?",
            options: ["Crocodile", "King Cobra", "Garden Lizard (*Calotes*)", "Tortoise (*Testudo*)"],
            correctIndex: 0,
            explanation: "Crocodilians (crocodiles, alligators, gharials) uniquely have a complete interventricular septum making 4 chambers.",
          },
          {
            type: "knowledge_check",
            id: "kc-div-3",
            prompt: "Tube feet powered by a mesodermal **water vascular system** and spiny calcareous endoskeleton distinguish Phylum:",
            options: ["Echinodermata", "Porifera", "Mollusca", "Annelida"],
            correctIndex: 0,
            explanation: "Echinoderms (*Asterias* starfish) show radial adult symmetry, enterocoelic coelom, and water vascular system (Porifera has water canal system!).",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Animal Diversity — Famous Misnomers",
      subtitle: "Classic MEC traps",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "'Fish' Name Traps (Not True Pisces!)",
          points: [
            "Silverfish = Arthropoda (Insect) | Jellyfish = Cnidaria | Cuttlefish & Devilfish = Mollusca | Starfish = Echinodermata | Crayfish = Arthropoda | Dogfish & Seahorse = True Pisces!",
          ],
        },
        {
          type: "flashcard",
          id: "fc-div-1",
          front: "Differentiate Porifera Canal System vs Echinoderm Water Vascular System.",
          back: "Porifera uses **choanocytes** driving water via ostia → spongocoel → osculum for nutrition; Echinoderms use **madreporite + tube feet** for locomotion/respiration.",
          hint: "Do not confuse 'water canal' with 'water vascular'!",
        },
        {
          type: "flashcard",
          id: "fc-div-2",
          front: "Which non-chordate phyla are Pseudocoelomate vs Acoelomate vs Eucoelomate?",
          back: "Acoelomate = Platyhelminthes; **Pseudocoelomate = Aschelminthes/Nemathelminthes** (*Ascaris*); Eucoelomate = Annelida onward.",
          hint: "Mesoderm lines only the outer body wall in pseudocoelomates.",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-animal-tissues",
    title: "Animal Tissues and Histology — Epithelial, Connective, Muscular & Nervous",
    summaryIntro:
      "4 MEC Questions: structure, exact anatomical locations, and functions of all epithelial, connective (areolar, adipose, tendon/ligament, bone vs cartilage, blood), muscular (skeletal/smooth/cardiac), and nervous tissues.",
    learningObjectives: [
      "Pinpoint tissue location examples (e.g., transitional epithelium in urinary bladder, pseudostratified ciliated in trachea).",
      "Contrast bone vs cartilage, tendon vs ligament, and skeletal vs smooth vs cardiac muscle.",
    ],
    importanceNote: "4 out of 40 Zoology questions; tissue location matching appears in almost every exam.",
    estimatedReadingMinutes: 11,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Tendon** joins **Muscle to Bone** (dense regular collagen); **Ligament** joins **Bone to Bone** (elastic + collagen).",
        "**Haversian canals & Volkmann's canals** characterize mammalian compact **bone** (osteocytes in lacunae); **Chondrocytes** sit inside **cartilage** (avascular!).",
        "**Cardiac muscle:** branched, uninucleate, striated, involuntary, connected by **intercalated discs** (gap junctions).",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Tendon vs Ligament",
          hook: "MTB (Muscle-Tendon-Bone) & BBL (Bone-Bone-Ligament)",
          meaning: "Never mix up bone-bone vs muscle-bone connections.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Four Primary Animal Tissues",
        sectionType: "concept",
        subtitle: "Epithelial, connective, muscular & nervous structure & locations",
        shortSummary: "Complete epithelial subtype locations + connective matrix breakdown.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "comparison_table",
            title: "Epithelial Subtypes & Exact MEC Locations",
            headers: ["Epithelium Type", "Key Structure", "Classic Exam Locations"],
            rows: [
              ["Simple Squamous", "Flat tile-like pavement cells", "Lung alveoli, Bowman's capsule, blood vessel endothelium"],
              ["Simple Cuboidal", "Cube cells (microvilli in brush border)", "PCT of nephron, thyroid follicles, salivary/pancreatic ducts"],
              ["Simple Columnar / Brush", "Tall basal-nucleated cells; goblet cells", "Stomach & intestinal lining"],
              ["Pseudostratified Ciliated", "All cells touch basement membrane", "Trachea & upper respiratory tract"],
              ["Transitional (Urothelium)", "Stretchable multi-layered cells", "Urinary bladder, ureters, renal pelvis"],
            ],
          },
        ],
      },
      {
        topicTitle: "Comparative Histology",
        sectionType: "visual",
        subtitle: "Muscle trio comparison + Bone vs Cartilage + Neuron myelination",
        shortSummary: "Interactive neuron-synapse diagram plus side-by-side muscle & skeletal comparisons.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "diagram",
            title: "Simple Epithelial Tissue Architecture",
            diagramKey: "epithelial_tissues",
            caption: "Squamous diffusion lining, cuboidal PCT/glands, and columnar intestinal/ciliated epithelia on basement membrane.",
          },
          {
            type: "comparison_table",
            title: "Skeletal vs Smooth vs Cardiac Muscle",
            headers: ["Feature", "Skeletal (Striated)", "Smooth (Visceral)", "Cardiac"],
            rows: [
              ["Control & Fatigue", "Voluntary; fatigues rapidly", "Involuntary; does not fatigue easily", "Involuntary; **never fatigues**"],
              ["Shape & Nuclei", "Cylindrical, unbranched, **multinucleate (syncytial)**", "Spindle-shaped, unbranched, **uninucleate**", "Branched, cylindrical, **uninucleate**"],
              ["Striations / Intercalated Discs", "Distinct striations; no discs", "No striations; no discs", "Faint striations + **Intercalated discs**"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-tis-1",
            prompt: "Which animal tissue originates from **all three embryonic germ layers** (ectoderm, mesoderm, and endoderm)?",
            options: ["Epithelial tissue", "Connective tissue", "Muscular tissue", "Nervous tissue"],
            correctIndex: 0,
            explanation: "Epithelium derives from all 3 layers (skin epidermis ecto, vessels endo/meso, gut endo); connective/muscle = mesoderm; nervous = ectoderm.",
          },
          {
            type: "knowledge_check",
            id: "kc-tis-2",
            prompt: "Gap-junction **intercalated discs** allowing synchronized electrical contraction across branched uninucleate fibres characterize:",
            options: ["Cardiac muscle", "Skeletal muscle", "Smooth visceral muscle", "Areolar tissue"],
            correctIndex: 0,
            explanation: "Intercalated discs join branched uninucleate cardiomyocytes into a functional syncytium.",
          },
          {
            type: "knowledge_check",
            id: "kc-tis-3",
            prompt: "Haversian canals interconnected by transverse Volkmann's canals are unique histological features of:",
            options: ["Mammalian compact bone", "Hyaline cartilage", "Tendon", "Cardiac myocardium"],
            correctIndex: 0,
            explanation: "Osteons (Haversian systems) house blood vessels & nerves inside concentric calcified bone lamellae.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Animal Histology — Key Exam Points",
      subtitle: "Tissue origin & cell facts",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Embryonic Origin & Matrix Facts",
          points: [
            "Epithelial tissue arises from **all three germ layers** (ectoderm, mesoderm, endoderm); Connective & Muscular from **mesoderm**; Nervous from **ectoderm**.",
            "Human blood is a **fluid connective tissue** lacking fibroblasts and matrix fibres (fibrinogen polymerizes only during clotting).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-tis-1",
          front: "Differentiate Tendon vs Ligament collagen orientation & attachments.",
          back: "**Tendon** = Dense regular white inelastic collagen joining **Muscle to Bone**; **Ligament** = Yellow elastin + collagen joining **Bone to Bone**.",
          hint: "Mnemonic: BLB = Bone-Ligament-Bone; MTB = Muscle-Tendon-Bone.",
        },
        {
          type: "flashcard",
          id: "fc-tis-2",
          front: "Which specialized epithelial lining covers distensible urinary bladder & ureter walls?",
          back: "**Transitional epithelium (Urothelium)** — stretches cleanly when the bladder fills without tearing.",
          hint: "Zero keratinization; waterproof umbrella cells.",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-selected-animals",
    title: "Study of Selected Animals — Plasmodium, Earthworm (Pheretima) & Frog (Rana)",
    summaryIntro:
      "6 MEC Questions: *Plasmodium* malaria cycle & types; *Pheretima* morphology, typhlosole, closed blood glands, 3 types of nephridia, clitellum & cocoon; and *Rana* frog morphology, cutaneous/pulmonary respiration, 3-chambered heart with conus/sinus venosus, and mesonephric kidney.",
    learningObjectives: [
      "Trace infective stage (Sporozoite), diagnostic blood stages, and sexual cycle in *Anopheles* mosquito.",
      "Locate *Pheretima* septal/pharyngeal/integumentary nephridia, hearts (7,9,12,13), and reproductive segments.",
      "Compare *Rana* respiration modes, portal systems (hepatic & renal), and tadpole metamorphosis.",
    ],
    importanceNote: "6 out of 40 Zoology questions (15% of Zoology!) — segment numbers and stages are tested deeply.",
    estimatedReadingMinutes: 18,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "***Plasmodium*:** Infective to human = **Sporozoite**; infective to *Anopheles* = **Gametocytes**; **Haemozoin** toxin from RBC Hb causes chill/fever paroxysm.",
        "***Pheretima*:** Clitellum = segments **14–16**; Male pores = **18**; Female pore = **14**; Spermathecae = **6–9**; Lateral hearts (7,9) & Latero-oesophageal (12,13); **Typhlosole** (26 to 23–25 before anus) boosts absorption.",
        "***Rana* (Frog):** 3-chambered heart + **Sinus venosus** & **Truncus arteriosus**; nucleated oval RBCs; **both hepatic and renal portal systems**; 10 pairs cranial nerves; **ureotelic** (tadpole is ammonotelic).",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Malaria Species & Fever Intervals",
          hook: "V-O-48 (Benign), M-72 (Quartan), F-Irreg/48 (Malignant)",
          meaning: "*P. vivax* & *P. ovale* = 48h tertian; *P. malariae* = 72h quartan; *P. falciparum* = cerebral/malignant tertian.",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Plasmodium",
        sectionType: "visual",
        subtitle: "Habitat, structure, liver/RBC/mosquito cycle & 4 malaria types",
        shortSummary: "Complete digenetic life cycle flowchart (*Homo sapiens* + female *Anopheles*).",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "flowchart",
            title: "Digenetic Life Cycle of Plasmodium",
            layout: "cycle",
            nodes: [
              { label: "Sporozoite Inoculation", detail: "Female *Anopheles* bite injects sporozoites into blood" },
              { label: "Exo-erythrocytic (Liver)", detail: "Pre-erythrocytic schizogony → cryptozoites" },
              { label: "Erythrocytic Cycle (RBC)", detail: "Signet ring → Trophozoite → Schizont → Merozoites + Haemozoin fever" },
              { label: "Mosquito Cycle (Sexual)", detail: "Gametocytes → Ookinete → Oocyst on stomach wall → Sporozoites" },
            ],
          },
          {
            type: "diagram",
            title: "Digenetic Life Cycle of Plasmodium vivax",
            diagramKey: "plasmodium_life_cycle",
            caption: "Female Anopheles hosts sexual fusion (ookinete → oocyst → sporozoites); Human hosts asexual liver & RBC cycles.",
          },
        ],
      },
      {
        topicTitle: "Earthworm (Pheretima)",
        sectionType: "visual",
        subtitle: "Segments, digestive typhlosole, closed hearts, 3 nephridia & reproduction",
        shortSummary: "Segment-number map of *Pheretima* organ systems + 3 nephridial systems.",
        estimatedMinutes: 7,
        blocks: [
          {
            type: "diagram",
            title: "Pheretima Three Nephridial Systems",
            diagramKey: "earthworm_nephridia",
            caption: "Pharyngeal (seg 4–6) and Septal (seg 15+) are enteronephric; Integumentary (seg 3+) are exonephric.",
          },
          {
            type: "comparison_table",
            title: "Pheretima posthuma Segment Map & Nephridia",
            headers: ["Organ / Structure", "Segment Location", "Key Physiological Function"],
            rows: [
              ["Pharynx / Oesophagus / Gizzard", "3–4 / 5–7 / **8 (or 8–9)**", "Gizzard grinds soil; calciferous glands neutralize humic acid"],
              ["Typhlosole Region", "26th up to 23–25 segments before anus", "Dorsal intestinal fold increasing absorptive area"],
              ["Blood Glands", "4, 5, 6", "Produce blood cells and dissolved haemoglobin (Hb in plasma!)"],
              ["Pharyngeal Nephridia", "4, 5, 6 (tufts)", "**Enteronephric** (empty into buccal cavity/pharynx; conserve water)"],
              ["Integumentary Nephridia", "All segments except first 2", "**Exonephric** (open onto skin directly)"],
              ["Septal Nephridia", "Septum 15/16 onward", "**Enteronephric** (empty into intestine; largest, ~40–100/septum)"],
              ["Clitellum / Testes / Ovaries", "Clitellum **14–16** / Testes **10, 11** / Ovaries **13**", "Cross-fertilization in cocoon; direct development (no larva)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Frog (Rana)",
        sectionType: "concept",
        subtitle: "Morphology, cutaneous/buccal/pulmonary breathing, 3-chambered heart & systems",
        shortSummary: "Digestive, respiratory, vascular, excretory, nervous & reproductive anatomy of *Rana tigrina*.",
        estimatedMinutes: 6,
        blocks: [
          {
            type: "bullet_card",
            title: "Frog Organ Systems Highlights",
            bullets: [
              "**Respiration:** **Cutaneous** (100% during hibernation/aestivation & in water), **Buccopharyngeal**, and **Pulmonary** (positive-pressure buccal pumping, no ribs/diaphragm).",
              "**Circulation:** 3-chambered heart (2 atria, 1 ventricle) mixes oxygenated & deoxygenated blood partially; **Sinus venosus** (pacemaker), **Truncus arteriosus** (spiral valve).",
              "**Reproduction:** Male has **Bidder's canal** inside kidney carrying sperm via urinogenital duct; **external fertilization** in water with amplexus; metamorphic thyroxine control.",
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-selanim-1",
            prompt: "In *Pheretima*, which nephridia are exonephric (discharging waste directly outside onto body surface)?",
            options: ["Integumentary nephridia", "Septal nephridia", "Pharyngeal nephridia", "All three"],
            correctIndex: 0,
            explanation: "Integumentary nephridia are exonephric, whereas septal and pharyngeal nephridia are enteronephric (discharging into gut to conserve water).",
          },
          {
            type: "knowledge_check",
            id: "kc-selanim-2",
            prompt: "What is the **infective stage** of *Plasmodium* injected into human blood by a biting female *Anopheles* mosquito?",
            options: ["Sporozoite", "Trophozoite", "Merozoite", "Ookinete"],
            correctIndex: 0,
            explanation: "Motile sickle-shaped sporozoites stored in mosquito salivary glands enter human blood and invade liver hepatocytes.",
          },
          {
            type: "knowledge_check",
            id: "kc-selanim-3",
            prompt: "Which nitrogenous waste does an aquatic frog **tadpole** primarily excrete compared to an **adult *Rana***?",
            options: ["Tadpole: Ammonia (Ammonotelic); Adult: Urea (Ureotelic)", "Both excrete Uric acid", "Tadpole: Urea; Adult: Ammonia", "Both excrete Ammonia"],
            correctIndex: 0,
            explanation: "Aquatic tadpoles conserve no water and excrete toxic ammonia directly via gills; terrestrial adults convert ammonia to urea via liver ornithine cycle.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Selected Animals — Top MEC Traps",
      subtitle: "High-frequency comparisons",
      blocks: [
        {
          type: "exam_fact",
          category: "trap",
          title: "Critical Distinctions",
          points: [
            "Earthworm haemoglobin is **dissolved in plasma**, NOT inside RBCs; Earthworm is **ammonotelic** in wet soil and **ureotelic** when drier.",
            "Male frog shows vocal sacs & copulatory thumb pad during breeding season; tadpole excretes ammonia (**ammonotelic**), adult excretes urea (**ureotelic**).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-selanim-1",
          front: "What causes cyclic high fever and chills every 48 h in benign tertian malaria (*P. vivax*)?",
          back: "Synchronized **rupture of infected RBCs** releasing toxic **hemozoin** pigment alongside daughter merozoites.",
          hint: "Signet-ring trophozoite feeds on haemoglobin globin leaving heme-derived hemozoin.",
        },
        {
          type: "flashcard",
          id: "fc-selanim-2",
          front: "Where does **fertilization** take place in *Pheretima* (earthworm) vs *Rana* (frog)?",
          back: "Both show **external** fertilization: Earthworm fertilization occurs **inside the cocoon** shed from clitellum (segments 14–16); Frog fertilization occurs in water (amplexus).",
          hint: "Note earthworm clitellum secretes the cocoon!",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-human-physiology",
    title: "Human Biology and Physiology — All 8 Organ Systems Master Notes",
    summaryIntro:
      "The SINGLE HIGHEST-WEIGHTED chapter in the entire MECEE-BL (15 out of 200 questions = 7.5% of total exam!): Digestive, Respiratory, Circulatory, Excretory, Nervous, Eye & Ear Sense Organs, Endocrinology, and Reproductive Physiology.",
    learningObjectives: [
      "Master digestive enzymes (site, pH, substrate, product) and respiratory gas transport / O₂ dissociation curves.",
      "Analyze cardiac cycle (0.8s), ECG waves, blood groups, nephron ultrafiltration, and action potential propagation.",
      "Match every endocrine gland hormone & deficiency/excess disorder, eye/ear transduction, and menstrual hormonal surge.",
    ],
    importanceNote: "15 out of 40 Zoology questions — study every diagram, chart, and hormone table carefully!",
    estimatedReadingMinutes: 25,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Cardiac output $= \\text{SV} \\times \\text{HR} \\approx 70\\text{ mL} \\times 72 = 5.04\\text{ L/min}$; Cardiac cycle $= 0.8\\text{ s}$ (Lub = AV closure; Dub = Semilunar closure).",
        "O₂ carried mostly as oxyhaemoglobin (97%); **CO₂ carried ~70% as $\\ce{HCO3-}$** (chloride shift / Hamburger phenomenon in RBCs).",
        "**Universal Donor:** $\\text{O}^-$ (no A/B/Rh antigens); **Universal Recipient:** $\\text{AB}^+$ (no anti-A/anti-B/anti-Rh antibodies).",
        "Hormones: Peptide/epinephrine bind **cell-surface receptors** (cAMP/IP₃ second messengers); Steroids & Thyroxine bind **intracellular/nuclear receptors**.",
      ],
      mustKnowFormulas: [
        { title: "Cardiac Output & GFR", latex: "$$\\text{CO} = 70\\text{ mL} \\times 72\\text{ bpm} \\approx 5\\text{ L/min} \\quad | \\quad \\text{GFR} \\approx 125\\text{ mL/min } (180\\text{ L/day})$$", unit: "Physiology" },
      ],
      mnemonics: [
        {
          title: "Cranial Nerves & Leucocytes",
          hook: "Never Let Monkeys Eat Bananas (Neutro > Lympho > Mono > Eosino > Baso)",
          meaning: "WBC % order: Neutrophils (60–65%) > Lymphocytes (20–25%) > Monocytes (6–8%) > Eosinophils (2–3%) > Basophils (0.5–1%).",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Digestive System",
        sectionType: "concept",
        subtitle: "Alimentary canal, glands, enzymes (carbs/proteins/fats) & absorption",
        shortSummary: "Enzymes table by pH/organ + chylomicron fat lacteal absorption.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Human Digestive Enzymes Summary",
            headers: ["Source & Optimal pH", "Enzyme", "Substrate → Product"],
            rows: [
              ["Saliva (pH 6.8)", "Salivary Amylase (Ptyalin)", "Starch → Maltose + Isomaltose (~30%)"],
              ["Gastric Juice (pH 1.5–2)", "Pepsin (from Pepsinogen + HCl)", "Proteins → Proteoses + Peptones"],
              ["Pancreatic Juice (pH 7.8–8.4)", "Trypsin (activated by **Enterokinase**), Lipase, Amylase", "Proteins → Peptides; Emulsified Fats → Fatty acids + Monoglycerides"],
              ["Succus Entericus (Small Intestine)", "Maltase, Lactase, Sucrase, Dipeptidases", "Disaccharides → Monosaccharides; Peptides → Amino acids"],
            ],
          },
        ],
      },
      {
        topicTitle: "Respiratory System",
        sectionType: "visual",
        subtitle: "Breathing mechanics, Bohr effect, CO₂ transport & lung volumes",
        shortSummary: "Interactive Oxyhaemoglobin dissociation curve + Bohr right-shift triggers.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "chart",
            title: "Oxyhaemoglobin Dissociation Curve (Sigmoid)",
            chartType: "line",
            xKey: "po2",
            xLabel: "Partial Pressure pO₂ (mmHg)",
            yLabel: "% Hb Saturation",
            series: [
              { key: "normal", label: "Normal (pH 7.4, 37°C)", color: "#DC2626" },
              { key: "bohr", label: "Bohr Right-Shift (High CO₂/H⁺/Temp)", color: "#2563EB" },
            ],
            data: [
              { po2: 0, normal: 0, bohr: 0 },
              { po2: 20, normal: 35, bohr: 23 },
              { po2: 40, normal: 75, bohr: 58 },
              { po2: 60, normal: 90, bohr: 79 },
              { po2: 80, normal: 95, bohr: 89 },
              { po2: 100, normal: 98, bohr: 95 },
            ],
            caption: "High pCO₂, acidity (low pH), 2,3-BPG, and temperature shift curve RIGHT (unloading O₂ in tissues).",
          },
        ],
      },
      {
        topicTitle: "Circulatory System",
        sectionType: "visual",
        subtitle: "Heart anatomy diagram, cardiac cycle, ECG, blood groups & BP",
        shortSummary: "Interactive 4-chamber heart SVG diagram + ECG P-QRS-T breakdown.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "diagram",
            title: "Human Heart Four Chambers & Valves",
            diagramKey: "human_heart_chambers",
            caption: "SA node triggers P wave (atrial depolarization); QRS marks ventricular depolarization; T marks ventricular repolarization.",
          },
        ],
      },
      {
        topicTitle: "Excretory System",
        sectionType: "visual",
        subtitle: "Nephron ultrafiltration diagram, urine formation & renal disorders",
        shortSummary: "Interactive nephron SVG + countercurrent loop + ADH/RAAS control.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "diagram",
            title: "Nephron Ultrafiltration & Reabsorption",
            diagramKey: "nephron_ultrafiltration",
            caption: "Glomerular ultrafiltration (GFR 125 mL/min) followed by ~99% selective tubular reabsorption.",
          },
        ],
      },
      {
        topicTitle: "Nervous System",
        sectionType: "visual",
        subtitle: "CNS/PNS/ANS, neuron diagram, action potential & synaptic transmission",
        shortSummary: "Interactive myelinated neuron SVG + resting (−70 mV) to depolarization (+30 mV Na⁺ influx) steps.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "diagram",
            title: "Myelinated Neuron & Chemical Synapse",
            diagramKey: "neuron_synapse_impulse",
            caption: "Depolarization opens voltage-gated Na⁺ channels; repolarization opens K⁺ channels; Ca²⁺ releases synaptic vesicles.",
          },
        ],
      },
      {
        topicTitle: "Sense Organs",
        sectionType: "concept",
        subtitle: "Human Eye (retina rods/cones, defects) & Human Ear (cochlea/semicircular canals)",
        shortSummary: "Myopia/Hypermetropia correction + Organ of Corti hearing vs semicircular balance.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Human Eye & Ear Functional Summary",
            bullets: [
              "**Eye:** **Cones** (iodopsin, colour/bright vision, concentrated at **fovea centralis**); **Rods** (rhodopsin = opsin + **retinal** from Vitamin A, dim vision). Myopia corrected by **concave** lens; Hypermetropia by **convex** lens.",
              "**Ear:** Malleus–Incus–Stapes amplify vibration at oval window; **Organ of Corti** on basilar membrane transduces sound; **Semicircular canals** detect angular acceleration, **Utricle/Saccule** detect linear acceleration/gravity.",
            ],
          },
        ],
      },
      {
        topicTitle: "Endocrinology",
        sectionType: "concept",
        subtitle: "Pituitary, thyroid, parathyroid, adrenal, pancreas hormones & disorders",
        shortSummary: "Hormone target organs and classic hypo/hyper clinical conditions.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Major Endocrine Glands & Disorders",
            headers: ["Gland & Hormone", "Primary Action", "Hypo / Hyper Disorder"],
            rows: [
              ["Anterior Pituitary (GH)", "Bone & soft tissue growth", "Dwarfism / **Gigantism** (child) or **Acromegaly** (adult)"],
              ["Posterior Pituitary (ADH / Vasopressin)", "Water reabsorption in collecting duct", "**Diabetes insipidus** (dilute polyuria) on deficiency"],
              ["Thyroid ($T_3, T_4$ & Calcitonin)", "BMR regulation & $\\text{Ca}^{2+}$ lowering", "Cretinism, Myxedema, Goitre / **Exophthalmic goitre (Graves)**"],
              ["Parathyroid (PTH)", "Raises blood $\\text{Ca}^{2+}$ (bone resorption)", "Tetany (hypocalcemia spasms) / Osteitis fibrosa"],
              ["Pancreas (Insulin vs Glucagon)", "Lowers vs Raises blood glucose", "**Diabetes mellitus** (glycosuria, ketonuria)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Reproductive System",
        sectionType: "concept",
        subtitle: "Spermatogenesis, oogenesis, ovarian & 28-day menstrual cycle",
        shortSummary: "LH surge ovulation (day 14), Leydig/Sertoli roles, and corpus luteum progesterone.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Gametogenesis & Menstrual Hormonal Control",
            bullets: [
              "**Male:** **Leydig cells** secrete testosterone (stimulated by LH); **Sertoli cells** nourish sperm & secrete inhibin/ABP (stimulated by FSH).",
              "**Menstrual Cycle (28 days):** Follicular estrogen rebuilds endometrium; **LH surge** triggers **ovulation** (~Day 14); **Corpus luteum** secretes **Progesterone** sustaining secretory luteal phase.",
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-physio-1",
            prompt: "Which hormone peaks sharply right before ovulation (~Day 14) to induce rupture of the mature Graafian follicle?",
            options: ["Luteinizing Hormone (LH)", "Progesterone", "Prolactin", "Oxytocin"],
            correctIndex: 0,
            explanation: "Rapidly rising estrogen from the mature follicle exerts positive feedback triggering the mid-cycle LH surge that causes ovulation.",
          },
          {
            type: "knowledge_check",
            id: "kc-physio-2",
            prompt: "Closure of which heart valves generates the first louder 'LUB' ($S_1$) heart sound at the start of ventricular systole?",
            options: ["Tricuspid and Bicuspid (AV) valves", "Aortic and Pulmonary semilunar valves", "Eustachian valve only", "Thebesian valve"],
            correctIndex: 0,
            explanation: "LUB ($S_1$) marks AV valve closure at ventricular systole onset; DUB ($S_2$) marks semilunar valve closure at diastole onset.",
          },
          {
            type: "knowledge_check",
            id: "kc-physio-3",
            prompt: "In what chemical form is the majority (~70%) of carbon dioxide transported in human venous blood?",
            options: ["As bicarbonate ions ($\\ce{HCO3-}$) in plasma", "Dissolved directly as $\\ce{CO2}$ gas", "Bound as carbaminohaemoglobin", "As carbonic anhydrase crystal"],
            correctIndex: 0,
            explanation: "~70% travels as $\\ce{HCO3-}$ (via RBC carbonic anhydrase + chloride shift / Hamburger phenomenon), ~23% as carbaminohaemoglobin, ~7% dissolved.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Human Physiology — High-Yield MEC Constants",
      subtitle: "Must-know normal numbers",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "Clinical & Physiological Benchmarks",
          points: [
            "Normal Tidal Volume = **500 mL**; Vital Capacity = **~4000–4600 mL**; Blood pH = **7.35–7.45**.",
            "Resting Membrane Potential = **−70 mV** (maintained by $3\\ce{Na+}/2\\ce{K+}$ pump).",
            "Bile contains **no digestive enzymes** — bile salts (taurocholate/glycocholate) **emulsify** dietary fats.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-physio-1",
          front: "What is the normal Cardiac Output formula & resting adult value?",
          back: "$\\text{CO} = \\text{Stroke Volume} \\times \\text{Heart Rate} = 70\\text{ mL} \\times 72\\text{ bpm} \\approx 5.0\\text{ L/min}$.",
          hint: "Total blood pumped by each ventricle per minute.",
        },
        {
          type: "flashcard",
          id: "fc-physio-2",
          front: "Where does Antidiuretic Hormone (ADH / Vasopressin) act and what deficiency disease does its absence cause?",
          back: "Acts on **DCT & Collecting Duct** increasing facultative water reabsorption via aquaporins; absence causes **Diabetes insipidus** (polyuria + polydipsia).",
          hint: "Do not confuse with insulin-deficiency Diabetes mellitus!",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-microbial-diseases",
    title: "Microbial Diseases and Immunology — Pathogens, Antibodies & Vaccines",
    summaryIntro:
      "4 MEC Questions: Typhoid, Tuberculosis, HIV/AIDS, Cholera, Influenza, Hepatitis, Candidiasis (causative agents, transmission, Widal/Mantoux/ELISA tests), Innate vs Acquired Immunity, Immunoglobulins (IgG/IgA/IgM/IgE/IgD), and Live/Inactivated/Toxoid vaccines.",
    learningObjectives: [
      "Match all 7 MEC infectious diseases to pathogen, vector/route, and confirmatory test.",
      "Compare IgG, IgA, IgM, IgE, IgD functions and live attenuated vs inactivated vs toxoid vaccines.",
    ],
    importanceNote: "4 out of 40 Zoology questions; pathogen/test & antibody classes are crisp marks.",
    estimatedReadingMinutes: 12,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**IgG** crosses the placenta; **IgA** protects mucosal secretions & colostrum; **IgM** is largest pentamer & first antibody produced; **IgE** mediates allergy/anaphylaxis (mast cells/basophils).",
        "HIV is an **enveloped ssRNA retrovirus** carrying **Reverse Transcriptase** that destroys **CD4⁺ Helper T-cells**.",
        "Typhoid confirmed by **Widal test** (*Salmonella typhi*); TB screened by **Mantoux tuberculin test** & Acid-Fast stain (*Mycobacterium tuberculosis*).",
      ],
      mustKnowFormulas: [],
      mnemonics: [
        {
          title: "Five Antibody Classes",
          hook: "GAMED (IgG > IgA > IgM > IgE > IgD serum order!)",
          meaning: "IgG (most abundant, crosses placenta), IgA (secretory), IgM (pentamer, early), IgE (allergy), IgD (B-cell receptor).",
        },
      ],
    },
    topicSections: [
      {
        topicTitle: "Microbial Diseases",
        sectionType: "visual",
        subtitle: "7 Official MEC Diseases: Pathogen, Transmission, Symptoms & Diagnosis",
        shortSummary: "Comparison matrix of Typhoid, TB, HIV/AIDS, Cholera, Influenza, Hepatitis & Candidiasis.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "comparison_table",
            title: "Seven Official MEC Infectious Diseases",
            headers: ["Disease", "Causative Organism", "Route", "Hallmark / Diagnostic Test"],
            rows: [
              ["Typhoid", "*Salmonella typhi* (G− rod)", "Fecal-oral (contaminated food/water)", "Sustained high fever, rose spots; **Widal test**"],
              ["Tuberculosis (TB)", "*Mycobacterium tuberculosis*", "Airborne droplets", "Chronic cough, night sweats; **Mantoux / AFB / DOTS**"],
              ["HIV / AIDS", "HIV (Retrovirus, ssRNA)", "Sexual, blood, vertical", "Loss of CD4⁺ T-cells; **ELISA** screen, **Western Blot** confirm"],
              ["Cholera", "*Vibrio cholerae* (comma-shaped)", "Fecal-oral water", "Painless **rice-water stools**, severe dehydration (ORS)"],
              ["Influenza", "Orthomyxovirus (ssRNA)", "Respiratory droplets", "Sudden fever, myalgia, antigenic drift/shift"],
              ["Hepatitis", "HAV/HEV (fecal-oral); **HBV (dsDNA!)**/HCV (blood)", "A/E oral; B/C/D parenteral", "Jaundice, elevated transaminases; HBsAg"],
              ["Candidiasis", "*Candida albicans* (fungus/yeast)", "Opportunistic overgrowth", "Oral thrush / curdy white vaginal discharge"],
            ],
          },
        ],
      },
      {
        topicTitle: "Immunology",
        sectionType: "concept",
        subtitle: "Innate barriers, B-cell vs T-cell acquired immunity & 5 Ig classes",
        shortSummary: "Active vs passive immunity, antigen epitopes, and Y-shaped $H_2L_2$ immunoglobulin monomer.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "bullet_card",
            title: "Innate vs Acquired & Immunoglobulins",
            bullets: [
              "**Innate (Non-specific):** Physical (skin, mucosa), Physiological (HCl, tears lysozyme), Cellular (macrophages, **NK cells**), Cytokine (**Interferons** protect cells from viruses).",
              "**Active vs Passive Immunity:** Active builds memory cells (infection or vaccine); Passive transfers pre-formed antibodies (colostrum **IgA**, **IgG** across placenta, anti-tetanus serum).",
            ],
          },
        ],
      },
      {
        topicTitle: "Vaccines",
        sectionType: "concept",
        subtitle: "Live attenuated, inactivated (killed) & toxoid vaccines",
        shortSummary: "Classifying BCG, OPV, MMR, IPV, Covaxin/Typhoid, and Tetanus/Diphtheria toxoids.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "diagram",
            title: "Monomeric Antibody (IgG H₂L₂) Structure",
            diagramKey: "antibody_igg_structure",
            caption: "Two identical heavy and two light chains linked by disulfide bridges; Fab binds antigen while Fc mediates immune effector roles.",
          },
          {
            type: "comparison_table",
            title: "Three Vaccine Categories",
            headers: ["Vaccine Type", "Preparation", "Classic Examples"],
            rows: [
              ["Live Attenuated", "Weakened replicating pathogen (strongest immunity)", "**BCG** (TB), **OPV** (Sabin Polio), **MMR** (Measles-Mumps-Rubella)"],
              ["Inactivated (Killed)", "Heat/chemical killed pathogen (needs boosters)", "**IPV** (Salk Polio), Rabies, Hepatitis A"],
              ["Toxoid", "Chemically detoxified bacterial exotoxin", "**Tetanus toxoid (TT)**, **Diphtheria** (in DPT)"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-micro-1",
            prompt: "Which immunoglobulin class crosses the human **placenta** to provide natural passive immunity to the newborn fetus?",
            options: ["IgG", "IgM", "IgA", "IgE"],
            correctIndex: 0,
            explanation: "Monomeric IgG uniquely crosses the placental syncytiotrophoblast; IgA is secreted in colostrum/breast milk.",
          },
          {
            type: "knowledge_check",
            id: "kc-micro-2",
            prompt: "The Widal agglutination test is classically used in diagnosing:",
            options: ["Typhoid fever (*Salmonella typhi*)", "Tuberculosis (*Mycobacterium*)", "HIV/AIDS", "Cholera (*Vibrio cholerae*)"],
            correctIndex: 0,
            explanation: "Widal detects serum antibodies against *Salmonella typhi* O & H antigens; TB uses Mantoux / sputum AFB; HIV uses ELISA + Western Blot.",
          },
          {
            type: "knowledge_check",
            id: "kc-micro-3",
            prompt: "Which Hepatitis virus is uniquely a double-stranded **DNA virus** rather than an RNA virus?",
            options: ["Hepatitis B (HBV)", "Hepatitis A (HAV)", "Hepatitis C (HCV)", "Hepatitis E (HEV)"],
            correctIndex: 0,
            explanation: "HBV (Hepadnavirus) is the sole DNA Hepatitis virus among A–E.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Microbiology — MEC Key Checks",
      subtitle: "Quick facts",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "Exceptions in Virology & Immunity",
          points: [
            "Among Hepatitis A, B, C, D, E viruses, **Hepatitis B (HBV)** is the only **DNA virus**; the others are RNA viruses.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-micro-1",
          front: "Differentiate Active vs Passive Immunity with vaccine & antivenom examples.",
          back: "**Active**: host B/T cells make own antibodies + memory (Infection, BCG/DPT vaccines — slow onset, long-lasting). **Passive**: pre-formed Ig transferred directly (Colostrum IgA, Anti-tetanus serum, snake antivenom — immediate, short-lived).",
          hint: "Check whether immunological memory develops.",
        },
        {
          type: "flashcard",
          id: "fc-micro-2",
          front: "Which specific immune cells does HIV selectively infect & deplete causing immunodeficiency?",
          back: "**Helper T-lymphocytes ($\text{CD4}^+$ T cells)** and macrophages (using **reverse transcriptase** RNA → proviral DNA).",
          hint: "CD4 count falls below $200/\\mu\\text{L}$ in AIDS.",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-medical-technology",
    title: "Medical Technology and Applied Biology — IVF, Transplants, Transgenics & Biotech",
    summaryIntro:
      "2 MEC Questions: tissue/organ transplantation (autograft to xenograft & Cyclosporin A), IVF-ET/GIFT/ICSI, amniocentesis, transgenic animals, dairy & beverage microbes (*Lactobacillus*, *Saccharomyces*), sewage BOD/activated sludge, drinking water purification, and biocontrol agents.",
    learningObjectives: [
      "Differentiate autograft, isograft, allograft, and xenograft + immunosuppressant Cyclosporin A.",
      "Trace primary physical vs secondary biological sewage treatment and match dairy/biocontrol microbes.",
    ],
    importanceNote: "2 out of 40 Zoology questions; high-yield biotechnology & treatment matches.",
    estimatedReadingMinutes: 9,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "Graft rejection is mediated by **Cell-Mediated Immunity (T-lymphocytes)**; suppressed by **Cyclosporin A** (from fungus *Trichoderma polysporum*).",
        "Amniocentesis analyses fetal cells in amniotic fluid for chromosomal abnormalities (e.g., Down's); banned for fetal sex selection.",
        "Secondary sewage treatment reduces **BOD (Biochemical Oxygen Demand)** using aerobic bacterial/fungal **flocs**, then anaerobic **methanogens** produce biogas.",
      ],
      mustKnowFormulas: [],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Medical Technology",
        sectionType: "concept",
        subtitle: "Transplantation grafts, IVF, amniocentesis & transgenic animals",
        shortSummary: "Clinical transplantation grades, assisted reproductive technologies, and transgenic models.",
        estimatedMinutes: 4,
        blocks: [
          {
            type: "comparison_table",
            title: "Transplant Grafts & Reproductive Tech",
            headers: ["Term", "Definition / Source", "Rejection Risk / Key Note"],
            rows: [
              ["Autograft / Isograft", "Same individual / Identical twin", "Zero immunological rejection"],
              ["Allograft / Xenograft", "Same species (non-twin) / Different species", "Requires HLA matching + Cyclosporin A"],
              ["IVF-ET (Test-Tube Baby)", "Fertilization outside body → ZIFT (≤8 blastomeres) or IUT (>8)", "Treats blocked fallopian tubes"],
              ["Amniocentesis", "Sampling amniotic fluid (~14–16 wks)", "Detects chromosomal trisomies & metabolic defects"],
              ["Transgenic Animals", "Foreign gene integrated (e.g. *Rosie* cow)", "*Rosie* milk enriched with human $\\alpha$-lactalbumin"],
            ],
          },
        ],
      },
      {
        topicTitle: "Applied Microbiology",
        sectionType: "visual",
        subtitle: "Dairy, beverage microbes, sewage treatment, drinking water & biocontrol",
        shortSummary: "Sewage treatment pipeline + *Lactobacillus*, *Saccharomyces*, *Bt*, *Baculovirus*.",
        estimatedMinutes: 5,
        blocks: [
          {
            type: "flowchart",
            title: "Municipal Sewage Treatment Plant",
            layout: "linear",
            nodes: [
              { label: "Primary Treatment", detail: "Filtration & sedimentation removes grit/solids", condition: "Physical step" },
              { label: "Secondary (Aeration Tank)", detail: "Aerobic microbial flocs consume organic matter", condition: "Slashes BOD" },
              { label: "Anaerobic Sludge Digester", detail: "Methanogens digest activated sludge", condition: "Produces CH₄ biogas" },
            ],
          },
          {
            type: "bullet_card",
            title: "Dairy, Beverage & Biocontrol Microbes",
            bullets: [
              "**Dairy & Beverages:** *Lactobacillus* (curd + Vit B₁₂); *Propionibacterium shermanii* (Swiss cheese holes); *Saccharomyces cerevisiae* (Baker's & Brewer's yeast).",
              "**Biocontrol Agents:** ***Bacillus thuringiensis* (Bt)** kills caterpillars; ***Trichoderma*** controls root fungal pathogens; **Nucleopolyhedrovirus (Baculovirus)** gives species-specific insect control.",
            ],
          },
          {
            type: "diagram",
            title: "PCR Thermal Cycling & Taq Polymerase Amplification",
            diagramKey: "pcr_thermal_cycle",
            caption: "Repeated 94°C → 55°C → 72°C cycles amplify trace clinical or forensic DNA exponentially (2ⁿ).",
          },
          {
            type: "knowledge_check",
            id: "kc-medtech-1",
            prompt: "Which thermostable DNA polymerase isolated from hot-spring bacterium *Thermus aquaticus* drives PCR extension at $72^\\circ\\text{C}$?",
            options: ["Taq polymerase", "DNA Ligase", "Reverse Transcriptase", "RNA Polymerase II"],
            correctIndex: 0,
            explanation: "Taq polymerase survives $94^\\circ\\text{C}$ heat denaturation without losing catalytic activity.",
          },
          {
            type: "knowledge_check",
            id: "kc-medtech-2",
            prompt: "In the Assisted Reproductive Technology **ZIFT** (Zygote Intrafallopian Transfer), embryos up to 8 blastomeres are transferred into the:",
            options: ["Fallopian tube", "Uterus (that is IUT for >8 cells)", "Cervical canal", "Ovarian follicle"],
            correctIndex: 0,
            explanation: "ZIFT places early embryos ($\le 8$ blastomeres) into the Fallopian tube; $>8$ blastomeres go to uterus (IUT).",
          },
          {
            type: "knowledge_check",
            id: "kc-medtech-3",
            prompt: "A river sample with an unusually high **Biochemical Oxygen Demand (BOD)** indicates:",
            options: ["Heavy organic sewage pollution and depleted dissolved oxygen", "Very clean drinking-quality water", "Zero bacterial decomposers", "Maximum dissolved $\\text{O}_2$"],
            correctIndex: 0,
            explanation: "Aerobic microbes consume dissolved oxygen to oxidize organic waste; higher waste drives higher BOD and oxygen depletion.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Medical Tech — Quick Facts",
      subtitle: "BOD & water purification",
      blocks: [
        {
          type: "exam_fact",
          category: "value",
          title: "BOD Rule",
          points: [
            "Higher **BOD** means **more organic pollution** and **lower dissolved oxygen (DO)** available for aquatic fish.",
          ],
        },
        {
          type: "flashcard",
          id: "fc-medtech-1",
          front: "Differentiate **GIFT** vs **ICSI** in infertility medicine.",
          back: "**GIFT** (Gamete Intrafallopian Transfer): ovum + sperm placed inside Fallopian tube for *in vivo* fertilization. **ICSI** (Intracytoplasmic Sperm Injection): single sperm micro-injected directly into ovum *in vitro*.",
          hint: "Check where fertilization itself occurs.",
        },
        {
          type: "flashcard",
          id: "fc-medtech-2",
          front: "Why does *Bt* crystal toxin kill bollworm caterpillars without harming *Bacillus thuringiensis* bacteria?",
          back: "The bacterium makes inactive **protoxin** crystals that only become activated in the **alkaline pH** of the insect's midgut, binding epithelium pores.",
          hint: "Bacteria and human stomachs are NOT alkaline!",
        },
      ],
    },
  },
  {
    chapterSlug: "zoology-biota-conservation",
    title: "Biota, Environment and Conservation — Behaviour, Adaptations & Nepal Conservation",
    summaryIntro:
      "2 MEC Questions: reflex actions, taxis vs tropism, bird/fish migration (anadromous vs catadromous), air/water/soil pollution & pesticides, aquatic/terrestrial/volant animal adaptations, IUCN Red List categories, Biodiversity Hotspots, Ramsar sites, and Protected Areas & Endangered Species of Nepal.",
    learningObjectives: [
      "Contrast taxis (motile animal orientation) vs reflex arc and anadromous (*Salmon*) vs catadromous (*Anguilla* eel) migration.",
      "Identify Nepal's National Parks, Ramsar wetlands (Koshi Tappu, Rara, Phewa, etc.), IUCN categories, and protected endangered fauna.",
    ],
    importanceNote: "2 out of 40 Zoology questions; Nepal-specific protected areas and endangered species are tested regularly.",
    estimatedReadingMinutes: 11,
    isOfficialMecAligned: true,
    onePageRevision: {
      summaryBullets: [
        "**Anadromous** fish (*Salmon*, *Hilsa*) migrate Sea → Freshwater to spawn; **Catadromous** (*Anguilla* eel) migrate Freshwater → Sea.",
        "Biomagnification concentrates fat-soluble **DDT** up food chains (thinning raptor eggshells).",
        "Nepal's Eastern Himalaya lies in a global **Biodiversity Hotspot**; **Koshi Tappu** (1987) was Nepal's first **Ramsar wetland**.",
        "Notable Endangered / Protected fauna of Nepal: One-horned rhinoceros (*Rhinoceros unicornis*), Royal Bengal tiger, Red panda, Snow leopard, Gharial crocodile, Asian elephant, Pangolin.",
      ],
      mustKnowFormulas: [],
      mnemonics: [],
    },
    topicSections: [
      {
        topicTitle: "Animal Behaviour",
        sectionType: "concept",
        subtitle: "Reflex arc, taxis types & migration patterns",
        shortSummary: "Monosynaptic vs polysynaptic reflexes, phototaxis/chemotaxis/rheotaxis, and migration.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "bullet_card",
            title: "Reflex, Taxis & Migration",
            bullets: [
              "**Reflex Arc:** Receptor → Afferent (sensory) neuron → Dorsal root → Spinal interneuron → Efferent (motor) → Effector.",
              "**Taxis:** Directional movement of motile organism relative to stimulus (**Phototaxis** *Euglena* +, **Rheotaxis** fish swimming against current).",
            ],
          },
        ],
      },
      {
        topicTitle: "Environmental Pollution",
        sectionType: "concept",
        subtitle: "Air/water/soil pollutants, eutrophication & persistent pesticides",
        shortSummary: "Photochemical smog, eutrophication algal blooms, and DDT biomagnification.",
        estimatedMinutes: 2,
        blocks: [
          {
            type: "bullet_card",
            title: "Pollutants & Biomagnification",
            bullets: [
              "**Cultural Eutrophication:** Excess nitrate/phosphate runoff triggers algal blooms → microbial decomposition depletes $\\text{O}_2$ → fish kill.",
              "**Classical Smog** ($\\ce{SO2}$ + smoke, reducing) vs **Photochemical Smog** (PAN + $\\ce{O3}$ + $\\ce{NO_x}$, oxidizing).",
            ],
          },
        ],
      },
      {
        topicTitle: "Adaptations",
        sectionType: "concept",
        subtitle: "Aquatic, terrestrial (cursorial/fossorial/arboreal) & volant adaptations",
        shortSummary: "Streamlined body, swim bladder, pneumatic bones, and patagium flight structures.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Habitat & Locomotory Adaptations",
            headers: ["Habitat", "Morphological / Physiological Adaptations", "Examples"],
            rows: [
              ["Aquatic", "Streamlined spindle shape, fins/flippers, gills, swim bladder, blubber", "Fishes, Whale, Dolphin"],
              ["Terrestrial (Cursorial/Fossorial)", "Digitigrade/unguligrade limbs; digging claws & reduced eyes in burrowers", "Horse, Cheetah; Mole, Earthworm"],
              ["Volant (Flight)", "Aerofoil wings, **pneumatic hollow bones**, keeled sternum, single left ovary in birds", "Pigeon, Bat (patagium)"],
            ],
          },
        ],
      },
      {
        topicTitle: "Conservation Biology",
        sectionType: "visual",
        subtitle: "Hotspots, IUCN categories, Ramsar sites & Endangered Species of Nepal",
        shortSummary: "In-situ vs Ex-situ conservation plus Nepal's Protected Areas & Ramsar checklist.",
        estimatedMinutes: 3,
        blocks: [
          {
            type: "comparison_table",
            title: "Conservation Frameworks & Nepal Examples",
            headers: ["Category / Site", "Purpose", "Verified Nepal Examples"],
            rows: [
              ["In-Situ National Parks / Reserves", "Protect species inside natural habitat", "Chitwan NP (Rhino, Tiger), Sagarmatha NP (Snow Leopard), Bardia NP, Koshi Tappu WR (Wild Water Buffalo *Arna*)"],
              ["Ramsar Sites", "Wetlands of international importance", "Koshi Tappu, Ghodaghodi, Jagadishpur, Beeshazari, Rara, Gokyo, Phoksundo, Gosainkunda, Mai Pokhari, Lake Cluster of Pokhara"],
              ["IUCN Threatened Categories", "Global extinction risk tiers", "**Critically Endangered (CR)**, **Endangered (EN)** (e.g. Red Panda, Bengal Tiger), **Vulnerable (VU)** (e.g. One-horned Rhino, Snow Leopard)"],
            ],
          },
          {
            type: "knowledge_check",
            id: "kc-biota-1",
            prompt: "Which Nepal Protected Area was the **first Ramsar wetland site** in Nepal and protects the endangered Wild Water Buffalo (*Arna*)?",
            options: ["Koshi Tappu Wildlife Reserve", "Chitwan National Park", "Rara National Park", "Shey Phoksundo National Park"],
            correctIndex: 0,
            explanation: "Designated in 1987, Koshi Tappu Wildlife Reserve is Nepal's earliest Ramsar wetland and primary *Bubalus arnee* (*Arna*) habitat.",
          },
          {
            type: "knowledge_check",
            id: "kc-biota-2",
            prompt: "Following a glowing porch light at night (moth) vs swimming away from bright UV light demonstrates positive vs negative:",
            options: ["Phototaxis (directional locomotor orientation)", "Geotaxis", "Habituation", "Imprinting"],
            correctIndex: 0,
            explanation: "Taxis is directed whole-organism movement toward (+) or away (−) from a directional stimulus like light (phototaxis).",
          },
          {
            type: "knowledge_check",
            id: "kc-biota-3",
            prompt: "Which flight-weight adaptation reduces body mass in birds (*Columba*)?",
            options: ["Air-filled **pneumatic bones**, absent urinary bladder, and single functional left ovary", "Heavy bone marrow in all long bones", "Large muscular urinary bladder", "Paired right and left ovaries"],
            correctIndex: 0,
            explanation: "Pneumatic hollow bones, absence of teeth/urinary bladder, and reduction to a single left ovary minimize aerial load.",
          },
        ],
      },
    ],
    examFactsSection: {
      title: "Conservation — Nepal Wildlife Facts",
      subtitle: "Quick check",
      blocks: [
        {
          type: "exam_fact",
          category: "fact",
          title: "In-Situ vs Ex-Situ Conservation",
          points: [
            "**In-situ:** National Parks, Wildlife Reserves, Conservation Areas (Annapurna CA). **Ex-situ:** Botanical gardens, Seed banks, Central Zoo, Gharial Breeding Centre (Chitwan).",
          ],
        },
        {
          type: "flashcard",
          id: "fc-biota-1",
          front: "Differentiate Konard Lorenz **Imprinting** from B.F. Skinner **Operant Conditioning**.",
          back: "**Imprinting** is rapid, irreversible filial attachment formed during a brief early critical period (ducklings following first moving object); **Operant conditioning** shapes trial-and-error behaviour via reward/punishment.",
          hint: "Classical vs Operant vs Imprinting.",
        },
        {
          type: "flashcard",
          id: "fc-biota-2",
          front: "Name 4 high-altitude & Terai Ramsar wetland sites in Nepal.",
          back: "Terai: **Koshi Tappu, Beeshazari, Jagadishpur, Ghodaghodi**; Mountain/Mid-hills: **Rara, Phoksundo, Gokyo, Gosainkunda, Mai Pokhari, Pokhara Lakes**.",
          hint: "Nepal has 10 Ramsar sites covering wetlands from Terai to >4700 m.",
        },
      ],
    },
  },
];
