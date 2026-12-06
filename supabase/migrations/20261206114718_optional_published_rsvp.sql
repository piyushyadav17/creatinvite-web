create function private."snapshotRsvpSetting"() returns trigger language plpgsql security definer set search_path='' as $$
declare enabled jsonb;
begin
 select i.content->'rsvpEnabled' into enabled from public.invitations i where i.id=new."invitationId";
 if jsonb_typeof(enabled)='boolean' then
  new."publishedContent":=jsonb_set(new."publishedContent",'{rsvpEnabled}',enabled,true);
 else
  new."publishedContent":=new."publishedContent"-'rsvpEnabled';
 end if;
 return new;
end $$;
revoke all on function private."snapshotRsvpSetting"() from public,anon,authenticated;
create trigger "snapshotRsvpSetting" before insert or update of "publishedContent" on public."invitationLinks" for each row execute function private."snapshotRsvpSetting"();
create or replace function private."submitGuestRsvp"(p_slug text,p_token uuid,p_status text,p_count integer,p_message text) returns boolean language plpgsql security definer set search_path='' as $$
declare g public.guests%rowtype;
begin
 if p_status is null or p_status not in ('accepted','declined','maybe') or p_count is null or p_count<0 or char_length(coalesce(p_message,''))>1000 then return false; end if;
 select guests.* into g from public.guests guests join public."invitationLinks" l on l."invitationId"=guests."invitationId" join public.invitations i on i.id=l."invitationId" where guests."responseToken"=p_token and l.slug=p_slug and l."isActive" and (l."expiresAt" is null or l."expiresAt">now()) and i.status='published' and (l."publishedContent"->'rsvpEnabled') is distinct from 'false'::jsonb for update of guests;
 if not found or p_count>g."partySize" or (p_status='accepted' and p_count=0) then return false; end if;
 insert into public."rsvpResponses"("invitationId","guestId",status,"attendeeCount",message,"respondedAt") values(g."invitationId",g.id,p_status,case when p_status='declined' then 0 else p_count end,coalesce(p_message,''),now()) on conflict("guestId") do update set status=excluded.status,"attendeeCount"=excluded."attendeeCount",message=excluded.message,"respondedAt"=now();
 return true;
end $$;
