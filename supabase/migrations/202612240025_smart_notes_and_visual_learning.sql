-- CEE Nepal — Smart Notes & Visual Learning System Migration
-- Creates chapter_smart_notes, smart_note_sections, smart_note_progress, smart_note_bookmarks,
-- and the smart-note-diagrams public-read / admin-write storage bucket.

create table if not exists public.chapter_smart_notes (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null unique references public.chapters (id) on delete cascade,
  pathway_id uuid not null references public.pathways (id) on delete cascade,
  subject_id uuid not null references public.subjects (id) on delete cascade,
  mec_section text,
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 240),
  summary_intro text not null default '',
  learning_objectives jsonb not null default '[]'::jsonb,
  importance_note text not null default '',
  estimated_reading_minutes integer not null default 12 check (estimated_reading_minutes between 1 and 240),
  one_page_revision jsonb not null default '{}'::jsonb,
  is_official_mec_aligned boolean not null default true,
  review_status text not null default 'draft' check (review_status in ('draft', 'reviewed', 'published')),
  is_published boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists chapter_smart_notes_pathway_idx
  on public.chapter_smart_notes (pathway_id, subject_id, is_published);

drop trigger if exists chapter_smart_notes_set_updated_at on public.chapter_smart_notes;
create trigger chapter_smart_notes_set_updated_at
  before update on public.chapter_smart_notes
  for each row
  execute function public.set_updated_at();

alter table public.chapter_smart_notes enable row level security;

drop policy if exists "Published chapter smart notes readable by all" on public.chapter_smart_notes;
create policy "Published chapter smart notes readable by all"
  on public.chapter_smart_notes for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage chapter smart notes" on public.chapter_smart_notes;
create policy "Admins manage chapter smart notes"
  on public.chapter_smart_notes for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.chapter_smart_notes to anon, authenticated;

-- Structured visual note sections mapped to official MEC micro-syllabus nodes
create table if not exists public.smart_note_sections (
  id uuid primary key default gen_random_uuid(),
  chapter_note_id uuid not null references public.chapter_smart_notes (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  micro_node_id uuid references public.syllabus_micro_nodes (id) on delete set null,
  section_type text not null default 'concept'
    check (
      section_type in (
        'overview',
        'concept',
        'visual',
        'exam_facts',
        'revision',
        'numerical',
        'reasoning'
      )
    ),
  title text not null check (char_length(trim(title)) >= 2 and char_length(title) <= 240),
  subtitle text not null default '' check (char_length(subtitle) <= 300),
  short_summary text not null default '',
  content_blocks jsonb not null default '[]'::jsonb,
  is_official_mec boolean not null default true,
  needs_admin_review boolean not null default false,
  estimated_minutes integer not null default 3 check (estimated_minutes between 1 and 60),
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (chapter_id, title, display_order)
);

create index if not exists smart_note_sections_chapter_idx
  on public.smart_note_sections (chapter_id, is_published, display_order);
create index if not exists smart_note_sections_micro_node_idx
  on public.smart_note_sections (micro_node_id);

drop trigger if exists smart_note_sections_set_updated_at on public.smart_note_sections;
create trigger smart_note_sections_set_updated_at
  before update on public.smart_note_sections
  for each row
  execute function public.set_updated_at();

alter table public.smart_note_sections enable row level security;

drop policy if exists "Published smart note sections readable by all" on public.smart_note_sections;
create policy "Published smart note sections readable by all"
  on public.smart_note_sections for select
  using (is_published = true or public.is_admin());

drop policy if exists "Admins manage smart note sections" on public.smart_note_sections;
create policy "Admins manage smart note sections"
  on public.smart_note_sections for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant select on public.smart_note_sections to anon, authenticated;

-- Per-student Smart Notes progress (continue reading, completed sections, completed checks, font size)
create table if not exists public.smart_note_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  last_section_id uuid references public.smart_note_sections (id) on delete set null,
  completed_section_ids uuid[] not null default '{}'::uuid[],
  completed_check_ids text[] not null default '{}'::text[],
  percent_complete integer not null default 0 check (percent_complete between 0 and 100),
  font_size_pref text not null default 'md' check (font_size_pref in ('sm', 'md', 'lg')),
  last_read_at timestamptz not null default timezone('utc', now()),
  completed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, chapter_id)
);

create index if not exists smart_note_progress_user_idx
  on public.smart_note_progress (user_id, last_read_at desc);

drop trigger if exists smart_note_progress_set_updated_at on public.smart_note_progress;
create trigger smart_note_progress_set_updated_at
  before update on public.smart_note_progress
  for each row
  execute function public.set_updated_at();

alter table public.smart_note_progress enable row level security;

drop policy if exists "Students read own smart note progress" on public.smart_note_progress;
create policy "Students read own smart note progress"
  on public.smart_note_progress for select to authenticated
  using ((select auth.uid()) = user_id or public.is_admin());

drop policy if exists "Students insert own smart note progress" on public.smart_note_progress;
create policy "Students insert own smart note progress"
  on public.smart_note_progress for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students update own smart note progress" on public.smart_note_progress;
create policy "Students update own smart note progress"
  on public.smart_note_progress for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students delete own smart note progress" on public.smart_note_progress;
create policy "Students delete own smart note progress"
  on public.smart_note_progress for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.smart_note_progress to authenticated;

-- Per-student bookmarked concepts and personal annotations inside Smart Notes
create table if not exists public.smart_note_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  chapter_id uuid not null references public.chapters (id) on delete cascade,
  section_id uuid not null references public.smart_note_sections (id) on delete cascade,
  personal_note text not null default '' check (char_length(personal_note) <= 2000),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, section_id)
);

create index if not exists smart_note_bookmarks_user_idx
  on public.smart_note_bookmarks (user_id, chapter_id);

drop trigger if exists smart_note_bookmarks_set_updated_at on public.smart_note_bookmarks;
create trigger smart_note_bookmarks_set_updated_at
  before update on public.smart_note_bookmarks
  for each row
  execute function public.set_updated_at();

alter table public.smart_note_bookmarks enable row level security;

drop policy if exists "Students read own smart note bookmarks" on public.smart_note_bookmarks;
create policy "Students read own smart note bookmarks"
  on public.smart_note_bookmarks for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Students insert own smart note bookmarks" on public.smart_note_bookmarks;
create policy "Students insert own smart note bookmarks"
  on public.smart_note_bookmarks for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students update own smart note bookmarks" on public.smart_note_bookmarks;
create policy "Students update own smart note bookmarks"
  on public.smart_note_bookmarks for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Students delete own smart note bookmarks" on public.smart_note_bookmarks;
create policy "Students delete own smart note bookmarks"
  on public.smart_note_bookmarks for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.smart_note_bookmarks to authenticated;

-- Storage bucket for Smart Notes diagrams and scientific illustrations
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'smart-note-diagrams',
  'smart-note-diagrams',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
)
on conflict (id) do update
set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];

drop policy if exists "Public can view smart note diagrams" on storage.objects;
create policy "Public can view smart note diagrams"
  on storage.objects for select
  using (bucket_id = 'smart-note-diagrams');

drop policy if exists "Admins upload smart note diagrams" on storage.objects;
create policy "Admins upload smart note diagrams"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'smart-note-diagrams' and public.is_admin());

drop policy if exists "Admins update smart note diagrams" on storage.objects;
create policy "Admins update smart note diagrams"
  on storage.objects for update to authenticated
  using (bucket_id = 'smart-note-diagrams' and public.is_admin())
  with check (bucket_id = 'smart-note-diagrams' and public.is_admin());

drop policy if exists "Admins delete smart note diagrams" on storage.objects;
create policy "Admins delete smart note diagrams"
  on storage.objects for delete to authenticated
  using (bucket_id = 'smart-note-diagrams' and public.is_admin());
