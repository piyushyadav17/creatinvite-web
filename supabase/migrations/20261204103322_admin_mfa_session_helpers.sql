create function private.admin_password_session() returns boolean language sql stable security definer set search_path = '' as $$
select coalesce(auth.jwt()->'amr','[]'::jsonb) @> '[{"method":"password"}]'::jsonb
 and exists(select 1 from private.admin_members m join auth.users u on u.id=m.user_id
 join auth.sessions s on s.user_id=m.user_id
 where m.user_id=auth.uid() and s.id::text=auth.jwt()->>'session_id'
 and u.email_confirmed_at is not null and (u.banned_until is null or u.banned_until <= now())
 and (s.not_after is null or s.not_after > now()) and s.created_at > now()-interval '12 hours');
$$;
revoke all on function private.admin_password_session() from public,anon,authenticated;
grant execute on function private.admin_password_session() to authenticated;
create function public.admin_password_session() returns boolean language sql stable security invoker set search_path = '' as $$ select private.admin_password_session(); $$;
revoke all on function public.admin_password_session() from public,anon,authenticated;
grant execute on function public.admin_password_session() to authenticated;
create function private.admin_mfa_session() returns boolean language sql stable security definer set search_path = '' as $$
select private.admin_password_session()
 and coalesce(auth.jwt()->>'aal','')='aal2'
 and coalesce(auth.jwt()->'amr','[]'::jsonb) @> '[{"method":"totp"}]'::jsonb
 and exists(select 1 from auth.sessions s join auth.mfa_factors f on f.id=s.factor_id
 where s.id::text=auth.jwt()->>'session_id' and s.user_id=auth.uid()
 and f.user_id=auth.uid() and f.status='verified' and f.factor_type='totp' and s.aal='aal2');
$$;
revoke all on function private.admin_mfa_session() from public,anon,authenticated;
grant execute on function private.admin_mfa_session() to authenticated;
create function public.admin_mfa_session() returns boolean language sql stable security invoker set search_path = '' as $$ select private.admin_mfa_session(); $$;
revoke all on function public.admin_mfa_session() from public,anon,authenticated;
grant execute on function public.admin_mfa_session() to authenticated;
notify pgrst, 'reload schema';