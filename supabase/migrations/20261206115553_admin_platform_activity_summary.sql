create function private."adminPlatformStats"() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not private.admin_password_session() then raise exception 'Administrator access required' using errcode='42501'; end if;
 return jsonb_build_object(
 'invitations',(select count(*) from public.invitations),
 'published',(select count(*) from public."invitationLinks" where "isActive" and ("expiresAt" is null or "expiresAt">now())),
 'drafts',(select count(*) from public.invitations where status='draft'),
 'views30',(select coalesce(sum(views),0) from public."invitationDailyViews" where day>=current_date-29),
 'responses',(select count(*) from public."rsvpResponses"),
 'openTickets',(select count(*) from public."supportTickets" where status in ('open','reviewing')),
 'templates',(select count(*) from public.templates where "isActive"),
 'sessions30',(select count(*) from auth.sessions where created_at>=now()-interval '30 days'),
 'recentSessions',(select coalesce(jsonb_agg(to_jsonb(s) order by s.created_at desc),'[]'::jsonb) from (select u.email,s.created_at from auth.sessions s join auth.users u on u.id=s.user_id where s.created_at>=now()-interval '30 days' order by s.created_at desc limit 50) s)
 );
end $$;
revoke all on function private."adminPlatformStats"() from public,anon,authenticated;
grant execute on function private."adminPlatformStats"() to authenticated;
create function public."adminPlatformStats"() returns jsonb language sql stable security invoker set search_path='' as $$select private."adminPlatformStats"();$$;
revoke all on function public."adminPlatformStats"() from public,anon,authenticated;
grant execute on function public."adminPlatformStats"() to authenticated;
notify pgrst,'reload schema';