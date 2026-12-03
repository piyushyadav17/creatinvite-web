create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
revoke all on public.profiles from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, full_name, avatar_url) on public.profiles to authenticated;
grant update (full_name, avatar_url) on public.profiles to authenticated;
create policy profiles_select_own on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy profiles_insert_own on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy profiles_update_own on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create function private.create_invitation_profile() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''), 120))
  on conflict (id) do nothing;
  return new;
end;
$$;
revoke all on function private.create_invitation_profile() from public, anon, authenticated;
create trigger create_invitation_profile after insert on auth.users for each row execute function private.create_invitation_profile();
create function private.touch_invitation_profile() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.touch_invitation_profile() from public, anon, authenticated;
create trigger touch_invitation_profile before update on public.profiles for each row execute function private.touch_invitation_profile();
insert into public.profiles (id, full_name)
select id, left(coalesce(raw_user_meta_data->>'full_name', raw_user_meta_data->>'name', ''),120) from auth.users
on conflict (id) do nothing;
