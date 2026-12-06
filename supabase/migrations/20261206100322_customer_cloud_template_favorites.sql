create table public."templateFavorites" (
 "userId" uuid not null references auth.users(id) on delete cascade,
 "templateId" text not null references public.templates(id) on delete cascade,
 "createdAt" timestamptz not null default now(),
 primary key ("userId","templateId")
);
alter table public."templateFavorites" enable row level security;
revoke all on public."templateFavorites" from public, anon, authenticated;
grant select, insert, delete on public."templateFavorites" to authenticated;
create policy "ownerReadFavorites" on public."templateFavorites" for select to authenticated using ((select auth.uid()) = "userId");
create policy "ownerAddFavorites" on public."templateFavorites" for insert to authenticated with check ((select auth.uid()) = "userId" and exists (select 1 from public.templates t where t.id = "templateId" and t."isActive"));
create policy "ownerRemoveFavorites" on public."templateFavorites" for delete to authenticated using ((select auth.uid()) = "userId");
create index "templateFavorites_templateId_idx" on public."templateFavorites" ("templateId");
