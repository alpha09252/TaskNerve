
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import crypto from 'crypto'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Generate unique, deterministic password per user using HMAC
const getPasswordForEmail = (email: string, tenant?: string) => {
    // Require secret for security - fail early if missing
    const secret = process.env.SEED_PASSWORD_SECRET
    if (!secret) {
        throw new Error('SEED_PASSWORD_SECRET environment variable is required for secure password generation')
    }

    // Generate HMAC-based password using email and tenant as input
    const input = `${email}:${tenant || 'default'}`
    const hmac = crypto.createHmac('sha256', secret)
    hmac.update(input)
    const hash = hmac.digest('hex')
    
    // Convert to a password format that meets complexity requirements
    // Take first 16 characters and ensure it has variety
    let password = hash.substring(0, 16)
    
    // Ensure minimum length for position-based complexity enforcement
    if (password.length < 4) {
        password = password.padEnd(4, 'x')
    }
    
    // Convert to array for in-place character modifications
    const passwordArray = password.split('')
    
    // Per-index validation and in-place replacements
    // Each complexity requirement is validated and enforced at specific index
    // so satisfied requirements are never lost
    
    // Position 0: Uppercase letter
    if (passwordArray[0] && !/[A-Z]/.test(passwordArray[0])) {
        passwordArray[0] = 'A'
    }
    
    // Position 1: Lowercase letter
    if (passwordArray[1] && !/[a-z]/.test(passwordArray[1])) {
        passwordArray[1] = 'a'
    }
    
    // Position 2: Digit
    if (passwordArray[2] && !/[0-9]/.test(passwordArray[2])) {
        passwordArray[2] = '1'
    }
    
    // Position 3: Symbol
    if (passwordArray[3] && !/[!@#$%^&*]/.test(passwordArray[3])) {
        passwordArray[3] = '!'
    }
    
    // Convert back to string
    password = passwordArray.join('')
    
    // Final validation - ensure all complexity requirements are met
    if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || 
        !/[0-9]/.test(password) || !/[!@#$%^&*]/.test(password)) {
        throw new Error(`Failed to generate password with required complexity for ${email}`)
    }
    
    return password
};

const USERS = [
    { email: 'manager@alpha.com', password: getPasswordForEmail('manager@alpha.com', 'alpha'), role: 'MANAGER', tenant: 'alpha' },
    { email: 'user1@alpha.com', password: getPasswordForEmail('user1@alpha.com', 'alpha'), role: 'TEAM_MEMBER', tenant: 'alpha' },
    { email: 'manager@beta.com', password: getPasswordForEmail('manager@beta.com', 'beta'), role: 'MANAGER', tenant: 'beta' },
    { email: 'leader@global.com', password: getPasswordForEmail('leader@global.com', 'alpha'), role: 'LEADER', tenant: 'alpha' }, // Leaders often need A tenant context even if they see all. Assigning to Alpha for now, or create a 'global' tenant? 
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
                const { error: insertError } = await supabase.from('user_profiles').insert({ id: user.id, ...profileData });
                if (insertError) {
                    console.error(`Failed to insert profile for user ${user.id}:`, insertError);
                    throw insertError;
                }
            } else {
                const { error: updateError } = await supabase.from('user_profiles').update(profileData).eq('id', user.id);
                if (updateError) {
                    console.error(`Failed to update profile for user ${user.id}:`, updateError);
                    throw updateError;
                }
            }
        }
    }

    console.log('✅ Seed Complete. Users Standardized.')
}

seed().catch(console.error)
