'use client'

import { useTransition } from 'react'
import { assignTask } from '@/app/actions/management'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

interface Assignee {
    id: string
    name: string
    role: string
}

interface ReassignSelectProps {
    taskId: string
    currentAssigneeId: string | null
    assignees: Assignee[]
    disabled?: boolean
}

export function ReassignSelect({ taskId, currentAssigneeId, assignees, disabled }: ReassignSelectProps) {
    const [isPending, startTransition] = useTransition()

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newAssigneeId = e.target.value
        const assigneeName = assignees.find(a => a.id === newAssigneeId)?.name || 'User'

        startTransition(async () => {
            try {
                await assignTask(taskId, newAssigneeId)
                toast.success(`Task reassigned to ${assigneeName}`)
            } catch (error) {
                console.error(error)
                toast.error('Failed to reassign task')
            }
        })
    }

    return (
        <div className="relative flex items-center">
            <select
                className="text-xs border rounded p-1 max-w-[140px] pr-6 truncate bg-white focus:ring-2 focus:ring-blue-500 outline-none disabled:opacity-50"
                defaultValue={currentAssigneeId || ""}
                onChange={handleChange}
                disabled={disabled || isPending}
            >
                <option value="" disabled>Reassign...</option>
                {assignees.map(u => (
                    <option key={u.id} value={u.id}>
                        {u.name}
                    </option>
                ))}
            </select>
            {isPending && (
                <div className="absolute right-1 pointer-events-none">
                    <Loader2 className="h-3 w-3 text-blue-600 animate-spin" />
                </div>
            )}
        </div>
    )
}
