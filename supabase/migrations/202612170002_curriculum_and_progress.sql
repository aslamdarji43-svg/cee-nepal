-- CEE Nepal - Milestone 3 Migration: Curriculum Hierarchy & Student Progress
-- Tables: pathways, program_levels, subjects, chapters, topics, student_topic_progress
-- Run this after 202612170001_initial_auth_profiles.sql.

-- 1. Pathways (Programs)
create table if not exists public.pathways (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  code text not null default 'PATHWAY',
  title text not null check (char_length(trim(title)) >= 2),
  short_title text not null check (char_length(trim(short_title)) >= 2),
  audience text not null default '',
  description text not null default '',
  has_levels boolean not null default false,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists pathways_published_order_idx
  on public.pathways (is_published, display_order);

drop trigger if exists pathways_set_updated_at on public.pathways;
create trigger pathways_set_updated_at
  before update on public.pathways
  for each row
  execute function public.set_updated_at();

-- 2. Program Levels / Classes (e.g., Class 11 & Class 12 for NEB PCB)
create table if not exists public.program_levels (
  id uuid primary key default gen_random_uuid(),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (pathway_id, slug)
);

create index if not exists program_levels_pathway_id_idx
  on public.program_levels (pathway_id, display_order);

drop trigger if exists program_levels_set_updated_at on public.program_levels;
create trigger program_levels_set_updated_at
  before update on public.program_levels
  for each row
  execute function public.set_updated_at();

-- 3. Subjects (linked to pathway and optionally to a class/level)
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  level_id uuid references public.program_levels (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create unique index if not exists subjects_pathway_no_level_slug_uidx
  on public.subjects (pathway_id, slug)
  where level_id is null;

create unique index if not exists subjects_pathway_level_slug_uidx
  on public.subjects (pathway_id, level_id, slug)
  where level_id is not null;

create index if not exists subjects_pathway_id_idx
  on public.subjects (pathway_id, display_order);

create index if not exists subjects_level_id_idx
  on public.subjects (level_id, display_order);

drop trigger if exists subjects_set_updated_at on public.subjects;
create trigger subjects_set_updated_at
  before update on public.subjects
  for each row
  execute function public.set_updated_at();

-- 4. Chapters
create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) >= 2),
  description text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (subject_id, slug)
);

create index if not exists chapters_subject_id_idx
  on public.chapters (subject_id, display_order);

drop trigger if exists chapters_set_updated_at on public.chapters;
create trigger chapters_set_updated_at
  before update on public.chapters
  for each row
  execute function public.set_updated_at();

-- 5. Topics (each topic has its own dedicated page)
create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  slug text not null check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  title text not null check (char_length(trim(title)) >= 2),
  summary text not null default '',
  content_preview text not null default '',
  estimated_minutes integer not null default 15 check (estimated_minutes > 0),
  has_lesson_resource boolean not null default true,
  display_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (chapter_id, slug)
);

create index if not exists topics_chapter_id_idx
  on public.topics (chapter_id, display_order);

drop trigger if exists topics_set_updated_at on public.topics;
create trigger topics_set_updated_at
  before update on public.topics
  for each row
  execute function public.set_updated_at();

-- 6. Student Learning Progress
create table if not exists public.student_topic_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  topic_id uuid not null references public.topics (id) on delete cascade,
  status text not null default 'in_progress'
    check (status in ('in_progress', 'completed')),
  last_viewed_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, topic_id)
);

create index if not exists student_progress_user_last_viewed_idx
  on public.student_topic_progress (user_id, last_viewed_at desc);

create index if not exists student_progress_user_pathway_idx
  on public.student_topic_progress (user_id, pathway_id, status);

create index if not exists student_progress_topic_id_idx
  on public.student_topic_progress (topic_id);

drop trigger if exists student_topic_progress_set_updated_at on public.student_topic_progress;
create trigger student_topic_progress_set_updated_at
  before update on public.student_topic_progress
  for each row
  execute function public.set_updated_at();

-- 7. Enable Row Level Security on all tables
alter table public.pathways enable row level security;
alter table public.program_levels enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.topics enable row level security;
alter table public.student_topic_progress enable row level security;

-- Pathways RLS
drop policy if exists "Anyone can read published pathways" on public.pathways;
create policy "Anyone can read published pathways"
  on public.pathways
  for select
  to anon, authenticated
  using (is_published = true);

drop policy if exists "Admins can read all pathways" on public.pathways;
create policy "Admins can read all pathways"
  on public.pathways
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert pathways" on public.pathways;
create policy "Admins can insert pathways"
  on public.pathways
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update pathways" on public.pathways;
create policy "Admins can update pathways"
  on public.pathways
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete pathways" on public.pathways;
create policy "Admins can delete pathways"
  on public.pathways
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Program Levels RLS
drop policy if exists "Anyone can read published levels" on public.program_levels;
create policy "Anyone can read published levels"
  on public.program_levels
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.pathways p
      where p.id = pathway_id and p.is_published = true
    )
  );

drop policy if exists "Admins can read all levels" on public.program_levels;
create policy "Admins can read all levels"
  on public.program_levels
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert levels" on public.program_levels;
create policy "Admins can insert levels"
  on public.program_levels
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update levels" on public.program_levels;
create policy "Admins can update levels"
  on public.program_levels
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete levels" on public.program_levels;
create policy "Admins can delete levels"
  on public.program_levels
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Subjects RLS
drop policy if exists "Anyone can read published subjects" on public.subjects;
create policy "Anyone can read published subjects"
  on public.subjects
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1 from public.pathways p
      where p.id = pathway_id and p.is_published = true
    )
    and (
      level_id is null
      or exists (
        select 1 from public.program_levels l
        where l.id = level_id and l.is_published = true
      )
    )
  );

drop policy if exists "Admins can read all subjects" on public.subjects;
create policy "Admins can read all subjects"
  on public.subjects
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert subjects" on public.subjects;
create policy "Admins can insert subjects"
  on public.subjects
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update subjects" on public.subjects;
create policy "Admins can update subjects"
  on public.subjects
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete subjects" on public.subjects;
create policy "Admins can delete subjects"
  on public.subjects
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Chapters RLS
drop policy if exists "Anyone can read published chapters" on public.chapters;
create policy "Anyone can read published chapters"
  on public.chapters
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.subjects s
      join public.pathways p on p.id = s.pathway_id
      where s.id = subject_id
        and s.is_published = true
        and p.is_published = true
    )
  );

drop policy if exists "Admins can read all chapters" on public.chapters;
create policy "Admins can read all chapters"
  on public.chapters
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert chapters" on public.chapters;
create policy "Admins can insert chapters"
  on public.chapters
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update chapters" on public.chapters;
create policy "Admins can update chapters"
  on public.chapters
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete chapters" on public.chapters;
create policy "Admins can delete chapters"
  on public.chapters
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Topics RLS
drop policy if exists "Anyone can read published topics" on public.topics;
create policy "Anyone can read published topics"
  on public.topics
  for select
  to anon, authenticated
  using (
    is_published = true
    and exists (
      select 1
      from public.chapters c
      join public.subjects s on s.id = c.subject_id
      join public.pathways p on p.id = s.pathway_id
      where c.id = chapter_id
        and c.is_published = true
        and s.is_published = true
        and p.is_published = true
    )
  );

drop policy if exists "Admins can read all topics" on public.topics;
create policy "Admins can read all topics"
  on public.topics
  for select
  to authenticated
  using ((select public.is_admin()));

drop policy if exists "Admins can insert topics" on public.topics;
create policy "Admins can insert topics"
  on public.topics
  for insert
  to authenticated
  with check ((select public.is_admin()));

drop policy if exists "Admins can update topics" on public.topics;
create policy "Admins can update topics"
  on public.topics
  for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

drop policy if exists "Admins can delete topics" on public.topics;
create policy "Admins can delete topics"
  on public.topics
  for delete
  to authenticated
  using ((select public.is_admin()));

-- Student Topic Progress RLS
drop policy if exists "Students can read own topic progress" on public.student_topic_progress;
create policy "Students can read own topic progress"
  on public.student_topic_progress
  for select
  to authenticated
  using ((select auth.uid()) = user_id or (select public.is_admin()));

drop policy if exists "Students can insert own topic progress" on public.student_topic_progress;
create policy "Students can insert own topic progress"
  on public.student_topic_progress
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can update own topic progress" on public.student_topic_progress;
create policy "Students can update own topic progress"
  on public.student_topic_progress
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students can delete own topic progress" on public.student_topic_progress;
create policy "Students can delete own topic progress"
  on public.student_topic_progress
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- 8. Seed Clearly Labelled Sample Curriculum (Idempotent)
--    NOTE: Official CEE, NEB, and PRC syllabus units should be added/verified by an admin.
insert into public.pathways (slug, code, title, short_title, audience, description, has_levels, display_order, is_published)
values
  (
    'cee-mecee-bl',
    'PATHWAY 01',
    'CEE / MECEE-BL',
    'CEE / MECEE-BL',
    'Bachelor-level medical entrance aspirants in Nepal',
    'Structured preparation pathway for students targeting the Common Entrance Examination (MBBS, BDS, BSc Nursing, and allied health programs) across Physics, Chemistry, Biology, and Mental Agility Test (MAT).',
    false,
    1,
    true
  ),
  (
    'neb-pcb',
    'PATHWAY 02',
    'NEB Class 11 & 12 PCB',
    'NEB 11 & 12 PCB',
    'Grade 11 & 12 Science (Biology group) students',
    'Organized into Class 11 and Class 12 levels covering Physics, Chemistry, and Biology board foundations with clear topic progression.',
    true,
    2,
    true
  ),
  (
    'prc',
    'PATHWAY 03',
    'PRC (Pre-Requisite Course)',
    'PRC Bridge Track',
    'Eligible diploma & PCL graduates preparing for entrance',
    'Independent bridge pathway for eligible diploma students. Subjects and chapters in PRC are configured separately from NEB and CEE.',
    false,
    3,
    true
  )
on conflict (slug) do nothing;

-- Seed Class 11 & Class 12 levels for NEB PCB
do $$
declare
  v_cee_id uuid;
  v_neb_id uuid;
  v_prc_id uuid;
  v_neb_11_id uuid;
  v_neb_12_id uuid;
  v_sub_id uuid;
  v_chap_id uuid;
begin
  select id into v_cee_id from public.pathways where slug = 'cee-mecee-bl';
  select id into v_neb_id from public.pathways where slug = 'neb-pcb';
  select id into v_prc_id from public.pathways where slug = 'prc';

  -- NEB Levels
  insert into public.program_levels (pathway_id, slug, title, description, display_order, is_published)
  values
    (v_neb_id, 'class-11', 'Class 11', 'Grade 11 Science (PCB) foundation subjects (sample structure).', 1, true),
    (v_neb_id, 'class-12', 'Class 12', 'Grade 12 Science (PCB) board & bridge subjects (sample structure).', 2, true)
  on conflict (pathway_id, slug) do nothing;

  select id into v_neb_11_id from public.program_levels where pathway_id = v_neb_id and slug = 'class-11';
  select id into v_neb_12_id from public.program_levels where pathway_id = v_neb_id and slug = 'class-12';

  -- CEE Subjects (only insert if pathway has no subjects yet)
  if v_cee_id is not null and not exists (select 1 from public.subjects where pathway_id = v_cee_id) then
    -- Physics
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_cee_id, null, 'physics', 'Physics', 'CEE Physics sample curriculum structure (placeholder until verified syllabus is published).', 1, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-mechanics-foundations', 'Sample Chapter: Mechanics Foundations', 'Sample placeholder chapter covering core motion and force concepts.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values
      (v_chap_id, 'sample-units-and-dimensions', 'Sample Topic: Units, Dimensions & Error Analysis', 'Sample placeholder outline for dimensional analysis and measurement precision.', 'Sample preview outline only. Full lesson notes and worked examples will be added in Milestone 4.', 20, 1, true),
      (v_chap_id, 'sample-kinematics-overview', 'Sample Topic: Motion in One & Two Dimensions', 'Sample placeholder outline covering displacement, velocity, and projectile fundamentals.', 'Sample preview outline only. Full lesson notes and worked examples will be added in Milestone 4.', 25, 2, true);

    -- Chemistry
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_cee_id, null, 'chemistry', 'Chemistry', 'CEE Chemistry sample curriculum structure (placeholder until verified syllabus is published).', 2, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-atomic-structure', 'Sample Chapter: Atomic Structure & Periodicity', 'Sample placeholder chapter covering atomic models and periodic trends.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values
      (v_chap_id, 'sample-quantum-numbers', 'Sample Topic: Orbitals & Quantum Numbers', 'Sample placeholder outline covering electronic configuration basics.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    -- Biology
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_cee_id, null, 'biology', 'Biology', 'CEE Biology (Botany & Zoology) sample curriculum structure.', 3, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-cell-biology', 'Sample Chapter: Cell Structure & Biomolecules', 'Sample placeholder chapter on eukaryotic cells and macromolecules.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values
      (v_chap_id, 'sample-cell-organelles', 'Sample Topic: Cell Organelles Overview', 'Sample placeholder outline reviewing membrane-bound organelles.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    -- Mental Agility Test (MAT)
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_cee_id, null, 'mat', 'Mental Agility Test (MAT)', 'CEE verbal, numerical, and logical reasoning sample structure.', 4, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-logical-reasoning', 'Sample Chapter: Logical & Numerical Reasoning', 'Sample placeholder chapter for pattern recognition and quantitative speed.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values
      (v_chap_id, 'sample-number-series', 'Sample Topic: Number & Letter Series', 'Sample placeholder outline for sequence reasoning techniques.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 15, 1, true);
  end if;

  -- NEB Class 11 & 12 Subjects (only insert if pathway has no subjects yet)
  if v_neb_id is not null and not exists (select 1 from public.subjects where pathway_id = v_neb_id) then
    -- Class 11 Physics, Chemistry, Biology
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_11_id, 'physics', 'Physics', 'Class 11 NEB Physics sample structure (placeholder).', 1, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-11-heat', 'Sample Chapter: Heat & Thermodynamics Intro', 'Sample placeholder chapter for Class 11 thermal physics.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-temperature-scales', 'Sample Topic: Temperature & Thermal Expansion', 'Sample placeholder outline for Class 11 students.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_11_id, 'chemistry', 'Chemistry', 'Class 11 NEB Chemistry sample structure (placeholder).', 2, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-11-stoichiometry', 'Sample Chapter: Mole Concept & Stoichiometry', 'Sample placeholder chapter for Class 11 foundational calculations.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-mole-calculations', 'Sample Topic: Mole Calculations Basics', 'Sample placeholder outline for Class 11 Chemistry.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_11_id, 'biology', 'Biology', 'Class 11 NEB Biology sample structure (placeholder).', 3, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-11-biodiversity', 'Sample Chapter: Diversity of Living Organisms', 'Sample placeholder chapter introducing plant and animal classification.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-taxonomy-principles', 'Sample Topic: Five Kingdom Classification', 'Sample placeholder outline for Class 11 Biology.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    -- Class 12 Physics, Chemistry, Biology
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_12_id, 'physics', 'Physics', 'Class 12 NEB Physics sample structure (placeholder).', 4, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-12-electricity', 'Sample Chapter: Current Electricity & Circuits', 'Sample placeholder chapter for Class 12 Physics.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-ohms-law-circuits', 'Sample Topic: Kirchoff Rules & DC Circuits', 'Sample placeholder outline for Class 12 Physics.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 25, 1, true);

    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_12_id, 'chemistry', 'Chemistry', 'Class 12 NEB Chemistry sample structure (placeholder).', 5, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-12-organic', 'Sample Chapter: Functional Groups & Haloalkanes', 'Sample placeholder chapter for Class 12 Organic Chemistry.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-nucleophilic-substitution', 'Sample Topic: SN1 & SN2 Pathways Intro', 'Sample placeholder outline for Class 12 Chemistry.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);

    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_neb_id, v_neb_12_id, 'biology', 'Biology', 'Class 12 NEB Biology sample structure (placeholder).', 6, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-class-12-genetics', 'Sample Chapter: Molecular Genetics & Inheritance', 'Sample placeholder chapter for Class 12 Biology.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-dna-replication', 'Sample Topic: DNA Structure & Replication', 'Sample placeholder outline for Class 12 Biology.', 'Sample preview outline only. Full lesson notes will be added in Milestone 4.', 20, 1, true);
  end if;

  -- PRC Subjects (Independent, admin-configurable, clearly labelled sample placeholder)
  if v_prc_id is not null and not exists (select 1 from public.subjects where pathway_id = v_prc_id) then
    insert into public.subjects (pathway_id, level_id, slug, title, description, display_order, is_published)
    values (v_prc_id, null, 'sample-prc-bridge-module', 'Sample PRC Module: Science Bridge Foundations', 'Independent PRC sample module configured separately from NEB and CEE. Admins can edit or replace PRC subjects anytime.', 1, true)
    returning id into v_sub_id;

    insert into public.chapters (subject_id, slug, title, description, display_order, is_published)
    values (v_sub_id, 'sample-prc-orientation', 'Sample Chapter: Pre-Requisite Science Orientation', 'Sample placeholder chapter demonstrating PRC independent curriculum structure.', 1, true)
    returning id into v_chap_id;

    insert into public.topics (chapter_id, slug, title, summary, content_preview, estimated_minutes, display_order, is_published)
    values (v_chap_id, 'sample-prc-diagnostic-overview', 'Sample Topic: Core Concepts Readiness Overview', 'Sample placeholder topic for eligible diploma students.', 'Sample preview outline only. Configure official PRC modules from the Admin Curriculum Manager.', 15, 1, true);
  end if;
end $$;
