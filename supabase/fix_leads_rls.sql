
-- FIX: Explicitly grant insert access to anon and authenticated roles
begin;

alter table leads enable row level security;

-- Drop just in case it was malformed
drop policy if exists "Enable insert for anon/authenticated" on leads;

-- Re-create with explicit target roles
create policy "Enable insert for anon/authenticated" on leads
  for insert 
  to anon, authenticated, service_role
  with check (true);

commit;
