-- 1. Tenants Table
CREATE TABLE public.tenants (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 2. User Profiles (Linked to auth.users)
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    role TEXT NOT NULL CHECK (role IN ('TEAM_MEMBER', 'MANAGER', 'LEADER', 'ADMIN')),
    created_at TIMESTAMPTZ DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 3. Audit Log
CREATE TABLE public.audit_log (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    actor_id UUID REFERENCES auth.users(id),
    action TEXT NOT NULL,
    resource TEXT NOT NULL,
    metadata JSONB,
    tenant_id UUID REFERENCES public.tenants(id),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_user_profiles_tenant ON public.user_profiles(tenant_id);
CREATE INDEX idx_audit_log_tenant ON public.audit_log(tenant_id);

-- Enable RLS
ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's profile data without infinite recursion
CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (SELECT role FROM public.user_profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.get_my_tenant_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT tenant_id FROM public.user_profiles WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS POLICIES

-- TENANTS
-- Admin sees all.
-- Users see their own.
CREATE POLICY "Admin sees all tenants" ON public.tenants
FOR SELECT
TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Users see own tenant" ON public.tenants
FOR SELECT
TO authenticated
USING (id = public.get_my_tenant_id());

-- USER PROFILES
-- Admin sees all.
-- Users see their own profile (needed for basic app load).
-- Team Members and Managers see profiles in their tenant.
-- VIEW RULE: LEADER CANNOT SEE OTHER PROFILES (Aggregate only).

CREATE POLICY "Admin sees all profiles" ON public.user_profiles
FOR SELECT
TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Users see own profile" ON public.user_profiles
FOR SELECT
TO authenticated
USING (id = auth.uid());

CREATE POLICY "Members and Managers see tenant colleagues" ON public.user_profiles
FOR SELECT
TO authenticated
USING (
    public.get_my_role() IN ('TEAM_MEMBER', 'MANAGER')
    AND
    tenant_id = public.get_my_tenant_id()
);

-- AUDIT LOG
-- Admin sees all.
-- Managers see own tenant logs.
-- Leaders see ? (Maybe aggregate, but here raw logs usually restricted).
-- Let's restrict to Admin and Manager for now.

CREATE POLICY "Admin sees all audit logs" ON public.audit_log
FOR SELECT
TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Managers see tenant audit logs" ON public.audit_log
FOR SELECT
TO authenticated
USING (
    public.get_my_role() = 'MANAGER'
    AND
    tenant_id = public.get_my_tenant_id()
);

-- INSERT POLICIES?
-- Usually handled by API/Service Role for creation, but let's allow basic self-edits if any? 
-- For now read-only for users mainly, writes via specific flows.
-- We'll rely on Service Key for seeding and initial creation.
