-- Additive custom catalog support. Existing templates and published snapshots are untouched.
grant insert (id,"eventId",name,styles,tier,theme,"imageUrl","sampleContent",popularity,"isActive","priceMinor","salePriceMinor",currency,"isFeatured","sortOrder") on public.templates to authenticated;
create policy "adminCreateCustomTemplates" on public.templates for insert to authenticated
 with check ((select private.admin_password_session()) and id ~ '^custom-[a-f0-9-]{36}$' and not "isActive" and theme in ('royal','sage','blush','marigold','ivory','night') and ("imageUrl" ~ '^/images/invite/[a-zA-Z0-9_/-]+\.(png|svg|jpg|jpeg|webp)$' or "imageUrl" ~ '^/api/template-artwork/[a-f0-9-]{36}\.webp$') and char_length(btrim(name)) between 1 and 120 and octet_length("sampleContent"::text)<=8192);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
 values('template-artwork','template-artwork',false,524288,array['image/webp'])
 on conflict(id) do nothing;
create policy "templateArtworkPublicRead" on storage.objects for select to anon,authenticated
 using (bucket_id='template-artwork' and name ~ '^[a-f0-9-]{36}\.webp$');
create policy "templateArtworkAdminInsert" on storage.objects for insert to authenticated
 with check (bucket_id='template-artwork' and name ~ '^[a-f0-9-]{36}\.webp$' and (select private.admin_password_session()));

create function private."canonicalTemplateDesign"(p_id text,p_event text,p_allow_inactive boolean)
returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_strip_nulls(jsonb_build_object('theme',t.theme,'image',t."imageUrl",'layout',t."sampleContent"->'layout','variant',t."sampleContent"->'variant','defaultPaper',t."sampleContent"->'defaultPaper'))
 from public.templates t where t.id=p_id and t."eventId"=p_event and (t."isActive" or p_allow_inactive)
$$;
revoke all on function private."canonicalTemplateDesign"(text,text,boolean) from public,anon,authenticated;

create function private."snapshotDraftTemplateDesign"() returns trigger language plpgsql security definer set search_path='' as $$
declare design jsonb; keep_old boolean:=false;
begin
 if new."templateId" ~ '^custom-[a-f0-9-]{36}$' then
  if tg_op='UPDATE' then keep_old:=old."templateId"=new."templateId" and old."eventId"=new."eventId"; end if;
  design:=private."canonicalTemplateDesign"(new."templateId",new."eventId",keep_old);
  if design is null then raise exception 'Template unavailable'; end if;
  new.content:=jsonb_set(new.content,'{templateDesign}',design,true);
 elsif new.content ? 'templateDesign' then
  new.content:=new.content-'templateDesign';
 end if;
 return new;
end $$;
revoke all on function private."snapshotDraftTemplateDesign"() from public,anon,authenticated;
create trigger "snapshotCustomDraftDesign" before insert or update of content,"templateId","eventId" on public.invitations for each row execute function private."snapshotDraftTemplateDesign"();

create function private."snapshotPublishedTemplateDesign"() returns trigger language plpgsql security definer set search_path='' as $$
declare design jsonb; tid text; eid text;
begin
 tid:=new."publishedContent"->>'templateId';eid:=new."publishedContent"->>'event';
 if tid ~ '^custom-[a-f0-9-]{36}$' then
  if not exists(select 1 from public.invitations i where i.id=new."invitationId" and i."templateId"=tid and i."eventId"=eid) then raise exception 'Template mismatch'; end if;
  design:=private."canonicalTemplateDesign"(tid,eid,true);
  if design is null then raise exception 'Template unavailable'; end if;
  new."publishedContent":=jsonb_set(new."publishedContent",'{templateDesign}',design,true);
 end if;
 return new;
end $$;
revoke all on function private."snapshotPublishedTemplateDesign"() from public,anon,authenticated;
create trigger "snapshotCustomPublishedDesign" before insert or update of "publishedContent" on public."invitationLinks" for each row execute function private."snapshotPublishedTemplateDesign"();
