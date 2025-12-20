import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'
import { AlertCircle, CheckCircle2, RefreshCw, Activity, ArrowUpRight } from 'lucide-react'
import { RunDiagnosticsButton } from '@/components/dashboard/run-diagnostics-button'
import { ApprovalActions } from '@/components/dashboard/approval-actions'

import { createClient as createAdminClient } from '@supabase/supabase-js'

export async function ManagerView({ tenantId, slaPolicy }: { tenantId: string, slaPolicy?: string }) {
    const supabase = await createClient()

    // 2. Fetch Tasks for Metrics
    const { data: allTasks } = await supabase
        .from('tasks')
        .select('id, status, title, priority, created_at, sla_deadline, assignee_id, updated_at')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })

    // Fetch pending approvals for tasks
    const { data: approvals } = await supabase
        .from('task_approvals')
        .select('id, task_id')
        .eq('tenant_id', tenantId)
        .eq('status', 'PENDING')

    // Create a map of task_id to approval_id for quick lookup
    const approvalMap: Record<string, string> = {}
    approvals?.forEach(approval => {
        approvalMap[approval.task_id] = approval.id
    })

    // Fetch Users via Admin API to get emails (since raw profile doesn't have it)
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

    // 3. Fetch Signals (Incidents)
    const { data: signals } = await supabase
        .from('intelligence_signals')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(5)

    // --- Aggregations ---
    const activeInstances = allTasks?.filter(t => t.status !== 'DONE' && t.status !== 'TODO').length || 0
    const riskInstances = allTasks?.filter(t => t.priority === 'CRITICAL' && t.status !== 'DONE').length || 0

    // Compute Avg Completion (hours)
    const completedWithDuration = allTasks?.filter(t => t.status === 'DONE' && t.created_at && t.updated_at) || []
    let avgCompletionText = "—"

    if (completedWithDuration.length > 0) {
        const totalDurationHours = completedWithDuration.reduce((acc, t) => {
            const start = new Date(t.created_at).getTime()
            const end = new Date(t.updated_at).getTime()
            return acc + (end - start) / (1000 * 60 * 60)
        }, 0)
        const avg = Math.round(totalDurationHours / completedWithDuration.length)
        avgCompletionText = `~${avg}h`
    }

    const slaTarget = slaPolicy === 'Critical' ? 24 : 48

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Control Bar */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Process Overview</h2>
                    <p className="text-xs text-slate-500 font-mono">cluster: {tenantId.split('-')[0]}-primary</p>
                </div>
                <RunDiagnosticsButton />
            </div>

            {/* 1. Cluster Health Overview (Metrics) */}
            <div className="grid gap-4 md:grid-cols-4">
                <Card className="bg-white border-slate-200 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Active Instances</CardTitle>
                        <RefreshCw className="h-4 w-4 text-blue-500 animate-spin-slow" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">{activeInstances}</div>
                        <p className="text-xs text-slate-500 mt-1">Running processes</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-slate-200 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Avg Completion</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">{avgCompletionText}</div>
                        <p className="text-xs text-slate-500 mt-1">Target: {slaTarget}h (Target Deviation)</p>
                    </CardContent>
                </Card>
                <Card className={`border-slate-200 shadow-sm ${riskInstances > 0 ? 'bg-red-50 border-red-200' : 'bg-white'}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className={`text-xs font-medium uppercase tracking-wider ${riskInstances > 0 ? 'text-red-600' : 'text-slate-500'}`}>Critical Issues</CardTitle>
                        <AlertCircle className={`h-4 w-4 ${riskInstances > 0 ? 'text-red-600' : 'text-slate-400'}`} />
                    </CardHeader>
                    <CardContent>
                        <div className={`text-2xl font-bold ${riskInstances > 0 ? 'text-red-700' : 'text-slate-900'}`}>{riskInstances}</div>
                        <p className={`text-xs mt-1 ${riskInstances > 0 ? 'text-red-600 font-medium' : 'text-slate-500'}`}>Requires intervention</p>
                    </CardContent>
                </Card>
                <Card className="bg-white border-slate-200 shadow-sm">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">System Health</CardTitle>
                        <Activity className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-emerald-700">98.2%</div>
                        <p className="text-xs text-slate-500 mt-1">Uptime (30d)</p>
                    </CardContent>
                </Card>
            </div>

            {/* 2. Main Content Split: Instances & Incidents */}
            <div className="grid gap-6 md:grid-cols-3">

                {/* Left: Process Instances (2 Cols) */}
                <div className="md:col-span-2 space-y-4">
                    <div className="flex items-center justify-between border-b pb-2">
                        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600">Recent Process Instances</h3>
                        <Link href="/dashboard/tasks" className="text-xs text-blue-600 hover:underline flex items-center gap-1">
                            View all <ArrowUpRight className="w-3 h-3" />
                        </Link>
                    </div>

                    <div className="bg-white rounded-md border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-500 font-medium border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3">State</th>
                                    <th className="px-4 py-3">Process ID</th>
                                    <th className="px-4 py-3">Definition Name</th>
                                    <th className="px-4 py-3">Assignee</th>
                                    <th className="px-4 py-3">Start Time</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {allTasks?.slice(0, 8).map((task) => (
                                    <tr key={task.id} className="hover:bg-slate-50 transition-colors group">
                                        <td className="px-4 py-3">
                                            {task.status === 'DONE' && <Badge variant="outline" className="text-emerald-600 border-emerald-200 bg-emerald-50">COMPLETED</Badge>}
                                            {task.status === 'IN_PROGRESS' && <Badge variant="outline" className="text-blue-600 border-blue-200 bg-blue-50">ACTIVE</Badge>}
                                            {task.status === 'TODO' && <Badge variant="outline" className="text-slate-500">SCHEDULED</Badge>}
                                            {task.status === 'WAITING_APPROVAL' && <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">AWAITING APPROVAL</Badge>}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{task.id.slice(0, 8)}</td>
                                        <td className="px-4 py-3 font-medium text-slate-800">
                                            <Link href={`/dashboard/tasks/${task.id}`} className="hover:text-blue-600 hover:underline">
                                                {task.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600">
                                            {task.assignee_id ? (userMap[task.assignee_id] || 'Unknown User') : <span className="text-slate-400 italic">Unassigned</span>}
                                        </td>
                                        <td className="px-4 py-3 text-slate-500 text-xs font-mono">{new Date(task.created_at).toLocaleTimeString()}</td>
                                        <td className="px-4 py-3 text-right">
                                            {task.status === 'WAITING_APPROVAL' && approvalMap[task.id] ? (
                                                <div className="flex items-center justify-end gap-2">
                                                    <ApprovalActions
                                                        taskId={task.id}
                                                        approvalId={approvalMap[task.id]}
                                                        taskTitle={task.title}
                                                    />
                                                </div>
                                            ) : (
                                                <Button size="sm" variant="ghost" className="h-6 w-6 p-0" asChild>
                                                    <Link href={`/dashboard/tasks/${task.id}`}>
                                                        <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                                                    </Link>
                                                </Button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right: Operational Insights & Incidents */}
                <div className="space-y-6">
                    {/* Workload Distribution */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600 flex items-center gap-2">
                            Workload Distribution
                        </h3>
                        <div className="bg-white rounded-md border border-slate-200 shadow-sm p-4 space-y-3">
                            {/* Compute Workload */}
                            {(() => {
                                const distribution: Record<string, number> = {}
                                allTasks?.filter(t => t.status !== 'DONE').forEach(t => {
                                    const k = t.assignee_id || 'Unassigned'
                                    distribution[k] = (distribution[k] || 0) + 1
                                })
                                // Sort by count desc
                                const sorted = Object.entries(distribution).sort(([, a], [, b]) => b - a).slice(0, 5)

                                if (sorted.length === 0) return <p className="text-xs text-slate-400 italic">No active tasks distributed.</p>

                                return sorted.map(([id, count]) => {
                                    const name = id === 'Unassigned' ? 'Unassigned' : (userMap[id] || 'Unknown User')
                                    const max = sorted[0][1]
                                    const percent = (count / max) * 100
                                    return (
                                        <div key={id} className="space-y-1">
                                            <div className="flex justify-between text-xs font-medium text-slate-700">
                                                <span>{name}</span>
                                                <span>{count}</span>
                                            </div>
                                            <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                                                <div className="h-full bg-slate-800 rounded-full" style={{ width: `${percent}%` }} />
                                            </div>
                                        </div>
                                    )
                                })
                            })()}
                        </div>
                    </div>

                    <h3 className="text-sm font-bold uppercase tracking-wide text-slate-600 flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-slate-500" />
                        Detected Anomalies
                    </h3>

                    <div className="space-y-3">
                        {signals?.map(signal => (
                            <div key={signal.id} className="bg-white p-3 rounded-md border border-slate-200 shadow-sm hover:border-slate-400 transition-colors">
                                <div className="flex items-start justify-between mb-2">
                                    <Badge variant="outline" className={`text-[10px] font-bold ${signal.severity === 'CRITICAL' ? 'border-red-500 text-red-600' :
                                        signal.severity === 'HIGH' ? 'border-orange-500 text-orange-600' : 'border-blue-500 text-blue-600'
                                        }`}>
                                        {signal.severity}
                                    </Badge>
                                    <span className="text-[10px] text-slate-400 font-mono">{new Date(signal.created_at).toLocaleTimeString()}</span>
                                </div>
                                <h4 className="text-sm font-semibold text-slate-800 leading-tight mb-1">{signal.title}</h4>
                                <p className="text-xs text-slate-500 line-clamp-2">{signal.description}</p>

                                <div className="mt-3 pt-2 border-t border-slate-50 flex items-center gap-2">
                                    <div className="text-[10px] font-mono text-slate-400 uppercase">Impact Analysis:</div>
                                    <div className="h-1 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                        <div className={`h-full ${signal.severity === 'CRITICAL' ? 'bg-red-500' : 'bg-blue-500'}`} style={{ width: '75%' }} />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {(!signals || signals.length === 0) && (
                            <div className="border border-dashed border-slate-300 rounded-md p-6 text-center">
                                <CheckCircle2 className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                                <span className="text-xs text-slate-500 font-medium">No active anomalies</span>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    )
}
