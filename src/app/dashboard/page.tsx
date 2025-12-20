import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { LeaderView } from '@/components/dashboard/leader-view'
import { ManagerView } from '@/components/dashboard/manager-view'
import { TeamView } from '@/components/dashboard/team-view'

import { ChatWidget } from '@/components/chat/chat-widget'

// Server Component (Async)
export default async function DashboardPage() {
    const supabase = await createClient()

    // Get User
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // Get Profile (Role & Tenant)
    const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    if (!profile) {
        return <div>Error: Profile not found.</div>
    }

    const { role, tenant_id } = profile

    // 2b. Check Onboarding Status (for ADMIN/MANAGER/TENANT_ADMIN)
    let tenantConfig = null
    if (role === 'ADMIN' || role === 'MANAGER' || role === 'TENANT_ADMIN') {
        const { data: config } = await supabase.from('tenant_config').select('onboarded, default_sla_policy').eq('tenant_id', tenant_id).single()
        tenantConfig = config
    }
    const isTenantOnboarded = tenantConfig?.onboarded

    // Fetch Context Data for AI
    let contextData = {}
    if (role === 'LEADER') {
        // Phase 4: Leader sees ALL signals (Cross-Tenant)
        const { data: signals } = await supabase.from('intelligence_signals')
            .select('*, tenants(slug)')
            .order('created_at', { ascending: false })
            .limit(20)
        contextData = { role, signals }
    } else if (role === 'MANAGER' || role === 'TENANT_ADMIN') {
        const { count: pending } = await supabase.from('task_approvals').select('*', { count: 'exact', head: true }).eq('tenant_id', tenant_id).eq('status', 'PENDING')
        const { count: tasks } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('tenant_id', tenant_id)
        contextData = { role, stats: { pending_approvals: pending, total_tasks: tasks } }
    } else {
        contextData = { role, user: user.email }
    }

    return (
        <div className="p-8 space-y-8">
            <header>
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
                            {(role === 'TENANT_ADMIN' || role === 'ADMIN') ? 'Tenant Administration' : 'Dashboard'}
                        </h1>
                        <p className="text-slate-500">
                            {role === 'LEADER' && 'Executive Intelligence View'}
                            {role === 'MANAGER' && 'Operational Command Center'}
                            {(role === 'TENANT_ADMIN' || role === 'ADMIN') && 'Policy, access, and operational boundaries'}
                            {role === 'TEAM_MEMBER' && 'My Workspace'}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="text-sm font-medium text-slate-900">{user.email}</div>
                        <div className="text-xs text-slate-500">{role}</div>
                    </div>
                </div>

                {(role === 'TENANT_ADMIN' || role === 'ADMIN') && !isTenantOnboarded && (
                    <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-amber-100 rounded-full text-amber-600">⚠️</div>
                            <div>
                                <h4 className="text-sm font-bold text-amber-800">Governance Setup Required</h4>
                                <p className="text-xs text-amber-700">Your tenant has not been configured yet. Please set up your regions and SLAs.</p>
                            </div>
                        </div>
                        <a href="/admin/tenant-setup" className="text-xs font-bold bg-amber-600 text-white px-4 py-2 rounded hover:bg-amber-700">
                            Complete Setup →
                        </a>
                    </div>
                )}


            </header>

            <main>
                {/* Role-Based Rendering */}
                {/* Leaders AND Tenant Admins see Governance/Signals */}
                {(role === 'LEADER' || role === 'TENANT_ADMIN') && <LeaderView tenantId={tenant_id} />}

                {/* Managers and Admins (Debug) see Operations */}
                {/* Managers and Admins (Debug) see Operations */}
                {(role === 'MANAGER' || role === 'ADMIN') && <ManagerView tenantId={tenant_id} slaPolicy={tenantConfig?.default_sla_policy} />}

                {role === 'TEAM_MEMBER' && (
                    /* Server-side fetch for specific user tasks to ensure hydration */
                    /* Note: explicit type cast if needed, or pass directly as 'any' if types mismatch slightly */
                    <TeamView
                        userId={user.id}
                        initialTasks={await (async () => {
                            const { data } = await supabase
                                .from('tasks')
                                .select('*')
                                .eq('assignee_id', user.id)
                                .neq('status', 'DELETED')
                                .order('created_at', { ascending: false })
                            return data || []
                        })()}
                    />
                )}
            </main>

            {role !== 'LEADER' && <ChatWidget context={contextData} role={role} />}
        </div>
    )
}
