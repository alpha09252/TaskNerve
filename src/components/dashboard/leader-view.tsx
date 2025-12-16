import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { AlertTriangle, CheckCircle2, MoreHorizontal, Send, Paperclip, ChevronDown, PlayCircle, Clock, AlertCircle } from 'lucide-react'

// --- Mock Components for specific visual elements ---

function HealthMetricCard({ title, value, subtext, indicatorColor, indicatorType }: {
    title: string, value: React.ReactNode, subtext: string, indicatorColor: string, indicatorType: 'dot' | 'triangle' | 'plus'
}) {
    return (
        <Card className="border-slate-200 shadow-sm bg-white">
            <CardHeader className="pb-2 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-bold text-slate-700">{title}</CardTitle>
                {indicatorType === 'dot' && <div className={`w - 2.5 h - 2.5 rounded - full ${indicatorColor} `} />}
                {indicatorType === 'triangle' && <div className={`w - 0 h - 0 border - l - [5px] border - l - transparent border - r - [5px] border - r - transparent border - b - [8px] ${indicatorColor.replace('bg-', 'border-b-')} `} />}
                {indicatorType === 'plus' && <div className={`flex items - center justify - center w - 4 h - 4 rounded - full ${indicatorColor} text - white font - bold text - [10px]`}>+</div>}
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-slate-900 tracking-tight">{value}</div>
                <p className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wide">{subtext}</p>
            </CardContent>
        </Card>
    )
}

function ClusterCard({ name, status, colorClass, borderClass }: { name: string, status: string, colorClass: string, borderClass: string }) {
    return (
        <div className={`p - 4 rounded - lg bg - slate - 50 border - l - 4 ${borderClass} shadow - sm border - t border - r border - b border - slate - 200`}>
            <h4 className="font-bold text-sm text-slate-900">{name}</h4>
            <div className={`text - xs font - medium mt - 1 ${colorClass} `}>Status: {status}</div>
        </div>
    )
}

function SignalRow({ title, type, description, badges }: { title: string, type: 'HIGH' | 'WARNING' | 'CRITICAL', description: string[], badges?: string[] }) {
    const bg = type === 'HIGH' ? 'bg-amber-50' : type === 'CRITICAL' ? 'bg-red-50' : 'bg-slate-50'
    const icon = type === 'HIGH' ? <AlertTriangle className="w-4 h-4 text-amber-500" /> : type === 'CRITICAL' ? <AlertTriangle className="w-4 h-4 text-red-500" /> : <AlertCircle className="w-4 h-4 text-blue-500" />
    const badgeColor = type === 'HIGH' ? 'bg-amber-500 hover:bg-amber-600' : type === 'CRITICAL' ? 'bg-red-500 hover:bg-red-600' : 'bg-blue-500'

    return (
        <div className={`p - 4 rounded - lg border border - slate - 200 ${bg} flex flex - col md: flex - row gap - 4 items - start md: items - center justify - between`}>
            <div className="flex gap-3">
                <div className="mt-1">{icon}</div>
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-bold text-slate-900">{title}</h4>
                        <Badge className={`${badgeColor} text - white text - [10px] px - 1.5 py - 0 rounded - sm`}>{type}</Badge>
                    </div>
                    <ul className="space-y-1">
                        {description.map((d, i) => (
                            <li key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                                <span className="w-1 h-1 rounded-full bg-slate-400" />
                                {d}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
            <Button variant="secondary" size="sm" className="bg-white border border-slate-200 hover:bg-slate-100 text-xs font-medium px-4 h-8">
                {type === 'CRITICAL' ? 'Investigate' : 'View Analysis'}
            </Button>
        </div>
    )
}

function EmbeddedChat() {
    return (
        <Card className="flex flex-col h-full border-slate-200 shadow-sm bg-slate-50/50">
            <div className="p-3 border-b bg-white rounded-t-lg flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1 rounded">
                        <img src="/sparkles.svg" alt="AI" className="w-3 h-3 invert" onError={(e) => e.currentTarget.style.display = 'none'} />
                        <span className="text-white text-[10px] font-bold">AI</span>
                    </div>
                    <span className="text-xs font-bold text-slate-700">TaskNerve Intelligence Assistant</span>
                </div>
                <div className="flex gap-1">
                    <MoreHorizontal className="w-4 h-4 text-slate-400" />
                </div>
            </div>
            <CardContent className="flex-1 p-4 space-y-4 overflow-auto">
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-slate-900">How can I assist you today?</h3>
                </div>

                <div className="space-y-2">
                    {["Explain why Cluster Delta is at risk?", "Which tasks were flagged for policy violations?", "Show trends for Finance Shared Services"].map((q, i) => (
                        <div key={i} className="bg-emerald-50/50 hover:bg-emerald-100 text-emerald-800 text-xs px-3 py-2 rounded-lg cursor-pointer border border-emerald-100 transition-colors">
                            {q}
                        </div>
                    ))}
                </div>
            </CardContent>
            <div className="p-3 border-t bg-white rounded-b-lg">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Ask about your dashboard..."
                        className="w-full pl-3 pr-10 py-2 text-xs bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                        <Paperclip className="w-3.5 h-3.5 text-slate-400 cursor-pointer" />
                        <div className="bg-blue-600 p-1 rounded-sm cursor-pointer">
                            <Send className="w-3 h-3 text-white" />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    )
}

export async function LeaderView({ tenantId }: { tenantId: string }) {
    const supabase = await createClient()

    // Data verification for "Next to Complete" (Just picking one active task)
    const { data: upcomingTask } = await supabase
        .from('tasks')
        .select('*')
        .eq('status', 'IN_PROGRESS')
        .limit(1)
        .maybeSingle()

    // Leader sees ALL signals
    const { data: signals } = await supabase
        .from('intelligence_signals')
        .select('*')
        .order('created_at', { ascending: false })

    return (
        <div className="p-6 min-h-screen bg-slate-100 text-slate-900 font-sans">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Operational Command Center</h1>
            </div>

            <div className="grid grid-cols-12 gap-6">

                {/* --- Left Column (Main) - Starts at col 1, spans 8 --- */}
                <div className="col-span-12 lg:col-span-8 space-y-6">

                    {/* 1. Metrics Row */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <HealthMetricCard
                            title="Execution Health"
                            value="7.2/10"
                            subtext="High impact: $4.5M projected penalty"
                            indicatorColor="bg-amber-400" indicatorType="dot"
                        />
                        <HealthMetricCard
                            title="SLA Breach Risk"
                            value={<span className="flex items-center gap-1">5 <AlertTriangle className="w-4 h-4 text-red-500" /></span>}
                            subtext="Tasks requiring severe intervention"
                            indicatorColor="text-red-500" indicatorType="triangle"
                        />
                        <HealthMetricCard
                            title="Pending Gates"
                            value="11"
                            subtext="Superior to 4 progers" // Mimicking image text style
                            indicatorColor="bg-amber-400" indicatorType="dot"
                        />
                        <HealthMetricCard
                            title="Blocked Executions"
                            value="8"
                            subtext="Temporal-7 punct" // Mimicking image text style
                            indicatorColor="bg-blue-500" indicatorType="plus"
                        />
                    </div>

                    {/* 2. Tenant Cluster Health Overview */}
                    <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-800 mb-4">Tenant Cluster Health Overview</h3>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            <ClusterCard name="Cluster Alpha" status="Stable" colorClass="text-emerald-700" borderClass="border-l-emerald-500" />
                            <ClusterCard name="Cluster Delta" status="At Risk (W. Bottleneck)" colorClass="text-amber-700" borderClass="border-l-amber-500" />
                            <ClusterCard name="Gov Unit 4" status="Stable" colorClass="text-emerald-700" borderClass="border-l-emerald-500" />
                            <ClusterCard name="Gov Unit 6" status="Stable" colorClass="text-emerald-700" borderClass="border-l-emerald-500" />
                            <ClusterCard name="Gov Unit 7" status="Stable" colorClass="text-emerald-700" borderClass="border-l-emerald-500" />
                            <ClusterCard name="Gov Unit 7" status="Critical (Policy Violation)" colorClass="text-red-700" borderClass="border-l-red-500" />
                        </div>
                    </div>

                    {/* 3. Prioritized Intelligence Signals */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800">Prioritized Intelligence Signals</h3>
                        <div className="space-y-3">
                            <SignalRow
                                title="Invoice Approval Delays (50k+)"
                                type="HIGH"
                                description={[
                                    "Significant backlog, flagged SLA penalty approaching.",
                                    "12 hours overdue expected Aug past 2 weeks."
                                ]}
                            />
                            <SignalRow
                                title="Recurring delay pattern detected across Finance Shared Services"
                                type="HIGH" // Using High to match amber icon
                                description={[
                                    "Detected average execution time increased by 29%.",
                                    "Swelled queue, flagged for oversight."
                                ]}
                            />
                            <SignalRow
                                title="Gov Unit 7 shows policy violations, attention required immediately."
                                type="CRITICAL"
                                description={[
                                    "Meeting specific policy requirements failed for criteria 1032 and 2.",
                                    "Two critical tasks flagged for compliance review."
                                ]}
                            />
                        </div>
                    </div>

                </div>

                {/* --- Right Column - Starts at col 9, spans 4 --- */}
                <div className="col-span-12 lg:col-span-4 space-y-6">

                    {/* 1. Execution Timeline (Mock) */}
                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                        <h3 className="text-sm font-bold text-slate-800 mb-3">Execution Timeline</h3>
                        <div className="flex h-3 w-full rounded-full overflow-hidden mb-2">
                            <div className="bg-slate-200 w-[15%]" />
                            <div className="bg-slate-300 w-[10%]" />
                            <div className="bg-blue-500 w-[30%]" />
                            <div className="bg-amber-400 w-[20%]" />
                            <div className="bg-red-500 w-[10%]" />
                            <div className="bg-emerald-500 w-[15%]" />
                        </div>
                        <div className="flex justify-between text-[10px] text-slate-500 px-1">
                            <span>Queued</span>
                            <span>In Progress</span>
                            <span>Waiting</span>
                            <span>SLA Breach</span>
                            <span>Complete</span>
                        </div>
                    </div>

                    {/* 2. Next to Complete */}
                    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1">
                                Next to Complete <ChevronDown className="w-3 h-3" />
                            </h3>
                        </div>

                        <div className="flex items-start gap-3">
                            {/* Status Dot */}
                            <div className="mt-1.5"><AlertCircle className="w-4 h-4 text-red-500" /></div>

                            <div className="flex-1">
                                <div className="flex justify-between items-start">
                                    <h4 className="text-sm font-bold text-slate-900 leading-tight">
                                        {upcomingTask ? upcomingTask.title : "Fix API Endpoint Security Bug"}
                                    </h4>
                                    <span className="text-[10px] flex items-center gap-1 text-slate-500 font-medium"> <div className="w-1.5 h-1.5 rounded-full bg-red-500" /> Critical</span>
                                </div>

                                <div className="flex items-center gap-2 mt-2">
                                    <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[9px] font-bold text-slate-500 overflow-hidden">
                                        AR
                                    </div>
                                    <div className="text-xs">
                                        <div className="font-bold text-slate-700">Anna Rivera</div>
                                        <div className="text-[10px] text-slate-400">Owacity • Overdue 50m</div>
                                    </div>
                                    <div className="flex-1 h-8 ml-2">
                                        {/* Tiny sparkline mock */}
                                        <svg viewBox="0 0 100 30" width="100%" height="100%" preserveAspectRatio="none" className="overflow-visible">
                                            <path d="M0 25 C 20 25, 30 10, 50 5 S 80 20, 100 22" fill="none" stroke="#ef4444" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                                            <path d="M0 25 C 20 25, 30 10, 50 5 S 80 20, 100 22 V 30 H 0 Z" fill="url(#grad)" stroke="none" opacity="0.1" />
                                            <defs>
                                                <linearGradient id="grad" x1="0%" y1="0%" x2="0%" y2="100%">
                                                    <stop offset="0%" stopColor="#ef4444" stopOpacity="1" />
                                                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                                                </linearGradient>
                                            </defs>
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-between text-[10px] text-slate-400 font-mono">
                            <span className="cursor-pointer hover:text-blue-600">View Execution Board</span>
                            <div className="flex gap-3">
                                <span>76%</span>
                                <span>76%</span>
                                <span>70%</span>
                                <span>73%</span>
                                <span>79%</span>
                            </div>
                        </div>
                    </div>

                    {/* 3. Embedded Assistant */}
                    <div className="h-[350px]">
                        <EmbeddedChat />
                    </div>

                </div>
            </div>
        </div>
    )
}
