alter table public.profiles rename column full_name to "fullName";
alter table public.profiles rename column avatar_url to "avatarUrl";
alter table public.profiles rename column created_at to "createdAt";
alter table public.profiles rename column updated_at to "updatedAt";
alter table public.profiles rename column first_name to "firstName";
alter table public.profiles rename column last_name to "lastName";
alter table public.profiles rename column mobile_number to "mobileNumber";
alter table public.profiles rename column onboarding_completed_at to "onboardingCompletedAt";
create or replace function private.create_invitation_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, "fullName")
  values (new.id, left(coalesce(new.raw_user_meta_data->>'fullName',new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name',''),120))
  on conflict (id) do nothing;
  return new;
end;
$$;
create or replace function private.touch_invitation_profile() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new."updatedAt" := now();
  return new;
end;
$$;
create or replace function private.admin_user_directory(p_search text default '', p_page integer default 1)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  result jsonb;
  page_number integer := greatest(1, least(coalesce(p_page,1),100000));
  search_text text := left(coalesce(p_search,''),200);
begin
  if not (coalesce(auth.jwt()->'amr', '[]'::jsonb) @> '[{"method":"password"}]'::jsonb) or auth.uid() is null or not exists (select 1 from private.admin_members m where m.user_id = auth.uid()) then
    raise exception 'Administrator access required' using errcode = '42501';
  end if;
  with filtered as (
    select u.id, u.email, coalesce(p."fullName",'') as full_name,
      u.created_at, u.last_sign_in_at, u.email_confirmed_at,
      coalesce(u.raw_app_meta_data->>'provider','unknown') as provider,
      coalesce(u.banned_until > now(),false) as blocked
    from auth.users u left join public.profiles p on p.id = u.id
    where not coalesce(u.is_anonymous,false)
      and (search_text = '' or strpos(lower(coalesce(u.email,'')),lower(search_text)) > 0
        or strpos(lower(coalesce(p."fullName",'')),lower(search_text)) > 0)
  ), page_rows as (
    select * from filtered order by created_at desc nulls last,id limit 25 offset ((page_number-1)*25)
  )
  select jsonb_build_object(
    'total', (select count(*) from auth.users where not coalesce(is_anonymous,false)),
    'signed_in', (select count(*) from auth.users where last_sign_in_at is not null and not coalesce(is_anonymous,false)),
    'recent', (select count(*) from auth.users where last_sign_in_at >= now()-interval '24 hours' and not coalesce(is_anonymous,false)),
    'verified', (select count(*) from auth.users where email_confirmed_at is not null and not coalesce(is_anonymous,false)),
    'filtered_count', (select count(*) from filtered),
    'users', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc nulls last,r.id) from page_rows r),'[]'::jsonb)
  ) into result;
  return result;
end;
$$;

notify pgrst, 'reload schema';
