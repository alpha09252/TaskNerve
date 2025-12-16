import { getTask } from '@/app/actions/tasks'
import { requestApproval, submitApproval } from '@/app/actions/approvals'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { notFound } from 'next/navigation'

export default async function TaskDetailPage({ params }: { params: { id: string } }) {
    const task = await getTask(params.id)
    if (!task) notFound()

    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    const { data: profile } = await supabase.from('user_profiles').select('role').eq('id', user?.id).single()

    // STRICT REQUIRMENT: Leaders cannot see detailed task views
    if (profile?.role === 'LEADER') {
        return (
            <div className="p-12 text-center space-y-4">
                <h1 className="text-2xl font-bold text-red-600">Access Restricted</h1>
                <p className="text-slate-600">
                    As a Leader, you have access to High-Level Intelligence Signals only.
                    <br />
                    Granular task details are restricted to preserve operational privacy.
                </p>
                <Button variant="outline" asChild>
                    <a href="/dashboard">Return to Intelligence Dashboard</a>
                </Button>
            </div>
        )
    }

    const isManager = profile?.role === 'MANAGER' || profile?.role === 'ADMIN'

    // Fetch active approval if any
    const { data: approval } = await supabase
        .from('task_approvals')
        .select('*')
        .eq('task_id', task.id)
        .eq('status', 'PENDING')
        .single()

    return (
        <div className="p-8 max-w-4xl mx-auto space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">{task.title}</h1>
                    <div className="flex gap-2 mt-2">
                        <Badge variant="outline">{task.priority}</Badge>
                        <Badge>{task.status}</Badge>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-6">
                <div className="col-span-2 space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Description</CardTitle></CardHeader>
                        <CardContent>
                            <p className="whitespace-pre-wrap text-slate-700">{task.description || 'No description provided.'}</p>
                        </CardContent>
                    </Card>

                    {/* Actions Area */}
                    <Card>
                        <CardHeader><CardTitle>Actions</CardTitle></CardHeader>
                        <CardContent className="space-x-2">
                            {/* Standard State Transitions */}
                            {task.status === 'TODO' && (
                                <form action={async () => {
                                    'use server'
                                    const sb = await createClient()
                                    await sb.from('tasks').update({ status: 'IN_PROGRESS' }).eq('id', task.id)
                                }}>
                                    <Button type="submit">Start Progress</Button>
                                </form>
                            )}

                            {/* Appproval Flow */}
                            {task.status === 'IN_PROGRESS' && (
                                <form action={async () => {
                                    'use server'
                                    await requestApproval(task.id)
                                }}>
                                    <Button variant="secondary">Request Approval</Button>
                                </form>
                            )}

                            {/* Manager Review */}
                            {task.status === 'WAITING_APPROVAL' && isManager && approval && (
                                <div className="space-y-2">
                                    <p className="text-sm text-yellow-600 font-semibold">Approval Required</p>
                                    <div className="flex gap-2">
                                        <form action={async () => {
                                            'use server'
                                            await submitApproval(task.id, approval.id, 'APPROVED')
                                        }}>
                                            <Button className="bg-green-600 hover:bg-green-700">Approve</Button>
                                        </form>
                                        <form action={async () => {
                                            'use server'
                                            await submitApproval(task.id, approval.id, 'REJECTED')
                                        }}>
                                            <Button variant="destructive">Reject</Button>
                                        </form>
                                    </div>
                                </div>
                            )}

                            {task.status === 'WAITING_APPROVAL' && !isManager && (
                                <p className="text-sm text-slate-500 italic">Waiting for manager approval...</p>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                        <CardContent className="text-sm space-y-2">
                            <div>
                                <span className="font-semibold">Assignee:</span> {task.assignee?.id || 'Unassigned'}
                            </div>
                            <div>
                                <span className="font-semibold">Created:</span> {new Date(task.created_at).toLocaleDateString()}
                            </div>
                            <div>
                                <span className="font-semibold">SLA:</span> {task.sla_deadline ? new Date(task.sla_deadline).toLocaleDateString() : 'None'}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
