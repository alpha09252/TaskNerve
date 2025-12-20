import { getTasks } from '@/app/actions/tasks'
import { TaskList } from '@/components/tasks/task-list'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ShieldAlert, CalendarClock, Layers } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { createClient as createAdminClient } from '@supabase/supabase-js'
import { redirect } from 'next/navigation'

export default async function TasksPage() {
    // --- GOVERNANCE GUARD (AUDIT FIX) ---
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user?.id).single()

    // STRICT BLOCK: Leaders (Governance), Tenant Admins (Policy), and Team Members (Isolation) cannot view the Board.
    if (!profile || profile.role === 'LEADER' || profile.role === 'TEAM_MEMBER' || profile.role === 'TENANT_ADMIN') {
        redirect('/dashboard')
    }
    // ------------------------------------

    const tasks = await getTasks()

    // Fetch Users for assignee names
    const userMap: Record<string, string> = {}
    try {
        const adminClient = createAdminClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!,
            { auth: { persistSession: false } }
        )
        const { data: { users } } = await adminClient.auth.admin.listUsers()
        if (users) {
            users.forEach(u => {
                userMap[u.id] = u.email || 'Unknown'
            })
        }
    } catch (e) {
        console.error('Failed to fetch users for assignee names', e)
    }

    // Grouping Logic
    const now = new Date()
    const pendingTasks = tasks.filter(t => t.status === 'WAITING_APPROVAL')

    const riskTasks = tasks.filter(t => {
        if (!t.sla_deadline || t.status === 'DONE' || t.status === 'WAITING_APPROVAL') return false
        return new Date(t.sla_deadline) < now || t.priority === 'CRITICAL'
    })

    const upcomingTasks = tasks.filter(t => {
        if (!t.sla_deadline || t.status === 'DONE' || t.status === 'WAITING_APPROVAL') return false
        const diff = new Date(t.sla_deadline).getTime() - now.getTime()
        const days = diff / (1000 * 3600 * 24)
        return days >= 0 && days <= 2 && t.priority !== 'CRITICAL'
    })

    const normalTasks = tasks.filter(t => !riskTasks.includes(t) && !upcomingTasks.includes(t) && !pendingTasks.includes(t))

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between border-b pb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">Execution Board</h1>
                    <p className="text-sm text-slate-500">Task triage and SLA management.</p>
                </div>
                {/* Only Managers can initiate workflows. Admins are View/Debug only. */}
                {profile.role === 'MANAGER' && (
                    <Button asChild className="bg-slate-900 text-white hover:bg-slate-800">
                        <Link href="/dashboard/tasks/new">Initiate Workflow</Link>
                    </Button>
                )}
            </div>

            {/* Section 0: Approvals Queue (Manager Only) */}
            {profile.role === 'MANAGER' && pendingTasks.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-sm font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Awaiting Manager Approval
                    </h2>
                    <p className="text-xs text-slate-400 pl-6">Decisions move tasks to the standard execution queue or return them for revision.</p>
                    <TaskList tasks={pendingTasks} userMap={userMap} />
                </div>
            )}

            {/* Section 1: At Risk */}
            {riskTasks.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-sm font-bold text-red-600 uppercase tracking-widest flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Immediate SLA Risk
                    </h2>
                    <TaskList tasks={riskTasks} userMap={userMap} />
                </div>
            )}

            {/* Section 2: Due Soon */}
            <div className="space-y-4">
                <h2 className="text-sm font-bold text-amber-600 uppercase tracking-widest flex items-center gap-2">
                    <CalendarClock className="w-4 h-4" />
                    Upcoming Deadlines (48h)
                </h2>
                <TaskList tasks={upcomingTasks} userMap={userMap} />
            </div>

            {/* Section 3: Backlog/Normal */}
            <div className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    Standard Execution Queue
                </h2>
                <div className="opacity-80 hover:opacity-100 transition-opacity">
                    <TaskList tasks={normalTasks} userMap={userMap} />
                </div>
            </div>
        </div>
    )
}
