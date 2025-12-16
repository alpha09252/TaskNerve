import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

import { runAnalysis } from './src/lib/intelligence/engine'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function testRules3and4() {
    console.log('⚖️  Testing Rules 3 (Workload) & 4 (Cycle Time)...')
    const client = createClient(supabaseUrl, serviceRoleKey)

    // 1. Get Tenant
    const { data: tenants } = await client.from('tenants').select('id').limit(1)
    const tenantId = tenants?.[0].id
    if (!tenantId) throw new Error('No tenant')

    // 2. Setup Workload Imbalance
    console.log('   Creating High Workload User...')
    // We need a dummy user ID. We can use the existing manager or create a fake UUID? 
    // RLS might care if user exists in `user_profiles`. WorkloadRule calls `tasks`.
    // `tasks` has `assignee_id`. FK to `user_profiles`? Yes (references user_profiles(id)).
    // So we need a valid profile ID.
    const { data: profile } = await client.from('user_profiles').select('id').eq('tenant_id', tenantId).limit(1).single()
    const userId = profile?.id

    // Insert 6 tasks for this user
    const tasksToCreate = Array(6).fill(null).map((_, i) => ({
        tenant_id: tenantId,
        title: `Workload Task ${i + 1}`,
        status: 'TODO',
        assignee_id: userId
    }))
    await client.from('tasks').insert(tasksToCreate)
    console.log(`   Created 6 active tasks for user ${userId}`)


    // 3. Setup Cycle Time Anomaly (Stalled Task)
    console.log('   Creating Stalled Task...')
    const fourDaysAgo = new Date()
    fourDaysAgo.setDate(fourDaysAgo.getDate() - 4)

    await client.from('tasks').insert({
        tenant_id: tenantId,
        title: 'Stalled Task (Ancient)',
        status: 'IN_PROGRESS',
        updated_at: fourDaysAgo.toISOString() // Direct override
    })
    console.log('   Created Stalled Task (updated 4 days ago)')


    // 4. Run Analysis
    console.log('   Running Analysis...')
    await runAnalysis(tenantId, client)


    // 5. Verify Results
    console.log('   Verifying Signals...')
    const { data: signals } = await client.from('intelligence_signals').select('*').eq('tenant_id', tenantId)

    const workloadSignal = signals?.find((s: { title: string }) => s.title === 'High Workload Detected')
    const cycleSignal = signals?.find((s: { title: string }) => s.title === 'Stalled Tasks Detected')

    if (workloadSignal) console.log('✅ Rule 3 Verified: Workload Signal Found')
    else console.error('❌ Rule 3 Failed: No Workload Signal')

    if (cycleSignal) console.log('✅ Rule 4 Verified: Cycle Time Signal Found')
    else console.error('❌ Rule 4 Failed: No Cycle Time Signal')

}

testRules3and4().catch(console.error)
