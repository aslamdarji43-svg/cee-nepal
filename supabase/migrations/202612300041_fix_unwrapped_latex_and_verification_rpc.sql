-- Reversible migration:
-- 1) Wrap raw nuclear/sub-superscript LaTeX tokens in $...$ across verified questions/options/solutions
-- 2) Reconcile get_public_content_verification_stats() PYQ vs Original counts (1,857 PYQs + 31 Original = 1,888)
-- 3) Add centralized get_platform_curriculum_counts() RPC separating CEE vs platform-wide metrics

UPDATE public.questions
SET question_text = 'In a radioactive disintegration, if the mother nucleus $^{A}_{Z}\text{X}$ undergoes $\beta^+$ decay, then the daughter nucleus will be:'
WHERE id = 'c3e00000-0000-4000-8000-202400000042';

UPDATE public.question_options
SET option_text = '$^{A}_{Z+1}\text{Y}$'
WHERE id = 'bdf66cc5-1417-40f7-ad69-95b00442f135';

UPDATE public.question_options
SET option_text = '$^{A}_{Z-1}\text{Y}$'
WHERE id = 'cada2f85-cc6b-4863-97a7-f23e7c069a87';

UPDATE public.question_options
SET option_text = '$^{A-1}_{Z}\text{Y}$'
WHERE id = '9b194cf2-2407-4ade-a882-bbe8e79c1132';

UPDATE public.question_options
SET option_text = '$^{A}_{Z}\text{Y}-1$'
WHERE id = 'f63f14fb-09a8-497f-82dd-13d9ed0a77a8';

UPDATE public.question_solutions
SET explanation = 'During $\beta^+$ decay, a proton converts into a neutron and emits a positron, so atomic number $Z$ decreases by $1$ while mass number $A$ remains unchanged, forming $^{A}_{Z-1}\text{Y}$. [Note: AI-assisted study key — not an official MEC answer key. Please report any discrepancy via Feedback.]'
WHERE question_id = 'c3e00000-0000-4000-8000-202400000042';

UPDATE public.question_solutions
SET explanation = 'For a zero-order reaction $[A] = a - kt$ (note ''R'' in the stem represents rate constant $k$); at half-life $t_{1/2}$, $[A] = a/2$, giving $t_{1/2} = a/(2k)$. [Note: AI-assisted study key — not an official IOM answer key. Please report any discrepancy via Feedback.]'
WHERE question_id = 'c3e00000-0000-4000-8000-201400000014';

UPDATE public.question_solutions
SET explanation = 'In series, current $I$ is identical through both resistors, so heat produced $H = I^2Rt$ is proportional to resistance, giving $H_{2R} : H_R = 2 : 1$. [Note: AI-assisted study key — not an official MEC answer key. Please report any discrepancy via Feedback.]'
WHERE question_id = 'c3e00000-0000-4000-8000-202200000050';

UPDATE public.question_solutions
SET explanation = 'By Graham''s law, $r_{\ce{CH4}}/r_X = \sqrt{M_X/M_{\ce{CH4}}}$, so $2 = \sqrt{M_X/16}$ gives $M_X = 4 \times 16 = 64$. [Note: AI-assisted study key — not an official MEC answer key. Please report any discrepancy via Feedback.]'
WHERE question_id = 'c3e00000-0000-4000-8000-202200000163';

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
STABLE
SECURITY DEFINER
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
        and (
          q.question_style = 'pyq'
          or q.source_year is not null
          or q.source ~* '^(CEE|MECEE|IOM|PAHS|BPKIHS|KU|MOE)'
        )
    ) as verified_pyqs,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl'
        and q.is_published = true
        and q.is_verified = true
        and q.is_archived = false
        and not (
          q.question_style = 'pyq'
          or q.source_year is not null
          or q.source ~* '^(CEE|MECEE|IOM|PAHS|BPKIHS|KU|MOE)'
        )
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

CREATE OR REPLACE FUNCTION public.get_platform_curriculum_counts()
RETURNS TABLE(
  cee_chapters bigint,
  cee_topics bigint,
  cee_micro_concepts bigint,
  cee_lessons bigint,
  platform_lessons bigint,
  published_smart_notes bigint,
  cee_verified_mcqs bigint,
  cee_verified_pyqs bigint,
  cee_original_mcqs bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  select
    (
      select count(*)
      from public.chapters c
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where p.slug = 'cee-mecee-bl' and c.is_published = true
    ) as cee_chapters,
    (
      select count(*)
      from public.topics t
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where p.slug = 'cee-mecee-bl' and t.is_published = true
    ) as cee_topics,
    (
      select count(*)
      from public.syllabus_micro_nodes n
      join public.pathways p on p.id = n.pathway_id
      where p.slug = 'cee-mecee-bl' and n.node_level = 'micro_concept' and n.is_published = true
    ) as cee_micro_concepts,
    (
      select count(*)
      from public.lessons l
      join public.topics t on t.id = l.topic_id
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where p.slug = 'cee-mecee-bl' and l.is_published = true
    ) as cee_lessons,
    (select count(*) from public.lessons where is_published = true) as platform_lessons,
    (select count(*) from public.chapter_smart_notes where is_published = true) as published_smart_notes,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl' and q.is_published = true and q.is_verified = true and q.is_archived = false
    ) as cee_verified_mcqs,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl' and q.is_published = true and q.is_verified = true and q.is_archived = false
        and (q.question_style = 'pyq' or q.source_year is not null or q.source ~* '^(CEE|MECEE|IOM|PAHS|BPKIHS|KU|MOE)')
    ) as cee_verified_pyqs,
    (
      select count(*)
      from public.questions q
      join public.pathways p on p.id = q.pathway_id
      where p.slug = 'cee-mecee-bl' and q.is_published = true and q.is_verified = true and q.is_archived = false
        and not (q.question_style = 'pyq' or q.source_year is not null or q.source ~* '^(CEE|MECEE|IOM|PAHS|BPKIHS|KU|MOE)')
    ) as cee_original_mcqs;
$function$;

GRANT EXECUTE ON FUNCTION public.get_platform_curriculum_counts() TO anon, authenticated;
