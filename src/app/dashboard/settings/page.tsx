import { Settings, Lock } from 'lucide-react'

export default function SettingsPage() {
    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">System Configuration</h1>
                    <p className="text-slate-500">Global governance policies and tenant parameters.</p>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="p-6 border-b border-slate-200">
                    <h3 className="font-bold text-slate-900">Tenant Parameters</h3>
                    <p className="text-slate-500 text-sm">Configure isolation levels and resource quotas.</p>
                </div>
                <div className="p-12 text-center bg-slate-50">
                    <div className="w-16 h-16 bg-slate-200 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-slate-900 font-bold text-lg mb-2">Restricted Access</h3>
                    <p className="text-slate-500 max-w-md mx-auto mb-8">
                        Modifying global configuration requires root administrative privileges. Your session token does not have the required scope.
                    </p>
                    <button disabled className="px-4 py-2 bg-slate-200 text-slate-400 font-bold text-sm rounded cursor-not-allowed">
                        Request Access Elevation
                    </button>
                </div>
            </div>
        </div>
    )
}
