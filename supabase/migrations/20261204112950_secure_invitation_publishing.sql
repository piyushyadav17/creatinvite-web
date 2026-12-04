-- Publishing is an explicit snapshot operation; editing saved content never changes public content.
alter table public."invitationLinks" add constraint "oneLinkPerInvitation" unique ("invitationId");
drop policy "updateOwnDrafts" on public.invitations;
create policy "updateOwnDrafts" on public.invitations for update to authenticated using ("userId"=(select auth.uid()) and status in ('draft','published')) with check ("userId"=(select auth.uid()) and status in ('draft','published'));
create function private."publishInvitation"(p_id uuid) returns text language plpgsql security definer set search_path='' as $$
declare v public.invitations%rowtype; snap jsonb; link_slug text;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p join auth.users u on u.id=p.id where p.id=auth.uid() and p."onboardingCompletedAt" is not null and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())) then raise exception 'Access denied' using errcode='42501'; end if;
 select * into v from public.invitations where id=p_id and "userId"=auth.uid() and status in ('draft','published') for update;
 if not found then raise exception 'Invitation unavailable' using errcode='42501'; end if;
 if not exists(select 1 from public.templates t where t.id=v."templateId" and t."eventId"=v."eventId" and t."isActive") then raise exception 'Template unavailable'; end if;
 if exists(select 1 from unnest(array['heading','names','message','dateTime','venue','rsvp','font','align','paper']) k where jsonb_typeof(v.content->k) is distinct from 'string') or char_length(btrim(v.content->>'names'))=0 or char_length(v.content->>'names')>500 or char_length(v.content->>'heading')>500 or char_length(v.content->>'message')>10000 or char_length(v.content->>'dateTime')>500 or char_length(v.content->>'venue')>2000 or char_length(v.content->>'rsvp')>2000 or v.content->>'font' not in ('serif','sans') or v.content->>'align' not in ('left','center','right') or v.content->>'paper' not in ('ivory','blush','sage','gold') then raise exception 'Invalid invitation content'; end if;
 snap=jsonb_build_object('event',v."eventId",'templateId',v."templateId",'heading',v.content->>'heading','names',v.content->>'names','message',v.content->>'message','dateTime',v.content->>'dateTime','venue',v.content->>'venue','rsvp',v.content->>'rsvp','font',v.content->>'font','align',v.content->>'align','paper',v.content->>'paper');
 insert into public."invitationLinks"("invitationId","isActive","publishedContent") values(v.id,true,snap)
 on conflict("invitationId") do update set "isActive"=true,"publishedContent"=excluded."publishedContent","expiresAt"=null returning slug into link_slug;
 update public.invitations set status='published',"publishedAt"=now() where id=v.id;
 return link_slug;
end; $$;
create function private."unpublishInvitation"(p_id uuid) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then return false; end if;
 perform 1 from public.invitations where id=p_id and "userId"=auth.uid() and status in ('draft','published') for update;
 if not found then return false; end if;
 update public."invitationLinks" set "isActive"=false,"publishedContent"=null where "invitationId"=p_id;
 update public.invitations set status='draft',"publishedAt"=null where id=p_id;
 return true;
end; $$;
-- Public lookup is capability-based: one exact random slug; no list access or owner metadata.
create function private."resolveInvitation"(p_slug text) returns jsonb language sql stable security definer set search_path='' as $$
 select l."publishedContent" from public."invitationLinks" l join public.invitations i on i.id=l."invitationId" where p_slug ~ '^[a-f0-9]{32}$' and l.slug=p_slug and l."isActive" and i.status='published' and (l."expiresAt" is null or l."expiresAt">now()) limit 1;
$$;
revoke all on function private."publishInvitation"(uuid),private."unpublishInvitation"(uuid),private."resolveInvitation"(text) from public,anon,authenticated;
grant execute on function private."publishInvitation"(uuid),private."unpublishInvitation"(uuid) to authenticated;
grant execute on function private."resolveInvitation"(text) to anon,authenticated;
grant usage on schema private to anon;
create function public."publishInvitation"(p_id uuid) returns text language sql security invoker set search_path='' as $$select private."publishInvitation"(p_id);$$;
create function public."unpublishInvitation"(p_id uuid) returns boolean language sql security invoker set search_path='' as $$select private."unpublishInvitation"(p_id);$$;
create function public."resolveInvitation"(p_slug text) returns jsonb language sql stable security invoker set search_path='' as $$select private."resolveInvitation"(p_slug);$$;
revoke all on function public."publishInvitation"(uuid),public."unpublishInvitation"(uuid),public."resolveInvitation"(text) from public,anon,authenticated;
grant execute on function public."publishInvitation"(uuid),public."unpublishInvitation"(uuid) to authenticated;
grant execute on function public."resolveInvitation"(text) to anon,authenticated;
notify pgrst,'reload schema';