-- Support Google OAuth user metadata (name/full_name, picture/avatar_url) without overwriting
-- existing student profile edits or progress, and allow saving an optional unverified phone number
-- safely for future verification without sending SMS/WhatsApp OTP.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  requested_name text;
  requested_avatar text;
  requested_pathway text;
  normalized_phone text;
begin
  normalized_phone := nullif(trim(coalesce(new.phone, new.raw_user_meta_data ->> 'phone_number', '')), '');
  if normalized_phone is not null and left(normalized_phone, 1) <> '+' then
    normalized_phone := '+' || normalized_phone;
  end if;

  requested_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    case when normalized_phone is not null then 'Student ' || right(normalized_phone, 4) else 'CEE Student' end
  );

  requested_avatar := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'picture'), '')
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
    requested_avatar,
    requested_pathway,
    'student'
  )
  on conflict (id) do update set
    email = case when coalesce(public.profiles.email, '') = '' then coalesce(new.email, '') else public.profiles.email end,
    full_name = case when coalesce(trim(public.profiles.full_name), '') = '' then requested_name else public.profiles.full_name end,
    avatar_url = coalesce(nullif(trim(public.profiles.avatar_url), ''), requested_avatar),
    phone_number = coalesce(nullif(trim(public.profiles.phone_number), ''), normalized_phone),
    email_verified_at = coalesce(public.profiles.email_verified_at, new.email_confirmed_at),
    phone_verified_at = coalesce(public.profiles.phone_verified_at, new.phone_confirmed_at);

  return new;
end;
$$;

create or replace function public.save_optional_profile_phone(p_phone_number text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_cleaned text;
begin
  if v_user_id is null then
    raise exception 'Authentication required to update profile phone number.';
  end if;

  v_cleaned := nullif(regexp_replace(trim(coalesce(p_phone_number, '')), '[^\d+]', '', 'g'), '');

  if v_cleaned is not null then
    if left(v_cleaned, 1) <> '+' then
      v_cleaned := '+' || regexp_replace(v_cleaned, '^\+', '');
    end if;
    if v_cleaned !~ '^\+\d{8,15}$' then
      raise exception 'Invalid phone number format.';
    end if;
  end if;

  update public.profiles
  set
    phone_number = v_cleaned,
    phone_verified_at = case
      when phone_number is distinct from v_cleaned then null
      else phone_verified_at
    end,
    updated_at = timezone('utc', now())
  where id = v_user_id;

  return v_cleaned;
end;
$$;

revoke all on function public.save_optional_profile_phone(text) from public;
grant execute on function public.save_optional_profile_phone(text) to authenticated;
