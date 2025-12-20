import { createClient } from '@/lib/supabase/server'
import { ClusterHealthMap } from '@/components/dashboard/cluster-health-map'

// Mock branch data - replace with API call later
const mockBranches = [
    { id: '1', name: 'Delhi Branch', lat: 28.6139, lng: 77.2090, workerCount: 45, tenant_id: 'alpha-tenant' },
    { id: '2', name: 'Mumbai Branch', lat: 19.0760, lng: 72.8777, workerCount: 62, tenant_id: 'alpha-tenant' },
    { id: '3', name: 'Bangalore Branch', lat: 12.9716, lng: 77.5946, workerCount: 38, tenant_id: 'alpha-tenant' },
    { id: '4', name: 'Chennai Branch', lat: 13.0827, lng: 80.2707, workerCount: 29, tenant_id: 'beta-tenant' },
    { id: '5', name: 'Hyderabad Branch', lat: 17.3850, lng: 78.4867, workerCount: 51, tenant_id: 'beta-tenant' },
    { id: '6', name: 'Pune Branch', lat: 18.5204, lng: 73.8567, workerCount: 33, tenant_id: 'gamma-tenant' },
    { id: '7', name: 'Ahmedabad Branch', lat: 23.0225, lng: 72.5714, workerCount: 27, tenant_id: 'gamma-tenant' },
]

export default async function ClusterHealthPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) return <div>Unauthorized</div>

    const { data: profile } = await supabase.from('user_profiles').select('role, tenant_id, leader_scope').eq('id', user.id).single()

    if (!profile) return <div>Profile not found</div>

    // Role-based filtering
    let filteredBranches = mockBranches

    if (profile.role === 'ADMIN') {
        // Admins see all branches
        filteredBranches = mockBranches
    } else if (profile.role === 'LEADER') {
        if (profile.leader_scope === 'TENANT' && profile.tenant_id) {
            // Leaders see only their tenant's branches
            filteredBranches = mockBranches.filter(b => b.tenant_id === profile.tenant_id)
        } else if (profile.leader_scope === 'PLATFORM') {
            // Platform leaders see all (or implement custom logic)
            filteredBranches = mockBranches
        } else {
            filteredBranches = []
        }
    } else {
        // Other roles don't see this page
        return <div>Access Denied</div>
    }

    return (
        <div className="p-8 space-y-6">
            <div className="flex items-center justify-between border-b pb-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">Cluster Health Map</h1>
                    <p className="text-sm text-slate-500">Geographical visualization of branch workforce capacity and health</p>
                </div>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-200">
                    <h2 className="text-lg font-semibold text-slate-800">Branch Distribution</h2>
                    <p className="text-sm text-slate-600">
                        {profile.role === 'ADMIN' ? 'Organization-wide view' : `Viewing ${filteredBranches.length} branches in your scope`}
                    </p>
                </div>

                <div className="h-[600px] w-full">
                    <ClusterHealthMap branches={filteredBranches} />
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-200">
                    <div className="flex items-center gap-6 text-sm text-slate-600">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-blue-500 rounded-full opacity-60"></div>
                            <span>Low Capacity</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full opacity-60"></div>
                            <span>Medium Capacity</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full opacity-60"></div>
                            <span>High Capacity</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}