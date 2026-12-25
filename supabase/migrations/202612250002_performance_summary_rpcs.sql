-- CEE Nepal: Performance Summary RPCs & Partial Index
-- Pre-aggregates chapter-level and micro-concept-level counts for /dashboard/notes
-- and /dashboard/syllabus to eliminate 1,865+ row PostgREST pagination on page loads.

CREATE INDEX IF NOT EXISTS questions_verified_chapter_summary_idx
  ON public.questions (pathway_id, chapter_id, micro_concept_id, question_style, source_year, cognitive_level)
  WHERE is_published = true AND is_archived = false AND is_verified = true;

CREATE OR REPLACE FUNCTION public.get_cee_chapter_summary_stats()
RETURNS TABLE (
  chapter_id uuid,
  mcq_count bigint,
  pyq_count bigint,
  numerical_count bigint,
  micro_concept_count bigint,
  covered_micro_concept_count bigint,
  total_sections_count bigint,
  visual_sections_count bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH caller AS (
    SELECT auth.uid() AS uid
  ),
  cee_chapters AS (
    SELECT c.id
    FROM public.chapters c
    JOIN public.subjects s ON s.id = c.subject_id
    JOIN public.pathways p ON p.id = s.pathway_id
    CROSS JOIN caller
    WHERE caller.uid IS NOT NULL
      AND p.slug = 'cee-mecee-bl'
      AND p.is_published = true
      AND s.is_published = true
      AND c.is_published = true
  ),
  q_agg AS (
    SELECT
      q.chapter_id,
      COUNT(*)::bigint AS mcq_count,
      COUNT(*) FILTER (WHERE q.question_style = 'pyq' OR q.source_year IS NOT NULL)::bigint AS pyq_count,
      COUNT(*) FILTER (WHERE q.cognitive_level = 'application' OR q.question_style = 'numerical')::bigint AS numerical_count,
      COUNT(DISTINCT q.micro_concept_id) FILTER (WHERE q.micro_concept_id IS NOT NULL)::bigint AS covered_mc_count
    FROM public.questions q
    JOIN cee_chapters cc ON cc.id = q.chapter_id
    WHERE q.is_published = true
      AND q.is_archived = false
      AND q.is_verified = true
    GROUP BY q.chapter_id
  ),
  mc_agg AS (
    SELECT
      m.chapter_id,
      COUNT(*)::bigint AS micro_concept_count
    FROM public.syllabus_micro_nodes m
    JOIN cee_chapters cc ON cc.id = m.chapter_id
    WHERE m.is_published = true
      AND m.node_level = 'micro_concept'
    GROUP BY m.chapter_id
  ),
  sec_agg AS (
    SELECT
      sns.chapter_id,
      COUNT(*)::bigint AS total_sections_count,
      COUNT(*) FILTER (WHERE sns.section_type IN ('visual', 'reasoning'))::bigint AS visual_sections_count
    FROM public.smart_note_sections sns
    JOIN cee_chapters cc ON cc.id = sns.chapter_id
    WHERE sns.is_published = true
    GROUP BY sns.chapter_id
  )
  SELECT
    cc.id AS chapter_id,
    COALESCE(q_agg.mcq_count, 0)::bigint AS mcq_count,
    COALESCE(q_agg.pyq_count, 0)::bigint AS pyq_count,
    COALESCE(q_agg.numerical_count, 0)::bigint AS numerical_count,
    COALESCE(mc_agg.micro_concept_count, 0)::bigint AS micro_concept_count,
    COALESCE(q_agg.covered_mc_count, 0)::bigint AS covered_micro_concept_count,
    COALESCE(sec_agg.total_sections_count, 0)::bigint AS total_sections_count,
    COALESCE(sec_agg.visual_sections_count, 0)::bigint AS visual_sections_count
  FROM cee_chapters cc
  LEFT JOIN q_agg ON q_agg.chapter_id = cc.id
  LEFT JOIN mc_agg ON mc_agg.chapter_id = cc.id
  LEFT JOIN sec_agg ON sec_agg.chapter_id = cc.id;
$$;

REVOKE ALL ON FUNCTION public.get_cee_chapter_summary_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_cee_chapter_summary_stats() TO authenticated;

CREATE OR REPLACE FUNCTION public.get_cee_micro_concept_question_counts()
RETURNS TABLE (
  chapter_id uuid,
  micro_concept_id uuid,
  total_questions bigint,
  approved_eligible_questions bigint,
  pyq_questions bigint,
  numerical_questions bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT
    q.chapter_id,
    q.micro_concept_id,
    COUNT(*)::bigint AS total_questions,
    COUNT(*) FILTER (WHERE q.is_official_mec_eligible)::bigint AS approved_eligible_questions,
    COUNT(*) FILTER (
      WHERE q.question_style = 'pyq'
         OR COALESCE(q.source, '') ~* '(cee|iom|pahs|bpkhis|pyq)'
    )::bigint AS pyq_questions,
    COUNT(*) FILTER (WHERE q.question_style = 'numerical')::bigint AS numerical_questions
  FROM public.questions q
  JOIN public.pathways p ON p.id = q.pathway_id
  WHERE auth.uid() IS NOT NULL
    AND p.slug = 'cee-mecee-bl'
    AND p.is_published = true
    AND q.is_published = true
    AND q.is_archived = false
    AND q.is_verified = true
  GROUP BY q.chapter_id, q.micro_concept_id;
$$;

REVOKE ALL ON FUNCTION public.get_cee_micro_concept_question_counts() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_cee_micro_concept_question_counts() TO authenticated;
