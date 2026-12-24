-- CEE Nepal - Official MEC Syllabus Hierarchy, Weightage Blueprint & Question Governance Migration
-- 1. Extend `chapters` with official MEC question weightage, section tag, and source tracking
-- 2. Add `syllabus_micro_nodes` table supporting Subject -> Chapter -> Topic -> Subtopic -> Concept -> Micro-concept
-- 3. Extend `questions` with `micro_concept_id`, `cognitive_level` (50:30:20 MEC spec),
--    `question_style`, `is_official_mec_eligible`, and `content_hash` for duplicate detection

alter table public.chapters
  add column if not exists mec_section text,
  add column if not exists mec_question_weight integer check (mec_question_weight is null or mec_question_weight >= 0),
  add column if not exists is_official_mec boolean not null default false,
  add column if not exists official_source_ref text not null default '';

create table if not exists public.syllabus_micro_nodes (
  id uuid primary key default gen_random_uuid(),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  topic_id uuid references public.topics (id) on delete set null,
  parent_id uuid references public.syllabus_micro_nodes (id) on delete cascade,
  node_level text not null
    check (node_level in ('topic', 'subtopic', 'concept', 'micro_concept')),
  slug text not null,
  title text not null check (char_length(trim(title)) >= 1 and char_length(title) <= 240),
  description text not null default '' check (char_length(description) <= 1000),
  is_official_mec boolean not null default true,
  needs_admin_review boolean not null default false,
  official_source_ref text not null default '',
  audit_note text not null default '' check (char_length(audit_note) <= 500),
  keywords text[] not null default '{}'::text[],
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (chapter_id, slug)
);

create index if not exists syllabus_micro_nodes_chapter_idx
  on public.syllabus_micro_nodes (chapter_id, node_level, display_order);
create index if not exists syllabus_micro_nodes_parent_idx
  on public.syllabus_micro_nodes (parent_id, display_order);
create index if not exists syllabus_micro_nodes_pathway_idx
  on public.syllabus_micro_nodes (pathway_id, is_published);

drop trigger if exists syllabus_micro_nodes_set_updated_at on public.syllabus_micro_nodes;
create trigger syllabus_micro_nodes_set_updated_at
  before update on public.syllabus_micro_nodes
  for each row
  execute function public.set_updated_at();

alter table public.syllabus_micro_nodes enable row level security;

drop policy if exists "Published syllabus micro nodes readable by all" on public.syllabus_micro_nodes;
create policy "Published syllabus micro nodes readable by all"
  on public.syllabus_micro_nodes for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage syllabus micro nodes" on public.syllabus_micro_nodes;
create policy "Admins manage syllabus micro nodes"
  on public.syllabus_micro_nodes for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.syllabus_micro_nodes to anon, authenticated;

alter table public.questions
  add column if not exists micro_concept_id uuid references public.syllabus_micro_nodes (id) on delete set null,
  add column if not exists cognitive_level text not null default 'understanding'
    check (cognitive_level in ('recall', 'understanding', 'application')),
  add column if not exists question_style text not null default 'conceptual'
    check (
      question_style in (
        'conceptual',
        'application',
        'numerical',
        'assertion_reason',
        'diagram',
        'pyq',
        'ai_practice'
      )
    ),
  add column if not exists is_official_mec_eligible boolean not null default true,
  add column if not exists content_hash text;

create index if not exists questions_micro_concept_idx
  on public.questions (micro_concept_id)
  where micro_concept_id is not null;

create index if not exists questions_mec_pool_idx
  on public.questions (pathway_id, chapter_id, is_published, is_verified, is_archived, is_official_mec_eligible);

create index if not exists questions_content_hash_idx
  on public.questions (pathway_id, content_hash)
  where content_hash is not null;

-- Stamp official MEC chapter weights onto the 32 CEE chapters (zero deletion of existing rows)
update public.chapters c
set
  mec_section = v.section_name,
  mec_question_weight = v.weight,
  is_official_mec = true,
  official_source_ref = 'MEC CEE Syllabus (2020, 3rd rev. Apr 28, 2026)'
from (
  values
    ('zoology-evolutionary-biology', 'Zoology', 3),
    ('zoology-animal-diversity', 'Zoology', 4),
    ('zoology-animal-tissues', 'Zoology', 4),
    ('zoology-selected-animals', 'Zoology', 6),
    ('zoology-human-physiology', 'Zoology', 15),
    ('zoology-microbial-diseases', 'Zoology', 4),
    ('zoology-medical-technology', 'Zoology', 2),
    ('zoology-biota-conservation', 'Zoology', 2),
    ('botany-basic-components', 'Botany', 2),
    ('botany-biodiversity', 'Botany', 9),
    ('botany-ecology-vegetation', 'Botany', 4),
    ('botany-cell-biology', 'Botany', 5),
    ('botany-genetics', 'Botany', 6),
    ('botany-plant-anatomy', 'Botany', 3),
    ('botany-plant-physiology', 'Botany', 6),
    ('botany-developmental-botany', 'Botany', 2),
    ('botany-applied-botany', 'Botany', 3),
    ('physical-chemistry', 'Chemistry', 17),
    ('inorganic-chemistry', 'Chemistry', 10),
    ('organic-chemistry', 'Chemistry', 17),
    ('applied-chemistry', 'Chemistry', 3),
    ('analytical-chemistry', 'Chemistry', 3),
    ('mechanics', 'Physics', 10),
    ('heat-and-thermodynamics', 'Physics', 7),
    ('waves-and-optics', 'Physics', 8),
    ('current-electricity-and-magnetism', 'Physics', 9),
    ('electrostatics-and-capacitors', 'Physics', 4),
    ('modern-physics', 'Physics', 12),
    ('mat-verbal-reasoning', 'Mental Agility Test (MAT)', 5),
    ('mat-numerical-reasoning', 'Mental Agility Test (MAT)', 5),
    ('mat-logical-sequencing', 'Mental Agility Test (MAT)', 5),
    ('mat-spatial-abstract-reasoning', 'Mental Agility Test (MAT)', 5)
) as v(ch_slug, section_name, weight)
where c.slug = v.ch_slug;

-- Flag sample chapters as non-official so out-of-syllabus questions never enter official 200-Q MEC mocks
update public.chapters
set is_official_mec = false, mec_question_weight = 0
where slug like 'sample-%';

-- Backfill `content_hash` and `question_style` for existing questions cleanly
update public.questions
set
  content_hash = md5(lower(regexp_replace(trim(question_text), '\s+', ' ', 'g'))),
  question_style = case
    when source ilike '%PYQ%' then 'pyq'
    when image_url is not null and trim(image_url) <> '' then 'diagram'
    else question_style
  end,
  is_official_mec_eligible = case
    when chapter_id in (select id from public.chapters where slug like 'sample-%') then false
    else true
  end
where content_hash is null;
