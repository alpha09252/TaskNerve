import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
    console.error('Missing env vars: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
})

const TENANTS = [
    { name: 'Alpha Corp', slug: 'alpha' },
    { name: 'Beta Ltd', slug: 'beta' },
    { name: 'Gamma Inc', slug: 'gamma' },
]

async function seed() {
    console.log('🌱 Starting seed...')

    // 1. Create Tenants
    const tenantMap = new Map() // slug -> id

    for (const t of TENANTS) {
        const { data: existing } = await supabase.from('tenants').select('id').eq('slug', t.slug).single()
        let tenantId = existing?.id

        if (!tenantId) {
            const { data, error } = await supabase.from('tenants').insert(t).select('id').single()
            if (error) {
                console.error(`Error creating tenant ${t.slug}:`, error)
                continue
            }
            tenantId = data.id
            console.log(`Created tenant: ${t.name}`)
        } else {
            console.log(`Tenant exists: ${t.name}`)
        }
        tenantMap.set(t.slug, tenantId)
    }

    // 2. Create Users
    const usersToCreate = []

    // Global Admin (in Alpha for now)
    usersToCreate.push({ email: 'admin@tasknerve.com', password: 'password123', role: 'ADMIN', tenant: 'alpha' })

    // Global Leader (in Alpha for now)
    usersToCreate.push({ email: 'leader@global.com', password: 'password123', role: 'LEADER', tenant: 'alpha' })

    // Per Tenant Users
    for (const [slug] of tenantMap.entries()) {
        // Manager
        usersToCreate.push({ email: `manager@${slug}.com`, password: 'password123', role: 'MANAGER', tenant: slug })

        // 5 Team Members
        for (let i = 1; i <= 5; i++) {
            usersToCreate.push({ email: `user${i}@${slug}.com`, password: 'password123', role: 'TEAM_MEMBER', tenant: slug })
        }
    }

    for (const u of usersToCreate) {
        const tenantId = tenantMap.get(u.tenant)
        if (!tenantId) continue

        // Create Auth User
        // Note: This might fail if user exists, we catch it.
        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: u.email,
            password: u.password,
            email_confirm: true
        })

        const userId = authData.user?.id

        if (authError) {
            // If user exists, we can't easily get ID without a lookup or login. 
            // For this seed script, we'll try to find the user in profile? 
            // Or just log and skip.
            console.log(`User ${u.email} already exists or error:`, authError.message)
            continue;
        }

        if (userId) {
            // Create Profile
            const { error: profileError } = await supabase.from('user_profiles').upsert({
                id: userId,
                tenant_id: tenantId,
                role: u.role
            }, { onConflict: 'id' })

            if (profileError) console.error(`Error creating profile for ${u.email}:`, profileError)
            else console.log(`Created user: ${u.email} (${u.role})`)
        }
    }

    console.log('✅ Seeding complete.')
}

seed().catch(console.error)
