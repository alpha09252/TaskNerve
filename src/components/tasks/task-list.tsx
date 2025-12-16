'use client'

import { Task } from '@/app/actions/tasks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { format } from 'date-fns'

export function TaskList({ tasks }: { tasks: Task[] }) {
    if (tasks.length === 0) {
        return (
            <div className="text-center py-10 text-slate-500">
                No tasks found. Create one to get started.
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {tasks.map((task) => (
                <Card key={task.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">
                            {task.title}
                        </CardTitle>
                        <Badge variant={
                            task.status === 'DONE' ? 'default' :
                                task.status === 'IN_PROGRESS' ? 'secondary' : 'outline'
                        }>
                            {task.status}
                        </Badge>
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-slate-500 mb-2">{task.description}</p>
                        <div className="flex justify-between text-xs text-slate-400">
                            <span>Priority: {task.priority}</span>
                            <span>Due: {task.sla_deadline ? format(new Date(task.sla_deadline), 'PPP') : 'None'}</span>
                        </div>
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}
