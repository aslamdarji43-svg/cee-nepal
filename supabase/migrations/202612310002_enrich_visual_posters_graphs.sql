-- Idempotently enrich Cell Biology ('4ded6a5b-bbda-4f34-8778-d7bf1e871cf5') and
-- Kinematics ('01fea94d-bd64-4f90-85b3-2f7d33a9e4a5') with interactive SVG posters
-- matching Priority 1-10 visual resources without overwriting existing blocks.

DO $migration$
DECLARE
  v_cell_diagram JSONB := $json${
    "type": "diagram",
    "title": "Mitosis vs Meiosis: Stage-by-Stage Visual Contrast",
    "diagramKey": "mitosis_vs_meiosis",
    "caption": "Left: Mitosis produces two genetically identical 2n clones via single equational division. Right: Meiosis I (reductional) includes Pachytene crossing over and yields two haploid n cells before Meiosis II forms four genetically distinct haploid gametes."
  }$json$::jsonb;

  v_motion_graph_diagram JSONB := $json${
    "type": "diagram",
    "title": "Motion Graphs Visual Guide: Slope (d-t) vs Shaded Area (v-t)",
    "diagramKey": "motion_graphs_poster",
    "caption": "Distance-time slope yields instantaneous speed while Velocity-time area yields net displacement. Upward parabolic curves on d-t represent constant positive acceleration (s = 1/2 at^2)."
  }$json$::jsonb;

  v_physics_cheat_diagram JSONB := $json${
    "type": "diagram",
    "title": "Physics Quick Visual Cheat Sheet: Mechanics, Pulleys, Waves & Optics",
    "diagramKey": "physics_mechanics_cheat_sheet",
    "caption": "High-yield schematic reference covering inclined plane components, Atwood pulley tension, wave wavelength/amplitude, Snell's refraction law, and series/parallel resistors."
  }$json$::jsonb;

  v_suvat_formula_1 JSONB := $json${
    "type": "formula_card",
    "title": "Second Equation of Motion (Uniform Acceleration)",
    "formulaLatex": "$$s = ut + \\frac{1}{2}at^2$$",
    "siUnit": "m",
    "dimensions": "$[L]$",
    "variables": [
      {"symbol": "u", "meaning": "Initial velocity along motion axis", "unit": "m/s"},
      {"symbol": "a", "meaning": "Constant acceleration (slope of v-t graph)", "unit": "m/s²"},
      {"symbol": "t", "meaning": "Elapsed time interval", "unit": "s"}
    ],
    "examTip": "Galileo's Law of Odd Numbers: starting from rest (u = 0), distances covered in equal successive time intervals stand in the ratio 1 : 3 : 5 : 7."
  }$json$::jsonb;

  v_avg_speed_formula JSONB := $json${
    "type": "formula_card",
    "title": "Harmonic-Mean Average Speed (Equal Distances)",
    "formulaLatex": "$$v_{\\text{avg}} = \\frac{2 v_1 v_2}{v_1 + v_2}$$",
    "siUnit": "m/s",
    "dimensions": "$[LT^{-1}]$",
    "variables": [
      {"symbol": "v₁", "meaning": "Constant speed on first half of distance", "unit": "m/s"},
      {"symbol": "v₂", "meaning": "Constant speed on second half of distance", "unit": "m/s"}
    ],
    "examTip": "Use harmonic mean for equal distances; use arithmetic mean (v₁ + v₂)/2 only when time intervals are equal."
  }$json$::jsonb;
BEGIN
  -- 1. Cell Biology: add mitosis_vs_meiosis diagram block inside Cell Division section if missing
  UPDATE public.lessons
  SET structured_content = jsonb_set(
    structured_content,
    '{sections}',
    (
      SELECT jsonb_agg(
        CASE
          WHEN sec->>'id' = 'b07ed339-299b-4a0d-89a1-580b53eb26f1' THEN
            jsonb_set(
              sec,
              '{content_blocks}',
              jsonb_build_array(v_cell_diagram) || COALESCE(sec->'content_blocks', '[]'::jsonb)
            )
          ELSE sec
        END
      )
      FROM jsonb_array_elements(structured_content->'sections') sec
    ),
    true
  ),
  updated_at = NOW()
  WHERE id = '4ded6a5b-bbda-4f34-8778-d7bf1e871cf5'
    AND structured_content::text NOT LIKE '%mitosis_vs_meiosis%';

  -- 2. Kinematics: add motion_graphs_poster & physics_mechanics_cheat_sheet diagrams to kin-sec-2,
  --    plus two core Mechanics formulas to kin-sec-1 if missing.
  UPDATE public.lessons
  SET structured_content = jsonb_set(
    structured_content,
    '{sections}',
    (
      SELECT jsonb_agg(
        CASE
          WHEN sec->>'id' = 'kin-sec-1' AND structured_content::text NOT LIKE '%Second Equation of Motion%' THEN
            jsonb_set(
              sec,
              '{content_blocks}',
              COALESCE(sec->'content_blocks', '[]'::jsonb) || jsonb_build_array(v_suvat_formula_1, v_avg_speed_formula)
            )
          WHEN sec->>'id' = 'kin-sec-2' AND structured_content::text NOT LIKE '%motion_graphs_poster%' THEN
            jsonb_set(
              sec,
              '{content_blocks}',
              COALESCE(sec->'content_blocks', '[]'::jsonb) || jsonb_build_array(v_motion_graph_diagram, v_physics_cheat_diagram)
            )
          ELSE sec
        END
      )
      FROM jsonb_array_elements(structured_content->'sections') sec
    ),
    true
  ),
  updated_at = NOW()
  WHERE id = '01fea94d-bd64-4f90-85b3-2f7d33a9e4a5'
    AND (
      structured_content::text NOT LIKE '%motion_graphs_poster%'
      OR structured_content::text NOT LIKE '%Second Equation of Motion%'
    );
END $migration$;
