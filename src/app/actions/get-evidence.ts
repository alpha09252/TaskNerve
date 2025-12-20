'use server'

import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createClient as createServerClient } from '@/lib/supabase/server'

export async function getEvidenceForTenant(tenantId: string) {
  if (!tenantId) {
    throw new Error('BadRequest: tenantId is required')
  }

  // -----------------------------
  // 1. Validate authenticated user
  // -----------------------------
  const serverSupabase = await createServerClient()
  const { data: { user }, error: userError } =
    await serverSupabase.auth.getUser()

  if (userError || !user) {
    console.error('[AUTH] No valid session', userError)
    throw new Error('Unauthorized: No active session')
  }

  // -----------------------------
  // 2. Create Service Role client
  // -----------------------------
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[CONFIG] Missing Supabase service role config')
    throw new Error('InternalError: Server misconfiguration')
  }

  const serviceClient = createServiceClient(
    supabaseUrl,
    serviceRoleKey,
    { auth: { persistSession: false } }
  )

  // -----------------------------
  // 3. Fetch user profile (FIXED)
  // -----------------------------
  const { data: profile, error: profileError } = await serviceClient
    .from('user_profiles')
    .select('role, tenant_id, leader_scope')
    .eq('id', user.id) // ✅ FIXED COLUMN
    .single()

  if (profileError) {
    console.error('[PROFILE] Lookup failed', {
      userId: user.id,
      error: profileError,
    })
    throw new Error('Unauthorized: Profile lookup failed')
  }

  if (!profile) {
    console.error('[PROFILE] Profile missing for user', user.id)
    throw new Error('Unauthorized: Profile not found')
  }

  const {
    role,
    tenant_id: callerTenantId,
    leader_scope,
  } = profile as {
    role: string
    tenant_id: string | null
    leader_scope?: 'TENANT' | 'PLATFORM'
  }

  // -----------------------------
  // 4. Authorization rules
  // -----------------------------
  const isPlatformLeader =
    role === 'LEADER' && leader_scope === 'PLATFORM'

  const isTenantAdmin =
    role === 'ADMIN' || role === 'TENANT_ADMIN'

  const isSameTenant =
    callerTenantId !== null && callerTenantId === tenantId

  if (!isSameTenant && !isTenantAdmin && !isPlatformLeader) {
    console.error('[AUTHZ] Access denied', {
      userId: user.id,
      role,
      leader_scope,
      callerTenantId,
      targetTenantId: tenantId,
    })
    throw new Error('Forbidden: Insufficient permissions')
  }

  // -----------------------------
  // 5. Call RPC (safe now)
  // -----------------------------
  const { data, error } = await serviceClient.rpc(
    'get_leader_task_summaries',
    { target_tenant_id: tenantId }
  )

  if (error) {
    console.error('[RPC] get_leader_task_summaries failed', error)
    throw new Error('InternalError: Failed to fetch evidence')
  }

  return data
}
