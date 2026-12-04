CREATE OR REPLACE FUNCTION private."publishInvitation"(p_id uuid)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare v public.invitations%rowtype; snap jsonb; link_slug text;
begin
 if auth.uid() is null or not exists(select 1 from public.profiles p join auth.users u on u.id=p.id where p.id=auth.uid() and p."onboardingCompletedAt" is not null and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until<=now())) then raise exception 'Access denied' using errcode='42501'; end if;
 select * into v from public.invitations where id=p_id and "userId"=auth.uid() and status in ('draft','published') for update;
 if not found then raise exception 'Invitation unavailable' using errcode='42501'; end if;
 if not exists(select 1 from public.templates t where t.id=v."templateId" and t."eventId"=v."eventId" and t."isActive") then raise exception 'Template unavailable'; end if;
 if exists(select 1 from unnest(array['heading','names','message','dateTime','venue','rsvp','font','align','paper']) k where jsonb_typeof(v.content->k) is distinct from 'string') or char_length(btrim(v.content->>'names'))=0 or char_length(v.content->>'names')>500 or char_length(v.content->>'heading')>500 or char_length(v.content->>'message')>10000 or char_length(v.content->>'dateTime')>500 or char_length(v.content->>'venue')>2000 or char_length(v.content->>'rsvp')>2000 or v.content->>'font' not in ('serif','sans') or v.content->>'align' not in ('left','center','right') or v.content->>'paper' not in ('ivory','blush','sage','gold') then raise exception 'Invalid invitation content'; end if;
 snap=jsonb_build_object('event',v."eventId",'templateId',v."templateId",'heading',v.content->>'heading','names',v.content->>'names','message',v.content->>'message','dateTime',v.content->>'dateTime','venue',v.content->>'venue','rsvp',v.content->>'rsvp','font',v.content->>'font','align',v.content->>'align','paper',v.content->>'paper');
 if v."eventAt" is not null then
   if v."eventAt" < '1900-01-01'::timestamptz or v."eventAt" >= '2200-01-01'::timestamptz then raise exception 'Invalid event date'; end if;
   snap=snap || jsonb_build_object('eventAt',to_char(v."eventAt" at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"'));
 end if;
 insert into public."invitationLinks"("invitationId","isActive","publishedContent") values(v.id,true,snap)
 on conflict("invitationId") do update set "isActive"=true,"publishedContent"=excluded."publishedContent","expiresAt"=null returning slug into link_slug;
 update public.invitations set status='published',"publishedAt"=now() where id=v.id;
 return link_slug;
end; $function$
;
notify pgrst,'reload schema';