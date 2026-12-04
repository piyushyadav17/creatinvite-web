grant delete on public.invitations to authenticated;
create policy "deleteOwnDrafts" on public.invitations for delete to authenticated using ("userId"=(select auth.uid()) and status='draft');
notify pgrst, 'reload schema';