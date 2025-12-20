'use client'

import { useState } from 'react'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { FileSearch, Loader2 } from "lucide-react"
import { getEvidenceForTenant } from '@/app/actions/get-evidence'

type EvidenceSummary = {
    id: string
    total_breaches: number
    critical_count: number
    avg_delay_hours: number
}

export function SignalEvidence({ tenantId, signalMetadata }: { tenantId: string, signalMetadata: Record<string, unknown> }) {
    const [isOpen, setIsOpen] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [evidence, setEvidence] = useState<EvidenceSummary[]>([])
    const [filter, setFilter] = useState<'ALL' | 'CRITICAL'>('ALL')

    const taskIds = (signalMetadata?.task_ids as string[] | undefined) || []

    // If no task IDs linked, don't show button
    if (taskIds.length === 0) return null

    const handleOpen = async () => {
        setIsOpen(true)
        if (evidence.length === 0) {
            setIsLoading(true)
            try {
                const allTasks = await getEvidenceForTenant(tenantId) as EvidenceSummary[] | null
                // Filter to only linked tasks
                const linkedTasks = allTasks?.filter((t) => taskIds.includes(t.id)) || []
                setEvidence(linkedTasks)
            } catch (e) {
                console.error('Failed to load evidence', e)
            } finally {
                setIsLoading(false)
            }
        }
    }

    // Aggregations
    const filteredEvidence = filter === 'ALL'
        ? evidence
        : evidence.filter(e => e.critical_count > 0)

    const totalBreaches = filteredEvidence.reduce((acc, curr) => acc + (curr.total_breaches || 0), 0)
    const criticalViolations = filteredEvidence.reduce((acc, curr) => acc + (curr.critical_count || 0), 0)
    const avgDelay = filteredEvidence.length > 0
        ? filteredEvidence.reduce((acc, curr) => acc + (curr.avg_delay_hours || 0), 0) / filteredEvidence.length
        : 0

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" onClick={handleOpen} className="h-6 text-[10px] text-blue-600 hover:text-blue-800 px-2 border border-blue-200 bg-blue-50">
                    <FileSearch className="w-3 h-3 mr-1" /> View Evidence
                </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl bg-white text-slate-900 border-slate-200">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle>Signal Evidence</DialogTitle>
                        <div className="flex gap-2">
                            <Button
                                variant={filter === 'ALL' ? 'secondary' : 'ghost'}
                                size="sm"
                                className="h-6 text-[10px]"
                                onClick={() => setFilter('ALL')}
                            >
                                All Sources
                            </Button>
                            <Button
                                variant={filter === 'CRITICAL' ? 'secondary' : 'ghost'}
                                size="sm"
                                className="h-6 text-[10px]"
                                onClick={() => setFilter('CRITICAL')}
                            >
                                Critical Only
                            </Button>
                        </div>
                    </div>
                    <DialogDescription>
                        Underlying data supporting this risk signal. Descriptions are redacted for governance.
                    </DialogDescription>
                </DialogHeader>

                <div className="mt-4">
                    {isLoading ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {/* Summary Metrics */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="p-4 bg-red-50 border border-red-100 rounded text-center">
                                    <div className="text-2xl font-bold text-red-600">{totalBreaches}</div>
                                    <div className="text-xs text-red-700 font-medium uppercase tracking-wider">SLA Breaches</div>
                                </div>
                                <div className="p-4 bg-orange-50 border border-orange-100 rounded text-center">
                                    <div className="text-2xl font-bold text-orange-700">{criticalViolations}</div>
                                    <div className="text-xs text-orange-800 font-medium uppercase tracking-wider">Critical Violations</div>
                                </div>
                                <div className="p-4 bg-slate-50 border border-slate-200 rounded text-center">
                                    <div className="text-2xl font-bold text-slate-700">~{Math.round(avgDelay)}h</div>
                                    <div className="text-xs text-slate-500 font-medium uppercase tracking-wider">Avg Latency</div>
                                </div>
                            </div>

                            {/* Evidence List */}
                            <div className="space-y-2">
                                <h4 className="text-xs font-bold text-slate-700 uppercase tracking-widest border-b border-slate-100 pb-2">
                                    Contributing Factors ({filteredEvidence.length})
                                </h4>
                                <div className="max-h-[200px] overflow-y-auto space-y-1">
                                    {filteredEvidence.map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded text-xs border border-transparent hover:border-slate-100 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <span className="font-mono text-slate-400">REF-{item.id.slice(0, 6)}</span>
                                                {item.critical_count > 0 && (
                                                    <span className="px-1.5 py-0.5 bg-red-100 text-red-700 rounded font-bold text-[10px]">CRIT</span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4 text-right">
                                                <span className="text-slate-600">
                                                    Approval Lag: <span className="font-mono font-medium">{item.avg_delay_hours || 0}h</span>
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                    {filteredEvidence.length === 0 && (
                                        <p className="text-xs text-slate-400 italic py-4 text-center">No evidence matches the current filter.</p>
                                    )}
                                </div>
                            </div>

                            <div className="text-center pt-2 border-t border-slate-100">
                                <p className="text-[10px] text-slate-400 italic">
                                    Granular task details are hidden to preserve governance independence.
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
