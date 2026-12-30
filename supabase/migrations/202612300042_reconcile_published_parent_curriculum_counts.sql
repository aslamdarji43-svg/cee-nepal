-- Require parent chapter, subject, and pathway to be published when counting CEE & platform topics/lessons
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
    (
      select count(*)
      from public.chapter_smart_notes csn
      join public.chapters c on c.id = csn.chapter_id
      where csn.is_published = true and c.is_published = true
    ) as published_smart_notes,
    (
      select count(*)
      from public.lessons l
      join public.topics t on t.id = l.topic_id
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where l.is_published = true
        and t.is_published = true
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    ) as published_lessons,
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
      where p.slug = 'cee-mecee-bl'
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    ) as cee_chapters,
    (
      select count(*)
      from public.topics t
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where p.slug = 'cee-mecee-bl'
        and t.is_published = true
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    ) as cee_topics,
    (
      select count(*)
      from public.syllabus_micro_nodes n
      join public.pathways p on p.id = n.pathway_id
      where p.slug = 'cee-mecee-bl'
        and n.node_level = 'micro_concept'
        and n.is_published = true
    ) as cee_micro_concepts,
    (
      select count(*)
      from public.lessons l
      join public.topics t on t.id = l.topic_id
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where p.slug = 'cee-mecee-bl'
        and l.is_published = true
        and t.is_published = true
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    ) as cee_lessons,
    (
      select count(*)
      from public.lessons l
      join public.topics t on t.id = l.topic_id
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where l.is_published = true
        and t.is_published = true
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    ) as platform_lessons,
    (
      select count(*)
      from public.chapter_smart_notes csn
      join public.chapters c on c.id = csn.chapter_id
      where csn.is_published = true and c.is_published = true
    ) as published_smart_notes,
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
