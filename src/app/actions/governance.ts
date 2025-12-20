'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function executeSignalAction(signalId: string, actionType: string) {
    if (!signalId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(signalId)) {
        return { success: false, message: 'Invalid signal ID' }
    }
    if (!actionType || typeof actionType !== 'string' || actionType.length > 100) {
        return { success: false, message: 'Invalid action type' }
    }

    const supabase = await createClient()

    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
        return { success: false, message: 'Unauthorized' }
    }

    // 2. Authorize (Check if user belongs to the tenant of the signal)
    // First fetch the signal's tenant_id
    const { data: signal, error: signalError } = await supabase
        .from('intelligence_signals')
        .select('tenant_id, metadata')
        .eq('id', signalId)
        .single()

    if (signalError || !signal) {
        return { success: false, message: 'Signal not found or access denied' }
    }

    // Check user profile for tenant match
    const { data: profile, error: profileError } = await supabase
        .from('user_profiles')
        .select('tenant_id, role, leader_scope')
        .eq('id', user.id)
        .single()

    if (profileError || !profile) {
        // Log a sanitized, non-PII error message and avoid dumping raw error objects
        console.error('executeSignalAction: Profile lookup failed')
        if (profileError?.code || profileError?.message) {
            // Log only safe, high-level error identifiers for debugging
            console.error('executeSignalAction: Profile lookup error details', {
                code: profileError.code,
                message: profileError.message,
            })
        }
        return { success: false, message: 'Unauthorized: Profile not found' }
    }

    // Platform leaders can see all governance signals, Tenant users only their tenant
    const isPlatformLeader = profile.role === 'LEADER' && profile.leader_scope === 'PLATFORM'
    const isSameTenant = profile.tenant_id === signal.tenant_id

    if (!isPlatformLeader && !isSameTenant) {
        return { success: false, message: 'Unauthorized to act on this signal' }
    }

    // 3. Execute Action
    const safeUserIdentifier = user?.id ?? 'unknown-user'
    console.log(`Executing Governance Action: ${actionType} for Signal ${signalId} by user ${safeUserIdentifier}`)

    // Update signal status
    // Safe spread of existing metadata
    const existingMetadata = (signal.metadata && typeof signal.metadata === 'object') ? signal.metadata : {}
    const mergedMetadata = {
        ...existingMetadata,
        status: 'ACTIONED',
        action_taken: actionType,
        action_by: user.id,
        action_timestamp: new Date().toISOString()
    }

    const { error: updateError } = await supabase.from('intelligence_signals')
        .update({ metadata: mergedMetadata })
        .eq('id', signalId)

    if (updateError) {
        console.error('executeSignalAction: Failed to update signal')
        if (updateError.code || updateError.message) {
            console.error('executeSignalAction: Update error details', {
                code: updateError.code,
                message: updateError.message
            })
        }
        return { success: false, message: 'Database error' }
    }

    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 1000))

    revalidatePath('/dashboard')
    return { success: true, message: `Action ${actionType} initiated successfully.` }
}
