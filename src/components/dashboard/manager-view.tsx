import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { triggerAnalysis } from '@/app/actions/analyze'
import Link from 'next/link'

export async function ManagerView({ tenantId }: { tenantId: string }) {
    const supabase = await createClient()

    // 1. Fetch Approvals
    const { data: approvals } = await supabase
        .from('task_approvals')
        .select(`
            id, task_id, status, requested_at,
            tasks ( title, assignee_id )
        `)
        .eq('tenant_id', tenantId)
        .eq('status', 'PENDING')
        .order('requested_at', { ascending: false })

    // 2. Fetch Task Stats
    const { count: pendingCount } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('status', 'TODO')
    const { count: activeCount } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('status', 'IN_PROGRESS')
    const { count: completedCount } = await supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('tenant_id', tenantId).eq('status', 'DONE')

    return (
        <div className="space-y-8">
            {/* Stats Row */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Pending Approvals</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold">{approvals?.length || 0}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Active Tasks</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold">{activeCount}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Backlog</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold">{pendingCount}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Completed</CardTitle></CardHeader>
                    <CardContent><div className="text-2xl font-bold">{completedCount}</div></CardContent>
                </Card>
            </div>

            {/* Actions */}
            <div className="flex justify-end">
                <form action={async () => {
                    'use server'
                    await triggerAnalysis()
                }}>
                    <Button variant="outline" className="border-red-200 hover:bg-red-50 text-red-700">
                        Run Intelligence Analysis
                    </Button>
                </form>
            </div>

            {/* Approval Queue */}
            <div className="space-y-4">
                <h2 className="text-xl font-semibold tracking-tight">Approval Queue</h2>
                <div className="grid gap-4">
                    {approvals?.map((approval) => (
                        <Card key={approval.id}>
                            <CardHeader className="pb-3">
                                <div className="flex justify-between">
                                    <div className="space-y-1">
                                        <CardTitle className="text-base">
                                            {/* @ts-expect-error join */}
                                            {approval.tasks?.title || 'Unknown Task'}
                                        </CardTitle>
                                        <CardDescription>Requested on {new Date(approval.requested_at).toLocaleDateString()}</CardDescription>
                                    </div>
                                    <Badge>Pending Review</Badge>
                                </div>
                            </CardHeader>
                            <CardFooter className="flex justify-end gap-2">
                                <Link href={`/dashboard/tasks/${approval.task_id}`}>
                                    <Button variant="secondary" size="sm">View Task</Button>
                                </Link>
                            </CardFooter>
                        </Card>
                    ))}
                    {(!approvals || approvals.length === 0) && (
                        <div className="text-center p-8 text-slate-500 border rounded-lg border-dashed">
                            No pending approvals.
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
