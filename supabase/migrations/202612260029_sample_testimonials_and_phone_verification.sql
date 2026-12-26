-- CEE Nepal Upgrade Migration: Free Sample Learning, Genuine Testimonials, Verification Stats & Optional Phone OTP Sync

-- ==========================================
-- 1. FREE SAMPLE QUESTIONS & SAMPLE LESSONS
-- ==========================================
alter table public.questions
  add column if not exists is_free_sample boolean not null default false;

create index if not exists questions_free_sample_idx
  on public.questions (is_free_sample, is_published, is_verified)
  where is_free_sample = true and is_published = true and is_verified = true and is_archived = false;

alter table public.lessons
  add column if not exists is_free_sample boolean not null default false;

update public.lessons
set is_free_sample = true
where id = '4ded6a5b-bbda-4f34-8778-d7bf1e871cf5';

-- Tag 8 high-yield verified MCQs across all 5 CEE subjects as curated Free Sample MCQs
update public.questions
set is_free_sample = true
where id in (
  '1b405766-19de-4183-8dbd-4c8f4fdd8269',
  'a0fc0436-9ab7-44e4-8854-c8ba2b29bfd8',
  '0d48f794-0208-4f86-82b7-7a1221268510',
  '4ad2d4ec-5738-477c-8d35-dd08d63b652f',
  '14eb0779-5ac2-4b99-8267-143149805374',
  '00f685c8-d6f3-4da7-a904-366035eabf05',
  'c3e00000-0000-4000-8000-202500000148',
  'c3e00000-0000-4000-8000-202100000191'
);

-- Ensure full per-option reasoning for the 4 non-Botany sample questions
update public.question_solutions
set option_explanations = '{"A":"Incorrect: [M¹L¹T⁻²] is the dimensional formula of force (F = ma), not energy.","B":"Correct: Kinetic energy K = ½mv² has dimensions [M] × [L T⁻¹]² = [M¹L²T⁻²].","C":"Incorrect: [M¹L²T⁻¹] is the dimensional formula of angular momentum / Planck constant.","D":"Incorrect: Energy depends linearly on mass (M¹), not mass squared (M²)."}'::jsonb,
    updated_at = timezone('utc'::text, now())
where question_id = '14eb0779-5ac2-4b99-8267-143149805374';

update public.question_solutions
set option_explanations = '{"A":"Incorrect: Electrophilic addition is characteristic of electron-rich alkenes and alkynes, not polar C=O bonds.","B":"Incorrect: Electrophilic substitution occurs characteristically in aromatic rings such as benzene.","C":"Correct: The carbonyl carbon carries a partial positive charge (δ⁺), attracting nucleophiles across the C=O π-bond (nucleophilic addition).","D":"Incorrect: Acyl halides and esters undergo nucleophilic acyl substitution, whereas aldehydes/ketones lack a good leaving group and undergo nucleophilic addition."}'::jsonb,
    updated_at = timezone('utc'::text, now())
where question_id = '00f685c8-d6f3-4da7-a904-366035eabf05';

update public.question_solutions
set option_explanations = '{"A":"Incorrect: Setae are absent in the first segment (peristomium), but that alone is an incomplete choice.","B":"Incorrect: Setae are also absent in the last (anal) segment, alongside peristomium and clitellum.","C":"Incorrect: Setae are absent in the clitellum (segments 14–16), alongside first and last segments.","D":"Correct: In Pheretima posthuma, S-shaped chitinous setae are absent in the first segment (peristomium), last segment (pygidium), and clitellar segments (14–16)."}'::jsonb,
    updated_at = timezone('utc'::text, now())
where question_id = 'c3e00000-0000-4000-8000-202500000148';

update public.question_solutions
set option_explanations = '{"A":"Incorrect: Facing inward after swapping (clockwise: Niva–Sita–Mina–Rita–Gita), Mina sits to the left of Sita, not right.","B":"Correct: After swapping Sita↔Mina and Gita↔Rita, counter-clockwise from Sita (which is Sita''s right facing center) is Niva.","C":"Incorrect: Counter-clockwise/left check places Mina adjacent to Sita and Rita two steps away, not Gita second left.","D":"Incorrect: Clockwise/counter-clockwise around Niva puts Sita on Niva''s left and Gita on Niva''s right, not Rita."}'::jsonb,
    updated_at = timezone('utc'::text, now())
where question_id = 'c3e00000-0000-4000-8000-202100000191';

-- RPC 1: Public sample MCQs (WITHOUT answer keys or solutions upfront)
create or replace function public.get_public_sample_mcqs(p_limit integer default 8)
returns table (
  id uuid,
  question_text text,
  difficulty text,
  source text,
  source_year integer,
  cognitive_level text,
  subject_title text,
  chapter_title text,
  mec_section text,
  options jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    q.id,
    q.question_text,
    q.difficulty,
    q.source,
    q.source_year,
    q.cognitive_level,
    coalesce(s.title, 'CEE Science') as subject_title,
    coalesce(c.title, 'Sample Chapter') as chapter_title,
    coalesce(c.mec_section, s.title, 'CEE') as mec_section,
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'option_label', qo.option_label,
            'option_text', qo.option_text
          )
          order by qo.display_order asc
        )
        from public.question_options qo
        where qo.question_id = q.id
      ),
      '[]'::jsonb
    ) as options
  from public.questions q
  left join public.subjects s on s.id = q.subject_id
  left join public.chapters c on c.id = q.chapter_id
  where q.is_free_sample = true
    and q.is_published = true
    and q.is_verified = true
    and q.is_archived = false
  order by c.mec_section asc nulls last, q.difficulty asc, q.id asc
  limit greatest(1, least(coalesce(p_limit, 8), 15));
$$;

revoke all on function public.get_public_sample_mcqs(integer) from public;
grant execute on function public.get_public_sample_mcqs(integer) to anon, authenticated;

-- RPC 2: Check a single sample MCQ submission & reveal explanation + option-wise reasoning
create or replace function public.check_public_sample_mcq(
  p_question_id uuid,
  p_selected_label text
)
returns table (
  question_id uuid,
  is_correct boolean,
  correct_label text,
  explanation text,
  option_explanations jsonb
)
language sql
stable
security definer
set search_path = public
as $$
  select
    q.id as question_id,
    (upper(trim(coalesce(p_selected_label, ''))) = qs.correct_label) as is_correct,
    qs.correct_label,
    qs.explanation,
    coalesce(qs.option_explanations, '{}'::jsonb) as option_explanations
  from public.questions q
  join public.question_solutions qs on qs.question_id = q.id
  where q.id = p_question_id
    and q.is_free_sample = true
    and q.is_published = true
    and q.is_verified = true
    and q.is_archived = false
  limit 1;
$$;

revoke all on function public.check_public_sample_mcq(uuid, text) from public;
grant execute on function public.check_public_sample_mcq(uuid, text) to anon, authenticated;

-- RPC 3: Live content quality & last-updated metadata for Content Verification Policy section
create or replace function public.get_public_content_verification_stats()
returns table (
  verified_mcqs bigint,
  verified_pyqs bigint,
  original_mcqs bigint,
  published_smart_notes bigint,
  published_lessons bigint,
  last_updated_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from public.questions where is_published = true and is_verified = true and is_archived = false) as verified_mcqs,
    (select count(*) from public.questions where is_published = true and is_verified = true and is_archived = false and (question_style = 'pyq' or source_year is not null)) as verified_pyqs,
    (select count(*) from public.questions where is_published = true and is_verified = true and is_archived = false and question_style <> 'pyq' and source_year is null) as original_mcqs,
    (select count(*) from public.chapter_smart_notes where is_published = true) as published_smart_notes,
    (select count(*) from public.lessons where is_published = true) as published_lessons,
    greatest(
      coalesce((select max(updated_at) from public.chapter_smart_notes where is_published = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.smart_note_sections where is_published = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.questions where is_published = true and is_verified = true), '2026-01-01T00:00:00Z'::timestamptz),
      coalesce((select max(updated_at) from public.lessons where is_published = true), '2026-01-01T00:00:00Z'::timestamptz)
    ) as last_updated_at;
$$;

revoke all on function public.get_public_content_verification_stats() from public;
grant execute on function public.get_public_content_verification_stats() to anon, authenticated;


-- ==========================================
-- 2. GENUINE STUDENT TESTIMONIALS
-- ==========================================
create table if not exists public.student_testimonials (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null check (char_length(trim(display_name)) between 2 and 80),
  pathway text not null default 'cee-mecee-bl'
    check (pathway in ('cee-mecee-bl', 'neb-pcb', 'prc')),
  target_batch text not null default '' check (char_length(target_batch) <= 60),
  quote text not null check (char_length(trim(quote)) between 20 and 500),
  rating integer not null check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_featured boolean not null default false,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists student_testimonials_status_idx
  on public.student_testimonials (status, is_featured desc, created_at desc);

drop trigger if exists student_testimonials_set_updated_at on public.student_testimonials;
create trigger student_testimonials_set_updated_at
  before update on public.student_testimonials
  for each row
  execute function public.set_updated_at();

alter table public.student_testimonials enable row level security;

drop policy if exists "Approved testimonials readable by everyone" on public.student_testimonials;
create policy "Approved testimonials readable by everyone"
  on public.student_testimonials
  for select
  to public
  using (status = 'approved' or auth.uid() = user_id or public.is_admin());

drop policy if exists "Students can submit own pending testimonial" on public.student_testimonials;
create policy "Students can submit own pending testimonial"
  on public.student_testimonials
  for insert
  to authenticated
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and is_featured = false
    and reviewed_by is null
  );

drop policy if exists "Students can edit own pending testimonial" on public.student_testimonials;
create policy "Students can edit own pending testimonial"
  on public.student_testimonials
  for update
  to authenticated
  using (auth.uid() = user_id and status = 'pending')
  with check (
    auth.uid() = user_id
    and status = 'pending'
    and is_featured = false
    and reviewed_by is null
  );

drop policy if exists "Admins manage all testimonials" on public.student_testimonials;
create policy "Admins manage all testimonials"
  on public.student_testimonials
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- ==========================================
-- 3. OPTIONAL PHONE OTP VERIFICATION SYNC
-- ==========================================
alter table public.profiles
  add column if not exists phone_number text,
  add column if not exists email_verified_at timestamptz,
  add column if not exists phone_verified_at timestamptz;

create unique index if not exists profiles_verified_phone_uidx
  on public.profiles (phone_number)
  where phone_number is not null and phone_verified_at is not null;

-- Backfill verification timestamps from auth.users safely
update public.profiles p
set
  phone_number = coalesce(nullif(trim(u.phone), ''), p.phone_number),
  email_verified_at = coalesce(p.email_verified_at, u.email_confirmed_at),
  phone_verified_at = coalesce(p.phone_verified_at, u.phone_confirmed_at)
from auth.users u
where u.id = p.id
  and (
    u.email_confirmed_at is not null
    or u.phone_confirmed_at is not null
    or (u.phone is not null and trim(u.phone) <> '')
  );

-- Update handle_new_user() to cleanly support Email OR Phone signups
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_name text;
  requested_pathway text;
  normalized_phone text;
begin
  normalized_phone := nullif(trim(coalesce(new.phone, new.raw_user_meta_data ->> 'phone_number', '')), '');
  if normalized_phone is not null and left(normalized_phone, 1) <> '+' then
    normalized_phone := '+' || normalized_phone;
  end if;

  requested_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    case when normalized_phone is not null then 'Student ' || right(normalized_phone, 4) else 'CEE Student' end
  );

  requested_pathway := new.raw_user_meta_data ->> 'learning_pathway';
  if requested_pathway not in ('cee-mecee-bl', 'neb-pcb', 'prc') then
    requested_pathway := 'cee-mecee-bl';
  end if;

  insert into public.profiles (
    id,
    full_name,
    email,
    phone_number,
    email_verified_at,
    phone_verified_at,
    avatar_url,
    learning_pathway,
    role
  )
  values (
    new.id,
    requested_name,
    coalesce(new.email, ''),
    normalized_phone,
    new.email_confirmed_at,
    new.phone_confirmed_at,
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    requested_pathway,
    'student'
  )
  on conflict (id) do update set
    email = case when coalesce(public.profiles.email, '') = '' then coalesce(new.email, '') else public.profiles.email end,
    phone_number = coalesce(normalized_phone, public.profiles.phone_number),
    email_verified_at = coalesce(new.email_confirmed_at, public.profiles.email_verified_at),
    phone_verified_at = coalesce(new.phone_confirmed_at, public.profiles.phone_verified_at);

  return new;
end;
$$;

-- Sync verification timestamps & phone when auth.users is confirmed/updated
create or replace function public.sync_profile_auth_verification()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  normalized_phone text;
begin
  normalized_phone := nullif(trim(coalesce(new.phone, '')), '');
  if normalized_phone is not null and left(normalized_phone, 1) <> '+' then
    normalized_phone := '+' || normalized_phone;
  end if;

  update public.profiles
  set
    email = case when coalesce(new.email, '') <> '' then new.email else email end,
    phone_number = normalized_phone,
    email_verified_at = new.email_confirmed_at,
    phone_verified_at = new.phone_confirmed_at,
    updated_at = timezone('utc', now())
  where id = new.id;

  return new;
end;
$$;

drop trigger if exists on_auth_user_verification_sync on auth.users;
create trigger on_auth_user_verification_sync
  after update of email, email_confirmed_at, phone, phone_confirmed_at on auth.users
  for each row
  execute function public.sync_profile_auth_verification();

-- Harden prevent_profile_role_escalation() against direct PostgREST tampering of verified fields
create or replace function public.prevent_profile_role_escalation()
returns trigger
language plpgsql
as $$
begin
  if pg_trigger_depth() <= 1
     and coalesce(current_setting('request.jwt.claim.role', true), '') in ('authenticated', 'anon') then
    if new.role is distinct from old.role then
      raise exception 'Role cannot be changed through client requests.';
    end if;
    if new.email_verified_at is distinct from old.email_verified_at
       or new.phone_verified_at is distinct from old.phone_verified_at
       or new.phone_number is distinct from old.phone_number then
      raise exception 'Verification status must be updated through official OTP verification.';
    end if;
  end if;
  return new;
end;
$$;

-- Safe server-side duplicate check RPC for unauthenticated signup validation (never leaks PII/phone)
create or replace function public.check_phone_registration_available(p_phone_number text)
returns boolean
language plpgsql
stable
security definer
set search_path = public, auth
as $$
declare
  cleaned text;
begin
  cleaned := trim(coalesce(p_phone_number, ''));
  if cleaned = '' then
    return false;
  end if;
  if left(cleaned, 1) <> '+' then
    cleaned := '+' || cleaned;
  end if;

  return not exists (
    select 1
    from public.profiles p
    where p.phone_number = cleaned
      and p.phone_verified_at is not null
  ) and not exists (
    select 1
    from auth.users u
    where (u.phone = cleaned or u.phone = ltrim(cleaned, '+'))
      and u.phone_confirmed_at is not null
  );
end;
$$;

revoke all on function public.check_phone_registration_available(text) from public;
grant execute on function public.check_phone_registration_available(text) to authenticated;
