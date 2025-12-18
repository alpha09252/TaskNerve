import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, CheckCircle2, Activity, AlertCircle, ShieldAlert } from 'lucide-react'
import { EmbeddedChat } from '@/components/dashboard/embedded-chat'

// --- Visual Components ---
import { SignalEvidence } from '@/components/dashboard/signal-evidence'


function HealthMetricCard({ title, value, subtext, indicatorColor, indicatorType }: {
    title: string, value: React.ReactNode, subtext: string, indicatorColor: string, indicatorType: 'dot' | 'triangle' | 'plus'
}) {
    return (
        <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-bold text-slate-700">{title}</CardTitle>
                {indicatorType === 'dot' && <div className={`w-2.5 h-2.5 rounded-full ${indicatorColor}`} />}
                {indicatorType === 'triangle' && <div className={`w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-b-[8px] ${indicatorColor.replace('bg-', 'border-b-')}`} />}
                {indicatorType === 'plus' && <div className={`flex items-center justify-center w-4 h-4 rounded-full ${indicatorColor} text-white font-bold text-[10px]`}>+</div>}
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
                <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wide">{subtext}</p>
            </CardContent>
        </Card>
    )
}

import { SignalActionButton } from '@/components/dashboard/signal-action-button'

// ... existing code ...

function SignalRow({ title, type, description, date, layer, action, id, tenantId, metadata }: { title: string, type: 'HIGH' | 'MEDIUM' | 'LOW' | 'CRITICAL', description: string, date: string, layer: string, action?: string, id: string, tenantId: string, metadata: any }) {
    const isGov = layer === 'GOVERNANCE'
    const bg = isGov ? 'bg-slate-900 border-slate-800' : (type === 'HIGH' || type === 'CRITICAL') ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'
    const titleColor = isGov ? 'text-white' : 'text-slate-900'
    const descColor = isGov ? 'text-slate-400' : 'text-slate-600'

    // Icon (omitted for brevity, assume unchanged logic or keep existing if possible, but replace tool requires full block if I replace the function)
    // Actually, let's just replace the render part or the function signature and body if easier.
    // I need to add 'id' to props.

    let icon = <AlertCircle className="w-4 h-4 text-blue-500" />
    if (layer === 'GOVERNANCE') icon = <ShieldAlert className="w-4 h-4 text-purple-400" />
    else if (type === 'CRITICAL') icon = <AlertTriangle className="w-4 h-4 text-red-500" />
    else if (type === 'HIGH') icon = <AlertTriangle className="w-4 h-4 text-amber-500" />

    let badgeColor = 'bg-blue-100 text-blue-700'
    if (isGov) badgeColor = 'bg-purple-900 text-purple-100 border-purple-700'
    else if (type === 'CRITICAL') badgeColor = 'bg-red-100 text-red-700 border-red-200'
    else if (type === 'HIGH') badgeColor = 'bg-amber-100 text-amber-700 border-amber-200'

    return (
        <div className={`p-4 rounded-lg border ${bg} flex flex-col gap-3`}>
            <div className="flex gap-3 items-start">
                <div className="mt-1">{icon}</div>
                <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className={`text-sm font-bold ${titleColor}`}>{title}</h4>
                        <Badge variant="outline" className={`${badgeColor} text-[10px] px-1.5 py-0 h-5`}>{layer}</Badge>
                        <span className="text-[10px] text-slate-400 font-mono ml-auto">{new Date(date).toLocaleTimeString()}</span>
                    </div>
                    <p className={`text-xs ${descColor} leading-relaxed`}>{description}</p>
                </div>
            </div>

            {action && (
                <div className={`pl-7 pt-2 border-t ${isGov ? 'border-slate-800' : 'border-slate-100'} flex items-center justify-between`}>
                    <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono uppercase text-slate-400">Recommended Action:</span>
                        <span className={`text-xs font-medium ${isGov ? 'text-purple-300' : 'text-slate-700'}`}>{action}</span>
                        <SignalEvidence tenantId={tenantId} signalMetadata={metadata} />
                    </div>
                    <SignalActionButton signalId={id} actionType={action} />
                </div>
            )}
        </div>
    )
}

export async function LeaderView({ tenantId }: { tenantId: string }) {
    const supabase = await createClient()

    // 1. Fetch Scope (Hardcoded for MVP adaptation)
    const { data: { user } } = await supabase.auth.getUser()
    let scope: 'PLATFORM' | 'TENANT' = 'TENANT'

    if (user) {
        const { data: profile } = await supabase
            .from('user_profiles')
            .select('leader_scope')
            .eq('id', user.id)
            .single()

        const leaderScope = profile?.leader_scope
        if (leaderScope === 'PLATFORM' || leaderScope === 'TENANT') {
            scope = leaderScope
        }
    }

    // 2. Fetch Signals (RLS Filtered automatically to Tenant, but Platform creates issue with Phase3 RLS)
    // We fetch all signals available to this user.
    let { data: rawSignals } = await supabase
        .from('intelligence_signals')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50)

    // 3. Application-Level Filtering (Governance Logic)
    let signals = rawSignals || []

    if (scope === 'PLATFORM') {
        // Platform Leaders can ONLY see GOVERNANCE layer signals
        // RLS currently shows ALL, so we filter strictly here.
        signals = signals.filter(s => s.metadata?.layer === 'GOVERNANCE')
    } else {
        // Tenant Leaders see everything for their tenant (Operational + Governance)
        // RLS should already filter to their tenant_id, but let's be safe if Phase3 RLS is loose
        signals = signals.filter(s => s.tenant_id === tenantId)
    }

    // Limit after filtering
    signals = signals.slice(0, 20)

    // Calculate generic metrics based on visible signals
    const criticalCount = signals.filter(s => s.severity === 'CRITICAL').length
    const highCount = signals.filter(s => s.severity === 'HIGH').length
    const govCount = signals.filter(s => s.metadata?.layer === 'GOVERNANCE').length

    return (
        <div className="p-6 min-h-screen bg-slate-50 text-slate-900 font-sans">
            <div className="mb-6 flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
                        {scope === 'PLATFORM' ? 'Platform Governance Board' : 'Tenant Executive Dashboard'}
                    </h1>
                    <p className="text-xs text-slate-500">
                        {scope === 'PLATFORM' ? 'Cross-Tenant Risk Visibility • Strategic Oversight' : 'Operational Health • Risk Mitigation'}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant={scope === 'PLATFORM' ? 'default' : 'secondary'} className="uppercase">
                        SCOPE: {scope}
                    </Badge>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-6">

                {/* --- Left Column (Main) --- */}
                <div className="col-span-12 lg:col-span-8 space-y-6">

                    {/* 1. Metrics Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <HealthMetricCard
                            title={scope === 'PLATFORM' ? "Global Governance Score" : "Execution Score"}
                            value={`${(Math.max(0, Math.min(10, 10 - criticalCount * 0.5))).toFixed(1)}/10`}
                            subtext="Real-time Risk Assessment"
                            indicatorColor="bg-emerald-500" indicatorType="dot"
                        />
                        <HealthMetricCard
                            title="Active Risk Patterns"
                            value={govCount}
                            subtext="Systemic Issues Detected"
                            indicatorColor="bg-purple-500" indicatorType="triangle"
                        />
                        <HealthMetricCard
                            title="Critical Incidents"
                            value={criticalCount}
                            subtext="Requiring Immediate Action"
                            indicatorColor="bg-red-500" indicatorType="triangle"
                        />
                        <HealthMetricCard
                            title="Pending Interventions"
                            value={signals?.length || 0}
                            subtext="Total Signal Volume"
                            indicatorColor="bg-blue-500" indicatorType="plus"
                        />
                    </div>

                    {/* 2. Signals Feed */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                                {scope === 'PLATFORM' ? 'Governance Intelligence Feed' : 'Operational & Risk Feed'}
                            </h3>
                        </div>

                        <div className="space-y-3">
                            {signals && signals.map((s) => (
                                <SignalRow
                                    key={s.id}
                                    id={s.id}
                                    title={s.title}
                                    type={s.severity}
                                    description={s.description}
                                    date={s.created_at}
                                    layer={s.metadata?.layer || 'OPERATIONAL'}
                                    action={s.metadata?.suggested_action}
                                    tenantId={tenantId}
                                    metadata={s.metadata}
                                />
                            ))}
                            {(!signals || signals.length === 0) && (
                                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-lg">
                                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                                    <h4 className="text-sm font-bold text-slate-700">Zero Active Risks</h4>
                                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                                        No signals match your leadership scope. Systems are operating within defined governance parameters.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>

                {/* --- Right Column --- */}
                <div className="col-span-12 lg:col-span-4 space-y-6">
                    {/* Embedded Assistant */}
                    <div className="h-[600px] sticky top-6">
                        <EmbeddedChat context={{ role: 'LEADER', signals }} role="LEADER" />
                        <div className="mt-4 p-4 bg-white border border-slate-200 rounded-lg">
                            <h4 className="text-xs font-bold text-slate-700 mb-2 uppercase">Platform Positioning</h4>
                            <p className="text-[10px] text-slate-500 leading-normal">
                                TaskNerve distinguishes between <strong>Execution</strong> (Jira) and <strong>Governance</strong> (TaskNerve).
                                Leadership insights are computed deterministically to prevent bias and operational noise.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
