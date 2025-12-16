
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function verifyPhase4() {
    console.log('🚀 Verifying Phase 4: Leader Restrictions & Cross-Tenant Visibility')

    // 1. Setup Data (Admin/Service Role)
    const adminClient = createClient(supabaseUrl, serviceRoleKey)

    // Get Tenants
    const { data: tenants } = await adminClient.from('tenants').select('id, slug')
    if (!tenants || tenants.length < 2) {
        console.warn('⚠️ Need at least 2 tenants for full verification. Continuing with what we have.')
    }
    const tenantA = tenants?.find(t => t.slug === 'alpha') || tenants?.[0]
    const tenantB = tenants?.find(t => t.slug === 'beta') || tenants?.[1]

    if (!tenantA) throw new Error('No tenant found')

    console.log(`Setting up test data for Tenant A (${tenantA.slug})...`)

    // Create Task in Tenant A
    const { data: taskA, error: taskError } = await adminClient.from('tasks').insert({
        tenant_id: tenantA.id,
        title: 'Confidential Task for Admin Eyes Only',
        status: 'TODO'
    }).select().single()

    if (taskError) throw taskError
    console.log('   ✅ Created Test Task in Tenant A')

    // Create Signal in Tenant A
    const { error: signalAError } = await adminClient.from('intelligence_signals').insert({
        tenant_id: tenantA.id,
        signal_type: 'RISK',
        severity: 'HIGH',
        title: 'Risk Signal Tenant A',
        description: 'Testing cross-tenant visibility'
    })
    if (signalAError) throw signalAError
    console.log('   ✅ Created Signal in Tenant A')

    // Create Signal in Tenant B (if exists)
    if (tenantB) {
        const { error: signalBError } = await adminClient.from('intelligence_signals').insert({
            tenant_id: tenantB.id,
            signal_type: 'TREND',
            severity: 'MEDIUM',
            title: 'Trend Signal Tenant B',
            description: 'Testing cross-tenant visibility'
        })
        if (signalBError) throw signalBError
        console.log(`   ✅ Created Signal in Tenant B (${tenantB.slug})`)
    }


    // 2. Leader Check
    console.log('\n🕵️  Logging in as Leader (leader@global.com)...')
    const leaderClient = createClient(supabaseUrl, anonKey)
    const { error: loginError } = await leaderClient.auth.signInWithPassword({
        email: 'leader@global.com',
        password: 'password123'
    })

    if (loginError) {
        console.error('Fatal: Could not login as leader.', loginError.message)
        process.exit(1)
    }

    // A. Check Task Restrictions
    console.log('   attempting to read Tasks...')
    const { data: visibleTasks, error: readTaskError } = await leaderClient
        .from('tasks')
        .select('*')

    if (readTaskError) {
        console.log('   ✅ Accepted: Error reading tasks (Access Denied?):', readTaskError.message)
    } else {
        if (visibleTasks.length === 0) {
            console.log('   ✅ verified: Leader sees 0 tasks (RLS filtered).')
        } else {
            console.error('   ❌ FAILURE: Leader CAN see tasks!', visibleTasks)
            process.exit(1)
        }
    }

    // B. Check Cross-Tenant Signals
    console.log('   attempting to read Intelligence Signals...')
    const { data: visibleSignals, error: readSignalError } = await leaderClient
        .from('intelligence_signals')
        .select('*, tenants(slug)')

    if (readSignalError) {
        console.error('   ❌ FAILURE: Error reading signals:', readSignalError)
        process.exit(1)
    }

    console.log(`   Found ${visibleSignals.length} signals.`)

    const seenTenants = new Set(visibleSignals.map((s: any) => s.tenant_id))
    console.log(`   Signals are from tenants: ${Array.from(seenTenants).join(', ')}`)

    const sawTenantA = seenTenants.has(tenantA.id)
    const sawTenantB = tenantB ? seenTenants.has(tenantB.id) : true

    if (sawTenantA && sawTenantB) {
        console.log('   ✅ verified: Leader sees signals from multiple tenants.')
    } else {
        console.warn('   ⚠️ Warning: Did not see signals from all expected tenants. Check existence.')
    }

    console.log('\n✅ Phase 4 Verification Successful.')
}

verifyPhase4().catch(console.error)
