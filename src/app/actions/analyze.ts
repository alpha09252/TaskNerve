'use server'

import { createClient } from '@/lib/supabase/server'
import { runAnalysis } from '@/lib/intelligence/engine'
import { revalidatePath } from 'next/cache'

export async function triggerAnalysis() {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Unauthorized')

    const { data: profile } = await supabase.from('user_profiles').select('tenant_id, role').eq('id', user.id).single()
    if (!profile) throw new Error('Profile not found')

    // Only Admin or Manager should trigger this manually (or maybe Leader if we allowed?)
    // Let's restrict to Admin/Manager for now since they manage the "Data" the signals come from.
    // Actually, if a Leader triggers it, they can't "See" the data (tasks) via RLS, so the Rule Engine (using their client) would fail!
    // CRITICAL: The Rule Engine uses `createClient` (server component) which uses cookies -> The USER'S session.
    // If a LEADER triggers this, `SLARiskRule` will query `tasks` and get 0 results (RLS).
    // So `runAnalysis` MUST be run by someone with access to tasks (Manager/Admin).

    if (!['ADMIN', 'MANAGER'].includes(profile.role)) {
        throw new Error('Only Managers or Admins can trigger manual analysis to generate signals for Leaders.')
    }

    await runAnalysis(profile.tenant_id)

    // Revalidate wherever we show signals (e.g. Dashboard)
    revalidatePath('/dashboard')
    return { success: true }
}
