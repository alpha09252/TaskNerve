'use client'

import { Task } from '@/app/actions/tasks'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { AlertCircle, Clock, Link as LinkIcon } from 'lucide-react'
import Link from 'next/link'

function TaskCard({ task }: { task: Task }) {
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
        const daysLeft = Math.ceil((new Date(task.sla_deadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
        if (daysLeft < 0) return { text: `${Math.abs(daysLeft)}d Overdue`, color: 'text-red-600', icon: AlertCircle }
        if (daysLeft <= 2) return { text: `${daysLeft}d Remaining`, color: 'text-orange-600', icon: Clock }
        return { text: `${daysLeft}d Left`, color: 'text-slate-500', icon: Clock }
    }
    const sla = getSLAStatus()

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
                                <Badge variant="outline" className="text-[10px] py-0 h-5 border-amber-500 text-amber-600">Pending Approval</Badge>
                            )}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                            <span>ID: {task.id.slice(0, 8)}</span>
                            {task.assignee_id && <span>Assignee: {task.assignee_id.slice(0, 8)}</span>}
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

export function TaskList({ tasks }: { tasks: Task[] }) {
    if (tasks.length === 0) return <div className="text-slate-500 italic text-sm">No tasks in this queue.</div>
    return <div className="space-y-2">{tasks.map(t => <TaskCard key={t.id} task={t} />)}</div>
}
