create function private.admin_password_pre_mfa() returns boolean language sql stable security definer set search_path='' as $$
select coalesce(auth.jwt()->'amr','[]'::jsonb) @> '[{"method":"password"}]'::jsonb
 and exists(select 1 from private.admin_members m join auth.users u on u.id=m.user_id
 join auth.sessions s on s.user_id=m.user_id
 where m.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id'
 and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until <= now())
 and (s.not_after is null or s.not_after > now()) and s.created_at > now()-interval '12 hours');
$$;
revoke all on function private.admin_password_pre_mfa() from public,anon,authenticated;
grant execute on function private.admin_password_pre_mfa() to authenticated;
create function public.admin_password_pre_mfa() returns boolean language sql stable security invoker set search_path='' as $$select private.admin_password_pre_mfa();$$;
revoke all on function public.admin_password_pre_mfa() from public,anon,authenticated;
grant execute on function public.admin_password_pre_mfa() to authenticated;
create or replace function private.admin_password_session() returns boolean language sql stable security definer set search_path='' as $$
select private.admin_password_pre_mfa() and (
 not exists(select 1 from auth.mfa_factors f where f.user_id=auth.uid() and f.status='verified' and f.factor_type='totp')
 or (coalesce(auth.jwt()->>'aal','')='aal2' and coalesce(auth.jwt()->'amr','[]'::jsonb) @> '[{"method":"totp"}]'::jsonb
 and exists(select 1 from auth.sessions s join auth.mfa_factors f on f.id=s.factor_id where s.id::text=auth.jwt()->>'session_id' and s.user_id=auth.uid() and f.user_id=auth.uid() and f.status='verified' and f.factor_type='totp' and s.aal='aal2')));
$$;
create or replace function private.admin_user_directory(p_search text default '',p_page integer default 1) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
 result jsonb;
 page_number integer:=greatest(1,least(coalesce(p_page,1),100000));
 search_text text:=left(coalesce(p_search,''),200);
begin
 if not private.admin_password_session() then raise exception 'Administrator access required' using errcode='42501'; end if;
 with filtered as (
 select u.id,u.email,coalesce(p."fullName",'') as full_name,u.created_at,u.last_sign_in_at,u.email_confirmed_at,coalesce(u.raw_app_meta_data->>'provider','unknown') as provider,coalesce(u.banned_until>now(),false) as blocked
 from auth.users u left join public.profiles p on p.id=u.id where not coalesce(u.is_anonymous,false)
 and (search_text='' or strpos(lower(coalesce(u.email,'')),lower(search_text))>0 or strpos(lower(coalesce(p."fullName",'')),lower(search_text))>0)
 ), page_rows as (select * from filtered order by created_at desc nulls last,id limit 25 offset ((page_number-1)*25))
 select jsonb_build_object('total',(select count(*) from auth.users where not coalesce(is_anonymous,false)),
 'signed_in',(select count(*) from auth.users where last_sign_in_at is not null and not coalesce(is_anonymous,false)),
 'recent',(select count(*) from auth.users where last_sign_in_at>=now()-interval '24 hours' and not coalesce(is_anonymous,false)),
 'verified',(select count(*) from auth.users where email_confirmed_at is not null and not coalesce(is_anonymous,false)),
 'filtered_count',(select count(*) from filtered),'users',coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc nulls last,r.id) from page_rows r),'[]'::jsonb)) into result;
 return result;
end $$;
notify pgrst,'reload schema';
