-- Release candidate; review and apply using a tracked migration after staging QA.
-- Existing function's owner checks, row lock, active template checks and snapshot allowlist retained.
-- No existing invitation rows are updated by this DDL.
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
 if v.content->>'cardMode'='multi' then
  if exists(select 1 from unnest(array['hosts','familyDetails','dressCode','specialNote','contactName']) k where v.content ? k and (jsonb_typeof(v.content->k)<>'string' or char_length(v.content->>k)>2000)) then raise exception 'Invalid additional details'; end if;
  snap=snap||jsonb_build_object('cardMode','multi');
  for link_slug in select unnest(array['hosts','familyDetails','dressCode','specialNote','contactName']) loop
   if v.content ? link_slug then snap=snap||jsonb_build_object(link_slug,v.content->>link_slug); end if;
  end loop;
  if v.content ? 'schedule' then
   if jsonb_typeof(v.content->'schedule')<>'array' then raise exception 'Invalid schedule'; end if;
   if jsonb_array_length(v.content->'schedule')>10 then raise exception 'Too many events'; end if;
   if exists(select 1 from jsonb_array_elements(v.content->'schedule') s where jsonb_typeof(s)<>'object' or jsonb_typeof(s->'name') is distinct from 'string' or jsonb_typeof(s->'dateTime') is distinct from 'string' or jsonb_typeof(s->'venue') is distinct from 'string' or char_length(btrim(s->>'name')) not between 1 and 120 or char_length(s->>'dateTime')>200 or char_length(s->>'venue')>500) then raise exception 'Invalid schedule item'; end if;
   -- Only validated, explicitly allowed schedule properties enter public snapshots.
   if v.content ? 'scheduleLayout' then
    if jsonb_typeof(v.content->'scheduleLayout') is distinct from 'string' or v.content->>'scheduleLayout' not in ('combined','individual') then raise exception 'Invalid schedule layout'; end if;
    snap=snap||jsonb_build_object('scheduleLayout',v.content->>'scheduleLayout');
   end if;
   if exists(select 1 from jsonb_array_elements(v.content->'schedule') s where (s ? 'note' and (jsonb_typeof(s->'note') is distinct from 'string' or char_length(s->>'note')>500)) or (s ? 'eventAt' and (jsonb_typeof(s->'eventAt') is distinct from 'string' or s->>'eventAt' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}([.][0-9]{1,3})?Z
  end if;
 end if;
 if v.content ? 'photos' then
  if jsonb_typeof(v.content->'photos') <> 'array' then raise exception 'Invalid photos'; end if;
  if jsonb_array_length(v.content->'photos')>6 then raise exception 'Too many photos'; end if;
  if exists(select 1 from jsonb_array_elements(v.content->'photos') j where jsonb_typeof(j)<>'string' or not exists(select 1 from storage.objects o where o.bucket_id='invitation-photos' and o.name=j#>>'{}' and split_part(o.name,'/',1)=auth.uid()::text)) then raise exception 'Invalid photo ownership'; end if;
  snap=snap||jsonb_build_object('photos',v.content->'photos');
 end if;
 if v.content ? 'titleSize' then
  if coalesce(v.content->>'titleSize','') not in ('small','medium','large') then raise exception 'Invalid title size'; end if;
  snap=snap||jsonb_build_object('titleSize',v.content->>'titleSize');
 end if;
 if v.content ? 'borderStyle' then
  if coalesce(v.content->>'borderStyle','') not in ('classic','minimal','double') then raise exception 'Invalid border'; end if;
  snap=snap||jsonb_build_object('borderStyle',v.content->>'borderStyle');
 end if;
 if v.content ? 'customPages' then
  if jsonb_typeof(v.content->'customPages')<>'array' then raise exception 'Invalid pages'; end if;
  if jsonb_array_length(v.content->'customPages')>8 then raise exception 'Too many pages'; end if;
  if exists(select 1 from jsonb_array_elements(v.content->'customPages') s where jsonb_typeof(s->'title') is distinct from 'string' or jsonb_typeof(s->'body') is distinct from 'string' or char_length(btrim(s->>'title')) not between 1 and 120 or char_length(s->>'body')>2000 or coalesce(s->>'paper','') not in ('ivory','blush','sage','gold')) then raise exception 'Invalid page'; end if;
  snap=snap||jsonb_build_object('customPages',(select coalesce(jsonb_agg(jsonb_build_object('title',s->>'title','body',s->>'body','paper',s->>'paper') order by ord),'[]'::jsonb) from jsonb_array_elements(v.content->'customPages') with ordinality x(s,ord)));
 end if;
 if v.content ? 'eventDetails' then
  if jsonb_typeof(v.content->'eventDetails') is distinct from 'object' then raise exception 'Invalid event details'; end if;
  declare allowed text[]; required_keys text[]; k text; val jsonb;
  begin
   case (case when v."eventId" like 'custom-%' then 'other' else v."eventId" end)
    when 'birthday' then allowed:=array['personName','age','partyTheme','parentNames'];required_keys:=array['personName'];
    when 'anniversary' then allowed:=array['partnerOne','partnerTwo','years'];required_keys:=array['partnerOne','partnerTwo'];
    when 'baby-shower' then allowed:=array['motherName','partnerName','hostNames'];required_keys:=array['motherName'];
    when 'housewarming' then allowed:=array['ownerName','pujaTime'];required_keys:=array['ownerName'];
    when 'party' then allowed:=array['partyName','partyTheme','hostNames'];required_keys:=array['partyName'];
    when 'festival' then allowed:=array['festivalName','rituals','prasadTime'];required_keys:=array['festivalName'];
    when 'other' then allowed:=array['occasionName','honoree','organization','agenda'];required_keys:=array['occasionName'];
    else allowed:=array['groomName','brideName','groomFather','groomMother','brideFather','brideMother'];required_keys:=array['groomName','brideName'];
   end case;
   for k,val in select key,value from jsonb_each(v.content->'eventDetails') loop
    if not(k=any(allowed)) or jsonb_typeof(val) is distinct from 'string' or char_length(val#>>'{}')>200 then raise exception 'Invalid event field'; end if;
    if k in ('age','years') and btrim(val#>>'{}')<>'' then
     if (val#>>'{}') !~ '^[0-9]{1,3}$' then raise exception 'Invalid age or year'; end if;
     if (val#>>'{}')::integer>150 then raise exception 'Invalid age or year'; end if;
    end if;
   end loop;
   foreach k in array required_keys loop
    if coalesce(btrim(v.content->'eventDetails'->>k),'')='' then raise exception 'Required event field missing'; end if;
   end loop;
   snap=snap||jsonb_build_object('eventDetails',v.content->'eventDetails');
  end;
 end if;
 insert into public."invitationLinks"("invitationId","isActive","publishedContent") values(v.id,true,snap)
 on conflict("invitationId") do update set "isActive"=true,"publishedContent"=excluded."publishedContent","expiresAt"=null returning slug into link_slug;
 update public.invitations set status='published',"publishedAt"=now() where id=v.id;
 return link_slug;
end; $function$
))) then raise exception 'Invalid function details'; end if;
   if exists(select 1 from jsonb_array_elements(v.content->'schedule') s where s ? 'eventAt' and ((s->>'eventAt')::timestamptz < '1900-01-01T00:00:00Z'::timestamptz or (s->>'eventAt')::timestamptz >= '2200-01-01T00:00:00Z'::timestamptz)) then raise exception 'Invalid function start'; end if;
   snap=snap||jsonb_build_object('schedule',(select coalesce(jsonb_agg(jsonb_build_object('name',s->>'name','dateTime',s->>'dateTime','venue',s->>'venue') || (case when s ? 'eventAt' then jsonb_build_object('eventAt',to_char((s->>'eventAt')::timestamptz at time zone 'UTC','YYYY-MM-DD"T"HH24:MI:SS"Z"')) else '{}'::jsonb end) || (case when s ? 'note' then jsonb_build_object('note',s->>'note') else '{}'::jsonb end) order by ord),'[]'::jsonb) from jsonb_array_elements(v.content->'schedule') with ordinality x(s,ord)));
  end if;
 end if;
 if v.content ? 'photos' then
  if jsonb_typeof(v.content->'photos') <> 'array' then raise exception 'Invalid photos'; end if;
  if jsonb_array_length(v.content->'photos')>6 then raise exception 'Too many photos'; end if;
  if exists(select 1 from jsonb_array_elements(v.content->'photos') j where jsonb_typeof(j)<>'string' or not exists(select 1 from storage.objects o where o.bucket_id='invitation-photos' and o.name=j#>>'{}' and split_part(o.name,'/',1)=auth.uid()::text)) then raise exception 'Invalid photo ownership'; end if;
  snap=snap||jsonb_build_object('photos',v.content->'photos');
 end if;
 if v.content ? 'titleSize' then
  if coalesce(v.content->>'titleSize','') not in ('small','medium','large') then raise exception 'Invalid title size'; end if;
  snap=snap||jsonb_build_object('titleSize',v.content->>'titleSize');
 end if;
 if v.content ? 'borderStyle' then
  if coalesce(v.content->>'borderStyle','') not in ('classic','minimal','double') then raise exception 'Invalid border'; end if;
  snap=snap||jsonb_build_object('borderStyle',v.content->>'borderStyle');
 end if;
 if v.content ? 'customPages' then
  if jsonb_typeof(v.content->'customPages')<>'array' then raise exception 'Invalid pages'; end if;
  if jsonb_array_length(v.content->'customPages')>8 then raise exception 'Too many pages'; end if;
  if exists(select 1 from jsonb_array_elements(v.content->'customPages') s where jsonb_typeof(s->'title') is distinct from 'string' or jsonb_typeof(s->'body') is distinct from 'string' or char_length(btrim(s->>'title')) not between 1 and 120 or char_length(s->>'body')>2000 or coalesce(s->>'paper','') not in ('ivory','blush','sage','gold')) then raise exception 'Invalid page'; end if;
  snap=snap||jsonb_build_object('customPages',(select coalesce(jsonb_agg(jsonb_build_object('title',s->>'title','body',s->>'body','paper',s->>'paper') order by ord),'[]'::jsonb) from jsonb_array_elements(v.content->'customPages') with ordinality x(s,ord)));
 end if;
 if v.content ? 'eventDetails' then
  if jsonb_typeof(v.content->'eventDetails') is distinct from 'object' then raise exception 'Invalid event details'; end if;
  declare allowed text[]; required_keys text[]; k text; val jsonb;
  begin
   case (case when v."eventId" like 'custom-%' then 'other' else v."eventId" end)
    when 'birthday' then allowed:=array['personName','age','partyTheme','parentNames'];required_keys:=array['personName'];
    when 'anniversary' then allowed:=array['partnerOne','partnerTwo','years'];required_keys:=array['partnerOne','partnerTwo'];
    when 'baby-shower' then allowed:=array['motherName','partnerName','hostNames'];required_keys:=array['motherName'];
    when 'housewarming' then allowed:=array['ownerName','pujaTime'];required_keys:=array['ownerName'];
    when 'party' then allowed:=array['partyName','partyTheme','hostNames'];required_keys:=array['partyName'];
    when 'festival' then allowed:=array['festivalName','rituals','prasadTime'];required_keys:=array['festivalName'];
    when 'other' then allowed:=array['occasionName','honoree','organization','agenda'];required_keys:=array['occasionName'];
    else allowed:=array['groomName','brideName','groomFather','groomMother','brideFather','brideMother'];required_keys:=array['groomName','brideName'];
   end case;
   for k,val in select key,value from jsonb_each(v.content->'eventDetails') loop
    if not(k=any(allowed)) or jsonb_typeof(val) is distinct from 'string' or char_length(val#>>'{}')>200 then raise exception 'Invalid event field'; end if;
    if k in ('age','years') and btrim(val#>>'{}')<>'' then
     if (val#>>'{}') !~ '^[0-9]{1,3}$' then raise exception 'Invalid age or year'; end if;
     if (val#>>'{}')::integer>150 then raise exception 'Invalid age or year'; end if;
    end if;
   end loop;
   foreach k in array required_keys loop
    if coalesce(btrim(v.content->'eventDetails'->>k),'')='' then raise exception 'Required event field missing'; end if;
   end loop;
   snap=snap||jsonb_build_object('eventDetails',v.content->'eventDetails');
  end;
 end if;
 insert into public."invitationLinks"("invitationId","isActive","publishedContent") values(v.id,true,snap)
 on conflict("invitationId") do update set "isActive"=true,"publishedContent"=excluded."publishedContent","expiresAt"=null returning slug into link_slug;
 update public.invitations set status='published',"publishedAt"=now() where id=v.id;
 return link_slug;
end; $function$;
