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

    // Fetch Context Data for AI
    let contextData = {}
    if (role === 'LEADER') {
        // Phase 4: Leader sees ALL signals (Cross-Tenant)
        const { data: signals } = await supabase.from('intelligence_signals').select('*, tenants(slug)')
        contextData = { role, signals }
    } else if (role === 'MANAGER') {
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
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
                        <p className="text-slate-500">
                            {role === 'LEADER' && 'Executive Intelligence View'}
                            {role === 'MANAGER' && 'Operational Command Center'}
                            {role === 'TEAM_MEMBER' && 'My Workspace'}
                            {role === 'ADMIN' && 'System Administration'}
                        </p>
                    </div>
                    <div className="text-right">
                        <div className="text-sm font-medium text-slate-900">{user.email}</div>
                        <div className="text-xs text-slate-500">{role}</div>
                    </div>
                </div>
            </header>

            <main>
                {/* Role-Based Rendering */}
                {role === 'LEADER' && <LeaderView tenantId={tenant_id} />}
                {(role === 'MANAGER' || role === 'ADMIN') && <ManagerView tenantId={tenant_id} />}
                {role === 'TEAM_MEMBER' && <TeamView userId={user.id} />}
            </main>

            <ChatWidget context={contextData} />
        </div>
    )
}
