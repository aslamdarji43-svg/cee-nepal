-- Preserve optional metadata phone_number on profiles during email verification updates,
-- and only overwrite phone_number when auth.users.phone is non-empty.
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
    phone_number = coalesce(normalized_phone, phone_number),
    email_verified_at = coalesce(new.email_confirmed_at, email_verified_at),
    phone_verified_at = new.phone_confirmed_at,
    updated_at = timezone('utc', now())
  where id = new.id;

  return new;
end;
$$;
