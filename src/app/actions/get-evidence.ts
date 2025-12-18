'use server'

import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'

// Need Service Role to bypass table RLS, but then we must strictly enforce logic.
// Actually, using Service Role here is only safe IF we verify the caller's session and tenant/role first.

export async function getEvidenceForTenant(tenantId: string) {
    const serverSupabase = await createServerClient()

    // 1. Validate session
    const { data: { user }, error: userError } = await serverSupabase.auth.getUser()
    if (userError || !user) {
        console.error('getEvidenceForTenant unauthorized: no valid session', userError)
        throw new Error('Unauthorized')
    }

    // 2. Fetch caller profile to check role and tenant membership
    const { data: profile, error: profileError } = await serverSupabase
        .from('user_profiles')
        .select('role, tenant_id, leader_scope')
        .eq('id', user.id)
        .single()

    if (profileError || !profile) {
        console.error('getEvidenceForTenant profile lookup failed', profileError)
        throw new Error('Unauthorized')
    }

    const { role, tenant_id: callerTenantId, leader_scope } = profile as {
        role: string
        tenant_id: string | null
        leader_scope?: 'TENANT' | 'PLATFORM'
    }

    const isPlatformLeader = role === 'LEADER' && leader_scope === 'PLATFORM'
    const isAdmin = role === 'ADMIN' || role === 'TENANT_ADMIN'
    const isSameTenant = !!callerTenantId && callerTenantId === tenantId

    if (!(isSameTenant || isAdmin || isPlatformLeader)) {
        console.error('getEvidenceForTenant authorization failed for user', {
            userId: user.id,
            role,
            leader_scope,
            callerTenantId,
            targetTenantId: tenantId,
        })
        throw new Error('Unauthorized')
    }

    // 3. Only after caller is authorized, use Service Role to call the RPC
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

    if (!supabaseUrl || !serviceRoleKey) {
        console.error('Service role configuration missing for getEvidenceForTenant')
        throw new Error('Internal configuration error')
    }

    const serviceClient = createServiceClient(supabaseUrl, serviceRoleKey)

    const { data, error } = await serviceClient.rpc('get_leader_task_summaries', { target_tenant_id: tenantId })

    if (error) {
        console.error('RPC Error (get_leader_task_summaries):', error)
        throw new Error('Failed to fetch evidence')
    }

    return data
}
