
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

async function checkUser1Tasks() {
    console.log('--- Checking User1 Task Visibility ---');
    
    // Validate environment variables
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
        throw new Error('Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL');
    }
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
        throw new Error('Missing required environment variable: SUPABASE_SERVICE_ROLE_KEY');
    }
    
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

    try {
        // 1. Get user1 ID
        const { data: users, error: listUsersError } = await supabase.auth.admin.listUsers();
        
        if (listUsersError) {
            console.error('Error fetching users:', listUsersError);
            return;
        }
        
        if (!users || !users.users) {
            console.error('No users data returned from Supabase');
            return;
        }
        
        const user1 = users.users.find(u => u.email === 'user1@alpha.com');
        if (!user1) {
            console.error('user1 not found!');
            return;
        }
    console.log('User1 ID:', user1.id);

    // 2. Fetch Tasks assigned to user1
    const { data: tasks, error } = await supabase
        .from('tasks')
        .select('id, title, assignee_id, tenant_id')
        .eq('assignee_id', user1.id);

    if (error) {
        console.error('Error fetching tasks:', error);
    } else {
        console.log(`Tasks found for user1: ${tasks.length}`);
        tasks.forEach(t => console.log(`- ${t.title} [${t.id}] Tenant: ${t.tenant_id}`));
        }
    } catch (error) {
        console.error('Unexpected error:', error);
    }
}

checkUser1Tasks();
