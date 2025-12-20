'use client'

import { createClient } from '@/lib/supabase/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, CheckCircle2, AlertCircle, ShieldAlert, Filter, X } from 'lucide-react'
import { EmbeddedChat } from '@/components/dashboard/embedded-chat'
import { useState, useEffect } from 'react'

// --- Visual Components ---
import { SignalEvidence } from '@/components/dashboard/signal-evidence'
import { SignalActionButton } from '@/components/dashboard/signal-action-button'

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

type SignalRowProps = {
    title: string
    type: 'HIGH' | 'MEDIUM' | 'LOW' | 'CRITICAL'
    description: string
    date: string
    layer: string
    action?: string
    id: string
    tenantId: string
    metadata: Record<string, unknown>
}

function SignalRow({ title, type, description, date, layer, action, id, tenantId, metadata }: SignalRowProps) {
    const isGov = layer === 'GOVERNANCE'
    const bg = isGov ? 'bg-slate-900 border-slate-800' : (type === 'HIGH' || type === 'CRITICAL') ? 'bg-amber-50 border-amber-200' : 'bg-white border-slate-200'
    const titleColor = isGov ? 'text-white' : 'text-slate-900'
    const descColor = isGov ? 'text-slate-400' : 'text-slate-600'

    let icon = <AlertCircle className="w-4 h-4 text-blue-500" />
    if (layer === 'GOVERNANCE') icon = <ShieldAlert className="w-4 h-4 text-purple-400" />
    else if (type === 'CRITICAL') icon = <AlertTriangle className="w-4 h-4 text-red-500" />
    else if (type === 'HIGH') icon = <AlertTriangle className="w-4 h-4 text-amber-500" />

    let badgeColor = 'bg-blue-100 text-blue-700'
    if (isGov) badgeColor = 'bg-purple-900 text-purple-100 border-purple-700'
    else if (type === 'CRITICAL') badgeColor = 'bg-red-100 text-red-700 border-red-200'
    else if (type === 'HIGH') badgeColor = 'bg-amber-100 text-amber-700 border-amber-200'

    return (
        <div className={`p-4 rounded-lg border ${bg} flex flex-col gap-3 animate-in fade-in duration-300`}>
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

// Client Component Wrapper for Interactivity
export function LeaderView({ tenantId }: { tenantId: string }) {
    const [signals, setSignals] = useState<any[]>([])
    const [originalSignals, setOriginalSignals] = useState<any[]>([])
    const [scope, setScope] = useState<'PLATFORM' | 'TENANT'>('TENANT')
    const [isLoading, setIsLoading] = useState(true)

    // Filters
    const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM'>('ALL')
    const [layerFilter, setLayerFilter] = useState<'ALL' | 'GOVERNANCE' | 'OPERATIONAL'>('ALL')

    const supabase = createClient()

    useEffect(() => {
        async function loadData() {
            setIsLoading(true)
            const { data: { user } } = await supabase.auth.getUser()

            // 1. Determine Scope
            let currentScope: 'PLATFORM' | 'TENANT' = 'TENANT'
            if (user) {
                const { data: profile } = await supabase
                    .from('user_profiles')
                    .select('leader_scope')
                    .eq('id', user.id)
                    .single()
                if (profile?.leader_scope) currentScope = profile.leader_scope
            }
            setScope(currentScope)

            // 2. Fetch Signals
            const { data: rawSignals } = await supabase
                .from('intelligence_signals')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(50)

            let filtered = rawSignals || []

            if (currentScope === 'PLATFORM') {
                filtered = filtered.filter(s => s.metadata?.layer === 'GOVERNANCE')
            } else {
                filtered = filtered.filter(s => s.tenant_id === tenantId)
            }

            setOriginalSignals(filtered)
            setSignals(filtered)
            setIsLoading(false)
        }

        loadData()
    }, [tenantId, supabase])

    // Apply Client-Side Filters
    useEffect(() => {
        let result = [...originalSignals]

        if (severityFilter !== 'ALL') {
            result = result.filter(s => s.severity === severityFilter)
        }

        if (layerFilter !== 'ALL') {
            result = result.filter(s => (s.metadata?.layer || 'OPERATIONAL') === layerFilter)
        }

        // Limit to 20 for view
        setSignals(result.slice(0, 20))
    }, [severityFilter, layerFilter, originalSignals])


    // Calculate generic metrics based on visible signals (or filtered subset?)
    // Calculate generic metrics based on ORIGINAL signals (Stable System View)
    const criticalCount = originalSignals.filter(s => s.severity === 'CRITICAL').length
    const govCount = originalSignals.filter(s => s.metadata?.layer === 'GOVERNANCE').length
    const statsTotal = originalSignals.length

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
                            title={scope === 'PLATFORM' ? "Global Governance Score" : "Governance Health Score"}
                            value={`${(Math.max(0, Math.min(10, 10 - criticalCount * 0.5))).toFixed(1)}/10`}
                            subtext="Deterministic Score: 10 - (0.5 × Critical Incidents)"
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
                            value={statsTotal}
                            subtext="Total System Volume"
                            indicatorColor="bg-blue-500" indicatorType="plus"
                        />
                    </div>

                    {/* 2. Signals Feed */}
                    <div className="space-y-4">
                        <div className="flex justify-between items-center flex-wrap gap-2">
                            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                                {scope === 'PLATFORM' ? 'Governance Intelligence Feed' : 'Operational & Risk Feed'}
                            </h3>

                            {/* Filter Toolbar */}
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5 shadow-sm">
                                    <Button
                                        variant={severityFilter === 'ALL' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setSeverityFilter('ALL')}
                                        className="h-6 text-[10px] px-2"
                                    >All Sev</Button>
                                    <Button
                                        variant={severityFilter === 'CRITICAL' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setSeverityFilter('CRITICAL')}
                                        className="h-6 text-[10px] px-2 text-red-600"
                                    >Critical</Button>
                                    <Button
                                        variant={severityFilter === 'HIGH' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setSeverityFilter('HIGH')}
                                        className="h-6 text-[10px] px-2 text-amber-600"
                                    >High</Button>
                                    <Button
                                        variant={severityFilter === 'MEDIUM' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setSeverityFilter('MEDIUM')}
                                        className="h-6 text-[10px] px-2 text-blue-500"
                                    >Med</Button>
                                </div>

                                <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-md p-0.5 shadow-sm">
                                    <Button
                                        variant={layerFilter === 'ALL' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setLayerFilter('ALL')}
                                        className="h-6 text-[10px] px-2"
                                    >All Layers</Button>
                                    <Button
                                        variant={layerFilter === 'GOVERNANCE' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setLayerFilter('GOVERNANCE')}
                                        className="h-6 text-[10px] px-2 text-purple-600"
                                    >Gov</Button>
                                    <Button
                                        variant={layerFilter === 'OPERATIONAL' ? "secondary" : "ghost"}
                                        size="sm"
                                        onClick={() => setLayerFilter('OPERATIONAL')}
                                        className="h-6 text-[10px] px-2 text-blue-600"
                                    >Ops</Button>
                                </div>
                                {(severityFilter !== 'ALL' || layerFilter !== 'ALL') && (
                                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setSeverityFilter('ALL'); setLayerFilter('ALL'); }}>
                                        <X className="w-3 h-3 text-slate-400" />
                                    </Button>
                                )}
                            </div>
                        </div>

                        <div className="space-y-3">
                            {signals.map((s) => (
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

                            {signals.length === 0 && (
                                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-lg">
                                    <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
                                    <h4 className="text-sm font-bold text-slate-700">No Signals Found</h4>
                                    <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1">
                                        {originalSignals.length > 0
                                            ? "No risks match your current filters. Clear filters to see full operational status."
                                            : "Systems are operating within defined governance parameters."
                                        }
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
                        <EmbeddedChat context={{ role: 'LEADER', signals: originalSignals }} role="LEADER" />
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
