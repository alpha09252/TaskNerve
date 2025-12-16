import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

import { runAnalysis } from './src/lib/intelligence/engine'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function verifyPhase3Logic() {
    console.log('🧠 Verifying Phase 3 Intelligence Logic...')

    // 1. Setup Admin Client (Service Role)
    const adminClient = createClient(supabaseUrl, serviceRoleKey)

    // 2. Get Tenant ID (Any)
    const { data: tenants } = await adminClient.from('tenants').select('id, slug').limit(1)
    const tenant = tenants?.[0]
    if (!tenant) throw new Error('No tenants found')
    console.log(`Target Tenant: ${tenant.slug} (${tenant.id})`)

    // 3. Run Analysis (Injecting Client)
    console.log('Running Analysis Engine...')
    await runAnalysis(tenant.id, adminClient)

    // 4. Verify Signals
    const { data: signals, error } = await adminClient
        .from('intelligence_signals')
        .select('*')
        .eq('tenant_id', tenant.id)

    if (error) throw error

    console.log(`\n✅ Analysis Complete. Found ${signals.length} signals.`)
    if (signals.length > 0) {
        signals.forEach((s: { severity: string, signal_type: string, title: string }) => {
            console.log(`   - [${s.severity}] ${s.signal_type}: ${s.title}`)
        })
    } else {
        console.warn('⚠️  No signals found. Did you run setup-phase3-data.ts first?')
        process.exit(1)
    }
}

verifyPhase3Logic().catch(console.error)
