-- Polish plain metadata titles/descriptions (remove raw $...$ outside MathText)
-- and remove Chemistry polymer_monomer_map diagram from Biology Biomolecules lesson.

UPDATE public.lessons
SET written_content = 'Complete MEC Zoology 1 lesson covering abiotic synthesis (CH₄, NH₃, H₂, H₂O), homologous vs analogous organs, evolutionary theories, Hardy–Weinberg (p+q=1), and primate-to-Homo sapiens evolution.'
WHERE slug = 'evolutionary-biology-origin-evidences-human';

UPDATE public.lessons
SET written_content = 'Complete MEC Zoology 5 lesson covering airway cartilages, diaphragm/intercostal breathing mechanics, spirometry formulas (VC = TV + IRV + ERV), O2/CO2 transport, and medullary chemoreceptors.'
WHERE slug = 'human-respiratory-system-and-gas-transport';

UPDATE public.lessons
SET written_content = 'Complete MEC Zoology 6 lesson covering innate interferons, IgG H₂L₂ structure, active vs passive vaccines, typhoid Widal test, TB, HIV/AIDS, oncogenes, and substance abuse disorders.'
WHERE slug = 'microbial-diseases-immunity-and-vaccines';

UPDATE public.lessons
SET written_content = 'Complete MEC Botany 5 genetics lesson aligned with NEB Class 12 Unit 3.2 & 3.3: dominance/segregation/independent assortment, epistasis ratios (9:7, 12:3:1), crossing over frequency (1% = 1 cM), and human sex-linked pedigrees.'
WHERE slug = 'mendelian-genetics-linkage-and-sex-linked-inheritance';

UPDATE public.lessons
SET
  title = 'Plant Water Relations: Water Potential (Ψw), Osmosis, Stomatal K⁺ Theory & Transpiration',
  description = 'Master water potential equation (Ψw = Ψs + Ψp), DPD/OP/TP mechanics, plasmolysis, Dixon–Joly Cohesion–Tension ascent of sap, K⁺-malate stomatal opening, Munch pressure-flow phloem translocation, and guttation.',
  written_content = 'Complete MEC Botany 7 plant physiology lesson aligned with NEB Class 12 Unit 2.1 & 2.2: pure water Ψw = 0, hypertonic plasmolysis, transpiration pull, ABA stress closure, and hydathodes.',
  structured_content = jsonb_set(
    structured_content,
    '{title}',
    '"Plant Water Relations: Water Potential (Ψw), Osmosis, Stomatal K⁺ Theory & Transpiration"'::jsonb
  )
WHERE slug = 'plant-water-relations-osmosis-and-transpiration';

UPDATE public.lessons
SET
  written_content = 'Complete MEC Botany 1 lesson covering carbohydrates, saturated vs unsaturated lipids, zwitterion amino acids, enzyme classes, Km, cofactors/coenzymes, and essential inorganic minerals.',
  structured_content = jsonb_set(
    structured_content,
    '{sections}',
    (
      SELECT jsonb_agg(
        CASE
          WHEN sec->>'id' = 'bio1-sec-2' THEN
            jsonb_set(
              sec,
              '{content_blocks}',
              COALESCE(
                (
                  SELECT jsonb_agg(blk)
                  FROM jsonb_array_elements(sec->'content_blocks') AS blk
                  WHERE COALESCE(blk->>'diagramKey', '') <> 'polymer_monomer_map'
                ),
                '[]'::jsonb
              )
            )
          ELSE sec
        END
      )
      FROM jsonb_array_elements(structured_content->'sections') AS sec
    )
  )
WHERE slug = 'biomolecules-carbohydrates-lipids-proteins-and-enzymes';
