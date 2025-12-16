-- 4. Tasks Table
CREATE TABLE public.tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'TODO' CHECK (status IN ('TODO', 'IN_PROGRESS', 'WAITING_APPROVAL', 'BLOCKED', 'DONE')),
    priority TEXT NOT NULL DEFAULT 'MEDIUM' CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    assignee_id UUID REFERENCES public.user_profiles(id),
    reporter_id UUID REFERENCES public.user_profiles(id),
    parent_id UUID REFERENCES public.tasks(id), -- Subtasks
    sla_deadline TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    deleted_at TIMESTAMPTZ
);

-- 5. Task Dependencies (Blockers)
CREATE TABLE public.task_dependencies (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    blocker_task_id UUID NOT NULL REFERENCES public.tasks(id),
    blocked_task_id UUID NOT NULL REFERENCES public.tasks(id),
    created_at TIMESTAMPTZ DEFAULT now(),
    CONSTRAINT unique_dependency UNIQUE (blocker_task_id, blocked_task_id)
);

-- 6. Task Approvals
CREATE TABLE public.task_approvals (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tenant_id UUID NOT NULL REFERENCES public.tenants(id),
    task_id UUID NOT NULL REFERENCES public.tasks(id),
    approver_role TEXT NOT NULL CHECK (approver_role IN ('MANAGER', 'ADMIN')),
    status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED')),
    approver_id UUID REFERENCES public.user_profiles(id), -- Specific person who approved
    comment TEXT,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_tasks_tenant ON public.tasks(tenant_id);
CREATE INDEX idx_tasks_assignee ON public.tasks(assignee_id);
CREATE INDEX idx_tasks_status ON public.tasks(status);
CREATE INDEX idx_task_deps_tenant ON public.task_dependencies(tenant_id);
CREATE INDEX idx_task_approvals_tenant ON public.task_approvals(tenant_id);
CREATE INDEX idx_task_approvals_task ON public.task_approvals(task_id);

-- Enable RLS
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_dependencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_approvals ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES

-- TASKS
-- Admin sees all.
-- Manager/Member see tenant tasks.
-- LEADER SEES NOTHING (Explicitly excluded by not having a policy, default is DENY).

CREATE POLICY "Admin sees all tasks" ON public.tasks
FOR SELECT TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Manager and Member see tenant tasks" ON public.tasks
FOR ALL TO authenticated
USING (
    public.get_my_role() IN ('TEAM_MEMBER', 'MANAGER')
    AND
    tenant_id = public.get_my_tenant_id()
);

-- TASK DEPENDENCIES
CREATE POLICY "Admin sees all deps" ON public.task_dependencies
FOR SELECT TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Manager and Member see tenant deps" ON public.task_dependencies
FOR ALL TO authenticated
USING (
    public.get_my_role() IN ('TEAM_MEMBER', 'MANAGER')
    AND
    tenant_id = public.get_my_tenant_id()
);

-- TASK APPROVALS
CREATE POLICY "Admin sees all approvals" ON public.task_approvals
FOR SELECT TO authenticated
USING (public.get_my_role() = 'ADMIN');

CREATE POLICY "Manager and Member see tenant approvals" ON public.task_approvals
FOR ALL TO authenticated
USING (
    public.get_my_role() IN ('TEAM_MEMBER', 'MANAGER')
    AND
    tenant_id = public.get_my_tenant_id()
);
