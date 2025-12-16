import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { triggerAnalysis } from '@/app/actions/analyze'
import Link from 'next/link'
import { AlertCircle, Clock, CheckCircle2, PlayCircle, StopCircle, RefreshCw, Terminal, Activity, ArrowUpRight } from 'lucide-react'

export async function ManagerView({ tenantId }: { tenantId: string }) {
    const supabase = await createClient()

    // 2. Fetch Tasks for Metrics
    const { data: allTasks } = await supabase
        .from('tasks')
        .select('id, status, title, priority, created_at, sla_deadline, assignee_id')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })

    // 3. Fetch Signals (Incidents)
    const { data: signals } = await supabase
        .from('intelligence_signals')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false })
        .limit(5)

    // --- Aggregations ---
    const now = new Date()
    const activeInstances = allTasks?.filter(t => t.status !== 'DONE' && t.status !== 'TODO').length || 0
    const completedInstances = allTasks?.filter(t => t.status === 'DONE').length || 0
    const riskInstances = allTasks?.filter(t => t.priority === 'CRITICAL' && t.status !== 'DONE').length || 0

    return (
        <div className="p-6 space-y-6 animate-in fade-in duration-500">
            {/* Control Bar */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-semibold text-slate-900 tracking-tight">Process Overview</h2>
                    <p className="text-xs text-slate-500 font-mono">cluster: {tenantId.split('-')[0]}-primary</p>
                </div>
                <form action={async () => {
                    'use server'
                    await triggerAnalysis()
                }}>
                    <Button size="sm" variant="outline" className="gap-2 text-xs font-mono border-slate-300 hover:bg-slate-100">
                        <Terminal className="w-3.5 h-3.5" />
                        RUN_DIAGNOSTICS
                    </Button>
                </form>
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
                        <CardTitle className="text-xs font-medium uppercase text-slate-500 tracking-wider">Completed</CardTitle>
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold text-slate-900">{completedInstances}</div>
                        <p className="text-xs text-slate-500 mt-1">Successfully terminated</p>
                    </CardContent>
                </Card>
                <Card className={`border-slate-200 shadow-sm ${riskInstances > 0 ? 'bg-red-50 border-red-200' : 'bg-white'}`}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className={`text-xs font-medium uppercase tracking-wider ${riskInstances > 0 ? 'text-red-600' : 'text-slate-500'}`}>Critical Incidents</CardTitle>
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
                                            {task.status === 'WAITING_APPROVAL' && <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">HALTED</Badge>}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{task.id.slice(0, 8)}</td>
                                        <td className="px-4 py-3 font-medium text-slate-800">{task.title}</td>
                                        <td className="px-4 py-3 text-slate-500 text-xs font-mono">{new Date(task.created_at).toLocaleTimeString()}</td>
                                        <td className="px-4 py-3 text-right">
                                            <Link href={`/dashboard/tasks/${task.id}`}>
                                                <Button size="sm" variant="ghost" className="h-6 w-6 p-0">
                                                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                                                </Button>
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Right: Incidents / Signals (1 Col) */}
                <div className="space-y-4">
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
