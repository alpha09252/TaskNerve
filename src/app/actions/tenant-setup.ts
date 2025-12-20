'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { createClient as createAdminClient } from '@supabase/supabase-js'

export interface TenantSetupState {
    success: boolean
    message?: string
    errors?: Record<string, string[]>
}

export async function submitTenantConfig(_prevState: TenantSetupState | undefined, formData: FormData) {
    const supabase = await createClient()

    // 1. Auth & Role Check (Double verification)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, message: 'Unauthorized' }

    const { data: profile } = await supabase
        .from('user_profiles')
        .select('role, tenant_id')
        .eq('id', user.id)
        .single()

    if (!profile || (profile.role !== 'TENANT_ADMIN' && profile.role !== 'ADMIN')) {
        return { success: false, message: 'Unauthorized: Requires TENANT_ADMIN or ADMIN role.' }
    }

    // 2. Extract Data
    const region = formData.get('region') as string
    const timezone = formData.get('timezone') as string
    const startTime = formData.get('startTime') as string
    const endTime = formData.get('endTime') as string
    const slaPolicy = formData.get('slaPolicy') as string

    // 3. Validate
    if (!region || !timezone || !startTime || !endTime || !slaPolicy) {
        return { success: false, message: 'All fields are required.' }
    }

    // 4. Persist (Use Service Role to ensure Admin/TenantAdmin can write regardless of restrictive RLS)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

    const adminClient = createAdminClient(supabaseUrl, serviceKey, {
        auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false
        }
    })

    const { error } = await adminClient.from('tenant_config').upsert({
        tenant_id: profile.tenant_id,
        primary_region: region,
        timezone: timezone,
        working_hours_start: startTime,
        working_hours_end: endTime,
        default_sla_policy: slaPolicy,
        onboarded: true,
        updated_at: new Date().toISOString()
    }, { onConflict: 'tenant_id' })

    if (error) {
        console.error('submitTenantConfig: Save Error')
        if (error.code) console.error('submitTenantConfig error code:', error.code)
        return { success: false, message: 'Failed to save configuration.' }
    }

    revalidatePath('/admin/tenant-setup')
    return { success: true, message: 'Tenant governance context saved successfully.' }
}
