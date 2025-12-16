import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

async function verifyIsolation() {
    console.log('🔒 Verifying Tenant Isolation...')

    // 1. Sign in as Alpha User
    const alphaClient = createClient(supabaseUrl, anonKey)
    const { data: alphaAuth, error: loginError } = await alphaClient.auth.signInWithPassword({
        email: 'user1@alpha.com',
        password: 'password123'
    })

    if (loginError) {
        console.error('Login failed (seed might have failed):', loginError.message)
        process.exit(1)
    }

    console.log('Logged in as user1@alpha.com')

    // 2. Initial check: Can I see my own profile?
    const { data: myProfile, error: profileError } = await alphaClient
        .from('user_profiles')
        .select('*')
        .eq('id', alphaAuth.user.id)
        .single()

    if (profileError || !myProfile) {
        console.error('Failed to fetch own profile:', profileError)
        process.exit(1)
    }
    console.log('✅ Access to own profile confirmed.')
    console.log(`   My Tenant ID: ${myProfile.tenant_id}`)

    // 3. Try to fetch a user from Beta (We know user1@beta.com exists from seed)
    // We need to know Beta's ID or just try to find ANY profile that is NOT mine and NOT in my tenant.
    // Let's try to query ALL profiles. I should ONLY see profiles from Alpha.

    const { data: allProfiles, error: queryError } = await alphaClient
        .from('user_profiles')
        .select('tenant_id, role')

    if (queryError) {
        console.error('Query failed:', queryError)
        process.exit(1)
    }

    // Check if any returned profile belongs to another tenant
    const foreignProfiles = allProfiles.filter(p => p.tenant_id !== myProfile.tenant_id)

    if (foreignProfiles.length > 0) {
        console.error('❌ LEAK DETECTED! Found profiles from other tenants:', foreignProfiles)
        process.exit(1)
    }

    console.log(`✅ Isolation Verified. Query returned ${allProfiles.length} profiles, all matching my tenant.`)
    console.log('Phase 1: Foundation is SECURE.')
}

verifyIsolation().catch(console.error)
