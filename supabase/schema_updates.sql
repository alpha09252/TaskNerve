-- 1. Leads Table for Landing Page
create table if not exists leads (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  email text not null,
  org text not null,
  role text,
  usecase text
);

-- Allow public/anon to insert (for landing page)
alter table leads enable row level security;

create policy "Enable insert for anon/authenticated" on leads
  for insert with check (true);

create policy "Enable read for service role only" on leads
  for select using ( auth.role() = 'service_role' );

-- 2. Leader Drill-Down Function (Security Definer to bypass Table RLS)
-- This allows Leaders/Admins to fetch specific non-sensitive fields for tasks in a tenant.
create or replace function get_leader_task_summaries(target_tenant_id uuid)
returns table (
  total_breaches int,
  critical_count int,
  avg_delay_hours float
) 
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text;
  v_tenant uuid;
begin
  -- Basic authorization guard to ensure only allowed roles/tenants can access data.
  v_role := public.get_my_role();
  v_tenant := public.get_my_tenant_id();

  if v_role is null then
    raise exception 'Unauthorized' using errcode = '42501';
  end if;

  -- System ADMINs may inspect any tenant; tenant-scoped roles are constrained to their own tenant.
  if v_role not in ('ADMIN', 'LEADER', 'TENANT_ADMIN') then
    raise exception 'Insufficient privileges for leader task summaries' using errcode = '42501';
  end if;

  if v_role <> 'ADMIN' then
    if v_tenant is null or v_tenant <> target_tenant_id then
      raise exception 'Cross-tenant access is not allowed' using errcode = '42501';
    end if;
  end if;
  
  -- AUDIT FIX: RETURN AGGREGATES ONLY (No user data, no task titles)
  return query
  select 
    count(*)::int as total_breaches,
    count(*) filter (where priority = 'CRITICAL')::int as critical_count,
    coalesce(avg(extract(epoch from (now() - sla_deadline))/3600), 0)::float as avg_delay_hours
  from tasks
  where tenant_id = target_tenant_id
  and sla_deadline < now() 
  and status != 'DONE';
end;
$$;
