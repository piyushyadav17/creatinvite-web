alter table public.guests add column if not exists "responseToken" uuid not null default gen_random_uuid() unique;
grant insert ("invitationId",name,email,"mobileNumber","partySize"), update(name,email,"mobileNumber","partySize"), delete on public.guests to authenticated;
create policy "ownerInsertGuests" on public.guests for insert to authenticated with check (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
create policy "ownerUpdateGuests" on public.guests for update to authenticated using (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid()))) with check (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
create policy "ownerDeleteGuests" on public.guests for delete to authenticated using (exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
create function private."submitGuestRsvp"(p_slug text,p_token uuid,p_status text,p_count integer,p_message text) returns boolean language plpgsql security definer set search_path='' as $$
declare g public.guests%rowtype;
begin
 if p_status not in ('accepted','declined','maybe') or p_count is null or p_count<0 or char_length(coalesce(p_message,''))>1000 then return false; end if;
 select guests.* into g from public.guests guests join public."invitationLinks" l on l."invitationId"=guests."invitationId" join public.invitations i on i.id=l."invitationId" where guests."responseToken"=p_token and l.slug=p_slug and l."isActive" and (l."expiresAt" is null or l."expiresAt">now()) and i.status='published' for update of guests;
 if not found or p_count>g."partySize" or (p_status='accepted' and p_count=0) then return false; end if;
 insert into public."rsvpResponses"("invitationId","guestId",status,"attendeeCount",message,"respondedAt") values(g."invitationId",g.id,p_status,case when p_status='declined' then 0 else p_count end,coalesce(p_message,''),now()) on conflict("guestId") do update set status=excluded.status,"attendeeCount"=excluded."attendeeCount",message=excluded.message,"respondedAt"=now();
 return true;
end; $$;
revoke all on function private."submitGuestRsvp"(text,uuid,text,integer,text) from public,anon,authenticated;
grant execute on function private."submitGuestRsvp"(text,uuid,text,integer,text) to anon,authenticated;
create function public."submitGuestRsvp"(p_slug text,p_token uuid,p_status text,p_count integer,p_message text) returns boolean language sql security invoker set search_path='' as $$select private."submitGuestRsvp"(p_slug,p_token,p_status,p_count,p_message)$$;
revoke all on function public."submitGuestRsvp"(text,uuid,text,integer,text) from public,anon,authenticated;
grant execute on function public."submitGuestRsvp"(text,uuid,text,integer,text) to anon,authenticated;
create table public."invitationDailyViews"("invitationId" uuid not null references public.invitations(id) on delete cascade,day date not null,views bigint not null default 0 check(views>=0),"createdAt" timestamptz not null default now(),"updatedAt" timestamptz not null default now(),primary key("invitationId",day));
alter table public."invitationDailyViews" enable row level security;
revoke all on public."invitationDailyViews" from public,anon,authenticated;
grant select on public."invitationDailyViews" to authenticated;
create policy "ownerReadViews" on public."invitationDailyViews" for select to authenticated using(exists(select 1 from public.invitations i where i.id="invitationId" and i."userId"=(select auth.uid())));
create function private."recordInvitationView"(p_slug text) returns boolean language plpgsql security definer set search_path='' as $$
declare target uuid;
begin
 select l."invitationId" into target from public."invitationLinks" l join public.invitations i on i.id=l."invitationId" where l.slug=p_slug and l."isActive" and (l."expiresAt" is null or l."expiresAt">now()) and i.status='published';
 if not found then return false; end if;
 insert into public."invitationDailyViews"("invitationId",day,views) values(target,(now() at time zone 'Asia/Kolkata')::date,1) on conflict("invitationId",day) do update set views=public."invitationDailyViews".views+1,"updatedAt"=now();
 return true;
end; $$;
revoke all on function private."recordInvitationView"(text) from public,anon,authenticated;
grant execute on function private."recordInvitationView"(text) to anon,authenticated;
create function public."recordInvitationView"(p_slug text) returns boolean language sql security invoker set search_path='' as $$select private."recordInvitationView"(p_slug)$$;
revoke all on function public."recordInvitationView"(text) from public,anon,authenticated;
grant execute on function public."recordInvitationView"(text) to anon,authenticated;