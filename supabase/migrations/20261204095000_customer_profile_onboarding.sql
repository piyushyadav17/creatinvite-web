alter table public.profiles
 add column first_name text check (char_length(first_name) between 1 and 60 and first_name = btrim(first_name)),
 add column last_name text check (char_length(last_name) <= 60),
 add column mobile_number text check (mobile_number ~ '^\+?[0-9]{7,15}$'),
 add column gender text check (gender in ('male','female','other','prefer_not_to_say')),
 add column onboarding_completed_at timestamptz;
update public.profiles p set onboarding_completed_at=now()
from auth.users u where u.id=p.id and u.email_confirmed_at is not null;
grant update (first_name,last_name,mobile_number,gender,onboarding_completed_at) on public.profiles to authenticated;
alter table public.profiles add constraint profile_onboarding_fields check (onboarding_completed_at is null or (first_name is not null and gender is not null) or (first_name is null and gender is null));