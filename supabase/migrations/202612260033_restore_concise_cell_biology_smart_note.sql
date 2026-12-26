-- Restore concise 1-page Cell Biology Smart Note (according to MEC Smart Notes Template)
-- while keeping the complete 8-section lesson intact in lessons.structured_content.

INSERT INTO public.chapter_smart_notes (
    chapter_id, pathway_id, subject_id, mec_section, title, summary_intro,
    learning_objectives, importance_note, estimated_reading_minutes,
    one_page_revision, is_official_mec_aligned, review_status, coverage_status, is_published
  ) VALUES (
    '01fc2b68-d1fa-4078-adca-d947cc931640',
    '0df14df4-fea5-43f1-acde-0c32f2cde103',
    '67317faa-498c-49f0-951f-320c2d362e59',
    'botany',
    $title$Cell Biology — Prokaryote/Eukaryote, Organelles & Mitosis/Meiosis$title$,
    $intro$5 MEC Questions: cell theory, Fluid Mosaic membrane, ER-Golgi endomembrane system, Mitochondria/Chloroplasts endosymbiosis, 70S vs 80S ribosomes, chromosomes, cilia/flagella (9+2), and Mitosis vs Meiosis.$intro$,
    $objs$["Identify structure & marker functions of every eukaryotic organelle with single/double/no-membrane counts.","Compare Mitosis (equational) vs Meiosis I & II (reductional crossing over at pachytene)."]$objs$::jsonb,
    $imp$5 out of 40 Botany questions; organelle membranes and prophase-I sub-stages are heavily tested.$imp$,
    14,
    $rev${"summaryBullets":["**Double membrane:** Nucleus, Mitochondria, Plastids. **Single membrane:** ER, Golgi, Lysosome, Vacuole, Peroxisome. **Membraneless:** Ribosome, Centrosome, Nucleolus.","9+2 microtubule axoneme in eukaryotic cilia/flagella; **9+0** arrangement in centriole/basal body.","S-phase duplicates DNA ($2C\\to4C$) & centrioles without changing chromosome number ($2n$).","Meiosis I **Pachytene** hosts crossing over (recombinase); **Diplotene** forms chiasmata."],"mustKnowFormulas":[{"title":"Meiotic Division Yield","latex":"$$1\\text{ Meiocyte } (2n) \\xrightarrow{\\text{Meiosis I + II}} 4\\text{ Haploid Gametes } (n)$$","unit":"Gametogenesis"}],"mnemonics":[{"title":"Prophase I Sub-stages Order","hook":"L-Z-P-D-D (Lazy Zebra Pushed Down Door)","meaning":"Leptotene (condense) → Zygotene (synapsis) → Pachytene (crossing over) → Diplotene (chiasmata) → Diakinesis (terminalization)."}],"quickTable":{"title":"Eukaryotic Cell Organelles by Membrane Count & Marker Function","headers":["Organelle","Membrane Layers","Key Marker Function"],"rows":[["Mitochondria / Chloroplast","**Double** (circular DNA + 70S)","ATP oxidative phosphorylation / Photosynthesis"],["ER & Golgi Apparatus","**Single** (endomembrane)","Protein/lipid synthesis (ER); Glycosylation & Acrosome (Golgi)"],["Lysosome & Peroxisome","**Single**","Acid hydrolases pH ~4.5 / H₂O₂ catalase & photorespiration"],["Ribosome & Centriole","**Zero** (non-membranous)","Translation (80S/70S); $9+0$ microtubule spindle aster"]]}}$rev$::jsonb,
    true, 'published', 'published', true
  )
  ON CONFLICT (chapter_id) DO UPDATE SET
    title = EXCLUDED.title,
    summary_intro = EXCLUDED.summary_intro,
    learning_objectives = EXCLUDED.learning_objectives,
    importance_note = EXCLUDED.importance_note,
    estimated_reading_minutes = EXCLUDED.estimated_reading_minutes,
    one_page_revision = EXCLUDED.one_page_revision,
    is_official_mec_aligned = true,
    review_status = 'published',
    coverage_status = 'published',
    is_published = true,
    updated_at = NOW();

  DELETE FROM public.smart_note_sections WHERE chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';

  INSERT INTO public.smart_note_sections (
    chapter_note_id, chapter_id, section_type, title, subtitle, short_summary, estimated_minutes,
    display_order, is_official_mec, is_published, content_blocks
  )
  SELECT
    n.id,
    '01fc2b68-d1fa-4078-adca-d947cc931640'::uuid,
    v.section_type,
    v.title,
    v.subtitle,
    v.short_summary,
    v.estimated_minutes,
    v.display_order,
    v.is_official_mec,
    true,
    v.content_blocks
  FROM public.chapter_smart_notes n
  CROSS JOIN (VALUES
  (
    'overview',
    $t$Chapter Overview & Cell Biology Concept Map$t$,
    $sub$Linking Cell Membranes, Organelle Compartments, Chromosomes & Nuclear Division$sub$,
    $sum$Structural and functional plan separating prokaryotic cells, eukaryotic organelles, and mitotic/meiotic division.$sum$,
    3,
    1,
    false,
    true,
    $blk$[{"type":"flowchart","title":"Cell Structure to Cell Cycle Continuity","layout":"linear","nodes":[{"label":"Cell Theory & Fluid Mosaic","detail":"Phospholipid bilayer + intrinsic/peripheral proteins (Singer-Nicolson)"},{"label":"Endomembrane Coordination","detail":"Rough ER $\\to$ Golgi glycosylation $\\to$ Secretory vesicles / Lysosomes"},{"label":"Semiautonomous Energetics","detail":"Mitochondria & Plastids ($70\\text{S}$ + circular DNA)"},{"label":"G₁ → S → G₂ → M / Meiosis","detail":"DNA replicates in S ($2C\\to 4C$); Metaphase alignment; Anaphase segregation"}],"caption":"Note why Mitochondria, Chloroplasts, and Peroxisomes cooperate in C₃ plant photorespiration — though only ER/Golgi/Lysosome/Vacuole form the Endomembrane System!"},{"type":"bullet_card","title":"Fluid Mosaic Membrane & Centromere Chromosome Types","keyTerm":"Singer-Nicolson Model","bullets":["**Plasma Membrane:** Semi-permeable phospholipid bilayer with **quasifluid** lipid layer allowing lateral protein movement.","**Chromosome Shapes (Anaphase):** **Metacentric** (V-shape, central centromere), **Sub-metacentric** (L-shape), **Acrocentric** (J-shape), **Telocentric** (I-shape, terminal).","**Quiescent ($G_0$) Stage:** Metabolically active non-dividing cells (e.g., mature heart muscle/neurons) exit G₁ into $G_0$."],"highlightNote":"Mitochondrial cristae F₀–F₁ particles synthesize ATP via chemiosmotic proton gradient."}]$blk$::jsonb
  ),
  (
    'concept',
    $t$Cell Fundamentals$t$,
    $sub$Prokaryotic vs eukaryotic cells & cell theory$sub$,
    $sum$Schleiden-Schwann-Virchow cell theory and 70S vs 80S organization.$sum$,
    3,
    2,
    true,
    true,
    $blk$[{"type":"comparison_table","title":"Prokaryotic vs Eukaryotic Cells","headers":["Feature","Prokaryotic Cell","Eukaryotic Cell"],"rows":[["Nucleus & Histones","Nucleoid (naked DNA, no nuclear envelope)","True double-membrane nucleus + histones"],["Ribosomes","70S ($50\\text{S} + 30\\text{S}$)","80S ($60\\text{S} + 40\\text{S}$) cytoplasm; 70S in mito/chloro"],["Organelles","No membrane-bound organelles (mesosomes present)","Membrane-bound ER, Golgi, Mito, Plastids"]]}]$blk$::jsonb
  ),
  (
    'visual',
    $t$Cell Organelles$t$,
    $sub$Cell wall, fluid-mosaic membrane, mitochondria, chloroplast, ER, Golgi & nucleus$sub$,
    $sum$Interactive Mitochondria & Chloroplast diagrams + organelle enzyme markers.$sum$,
    6,
    3,
    true,
    true,
    $blk$[{"type":"diagram","title":"Mitochondrion Ultrastructure","diagramKey":"mitochondria_atp","caption":"Semiautonomous powerhouse containing circular DNA, 70S ribosomes, and cristae F₀–F₁ oxysomes."},{"type":"diagram","title":"Chloroplast Thylakoid & Stroma Organization","diagramKey":"chloroplast_photosynthesis","caption":"Light reactions occur on thylakoid grana membranes; Calvin carbon fixation occurs in the stroma."}]$blk$::jsonb
  ),
  (
    'visual',
    $t$Cell Division$t$,
    $sub$Cell cycle (G₁, S, G₂, M), amitosis, mitosis & meiosis I/II$sub$,
    $sum$Cell cycle checkpoints, metaphase plate, anaphase centromere splitting vs chiasmata separation.$sum$,
    5,
    4,
    true,
    true,
    $blk$[{"type":"comparison_table","title":"Mitosis vs Meiosis","headers":["Feature","Mitosis","Meiosis"],"rows":[["Ploidy Outcome","Equational ($2n \\to 2n$, 2 daughter cells)","Reductional ($2n \\to n$, 4 haploid cells)"],["Synapsis & Crossing Over","Absent","Present in Zygotene/Pachytene of Prophase I"],["Anaphase Separation","Sister chromatids split at centromere","Anaphase I separates homologous chromosomes (centromeres intact); Anaphase II splits chromatids"]]},{"type":"knowledge_check","id":"kc-cell-1","prompt":"Crossing over and genetic recombination occur during which sub-stage of Prophase I?","options":["Pachytene","Zygotene","Leptotene","Diakinesis"],"correctIndex":0,"explanation":"Homologous pairing (synapsis) happens in Zygotene, crossing over in Pachytene, and chiasmata become visible in Diplotene."},{"type":"knowledge_check","id":"kc-cell-2","prompt":"During which phase of the eukaryotic cell cycle does DNA replication occur (content doubles from $2C$ to $4C$ while chromosome number $2n$ stays constant)?","options":["S (Synthetic) phase","G₁ phase","G₂ phase","M phase"],"correctIndex":0,"explanation":"DNA doubles in S-phase ($2C \\to 4C$), while centromeres do not split until Anaphase so ploidy count remains $2n$."},{"type":"knowledge_check","id":"kc-cell-3","prompt":"Which organelle synthesizes glycolipids/glycoproteins, forms the sperm acrosome, and lays down cell plate vesicles in plants?","options":["Golgi apparatus","Peroxisome","Smooth ER only","Centrosome"],"correctIndex":0,"explanation":"The Golgi complex modifies, sorts, and packages proteins/lipids into secretory vesicles, acrosomes, and phragmoplast cell plates."}]$blk$::jsonb
  ),
  (
    'exam_facts',
    $t$Cell Biology — MEC Quick Facts$t$,
    $sub$Organelle functions$sub$,
    $sum$Organelle functions$sum$,
    3,
    5,
    false,
    true,
    $blk$[{"type":"exam_fact","category":"fact","title":"Key Organelle Roles","points":["**Golgi apparatus:** Glycosylation (glycoproteins/glycolipids), acrosome formation in sperm, middle lamella pectins in plants.","**Lysosomes** ('suicidal bags') operate at acidic $\\text{pH} \\approx 4.5-5$ driven by $\\text{H}^+$-ATPase proton pumps."]},{"type":"flashcard","id":"fc-cell-1","front":"Why are Mitochondria and Chloroplasts called semi-autonomous organelles?","back":"Both carry double membranes, **circular dsDNA**, **70S ribosomes**, and self-replicate via binary fission (endosymbiotic origin).","hint":"Yet most of their proteins still come encoded by nuclear DNA."},{"type":"flashcard","id":"fc-cell-2","front":"Contrast Anaphase I of Meiosis with Anaphase of Mitosis.","back":"Meiosis Anaphase I separates **homologous chromosomes** (centromeres stay intact, halves $2n\\to n$); Mitosis Anaphase splits centromeres separating **sister chromatids**.","hint":"Anaphase II behaves identically to Mitosis Anaphase."},{"type":"flashcard","id":"fc-cell-3","front":"What is the microtubule arrangement in a eukaryotic flagellum axoneme vs centriole?","back":"Flagellum/cilium axoneme = **$9 + 2$** (9 peripheral doublets + 2 central singlets); Centriole/basal body = **$9 + 0$** (9 triplets, 0 central)!","hint":"Remember '9 triplets, zero centre' for centriole."},{"type":"flashcard","id":"fc-cell-4","front":"Which plant structure prevents neighboring cell walls from separating and acts as cellular cement?","back":"**Middle Lamella** composed chiefly of **Calcium pectate** (also Mg pectate).","hint":"Softens during fruit ripening when pectinase breaks it down."}]$blk$::jsonb
  )
  ) AS v(section_type, title, subtitle, short_summary, estimated_minutes, display_order, is_official_mec, content_blocks)
  WHERE n.chapter_id = '01fc2b68-d1fa-4078-adca-d947cc931640';