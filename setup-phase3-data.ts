import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// We can't easily call the Server Action from here (node script). 
// But we CAN simulate the "Analysis Engine" if we just import the logic?
// No, the engine uses `createClient` from `@/lib/supabase/server` which uses `cookies()`.
// Node script doesn't have cookies.
// SO, we can't unit test the Engine easily without mocking next/headers.
// ALTERNATIVE: We can just use the Supabase Client (Service Role or Manager) to "emulate" what the engine does, OR
// We rely on the User to click the button in UI.
// BETTER: Let's write a script that does what `SLARiskRule` does, to prove the DATA indicates a signal, 
// and then asks the user to click the button in UI to verify end-to-end.
// WAIT: The user asked me to "show me". I should probably deliver a working system they can test.

// Let's create a script that SETS UP the data for the test.
// "Setup Phase 3 Data"

async function setupPhase3Data() {
    console.log('🧪 Setting up Phase 3 Intelligence Test Data...')

    const managerClient = createClient(supabaseUrl, anonKey)
    await managerClient.auth.signInWithPassword({ email: 'manager@alpha.com', password: 'password123' })

    const { data: { user } } = await managerClient.auth.getUser()
    const { data: profile } = await managerClient.from('user_profiles').select('tenant_id').eq('id', user?.id).single()

    // 1. Create a Task that is OVERDUE (SLA Breach)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()

    const { data: task, error } = await managerClient.from('tasks').insert({
        title: 'Urgent Task (Overdue)',
        description: 'This task should trigger an SLA Risk Signal.',
        tenant_id: profile?.tenant_id,
        status: 'IN_PROGRESS',
        priority: 'CRITICAL',
        sla_deadline: yesterday
    }).select().single()

    if (error) throw error
    console.log(`✅ Created Overdue Task: ${task.id}`)
    console.log('⚠️  Action Required: Run the Analysis Trigger (UI or Console) to see the signal.')
}

setupPhase3Data().catch(console.error)
