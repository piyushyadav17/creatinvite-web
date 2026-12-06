create table public."supportTickets"(
 id uuid primary key default gen_random_uuid(),
 "userId" uuid not null references auth.users(id) on delete cascade,
 topic text not null check(topic in ('invitation','account','abuse','feedback')),
 subject text not null check(char_length(btrim(subject)) between 1 and 120),
 message text not null check(char_length(btrim(message)) between 1 and 3000),
 "invitationSlug" text check("invitationSlug" is null or "invitationSlug" ~ '^[a-f0-9]{32}$'),
 status text not null default 'open' check(status in ('open','reviewing','resolved')),
 resolution text not null default '' check(char_length(resolution)<=2000),
 "createdAt" timestamptz not null default now(),
 "updatedAt" timestamptz not null default now()
);
alter table public."supportTickets" enable row level security;
revoke all on public."supportTickets" from public,anon,authenticated;
grant select on public."supportTickets" to authenticated;
grant update(status,resolution,"updatedAt") on public."supportTickets" to authenticated;
create index "supportTickets_owner_date" on public."supportTickets"("userId","createdAt" desc);
create policy "supportOwnerRead" on public."supportTickets" for select to authenticated using ("userId"=(select auth.uid()));
create policy "supportAdminRead" on public."supportTickets" for select to authenticated using ((select private.admin_password_session()));
create policy "supportAdminUpdate" on public."supportTickets" for update to authenticated using ((select private.admin_password_session())) with check ((select private.admin_password_session()));
create function private."createSupportTicket"(p_topic text,p_subject text,p_message text,p_slug text) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); ticket uuid;
begin
 if uid is null or not exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())) then raise exception 'Sign in required' using errcode='42501'; end if;
 if p_topic is null or p_topic not in ('invitation','account','abuse','feedback') or coalesce(char_length(btrim(p_subject)),0) not between 1 and 120 or coalesce(char_length(btrim(p_message)),0) not between 1 and 3000 or (p_slug is not null and p_slug !~ '^[a-f0-9]{32}$') or (p_topic='abuse' and p_slug is null) then raise exception 'Invalid ticket'; end if;
 perform pg_advisory_xact_lock(hashtextextended(uid::text,8191));
 if (select count(*) from public."supportTickets" t where t."userId"=uid and t."createdAt">now()-interval '24 hours')>=5 then raise exception 'Daily ticket limit'; end if;
 insert into public."supportTickets"("userId",topic,subject,message,"invitationSlug") values(uid,p_topic,btrim(p_subject),btrim(p_message),p_slug) returning id into ticket;
 return ticket;
end $$;
revoke all on function private."createSupportTicket"(text,text,text,text) from public,anon,authenticated;
grant execute on function private."createSupportTicket"(text,text,text,text) to authenticated;
create function public."createSupportTicket"(p_topic text,p_subject text,p_message text,p_slug text) returns uuid language sql security invoker set search_path='' as $$select private."createSupportTicket"(p_topic,p_subject,p_message,p_slug);$$;
revoke all on function public."createSupportTicket"(text,text,text,text) from public,anon,authenticated;
grant execute on function public."createSupportTicket"(text,text,text,text) to authenticated;

alter table public."invitationLinks" add column "moderationBlocked" boolean not null default false;
create function private."preventModeratedPublish"() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new."moderationBlocked" and new."isActive" then raise exception 'Invitation link unavailable for publishing'; end if;
 return new;
end $$;
revoke all on function private."preventModeratedPublish"() from public,anon,authenticated;
create trigger "preventModeratedPublish" before insert or update on public."invitationLinks" for each row execute function private."preventModeratedPublish"();
create table private."moderationActions"(
 id uuid primary key default gen_random_uuid(), "adminId" uuid not null, "ticketId" uuid not null, slug text not null, blocked boolean not null, "createdAt" timestamptz not null default now()
);
alter table private."moderationActions" enable row level security;
revoke all on private."moderationActions" from public,anon,authenticated;
create function private."moderateReportedLink"(p_ticket uuid,p_block boolean) returns boolean language plpgsql security definer set search_path='' as $$
declare target text;
begin
 if not private.admin_password_session() or p_block is null then raise exception 'Administrator access required' using errcode='42501'; end if;
 select "invitationSlug" into target from public."supportTickets" where id=p_ticket and topic='abuse';
 if target is null then return false; end if;
 update public."invitationLinks" set "moderationBlocked"=p_block,"isActive"=false where slug=target;
 if not found then return false; end if;
 insert into private."moderationActions"("adminId","ticketId",slug,blocked) values(auth.uid(),p_ticket,target,p_block);
 return true;
end $$;
revoke all on function private."moderateReportedLink"(uuid,boolean) from public,anon,authenticated;
grant execute on function private."moderateReportedLink"(uuid,boolean) to authenticated;
create function public."moderateReportedLink"(p_ticket uuid,p_block boolean) returns boolean language sql security invoker set search_path='' as $$select private."moderateReportedLink"(p_ticket,p_block);$$;
revoke all on function public."moderateReportedLink"(uuid,boolean) from public,anon,authenticated;
grant execute on function public."moderateReportedLink"(uuid,boolean) to authenticated;
notify pgrst,'reload schema';