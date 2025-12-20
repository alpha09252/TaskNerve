-- =============================================
-- GOVERNANCE HARDENING (STEP 1 & 2 & 3)
-- =============================================

-- 1. FIX LEADERSHIP SEMANTICS
ALTER TABLE public.user_profiles 
ADD COLUMN leader_scope TEXT CHECK (leader_scope IN ('TENANT', 'PLATFORM')) DEFAULT 'TENANT';

-- 2. ENHANCE INTELLIGENCE SIGNALS (Orchestration Loop + Sanitization)
ALTER TABLE public.intelligence_signals
ADD COLUMN suggested_action TEXT,
ADD COLUMN action_type TEXT CHECK (action_type IN ('REBALANCE', 'ESCALATE', 'REVIEW', 'INVESTIGATE')),
ADD COLUMN layer TEXT CHECK (layer IN ('OPERATIONAL', 'GOVERNANCE')) DEFAULT 'OPERATIONAL';

-- 3. UPDATE RLS POLICIES FOR LEADERSHIP SCOPES

-- Reset existing Leader policies on signals
DROP POLICY IF EXISTS "Leaders see all signals" ON public.intelligence_signals;
DROP POLICY IF EXISTS "Tenant users see own signals" ON public.intelligence_signals;

-- NEW POLICY: TENANT LEADERS & MANAGERS (See everything in their tenant)
CREATE POLICY "Tenant Scope Access" ON public.intelligence_signals
FOR SELECT TO authenticated
USING (
    (public.get_my_role() IN ('MANAGER', 'TEAM_MEMBER', 'ADMIN') OR (public.get_my_role() = 'LEADER' AND (SELECT leader_scope FROM public.user_profiles WHERE id = auth.uid()) = 'TENANT'))
    AND
    tenant_id = public.get_my_tenant_id()
);

-- NEW POLICY: PLATFORM LEADERS (See GOVERNANCE signals across ALL tenants)
-- They CANNOT see OPERATIONAL signals (sanitization enforcement)
CREATE POLICY "Platform Scope Access" ON public.intelligence_signals
FOR SELECT TO authenticated
USING (
    public.get_my_role() = 'LEADER' 
    AND 
    (SELECT leader_scope FROM public.user_profiles WHERE id = auth.uid()) = 'PLATFORM'
    AND
    layer = 'GOVERNANCE'
);

-- 4. UPDATE VIEW LOGIC FOR PROFILES (Optional but good)
-- Ensure Platform Leaders can't see individual users in diverse tenants? 
-- Existing policy "Members and Managers see tenant colleagues" is fine. 
-- We might need to allow Platform Leaders to see *Tenant* list.

DROP POLICY IF EXISTS "Users see own tenant" ON public.tenants;
CREATE POLICY "Users see own tenant" ON public.tenants
FOR SELECT TO authenticated
USING (
    id = public.get_my_tenant_id()
    OR
    (public.get_my_role() = 'LEADER' AND (SELECT leader_scope FROM public.user_profiles WHERE id = auth.uid()) = 'PLATFORM')
);
