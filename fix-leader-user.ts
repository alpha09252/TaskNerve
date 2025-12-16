
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function fixLeaderUser() {
    const email = 'leader@global.com'
    const password = 'password123'

    console.log(`Checking user: ${email}`)

    // 1. Check if auth user exists
    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers()
    if (listError) throw listError

    let user = users.find(u => u.email === email)

    if (!user) {
        console.log('User not found. Creating...')
        const { data, error } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true
        })
        if (error) throw error
        user = data.user!
        console.log(`Created user: ${user.id}`)
    } else {
        console.log('User found. Updating password to be sure...')
        const { error } = await supabase.auth.admin.updateUserById(user.id, { password })
        if (error) throw error
        console.log('Password updated.')
    }

    // 2. Check Profile
    const { data: profile } = await supabase.from('user_profiles').select('*').eq('id', user.id).single()

    // We need a tenant ID. Let's use 'alpha' tenant for now as per seed.
    const { data: alphaTenant } = await supabase.from('tenants').select('id').eq('slug', 'alpha').single()

    if (!alphaTenant) throw new Error('Alpha tenant not found')

    if (!profile) {
        console.log('Profile not found. Creating...')
        const { error } = await supabase.from('user_profiles').insert({
            id: user.id,
            role: 'LEADER',
            tenant_id: alphaTenant.id
        })
        if (error) throw error
        console.log('Profile created.')
    } else {
        console.log('Profile exists. Updating role to LEADER...')
        const { error } = await supabase.from('user_profiles').update({
            role: 'LEADER',
            tenant_id: alphaTenant.id
        }).eq('id', user.id)
        if (error) throw error
        console.log('Profile updated.')
    }

    console.log('✅ Leader user fixed.')
}

fixLeaderUser().catch(console.error)
