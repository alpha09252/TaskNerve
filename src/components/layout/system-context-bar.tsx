import { Badge } from '@/components/ui/badge'
import { ShieldCheck, Server, Globe } from 'lucide-react'

export function SystemContextBar({ userEmail, role }: { userEmail: string, role?: string }) {
    return (
        <header className="h-10 border-b bg-white flex items-center justify-between px-4 sticky top-0 z-10 shadow-sm">
            <div className="flex items-center gap-4 text-xs">
                <div className="flex items-center gap-1.5 text-slate-500 font-medium">
                    <Server className="w-3.5 h-3.5" />
                    <span className="uppercase tracking-wider">production-cluster-01</span>
                </div>
                <div className="h-4 w-[1px] bg-slate-200" />
                <div className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span className="uppercase tracking-wider">Governance Active</span>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Globe className="w-3.5 h-3.5" />
                    <span>US-East-1</span>
                </div>
                <div className="h-4 w-[1px] bg-slate-200" />
                <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-600 font-mono">{userEmail}</span>
                    <Badge variant="outline" className="text-[10px] py-0 h-5 font-bold bg-slate-50 text-slate-700 border-slate-300">
                        {role || 'USER'}
                    </Badge>
                </div>
            </div>
        </header>
    )
}
