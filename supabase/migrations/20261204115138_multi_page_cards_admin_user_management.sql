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
   snap=snap||jsonb_build_object('schedule',(select coalesce(jsonb_agg(jsonb_build_object('name',s->>'name','dateTime',s->>'dateTime','venue',s->>'venue') order by ord),'[]'::jsonb) from jsonb_array_elements(v.content->'schedule') with ordinality x(s,ord)));
  end if;
 end if;
 insert into public."invitationLinks"("invitationId","isActive","publishedContent") values(v.id,true,snap)
 on conflict("invitationId") do update set "isActive"=true,"publishedContent"=excluded."publishedContent","expiresAt"=null returning slug into link_slug;
 update public.invitations set status='published',"publishedAt"=now() where id=v.id;
 return link_slug;
end; $function$
;
create table private."adminAuditLogs" (id uuid primary key default gen_random_uuid(),"adminId" uuid not null,"targetUserId" uuid not null,action text not null check(action in ('updateProfile','deleteUser')),"createdAt" timestamptz not null default now(),"updatedAt" timestamptz not null default now());
alter table private."adminAuditLogs" enable row level security;
revoke all on private."adminAuditLogs" from public,anon,authenticated;
create function private."adminUserDetails"(p_id uuid,p_page integer default 1) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not coalesce(private.admin_password_session(),false) then raise exception 'Access denied' using errcode='42501'; end if;
 select jsonb_build_object('id',u.id,'email',u.email,'emailVerified',u.email_confirmed_at is not null,'createdAt',u.created_at,'lastSignInAt',u.last_sign_in_at,'provider',u.raw_app_meta_data->>'provider','blocked',coalesce(u.banned_until>now(),false),'isAdmin',exists(select 1 from private.admin_members m where m.user_id=u.id),'firstName',p."firstName",'lastName',p."lastName",'fullName',p."fullName",'mobileNumber',p."mobileNumber",'gender',p.gender,'updatedAt',p."updatedAt",'onboardingCompletedAt',p."onboardingCompletedAt",'totalInvitations',(select count(*) from public.invitations i where i."userId"=u.id),'publishedInvitations',(select count(*) from public.invitations i where i."userId"=u.id and i.status='published'),'invitations',coalesce((select jsonb_agg(to_jsonb(x) order by x."updatedAt" desc,x.id) from (select i.id,i.title,i.status,i."templateId",t.name as "templateName",i."eventId",i."createdAt",i."updatedAt",i."publishedAt",l.slug from public.invitations i join public.templates t on t.id=i."templateId" left join public."invitationLinks" l on l."invitationId"=i.id and l."isActive" where i."userId"=u.id order by i."updatedAt" desc,i.id limit 25 offset ((greatest(1,least(coalesce(p_page,1),100000))-1)*25)) x),'[]'::jsonb)) into result from auth.users u left join public.profiles p on p.id=u.id where u.id=p_id;
 return result;
end;$$;
create function private."adminUpdateUser"(p_id uuid,p_first text,p_last text,p_mobile text,p_gender text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.admin_password_session(),false) or p_id=auth.uid() or exists(select 1 from private.admin_members where user_id=p_id) then raise exception 'Access denied' using errcode='42501'; end if;
 if p_first is null or char_length(btrim(p_first)) not between 1 and 60 or char_length(coalesce(p_last,''))>60 or (nullif(btrim(p_mobile),'') is not null and btrim(p_mobile)!~'^\\+?[0-9]{7,15}$') or p_gender is null or p_gender not in ('male','female','other','prefer_not_to_say') then raise exception 'Invalid profile'; end if;
 update public.profiles set "firstName"=btrim(p_first),"lastName"=nullif(btrim(p_last),''),"mobileNumber"=nullif(btrim(p_mobile),''),gender=p_gender,"fullName"=left(concat_ws(' ',btrim(p_first),nullif(btrim(p_last),'')),120) where id=p_id;
 if not found then return false; end if;
 insert into private."adminAuditLogs"("adminId","targetUserId",action) values(auth.uid(),p_id,'updateProfile');return true;
end;$$;
create function private."adminDeleteUser"(p_id uuid,p_confirmation text) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not coalesce(private.admin_password_session(),false) or p_id=auth.uid() or exists(select 1 from private.admin_members where user_id=p_id) then raise exception 'Access denied' using errcode='42501'; end if;
 if not exists(select 1 from jsonb_array_elements(coalesce(auth.jwt()->'amr','[]'::jsonb)) a where a->>'method'='password' and (a->>'timestamp')::bigint>=extract(epoch from now()-interval '5 minutes')) then raise exception 'Recent password sign-in required' using errcode='42501'; end if;
 if p_confirmation is distinct from 'DELETE '||p_id::text then raise exception 'Confirmation required'; end if;
 if exists(select 1 from public.orders where "userId"=p_id) then raise exception 'Account has financial records'; end if;
 delete from auth.users where id=p_id;
 if not found then return false; end if;
 insert into private."adminAuditLogs"("adminId","targetUserId",action) values(auth.uid(),p_id,'deleteUser');return true;
end;$$;
create function public."adminUserDetails"(p_id uuid,p_page integer default 1) returns jsonb language sql stable security invoker set search_path='' as $$select private."adminUserDetails"(p_id,p_page);$$;
create function public."adminUpdateUser"(p_id uuid,p_first text,p_last text,p_mobile text,p_gender text) returns boolean language sql security invoker set search_path='' as $$select private."adminUpdateUser"(p_id,p_first,p_last,p_mobile,p_gender);$$;
create function public."adminDeleteUser"(p_id uuid,p_confirmation text) returns boolean language sql security invoker set search_path='' as $$select private."adminDeleteUser"(p_id,p_confirmation);$$;
revoke all on function private."adminUserDetails"(uuid,integer),private."adminUpdateUser"(uuid,text,text,text,text),private."adminDeleteUser"(uuid,text) from public,anon,authenticated;
grant execute on function private."adminUserDetails"(uuid,integer),private."adminUpdateUser"(uuid,text,text,text,text),private."adminDeleteUser"(uuid,text) to authenticated;
revoke all on function public."adminUserDetails"(uuid,integer),public."adminUpdateUser"(uuid,text,text,text,text),public."adminDeleteUser"(uuid,text) from public,anon,authenticated;
grant execute on function public."adminUserDetails"(uuid,integer),public."adminUpdateUser"(uuid,text,text,text,text),public."adminDeleteUser"(uuid,text) to authenticated;
notify pgrst,'reload schema';