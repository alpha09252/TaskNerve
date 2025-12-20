-- 1. Updates Roles to include TENANT_ADMIN
ALTER TABLE public.user_profiles DROP CONSTRAINT IF EXISTS user_profiles_role_check;
ALTER TABLE public.user_profiles ADD CONSTRAINT user_profiles_role_check 
CHECK (role IN ('TEAM_MEMBER', 'MANAGER', 'LEADER', 'ADMIN', 'TENANT_ADMIN'));

-- 2. Create Tenant Config Table (Option A)
CREATE TABLE IF NOT EXISTS public.tenant_config (
    tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id) ON DELETE CASCADE,
    primary_region TEXT NOT NULL,
    timezone TEXT NOT NULL,
    working_hours_start TIME NOT NULL,
    working_hours_end TIME NOT NULL,
    default_sla_policy TEXT NOT NULL,
    onboarded BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Optional: keep updated_at in sync automatically on UPDATE
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_tenant_config_updated_at on public.tenant_config;

create trigger set_tenant_config_updated_at
before update on public.tenant_config
for each row
execute function public.set_updated_at();

-- 3. RLS Policies for Tenant Config
ALTER TABLE public.tenant_config ENABLE ROW LEVEL SECURITY;

-- Policy: Tenant Admin can View/Edit their own config
CREATE POLICY "Tenant Admin manages own config" ON public.tenant_config
FOR ALL
TO authenticated
USING (
    public.get_my_role() = 'TENANT_ADMIN'
    AND
    tenant_id = public.get_my_tenant_id()
)
WITH CHECK (
    public.get_my_role() = 'TENANT_ADMIN'
    AND
    tenant_id = public.get_my_tenant_id()
);

-- Policy: Service Role (Intelligence Engine) sees all
CREATE POLICY "Service Role sees all configs" ON public.tenant_config
FOR SELECT
TO service_role
USING (true);

-- Policy: Admin sees all (Optional, good for debugging)
CREATE POLICY "System Admin manages all configs" ON public.tenant_config
FOR ALL
TO authenticated
USING (public.get_my_role() = 'ADMIN')
WITH CHECK (public.get_my_role() = 'ADMIN');
