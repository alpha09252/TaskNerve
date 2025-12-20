
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Standardized User Config
const USERS = [
    { email: 'manager@alpha.com', password: 'password123', role: 'MANAGER', tenant: 'alpha' },
    { email: 'user1@alpha.com', password: 'password123', role: 'TEAM_MEMBER', tenant: 'alpha' },
    { email: 'manager@beta.com', password: 'password123', role: 'MANAGER', tenant: 'beta' },
    { email: 'leader@global.com', password: 'password123', role: 'LEADER', tenant: 'alpha' }, // Leaders often need A tenant context even if they see all. Assigning to Alpha for now, or create a 'global' tenant? 
    // Usually Leaders are tied to the 'primary' tenant or have a special NULL tenant?
    // Based on previous code, they had tenant_id associated. 'leader@alpha.com' had 'alpha'.
    // If I want 'global', I should check if 'global' tenant exists or if RLS handles it.
    // The verify-phase4.ts said "LeaderView checks leader_scope... If PLATFORM...".
    // I will double check UserProfile schema for 'leader_scope'. If it doesn't exist, I'll add it or ignore.
]

async function seed() {
    console.log('🌱 Seeding Standard Users...')

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    })

    // 1. Ensure Tenants Exist
    const tenants = ['alpha', 'beta', 'gamma']
    const tenantIds: Record<string, string> = {}

    for (const slug of tenants) {
        let { data } = await supabase.from('tenants').select('id').eq('slug', slug).single()
        if (!data) {
            console.log(`Creating tenant: ${slug}`)
            const { data: newTenant, error: createError } = await supabase.from('tenants').insert({ name: slug.toUpperCase(), slug }).select().single()
            if (createError) throw createError
            data = newTenant
        }
        if (data && data.id) {
            tenantIds[slug] = data.id
        }
    }

    // 2. Ensure Users Exist
    const { data: { users: existingUsers }, error: listError } = await supabase.auth.admin.listUsers()

    if (listError) {
        console.error('Failed to list users:', listError)
        throw listError
    }

    type ProfileData = {
        role: string
        tenant_id: string
        full_name: string
    }

    for (const u of USERS) {
        let user = existingUsers?.find(existing => existing.email === u.email)

        if (!user) {
            console.log(`Creating user: ${u.email}`)
            const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
                email: u.email,
                password: u.password,
                email_confirm: true
            })
            if (createError) throw createError
            user = newUser.user
        } else {
            // Optional: Reset password if needed? No, just trust it.
            // But if we want to be sure:
            await supabase.auth.admin.updateUserById(user.id, { password: u.password })
        }

        // 3. Ensure Profile
        if (user) {
            const tenantId = tenantIds[u.tenant]

            // Check profile
            const { data: profile } = await supabase.from('user_profiles').select('*').eq('id', user.id).single()

            const profileData: ProfileData = {
                role: u.role,
                tenant_id: tenantId,
                full_name: u.email.split('@')[0]
            }

            if (u.role === 'LEADER') {
                // Try to set leader_scope if column exists? 
                // We'll update just role/tenant for now.
            }

            if (!profile) {
                await supabase.from('user_profiles').insert({ id: user.id, ...profileData })
            } else {
                await supabase.from('user_profiles').update(profileData).eq('id', user.id)
            }
        }
    }

    console.log('✅ Seed Complete. Users Standardized.')
}

seed().catch(console.error)
