import { createClient } from '@/lib/supabase/server'
import { Card, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export async function TeamView({ userId }: { userId: string }) {
    const supabase = await createClient()

    const { data: myTasks } = await supabase
        .from('tasks')
        .select('*')
        .eq('assignee_id', userId)
        .neq('status', 'DONE')
        .order('priority', { ascending: false })

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold tracking-tight">My Active Tasks</h2>
            <div className="grid gap-4">
                {myTasks?.map((task) => (
                    <Card key={task.id}>
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                    <CardTitle className="text-base">{task.title}</CardTitle>
                                    <div className="flex gap-2">
                                        <Badge variant="outline">{task.priority}</Badge>
                                        <Badge variant={task.status === 'IN_PROGRESS' ? 'default' : 'secondary'}>
                                            {task.status}
                                        </Badge>
                                    </div>
                                </div>
                                {task.sla_deadline && (
                                    <div className="text-xs font-mono text-red-600 bg-red-50 px-2 py-1 rounded">
                                        Due: {new Date(task.sla_deadline).toLocaleDateString()}
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardFooter>
                            <Link href={`/dashboard/tasks/${task.id}`}>
                                <Button variant="ghost" size="sm" className="w-full">Open Task</Button>
                            </Link>
                        </CardFooter>
                    </Card>
                ))}
                {(!myTasks || myTasks.length === 0) && (
                    <div className="text-center p-12 text-slate-500 border rounded-lg border-dashed">
                        You have no active tasks.
                    </div>
                )}
            </div>
        </div>
    )
}
