-- Aggregate-only public MCQ counts per CEE subject & chapter (never exposes question text or answers)
create or replace function public.get_cee_public_subject_counts()
returns table (
  subject_id uuid,
  chapter_id uuid,
  mcq_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    q.subject_id,
    q.chapter_id,
    count(*)::bigint as mcq_count
  from public.questions q
  join public.pathways p on p.id = q.pathway_id
  where p.slug = 'cee-mecee-bl'
    and q.is_published = true
    and q.is_archived = false
  group by q.subject_id, q.chapter_id;
$$;

revoke all on function public.get_cee_public_subject_counts() from public;
grant execute on function public.get_cee_public_subject_counts() to anon, authenticated;
