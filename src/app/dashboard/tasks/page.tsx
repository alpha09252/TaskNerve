import { getTasks } from '@/app/actions/tasks'
import { TaskList } from '@/components/tasks/task-list'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { ShieldAlert, CalendarClock, Layers } from 'lucide-react'

export default async function TasksPage() {
    const tasks = await getTasks()

    // Grouping Logic
    const now = new Date()
    const riskTasks = tasks.filter(t => {
        if (!t.sla_deadline || t.status === 'DONE') return false
        return new Date(t.sla_deadline) < now || t.priority === 'CRITICAL'
    })

    const upcomingTasks = tasks.filter(t => {
        if (!t.sla_deadline || t.status === 'DONE') return false
        const diff = new Date(t.sla_deadline).getTime() - now.getTime()
        const days = diff / (1000 * 3600 * 24)
        return days >= 0 && days <= 2 && t.priority !== 'CRITICAL'
    })

    const normalTasks = tasks.filter(t => !riskTasks.includes(t) && !upcomingTasks.includes(t))

    return (
        <div className="p-8 space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between border-b pb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">Execution Board</h1>
                    <p className="text-sm text-slate-500">Task triage and SLA management.</p>
                </div>
                <Button asChild className="bg-slate-900 text-white hover:bg-slate-800">
                    <Link href="/dashboard/tasks/new">Initiate Workflow</Link>
                </Button>
            </div>

            {/* Section 1: At Risk */}
            {riskTasks.length > 0 && (
                <div className="space-y-4">
                    <h2 className="text-sm font-bold text-red-600 uppercase tracking-widest flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4" />
                        Critical Attention Required
                    </h2>
                    <TaskList tasks={riskTasks} />
                </div>
            )}

            {/* Section 2: Due Soon */}
            <div className="space-y-4">
                <h2 className="text-sm font-bold text-amber-600 uppercase tracking-widest flex items-center gap-2">
                    <CalendarClock className="w-4 h-4" />
                    Upcoming Deadlines (48h)
                </h2>
                <TaskList tasks={upcomingTasks} />
            </div>

            {/* Section 3: Backlog/Normal */}
            <div className="space-y-4">
                <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                    <Layers className="w-4 h-4" />
                    Standard Execution Queue
                </h2>
                <div className="opacity-80 hover:opacity-100 transition-opacity">
                    <TaskList tasks={normalTasks} />
                </div>
            </div>
        </div>
    )
}
