-- 7. Intelligence Signals
CREATE TABLE public.intelligence_signals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    signal_type TEXT NOT NULL CHECK (signal_type IN ('RISK', 'BOTTLENECK', 'ANOMALY', 'TREND')),
    severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 8. Tenant Configuration
CREATE TABLE public.tenant_config (
    tenant_id UUID PRIMARY KEY REFERENCES public.tenants(id),
    primary_region TEXT NOT NULL,
    timezone TEXT NOT NULL,
    working_hours_start TIME NOT NULL,
    working_hours_end TIME NOT NULL,
    default_sla_policy TEXT NOT NULL CHECK (default_sla_policy IN ('Standard', 'Critical')),
    onboarded BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- 9. Tenant Baselines (Historical Data)
CREATE TABLE public.tenant_baselines (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    metric_name TEXT NOT NULL,
    avg_value NUMERIC,
    std_dev NUMERIC,
    sample_size INTEGER,
    updated_at TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT unique_baseline UNIQUE (tenant_id, metric_name)
);

-- Indexes
CREATE INDEX idx_signals_tenant ON public.intelligence_signals(tenant_id);
CREATE INDEX idx_signals_type ON public.intelligence_signals(signal_type);
CREATE INDEX idx_signals_severity ON public.intelligence_signals(severity);

-- Enable RLS
ALTER TABLE public.intelligence_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tenant_baselines ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- TENANT CONFIG
-- Split into two policies: one for tenant admins, one for global admins
CREATE POLICY "Tenant admins manage config" ON public.tenant_config
FOR ALL TO authenticated USING (
    public.get_my_role() = 'TENANT_ADMIN'
    AND
    tenant_id = public.get_my_tenant_id()
);

CREATE POLICY "Global admins manage all config" ON public.tenant_config
FOR ALL TO authenticated USING (
    public.get_my_role() = 'ADMIN'
);

-- SIGNALS
-- Admin sees all.
CREATE POLICY "Admin sees all signals" ON public.intelligence_signals
FOR ALL TO authenticated USING (public.get_my_role() = 'ADMIN');

-- Managers/Members see own tenant signals.
CREATE POLICY "Tenant users see own signals" ON public.intelligence_signals
FOR SELECT TO authenticated USING (
    public.get_my_role() IN ('TEAM_MEMBER', 'MANAGER')
    AND
    tenant_id = public.get_my_tenant_id()
);

-- LEADERS SEE ALL SIGNALS (The "Explainable Intelligence" Layer)
-- This allows Leaders to query this table freely across tenants.
CREATE POLICY "Leaders see all signals" ON public.intelligence_signals
FOR SELECT TO authenticated USING (public.get_my_role() = 'LEADER');


-- BASELINES
-- Admin manages.
CREATE POLICY "Admin manages baselines" ON public.tenant_baselines
FOR ALL TO authenticated USING (public.get_my_role() = 'ADMIN');

-- System (Service Role) will usually write these, but if we run analysis via Admin user context (Server Action), Admin needs write.
-- Leaders might want to read baselines too.
CREATE POLICY "Leaders see baselines" ON public.tenant_baselines
FOR SELECT TO authenticated USING (public.get_my_role() = 'LEADER');
