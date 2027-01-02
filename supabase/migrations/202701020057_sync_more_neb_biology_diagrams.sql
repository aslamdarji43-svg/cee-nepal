-- Sync 44 additional NEB Biology (Botany & Zoology), Analytical Chemistry & Electrostatics diagrams
-- into public.smart_note_sections and public.lessons (idempotent by imageUrl).

DO $$
DECLARE
  v_sec_map JSONB := '[
    {"section_id":"1f9a2e28-b7c2-4b53-a7f5-2d7989381afe","title":"Primary, Secondary, Tertiary and Quaternary Structures of Protein","imageUrl":"/diagrams/textbook/botany/biomol-protein-structures.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Biomolecules): Four hierarchical structural levels of proteins from linear polypeptide sequence to oligomeric hemoglobin."},
    {"section_id":"1f9a2e28-b7c2-4b53-a7f5-2d7989381afe","title":"Clover-Leaf Secondary Structure of Transfer RNA (tRNA)","imageUrl":"/diagrams/textbook/botany/biomol-trna-cloverleaf.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Biomolecules): Adapter RNA molecule showing the 3-CCA amino acid acceptor stem, D arm, TpsiC arm, and 3-base anticodon loop."},
    {"section_id":"2ff4fea3-0573-4017-8919-721e6cb079b7","title":"Morphological Types of Lichens: Crustose, Foliose and Fruticose","imageUrl":"/diagrams/textbook/botany/biodiv-lichen-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Lichens): Symbiotic mycobiont-phycobiont associations showing crustose, foliose, and fruticose thalli."},
    {"section_id":"d8817b37-e6e7-4947-87f4-e778c7c698d9","title":"Scalariform Conjugation in Spirogyra","imageUrl":"/diagrams/textbook/botany/biodiv-spirogyra-conjugation.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Algae): Ladder-like sexual reproduction between opposite filaments forming thick-walled diploid zygospores."},
    {"section_id":"0767a786-ce24-4f4d-94b2-0d504ab3bbdc","title":"Male Cone Morphology and L.S. of Pinus","imageUrl":"/diagrams/textbook/botany/biodiv-pinus-cones.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Gymnosperms): Cluster of male cones and longitudinal section showing microsporophylls with winged pollen grains."},
    {"section_id":"7e78f331-8fd6-4365-a165-45ec7b6eb496","title":"Types of Ovular Placentation in Angiosperm Ovaries","imageUrl":"/diagrams/textbook/botany/biodiv-placentation-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Angiosperms): Comparison of axile, marginal, parietal, free central, and basal placentation."},
    {"section_id":"45221c1a-202a-4d21-bdbd-c4226e1d2bc0","title":"Global Carbon Cycle in Terrestrial Ecosystems","imageUrl":"/diagrams/textbook/botany/ecology-carbon-cycle.webp","caption":"NEB Class 11 Biology (CDC, Unit 4 Ecology): Cyclical carbon exchange across photosynthesis, respiration, decomposition, and fossil fuel combustion."},
    {"section_id":"45221c1a-202a-4d21-bdbd-c4226e1d2bc0","title":"Ecosystem Nitrogen Cycle and Microbial Transformations","imageUrl":"/diagrams/textbook/botany/ecology-nitrogen-cycle.webp","caption":"NEB Class 11 Biology (CDC, Unit 4 Ecology): Atmospheric N2 fixation to ammonia, nitrification to nitrite/nitrate, and denitrification."},
    {"section_id":"514a18cb-4a0e-4f33-8695-4d1b0171bde9","title":"Fluid Mosaic Model of Plasma Membrane (Singer & Nicolson)","imageUrl":"/diagrams/textbook/botany/cell-fluid-mosaic-membrane.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Amphipathic phospholipid bilayer studded with integral, peripheral, glycoprotein, and glycolipid elements."},
    {"section_id":"514a18cb-4a0e-4f33-8695-4d1b0171bde9","title":"Ultrastructure of a Mitochondrion","imageUrl":"/diagrams/textbook/botany/cell-mitochondrion-ultrastructure.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Semi-autonomous double-membrane organelle with cristae ATP synthase, 70S ribosomes, and mtDNA."},
    {"section_id":"514a18cb-4a0e-4f33-8695-4d1b0171bde9","title":"Ultrastructure of a Chloroplast","imageUrl":"/diagrams/textbook/botany/cell-chloroplast-ultrastructure.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Double-membrane plastid showing thylakoid grana, stroma lamellae, 70S ribosomes, and starch grains."},
    {"section_id":"514a18cb-4a0e-4f33-8695-4d1b0171bde9","title":"Ultrastructure of Rough & Smooth Endoplasmic Reticulum","imageUrl":"/diagrams/textbook/botany/cell-endoplasmic-reticulum.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Ribosome-studded RER cisternae and tubular SER continuous with the outer nuclear envelope."},
    {"section_id":"514a18cb-4a0e-4f33-8695-4d1b0171bde9","title":"Ultrastructure of Golgi Complex (Dictyosome)","imageUrl":"/diagrams/textbook/botany/cell-golgi-complex.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Polarized cisternae with cis (forming) and trans (maturing) faces packaging secretory vesicles."},
    {"section_id":"5fa30933-229f-445f-949e-7a8f9326aebd","title":"Classification of Chromosomes by Centromere Position","imageUrl":"/diagrams/textbook/botany/cell-chromosome-centromere-types.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Telocentric, acrocentric, submetacentric, and metacentric chromosomes."},
    {"section_id":"5fa30933-229f-445f-949e-7a8f9326aebd","title":"Eukaryotic Cell Cycle (G0, G1, S, G2 and M Phases)","imageUrl":"/diagrams/textbook/botany/cell-division-cycle.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Division): Interphase (G1, S DNA replication, G2) followed by M-phase mitosis and cytokinesis."},
    {"section_id":"60cd743e-c56b-49f1-94c9-67b8651d3aac","title":"Mendel''s Seven Contrasting Traits in Pisum sativum","imageUrl":"/diagrams/textbook/botany/genetics-mendel-seven-traits.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Seven contrasting dominant vs recessive traits across pea seed, pod, flower, and stem height."},
    {"section_id":"60cd743e-c56b-49f1-94c9-67b8651d3aac","title":"Incomplete Dominance in Mirabilis jalapa (1:2:1 Ratio)","imageUrl":"/diagrams/textbook/botany/genetics-incomplete-dominance.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Red (RR) x White (rr) yields Pink (Rr) F1 hybrids and a 1:2:1 F2 phenotypic and genotypic ratio."},
    {"section_id":"1dff7402-3b4c-48cd-82eb-e6ba421f7164","title":"Meiotic Crossing Over and Recombination","imageUrl":"/diagrams/textbook/botany/genetics-crossing-over.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Non-sister chromatid segment exchange during pachytene producing recombinant chromosomes."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Classification of Plant Meristems by Position","imageUrl":"/diagrams/textbook/botany/anatomy-meristem-position.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Apical, intercalary, and lateral meristem zones."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Conjoint Collateral and Bicollateral Vascular Bundles","imageUrl":"/diagrams/textbook/botany/anatomy-vascular-bundles.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Closed collateral, open collateral, and bicollateral open vascular bundles."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Internal Anatomy of Dicot Root (T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-root-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Root hairs, cortex, Casparian-strip endodermis, pericycle, and radial exarch xylem."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Internal Anatomy of Dicot Stem (Sunflower T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-stem-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Collenchymatous hypodermis, bundle caps, ring of open endarch vascular bundles, and pith."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Internal Anatomy of Monocot Stem (Maize T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-monocot-stem-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Sclerenchymatous hypodermis, scattered closed bundles, Y-shaped xylem, and water cavity."},
    {"section_id":"efbb301d-26ad-4b09-8684-2e3cf748f269","title":"Internal Anatomy of Dorsiventral Dicot Leaf","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-leaf-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Upper palisade parenchyma, adaxial xylem, spongy mesophyll, and lower stomata."},
    {"section_id":"d3e936c9-ce96-47a7-b208-47dd1e148699","title":"Plasmolysis in Hypertonic vs Deplasmolysis in Hypotonic Solution","imageUrl":"/diagrams/textbook/botany/physiology-plasmolysis-deplasmolysis.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Exosmosis shrinking protoplast vs endosmosis restoring turgidity."},
    {"section_id":"232537e0-68ab-41b3-928a-7f480f748e20","title":"Kranz Leaf Anatomy in C4 Plants","imageUrl":"/diagrams/textbook/botany/physiology-c4-kranz-anatomy.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Concentric bundle-sheath wreath (RuBisCO) encircled by mesophyll cells (PEPCase)."},
    {"section_id":"784976a8-f309-4681-b4f1-6873af8068fd","title":"Mitochondrial Tricarboxylic Acid (Krebs) Cycle","imageUrl":"/diagrams/textbook/botany/physiology-krebs-cycle.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Complete matrix oxidation pathway from Acetyl-CoA to CO2, NADH, FADH2, and GTP/ATP."},
    {"section_id":"16a23ab4-a100-4ae3-b06e-805223997122","title":"Vegetative Propagation by Crown and Wedge Grafting","imageUrl":"/diagrams/textbook/botany/applied-micropropagation.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Applied Botany): Vascular cambium union between rooted stock and scion shoot."},
    {"section_id":"795c6284-ebc9-4209-baf4-da9f7a0408b9","title":"Anatropous Ovule and 7-Celled, 8-Nucleate Embryo Sac","imageUrl":"/diagrams/textbook/botany/dev-embryo-sac-structure.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Developmental Botany): Chalazal antipodals, polar nuclei, and micropylar egg apparatus."},
    {"section_id":"795c6284-ebc9-4209-baf4-da9f7a0408b9","title":"Embryogenesis: Dicot Embryo vs Monocot Grass Scutellum","imageUrl":"/diagrams/textbook/botany/dev-monocot-dicot-embryo.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Developmental Botany): Dicot heart/torpedo stages vs monocot scutellum, coleoptile, and coleorhiza."},
    {"section_id":"5d2c7e2d-dd4d-4125-a934-9be41c747871","title":"Miller-Urey Spark-Discharge Experiment (Chemical Evolution)","imageUrl":"/diagrams/textbook/zoology/evo-miller-urey-apparatus.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): CH4:NH3:H2 reducing apparatus producing amino acids without free oxygen."},
    {"section_id":"5d2c7e2d-dd4d-4125-a934-9be41c747871","title":"Homologous Forelimbs Across Vertebrates (Divergent Evolution)","imageUrl":"/diagrams/textbook/zoology/evo-homologous-organs.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Shared pentadactyl skeletal pattern across human, cat, horse, bat, and dolphin."},
    {"section_id":"5d2c7e2d-dd4d-4125-a934-9be41c747871","title":"Missing & Living Connecting Links: Archaeopteryx, Euglena, Lungfish","imageUrl":"/diagrams/textbook/zoology/evo-archaeopteryx-connecting-links.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Transitional forms linking reptiles-birds, plants-animals, and fishes-amphibians."},
    {"section_id":"6193df62-b191-488c-9e09-d2f63e5cdec9","title":"Human Evolution Timeline and Cranial Capacity Progression","imageUrl":"/diagrams/textbook/zoology/evo-human-cranial-timeline.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Progression from Dryopithecus and Australopithecus through Homo habilis, H. erectus, Neanderthal, and Homo sapiens."},
    {"section_id":"c20c4f70-28a6-4fcf-bb20-b41bcccdb2a8","title":"Structure of Paramecium caudatum","imageUrl":"/diagrams/textbook/zoology/div-paramecium-caudatum.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Protozoa): Nuclear dimorphism, contractile vacuoles with radial canals, trichocysts, and cytopyge."},
    {"section_id":"c20c4f70-28a6-4fcf-bb20-b41bcccdb2a8","title":"Body Cavity Organization: Acoelomate, Pseudocoelomate and Eucoelomate","imageUrl":"/diagrams/textbook/zoology/div-coelom-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Animal Kingdom): Structural comparison across Platyhelminthes, Aschelminthes, and true coelomates."},
    {"section_id":"c20c4f70-28a6-4fcf-bb20-b41bcccdb2a8","title":"Fundamental Diagnostic Features of Phylum Chordata","imageUrl":"/diagrams/textbook/zoology/div-chordate-body-plan.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Chordata): Dorsal hollow nerve cord, solid notochord, pharyngeal gill slits, and post-anal tail."},
    {"section_id":"b07a9f61-5179-4640-8e48-f58a5372df3e","title":"Microscopic T.S. of Compact Mammalian Bone","imageUrl":"/diagrams/textbook/zoology/tissue-mammalian-bone-ts.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Animal Tissues): Periosteum, concentric lamellae, osteocytes inside lacunae, canaliculi, and marrow."},
    {"section_id":"73365129-8526-450c-bcfb-dedb0b875c9a","title":"Septal Nephridium of Earthworm (Pheretima posthuma)","imageUrl":"/diagrams/textbook/zoology/animals-earthworm-septal-nephridium.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Earthworm): Ciliated nephrostome, twisted excretory loops, and enteronephric terminal duct."},
    {"section_id":"c4bbb19d-438e-45d0-bcc5-508ca8e1055f","title":"Myelinated Neuron Morphology and Action Potential Graph","imageUrl":"/diagrams/textbook/zoology/physio-neuron-structure.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Nervous System): Myelinated conduction nodes and -70 mV to +40 mV action potential waveform."},
    {"section_id":"7a72613b-1cb1-4b59-8d56-b0fcb2537f28","title":"Hypothalamus and Human Pituitary Gland","imageUrl":"/diagrams/textbook/zoology/physio-pituitary-gland.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Endocrinology): Adenohypophysis (pars distalis) and neurohypophysis storing hypothalamic ADH and oxytocin."},
    {"section_id":"0fead2ca-0685-4956-865a-0bf5332a2f34","title":"Histological T.S. of Human Testis and Seminiferous Tubule","imageUrl":"/diagrams/textbook/zoology/physio-human-testis-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Reproduction): Sertoli nurse cells, spermatogenic germ layers, and interstitial testosterone-producing Leydig cells."},
    {"section_id":"16d61e77-c960-4db2-ba46-0ffe6e79d44c","title":"Standard Volumetric Acid-Base Titration Setup","imageUrl":"/diagrams/textbook/chemistry/analytical-volumetric-titration.webp","caption":"NEB Class 11 Chemistry (CDC, Unit 5 Volumetric Analysis): Burette with standard NaOH over conical flask containing primary standard oxalic acid."},
    {"section_id":"dab42b8e-0cc3-4af5-9036-929fad738500","title":"Charge vs Potential Difference Graph (Q-V Plot)","imageUrl":"/diagrams/textbook/physics/electrostatics-capacitor-charging.webp","caption":"NEB Class 12 Physics (CDC, Electrostatics): Linear Q = CV curve whose slope gives C = 220 uF and triangular area gives 990 uJ energy."}
  ]'::jsonb;

  v_les_map JSONB := '[
    {"lesson_id":"54bb900f-ec1b-459c-be45-3beb16ceb36c","sec_idx":1,"title":"Primary, Secondary, Tertiary and Quaternary Structures of Protein","imageUrl":"/diagrams/textbook/botany/biomol-protein-structures.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Biomolecules): Four hierarchical structural levels of proteins from linear polypeptide sequence to oligomeric hemoglobin."},
    {"lesson_id":"54bb900f-ec1b-459c-be45-3beb16ceb36c","sec_idx":1,"title":"Clover-Leaf Secondary Structure of Transfer RNA (tRNA)","imageUrl":"/diagrams/textbook/botany/biomol-trna-cloverleaf.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Biomolecules): Adapter RNA molecule showing the 3-CCA amino acid acceptor stem, D arm, TpsiC arm, and 3-base anticodon loop."},
    {"lesson_id":"fb31efc4-9530-47a6-9e9b-f7de92d1db03","sec_idx":0,"title":"Morphological Types of Lichens: Crustose, Foliose and Fruticose","imageUrl":"/diagrams/textbook/botany/biodiv-lichen-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Lichens): Symbiotic mycobiont-phycobiont associations showing crustose, foliose, and fruticose thalli."},
    {"lesson_id":"fb31efc4-9530-47a6-9e9b-f7de92d1db03","sec_idx":1,"title":"Scalariform Conjugation in Spirogyra","imageUrl":"/diagrams/textbook/botany/biodiv-spirogyra-conjugation.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Algae): Ladder-like sexual reproduction between opposite filaments forming thick-walled diploid zygospores."},
    {"lesson_id":"c4a2999a-961f-49c5-a3f3-421c76edaf64","sec_idx":0,"title":"Male Cone Morphology and L.S. of Pinus","imageUrl":"/diagrams/textbook/botany/biodiv-pinus-cones.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Gymnosperms): Cluster of male cones and longitudinal section showing microsporophylls with winged pollen grains."},
    {"lesson_id":"07941fdb-bb7b-4a99-af8a-7a79de001351","sec_idx":1,"title":"Types of Ovular Placentation in Angiosperm Ovaries","imageUrl":"/diagrams/textbook/botany/biodiv-placentation-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 2 Angiosperms): Comparison of axile, marginal, parietal, free central, and basal placentation."},
    {"lesson_id":"21b62c0e-679f-49bb-935a-82eeaffa8468","sec_idx":1,"title":"Global Carbon Cycle in Terrestrial Ecosystems","imageUrl":"/diagrams/textbook/botany/ecology-carbon-cycle.webp","caption":"NEB Class 11 Biology (CDC, Unit 4 Ecology): Cyclical carbon exchange across photosynthesis, respiration, decomposition, and fossil fuel combustion."},
    {"lesson_id":"21b62c0e-679f-49bb-935a-82eeaffa8468","sec_idx":1,"title":"Ecosystem Nitrogen Cycle and Microbial Transformations","imageUrl":"/diagrams/textbook/botany/ecology-nitrogen-cycle.webp","caption":"NEB Class 11 Biology (CDC, Unit 4 Ecology): Atmospheric N2 fixation to ammonia, nitrification to nitrite/nitrate, and denitrification."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":3,"title":"Fluid Mosaic Model of Plasma Membrane (Singer & Nicolson)","imageUrl":"/diagrams/textbook/botany/cell-fluid-mosaic-membrane.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Amphipathic phospholipid bilayer studded with integral, peripheral, glycoprotein, and glycolipid elements."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":3,"title":"Ultrastructure of a Mitochondrion","imageUrl":"/diagrams/textbook/botany/cell-mitochondrion-ultrastructure.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Semi-autonomous double-membrane organelle with cristae ATP synthase, 70S ribosomes, and mtDNA."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":3,"title":"Ultrastructure of a Chloroplast","imageUrl":"/diagrams/textbook/botany/cell-chloroplast-ultrastructure.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Double-membrane plastid showing thylakoid grana, stroma lamellae, 70S ribosomes, and starch grains."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":3,"title":"Ultrastructure of Rough & Smooth Endoplasmic Reticulum","imageUrl":"/diagrams/textbook/botany/cell-endoplasmic-reticulum.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Ribosome-studded RER cisternae and tubular SER continuous with the outer nuclear envelope."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":3,"title":"Ultrastructure of Golgi Complex (Dictyosome)","imageUrl":"/diagrams/textbook/botany/cell-golgi-complex.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Polarized cisternae with cis (forming) and trans (maturing) faces packaging secretory vesicles."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":4,"title":"Classification of Chromosomes by Centromere Position","imageUrl":"/diagrams/textbook/botany/cell-chromosome-centromere-types.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Biology): Telocentric, acrocentric, submetacentric, and metacentric chromosomes."},
    {"lesson_id":"4ded6a5b-bbda-4f34-8778-d7bf1e871cf5","sec_idx":4,"title":"Eukaryotic Cell Cycle (G0, G1, S, G2 and M Phases)","imageUrl":"/diagrams/textbook/botany/cell-division-cycle.webp","caption":"NEB Class 11 Biology (CDC, Ch. 1 Cell Division): Interphase (G1, S DNA replication, G2) followed by M-phase mitosis and cytokinesis."},
    {"lesson_id":"ea922d36-546a-445f-b039-6a318abe9e1a","sec_idx":0,"title":"Mendel''s Seven Contrasting Traits in Pisum sativum","imageUrl":"/diagrams/textbook/botany/genetics-mendel-seven-traits.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Seven contrasting dominant vs recessive traits across pea seed, pod, flower, and stem height."},
    {"lesson_id":"ea922d36-546a-445f-b039-6a318abe9e1a","sec_idx":0,"title":"Incomplete Dominance in Mirabilis jalapa (1:2:1 Ratio)","imageUrl":"/diagrams/textbook/botany/genetics-incomplete-dominance.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Red (RR) x White (rr) yields Pink (Rr) F1 hybrids and a 1:2:1 F2 phenotypic and genotypic ratio."},
    {"lesson_id":"ea922d36-546a-445f-b039-6a318abe9e1a","sec_idx":0,"title":"Meiotic Crossing Over and Recombination","imageUrl":"/diagrams/textbook/botany/genetics-crossing-over.webp","caption":"NEB Class 12 Biology (CDC, Unit 3 Genetics): Non-sister chromatid segment exchange during pachytene producing recombinant chromosomes."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Classification of Plant Meristems by Position","imageUrl":"/diagrams/textbook/botany/anatomy-meristem-position.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Apical, intercalary, and lateral meristem zones."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Conjoint Collateral and Bicollateral Vascular Bundles","imageUrl":"/diagrams/textbook/botany/anatomy-vascular-bundles.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Closed collateral, open collateral, and bicollateral open vascular bundles."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Internal Anatomy of Dicot Root (T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-root-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Root hairs, cortex, Casparian-strip endodermis, pericycle, and radial exarch xylem."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Internal Anatomy of Dicot Stem (Sunflower T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-stem-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Collenchymatous hypodermis, bundle caps, ring of open endarch vascular bundles, and pith."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Internal Anatomy of Monocot Stem (Maize T.S.)","imageUrl":"/diagrams/textbook/botany/anatomy-monocot-stem-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Sclerenchymatous hypodermis, scattered closed bundles, Y-shaped xylem, and water cavity."},
    {"lesson_id":"6f4d0fc2-f772-45ac-bb6d-267c5ea93dbd","sec_idx":1,"title":"Internal Anatomy of Dorsiventral Dicot Leaf","imageUrl":"/diagrams/textbook/botany/anatomy-dicot-leaf-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Plant Anatomy): Upper palisade parenchyma, adaxial xylem, spongy mesophyll, and lower stomata."},
    {"lesson_id":"89baf2cb-1885-4788-ace3-843d7418dc51","sec_idx":1,"title":"Plasmolysis in Hypertonic vs Deplasmolysis in Hypotonic Solution","imageUrl":"/diagrams/textbook/botany/physiology-plasmolysis-deplasmolysis.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Exosmosis shrinking protoplast vs endosmosis restoring turgidity."},
    {"lesson_id":"1094dca5-6e0f-40ba-8c52-f2bdadeb32da","sec_idx":1,"title":"Kranz Leaf Anatomy in C4 Plants","imageUrl":"/diagrams/textbook/botany/physiology-c4-kranz-anatomy.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Concentric bundle-sheath wreath (RuBisCO) encircled by mesophyll cells (PEPCase)."},
    {"lesson_id":"0984ae96-42ea-437a-ae6b-20f7b68b90e5","sec_idx":1,"title":"Mitochondrial Tricarboxylic Acid (Krebs) Cycle","imageUrl":"/diagrams/textbook/botany/physiology-krebs-cycle.webp","caption":"NEB Class 12 Biology (CDC, Unit 2 Plant Physiology): Complete matrix oxidation pathway from Acetyl-CoA to CO2, NADH, FADH2, and GTP/ATP."},
    {"lesson_id":"cac5a650-944d-4519-bfa1-41c6e10a772a","sec_idx":0,"title":"Vegetative Propagation by Crown and Wedge Grafting","imageUrl":"/diagrams/textbook/botany/applied-micropropagation.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Applied Botany): Vascular cambium union between rooted stock and scion shoot."},
    {"lesson_id":"e6d43529-6484-4cb5-ba98-4f39760459b1","sec_idx":1,"title":"Anatropous Ovule and 7-Celled, 8-Nucleate Embryo Sac","imageUrl":"/diagrams/textbook/botany/dev-embryo-sac-structure.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Developmental Botany): Chalazal antipodals, polar nuclei, and micropylar egg apparatus."},
    {"lesson_id":"e6d43529-6484-4cb5-ba98-4f39760459b1","sec_idx":1,"title":"Embryogenesis: Dicot Embryo vs Monocot Grass Scutellum","imageUrl":"/diagrams/textbook/botany/dev-monocot-dicot-embryo.webp","caption":"NEB Class 12 Biology (CDC, Unit 1 Developmental Botany): Dicot heart/torpedo stages vs monocot scutellum, coleoptile, and coleorhiza."},
    {"lesson_id":"620c2d67-4760-45e9-a88f-c4276cffc270","sec_idx":1,"title":"Miller-Urey Spark-Discharge Experiment (Chemical Evolution)","imageUrl":"/diagrams/textbook/zoology/evo-miller-urey-apparatus.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): CH4:NH3:H2 reducing apparatus producing amino acids without free oxygen."},
    {"lesson_id":"620c2d67-4760-45e9-a88f-c4276cffc270","sec_idx":1,"title":"Homologous Forelimbs Across Vertebrates (Divergent Evolution)","imageUrl":"/diagrams/textbook/zoology/evo-homologous-organs.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Shared pentadactyl skeletal pattern across human, cat, horse, bat, and dolphin."},
    {"lesson_id":"620c2d67-4760-45e9-a88f-c4276cffc270","sec_idx":1,"title":"Missing & Living Connecting Links: Archaeopteryx, Euglena, Lungfish","imageUrl":"/diagrams/textbook/zoology/evo-archaeopteryx-connecting-links.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Transitional forms linking reptiles-birds, plants-animals, and fishes-amphibians."},
    {"lesson_id":"620c2d67-4760-45e9-a88f-c4276cffc270","sec_idx":2,"title":"Human Evolution Timeline and Cranial Capacity Progression","imageUrl":"/diagrams/textbook/zoology/evo-human-cranial-timeline.webp","caption":"NEB Class 12 Biology (CDC, Unit 7 Evolution): Progression from Dryopithecus and Australopithecus through Homo habilis, H. erectus, Neanderthal, and Homo sapiens."},
    {"lesson_id":"a8ed85b2-812b-4fdf-b068-c20f70aad5d0","sec_idx":1,"title":"Structure of Paramecium caudatum","imageUrl":"/diagrams/textbook/zoology/div-paramecium-caudatum.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Protozoa): Nuclear dimorphism, contractile vacuoles with radial canals, trichocysts, and cytopyge."},
    {"lesson_id":"a8ed85b2-812b-4fdf-b068-c20f70aad5d0","sec_idx":1,"title":"Body Cavity Organization: Acoelomate, Pseudocoelomate and Eucoelomate","imageUrl":"/diagrams/textbook/zoology/div-coelom-types.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Animal Kingdom): Structural comparison across Platyhelminthes, Aschelminthes, and true coelomates."},
    {"lesson_id":"a8ed85b2-812b-4fdf-b068-c20f70aad5d0","sec_idx":1,"title":"Fundamental Diagnostic Features of Phylum Chordata","imageUrl":"/diagrams/textbook/zoology/div-chordate-body-plan.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Chordata): Dorsal hollow nerve cord, solid notochord, pharyngeal gill slits, and post-anal tail."},
    {"lesson_id":"2ec2a574-3792-4046-a1aa-625555d62e42","sec_idx":1,"title":"Microscopic T.S. of Compact Mammalian Bone","imageUrl":"/diagrams/textbook/zoology/tissue-mammalian-bone-ts.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Animal Tissues): Periosteum, concentric lamellae, osteocytes inside lacunae, canaliculi, and marrow."},
    {"lesson_id":"94e2bc7e-69d1-4d08-9abf-3e1af4ee8737","sec_idx":1,"title":"Septal Nephridium of Earthworm (Pheretima posthuma)","imageUrl":"/diagrams/textbook/zoology/animals-earthworm-septal-nephridium.webp","caption":"NEB Class 11 Biology (CDC, Unit 8 Earthworm): Ciliated nephrostome, twisted excretory loops, and enteronephric terminal duct."},
    {"lesson_id":"f3fedb67-3a42-4757-90e2-415672fe4e2b","sec_idx":0,"title":"Myelinated Neuron Morphology and Action Potential Graph","imageUrl":"/diagrams/textbook/zoology/physio-neuron-structure.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Nervous System): Myelinated conduction nodes and -70 mV to +40 mV action potential waveform."},
    {"lesson_id":"52b720c4-b733-4392-81eb-dbb0696cac18","sec_idx":0,"title":"Hypothalamus and Human Pituitary Gland","imageUrl":"/diagrams/textbook/zoology/physio-pituitary-gland.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Endocrinology): Adenohypophysis (pars distalis) and neurohypophysis storing hypothalamic ADH and oxytocin."},
    {"lesson_id":"9cd9e260-fce1-482f-83ad-6f5b3cb9c029","sec_idx":0,"title":"Histological T.S. of Human Testis and Seminiferous Tubule","imageUrl":"/diagrams/textbook/zoology/physio-human-testis-ts.webp","caption":"NEB Class 12 Biology (CDC, Unit 9 Reproduction): Sertoli nurse cells, spermatogenic germ layers, and interstitial testosterone-producing Leydig cells."}
  ]'::jsonb;

  v_item JSONB;
  v_block JSONB;
  v_sec_blocks JSONB;
  v_les_blocks JSONB;
  v_sec_idx INT;
BEGIN
  -- 1. Append to public.smart_note_sections
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_sec_map)
  LOOP
    v_block := jsonb_build_object(
      'type', 'diagram',
      'title', v_item->>'title',
      'imageUrl', v_item->>'imageUrl',
      'caption', v_item->>'caption'
    );

    SELECT COALESCE(content_blocks, '[]'::jsonb)
    INTO v_sec_blocks
    FROM public.smart_note_sections
    WHERE id = (v_item->>'section_id')::uuid;

    IF v_sec_blocks IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(v_sec_blocks) elem
      WHERE elem->>'imageUrl' = v_item->>'imageUrl'
    ) THEN
      UPDATE public.smart_note_sections
      SET content_blocks = v_sec_blocks || jsonb_build_array(v_block),
          updated_at = NOW()
      WHERE id = (v_item->>'section_id')::uuid;
    END IF;
  END LOOP;

  -- 2. Append to public.lessons.structured_content->'sections'
  FOR v_item IN SELECT * FROM jsonb_array_elements(v_les_map)
  LOOP
    v_sec_idx := (v_item->>'sec_idx')::int;
    v_block := jsonb_build_object(
      'type', 'diagram',
      'title', v_item->>'title',
      'imageUrl', v_item->>'imageUrl',
      'caption', v_item->>'caption'
    );

    SELECT COALESCE(structured_content->'sections'->v_sec_idx->'content_blocks', '[]'::jsonb)
    INTO v_les_blocks
    FROM public.lessons
    WHERE id = (v_item->>'lesson_id')::uuid;

    IF v_les_blocks IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM jsonb_array_elements(v_les_blocks) elem
      WHERE elem->>'imageUrl' = v_item->>'imageUrl'
    ) THEN
      UPDATE public.lessons
      SET structured_content = jsonb_set(
            structured_content,
            ARRAY['sections', v_sec_idx::text, 'content_blocks'],
            v_les_blocks || jsonb_build_array(v_block)
          ),
          updated_at = NOW()
      WHERE id = (v_item->>'lesson_id')::uuid;
    END IF;
  END LOOP;
END $$;
