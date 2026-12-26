-- Migration 202612260037: Audit accuracy, MCQ count consistency, and sample/PYQ source labels

-- 1. Clarify Meiosis I (Reductional 2n -> n) vs Meiosis II (Equational n -> n) and Pachytene crossing over
--    across the Cell Biology Smart Note and the Botany Cell Biology lesson.
UPDATE public.chapter_smart_notes AS n
SET
  one_page_revision = jsonb_set(
    n.one_page_revision,
    '{summaryBullets}',
    jsonb_build_array(
      '**Double membrane:** Nucleus, Mitochondria, Plastids. **Single membrane:** ER, Golgi, Lysosome, Vacuole, Peroxisome. **Membraneless:** Ribosome, Centrosome, Nucleolus.',
      '9+2 microtubule axoneme in eukaryotic cilia/flagella; **9+0** arrangement in centriole/basal body.',
      'S-phase duplicates DNA ($2C\to4C$) & centrioles without changing chromosome number ($2n$).',
      'Meiosis I = **Reductional division** ($2n\to n$, separates homologous chromosomes; **Pachytene** = crossing over, **Diplotene** = chiasmata); Meiosis II = **Equational division** ($n\to n$, splits sister chromatids).'
    ),
    true
  ),
  updated_at = timezone('utc', now())
FROM public.chapters AS c
WHERE n.chapter_id = c.id
  AND c.slug = 'botany-cell-biology';

UPDATE public.smart_note_sections
SET
  content_blocks = jsonb_set(
    content_blocks,
    '{0,rows,0,2}',
    to_jsonb('Meiosis I: Reductional ($2n \to n$, homologous pairing); Meiosis II: Equational ($n \to n$, 4 haploid cells)'::text),
    false
  ),
  updated_at = timezone('utc', now())
WHERE id = '5fa30933-229f-445f-949e-7a8f9326aebd';

UPDATE public.lessons
SET
  structured_content = (
    SELECT jsonb_set(
      structured_content,
      '{sections}',
      COALESCE(
        (
          SELECT jsonb_agg(
            CASE
              WHEN sec->>'id' = 'b07ed339-299b-4a0d-89a1-580b53eb26f1' THEN
                jsonb_set(
                  sec,
                  '{content_blocks,0,rows,2,2}',
                  to_jsonb('**Meiosis I = Reductional ($2n \to n$)** + **Meiosis II = Equational ($n \to n$)** -> 4 haploid cells'::text),
                  false
                )
              ELSE sec
            END
            ORDER BY ord
          )
          FROM jsonb_array_elements(structured_content->'sections') WITH ORDINALITY AS t(sec, ord)
        ),
        structured_content->'sections'
      ),
      false
    )
  ),
  updated_at = timezone('utc', now())
WHERE id = '4ded6a5b-bbda-4f34-8778-d7bf1e871cf5';

-- 2. Populate missing source metadata on original sample practice questions (8 rows)
UPDATE public.questions
SET
  source = 'Original Sample Practice',
  updated_at = timezone('utc', now())
WHERE id IN (
  '0ed6e1fe-a35d-4adc-a1f6-87292d5b32b8',
  '383ffc85-b39c-43ac-aa95-17460051e767',
  '6dc54dad-4b90-4d37-b471-ed2ff167e9f4',
  'a854ff5c-6f15-4867-8246-503a1dd6b6b7',
  '14eb0779-5ac2-4b99-8267-143149805374',
  '4424df13-2015-4351-bf4b-13863dc53a57',
  '389e4fa7-777f-4b6f-99b1-c81805c3fad0',
  'e9eefd50-a1a4-46be-8083-d9da7aba36df'
)
AND COALESCE(TRIM(source), '') = '';

-- 3. Unify CEE MCQ verification & subject counts so homepage, verification badge, and syllabus match (1,888 verified CEE MCQs)
CREATE OR REPLACE FUNCTION public.get_cee_public_subject_counts()
RETURNS TABLE(subject_id uuid, chapter_id uuid, mcq_count bigint)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  select
    q.subject_id,
    q.chapter_id,
    count(*)::bigint as mcq_count
  from public.questions q
  join public.pathways p on p.id = q.pathway_id
  where p.slug = 'cee-mecee-bl'
    and q.is_published = true
    and q.is_verified = true
    and q.is_archived = false
  group by q.subject_id, q.chapter_id;
$function$;

CREATE OR REPLACE FUNCTION public.get_public_content_verification_stats()
RETURNS TABLE(
  verified_mcqs bigint,
  verified_pyqs bigint,
  original_mcqs bigint,
  published_smart_notes bigint,
  published_lessons bigint,
  last_updated_at timestamp with time zone
)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  select
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl'
        and q.is_published = true
        and q.is_verified = true
        and q.is_archived = false
    ) as verified_mcqs,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl'
        and q.is_published = true
        and q.is_verified = true
        and q.is_archived = false
        and (q.question_style = 'pyq' or q.source_year is not null)
    ) as verified_pyqs,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl'
        and q.is_published = true
        and q.is_verified = true
        and q.is_archived = false
        and q.question_style <> 'pyq'
        and q.source_year is null
    ) as original_mcqs,
    (select count(*) from public.chapter_smart_notes where is_published = true) as published_smart_notes,
    (select count(*) from public.lessons where is_published = true) as published_lessons,
    greatest(
      coalesce((select max(updated_at) from public.chapter_smart_notes where is_published = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.smart_note_sections where is_published = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.questions where is_published = true and is_verified = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.lessons where is_published = true), '2026-01-01T00:00:00Z'::timestamptz)
    ) as last_updated_at;
$function$;

REVOKE ALL ON FUNCTION public.get_cee_public_subject_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_cee_public_subject_counts() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.get_public_content_verification_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_content_verification_stats() TO anon, authenticated;
