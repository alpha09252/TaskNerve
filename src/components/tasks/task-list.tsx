'use client'

import { Task } from '@/app/actions/tasks'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Clock } from 'lucide-react'
import Link from 'next/link'

function TaskCard({ task, userMap }: { task: Task, userMap: Record<string, string> }) {
    // Priority Border Color
    const borderClass = {
        'CRITICAL': 'border-l-red-600',
        'HIGH': 'border-l-orange-500',
        'MEDIUM': 'border-l-blue-500',
        'LOW': 'border-l-slate-300'
    }[task.priority || 'MEDIUM']

    // SLA Calculation
    const getSLAStatus = () => {
        if (!task.sla_deadline) return null

        // SLA Paused Check
        if (task.status === 'WAITING_APPROVAL') {
            return { text: 'Approval pending — SLA countdown paused', color: 'text-amber-600', icon: Clock }
        }

        const now = new Date().getTime()
        const diff = new Date(task.sla_deadline).getTime() - now

        // Overdue
        if (diff < 0) {
            const daysOver = Math.ceil(Math.abs(diff) / (1000 * 60 * 60 * 24))
            return { text: `${daysOver}d Overdue`, color: 'text-red-600', icon: AlertCircle }
        }

        // Future
        const hoursLeft = Math.floor(diff / (1000 * 60 * 60))
        if (hoursLeft < 48) {
            return { text: `${hoursLeft}h Remaining`, color: 'text-orange-600', icon: Clock }
        }

        const daysLeft = Math.ceil(diff / (1000 * 60 * 60 * 24))
        return { text: `${daysLeft}d Left`, color: 'text-slate-500', icon: Clock }
    }
    const sla = getSLAStatus()

    const assigneeName = task.assignee_id ? userMap[task.assignee_id] || 'Unknown' : 'Unassigned'

    return (
        <Link href={`/dashboard/tasks/${task.id}`} className="block group">
            <Card className={`border-l-4 ${borderClass} shadow-sm hover:shadow-md transition-all`}>
                <CardContent className="p-4 flex items-center justify-between">
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm text-slate-900 group-hover:text-blue-700 transition-colors">
                                {task.title}
                            </h4>
                            {task.status === 'WAITING_APPROVAL' && (
                                <Badge variant="outline" className="text-[10px] py-0 h-5 border-amber-500 text-amber-600">Awaiting Manager Approval</Badge>
                            )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                            <span>ID: {task.id.slice(0, 8)}</span>
                            <span>Assignee: {assigneeName}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-6">
                        {sla && (
                            <div className={`flex items-center gap-1.5 text-xs font-bold ${sla.color} bg-slate-50 px-2 py-1 rounded-full`}>
                                <sla.icon className="w-3.5 h-3.5" />
                                {sla.text}
                            </div>
                        )}
                        <Badge variant="secondary" className="font-mono text-[10px] uppercase">
                            {task.status}
                        </Badge>
                    </div>
                </CardContent>
            </Card>
        </Link>
    )
}

export function TaskList({ tasks, userMap }: { tasks: Task[], userMap: Record<string, string> }) {
    if (tasks.length === 0) return <div className="text-slate-500 italic text-sm">No tasks in this queue.</div>
    return <div className="space-y-2">{tasks.map(t => <TaskCard key={t.id} task={t} userMap={userMap} />)}</div>
}
