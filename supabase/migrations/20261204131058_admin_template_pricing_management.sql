alter table public.templates add column "priceMinor" integer not null default 0 check("priceMinor" between 0 and 100000000), add column "salePriceMinor" integer check("salePriceMinor" > 0 and "salePriceMinor" <= "priceMinor"), add column currency text not null default 'INR' check(currency='INR'), add column "isFeatured" boolean not null default false, add column "sortOrder" integer not null default 0 check("sortOrder" between 0 and 100000);
update public.templates set "isFeatured"=true where id in ('wedding-royal-1','wedding-floral-2','birthday-kids-1','sangeet-dark-1');
alter table public.templates add constraint "freeTemplatePrice" check(tier<>'Free' or ("priceMinor"=0 and "salePriceMinor" is null));
grant update(name,tier,"priceMinor","salePriceMinor","isFeatured","sortOrder","isActive") on public.templates to authenticated;
create policy "adminReadTemplates" on public.templates for select to authenticated using ((select private.admin_password_session()));
create policy "adminUpdateTemplates" on public.templates for update to authenticated using ((select private.admin_password_session())) with check ((select private.admin_password_session()));
grant update(name,description,"hindiLabel","sortOrder","isActive") on public."eventCategories" to authenticated;
create policy "adminReadCategories" on public."eventCategories" for select to authenticated using ((select private.admin_password_session()));
create policy "adminUpdateCategories" on public."eventCategories" for update to authenticated using ((select private.admin_password_session())) with check ((select private.admin_password_session()));
create function private."adminTemplateUsage"() returns table("templateId" text,"totalInvitations" bigint,"publishedInvitations" bigint) language plpgsql security definer set search_path='' as $$
begin
 if not private.admin_password_session() then raise exception 'Access denied' using errcode='42501'; end if;
 return query select t.id,count(i.id),count(i.id) filter(where i.status='published') from public.templates t left join public.invitations i on i."templateId"=t.id group by t.id;
end; $$;
revoke all on function private."adminTemplateUsage"() from public,anon,authenticated;
grant execute on function private."adminTemplateUsage"() to authenticated;
create function public."adminTemplateUsage"() returns table("templateId" text,"totalInvitations" bigint,"publishedInvitations" bigint) language sql security invoker set search_path='' as $$ select * from private."adminTemplateUsage"(); $$;
revoke all on function public."adminTemplateUsage"() from public,anon,authenticated;
grant execute on function public."adminTemplateUsage"() to authenticated;
notify pgrst,'reload schema';