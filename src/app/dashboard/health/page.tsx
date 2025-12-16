import { Server, AlertTriangle } from 'lucide-react'

export default function ClusterHealthPage() {
    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Cluster Health</h1>
                    <p className="text-slate-500">Real-time infrastructure performance metrics.</p>
                </div>
            </div>

            <div className="bg-slate-900 rounded-lg p-12 border border-slate-800 text-center">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Server className="w-8 h-8 text-amber-500" />
                </div>
                <h3 className="text-white font-bold text-lg mb-2">Health Diagnostics Module</h3>
                <p className="text-slate-400 max-w-md mx-auto mb-8">
                    Aggregating telemetry from 14 distributed nodes. Detailed metrics will appear once node verification is complete.
                </p>
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 rounded text-amber-400 text-sm font-mono border border-amber-500/20">
                    <AlertTriangle className="w-4 h-4" />
                    SYSTEM CHECK: PARTIAL AVAILABILITY
                </div>
            </div>
        </div>
    )
}
