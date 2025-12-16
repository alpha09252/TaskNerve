
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
const supabase = createClient(supabaseUrl, supabaseKey)

async function testLeaderQuery() {
    console.log("Testing Leader Query...")

    // 1. Login as Leader (simulated via just querying public/anon if policies allow, 
    // but better to just check if the syntax is valid by checking the error object)
    // Actually, to test RLS we need to sign in.

    // Let's just test the query structure first.
    const { data, error } = await supabase
        .from('intelligence_signals')
        .select(`
            *,
            tenants ( slug )
        `)
        .limit(1)

    if (error) {
        console.error("Query Error:", error)
    } else {
        console.log("Query Success. Data:", data)
    }
}

testLeaderQuery()
