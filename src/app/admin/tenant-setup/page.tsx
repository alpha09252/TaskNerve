
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TenantSetupForm } from '@/components/admin/tenant-setup-form'

// NOTE: This onboarding page represents the Governance Setup phase.
// Full enterprise onboarding (org structure, roles, SLA matrices)
// is intentionally out of MVP scope and planned as a future phase.

export default async function TenantSetupPage() {
    const supabase = await createClient()

    // 1. Auth Check
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
        redirect('/login')
    }

    // 2. Role & Tenant Check
    const { data: profile } = await supabase
        .from('user_profiles')
        .select('role, tenant_id')
        .eq('id', user.id)
        .single()

    // Access Control: Only users with role = TENANT_ADMIN or ADMIN
    if (!profile || (profile.role !== 'TENANT_ADMIN' && profile.role !== 'ADMIN')) {
        // Redirect others to dashboard with “Unauthorized” message
        // (Using simple redirect for MVP, ideally toast on landing)
        redirect('/dashboard?error=UnauthorizedAccess')
    }

    // 3. Fetch Tenant Details
    const { data: tenant } = await supabase
        .from('tenants')
        .select('name')
        .eq('id', profile.tenant_id)
        .single()

    if (!tenant) {
        return <div>Error: Tenant not found.</div>
    }

    // 4. Check Governance Status
    // Use Service logic or existing RLS if policy allows tenant admin to read.
    const { data: config, error: configError } = await supabase
        .from('tenant_config')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .single()

    if (configError) {
        console.error('Error fetching tenant config:', configError)
        // Continue with undefined config - user will see empty form
    }

    const isOnboarded = config?.onboarded || false

    const { data: users } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('tenant_id', profile.tenant_id)
        .order('role', { ascending: true })

    return (
        <div className="min-h-screen bg-slate-50 py-12 px-4 flex items-center justify-center">
            <TenantSetupForm tenantName={tenant.name} onboarded={isOnboarded} config={config || undefined} users={users || []} />
        </div>
    )
}
