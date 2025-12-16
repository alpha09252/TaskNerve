import { getTasks } from '@/app/actions/tasks'
import { TaskList } from '@/components/tasks/task-list'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default async function TasksPage() {
    const tasks = await getTasks()

    return (
        <div className="p-8 space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Tasks</h1>
                <Button asChild>
                    <Link href="/dashboard/tasks/new">Create Task</Link>
                </Button>
            </div>

            <TaskList tasks={tasks} />
        </div>
    )
}
