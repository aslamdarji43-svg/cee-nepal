-- CEE Nepal - Milestone 8 Live QA Fix:
-- Eliminates infinite RLS recursion on public.lessons where the SELECT policy
-- called is_lesson_published(id), which queried public.lessons again as INVOKER.

drop policy if exists "Anyone can read published lessons" on public.lessons;
create policy "Anyone can read published lessons"
  on public.lessons
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.topics t
      join public.chapters c on c.id = t.chapter_id
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where t.id = lessons.topic_id
        and t.is_published = true
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    )
  );
