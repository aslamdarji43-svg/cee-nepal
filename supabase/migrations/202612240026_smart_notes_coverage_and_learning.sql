-- CEE Nepal — 7-Stage Syllabus Coverage Tracker + Smart Notes Highlighting, Weak Checks & Personal Notes
-- Non-destructive extension preserving all existing Smart Notes, micro-syllabus nodes, and student progress.

-- 1. Add 7-stage `coverage_status` tracker column to `chapter_smart_notes`
alter table public.chapter_smart_notes
  add column if not exists coverage_status text not null default 'content_drafted'
    check (
      coverage_status in (
        'not_started',
        'content_drafted',
        'diagram_completed',
        'explanation_reviewed',
        'mcqs_completed',
        'verified',
        'published'
      )
    );

update public.chapter_smart_notes
set coverage_status = case
  when is_published = true and review_status = 'published' then 'published'
  when review_status = 'reviewed' then 'explanation_reviewed'
  else 'content_drafted'
end
where coverage_status = 'content_drafted';

-- 2. Add 7-stage `coverage_status` column to every official `syllabus_micro_nodes` entry
alter table public.syllabus_micro_nodes
  add column if not exists coverage_status text not null default 'content_drafted'
    check (
      coverage_status in (
        'not_started',
        'content_drafted',
        'diagram_completed',
        'explanation_reviewed',
        'mcqs_completed',
        'verified',
        'published'
      )
    );

create index if not exists syllabus_micro_nodes_coverage_idx
  on public.syllabus_micro_nodes (pathway_id, chapter_id, coverage_status);

-- Honest backfill of node coverage status based on actual mapped published questions and published chapter visuals
update public.syllabus_micro_nodes n
set coverage_status = case
  when exists (
    select 1 from public.questions q
    where q.micro_concept_id = n.id
      and q.is_published = true
      and q.is_verified = true
      and q.is_archived = false
  ) and exists (
    select 1 from public.chapter_smart_notes csn
    where csn.chapter_id = n.chapter_id
      and csn.is_published = true
  ) then 'published'
  when exists (
    select 1 from public.chapter_smart_notes csn
    where csn.chapter_id = n.chapter_id
      and csn.is_published = true
  ) then 'explanation_reviewed'
  else 'not_started'
end;

-- 3. Extend `smart_note_progress` for student line highlights, weak concept check tracking & chapter study notes
alter table public.smart_note_progress
  add column if not exists highlighted_block_keys text[] not null default '{}'::text[],
  add column if not exists weak_check_ids text[] not null default '{}'::text[],
  add column if not exists chapter_personal_note text not null default '';

alter table public.smart_note_progress
  drop constraint if exists smart_note_progress_chapter_note_len;

alter table public.smart_note_progress
  add constraint smart_note_progress_chapter_note_len
  check (char_length(chapter_personal_note) <= 4000);
