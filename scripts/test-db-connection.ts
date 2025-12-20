
import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';
import path from 'path';

// Load .env.local
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
    console.error('❌ Missing environment variables!');
    console.log('URL:', url ? 'Set' : 'Missing');
    console.log('Key:', anonKey ? 'Set' : 'Missing');
    process.exit(1);
}

const supabase = createClient(url, anonKey);

async function testConnection() {
    console.log(`Testing connection to: ${url}`);
    try {
        const { data, error } = await supabase.from('tasks').select('count', { count: 'exact', head: true });

        if (error) {
            console.error('❌ Connection failed:', error.message);
            console.error('Details:', error);
        } else {
            console.log('✅ Connection successful!');
            console.log('Data:', data);
        }
    } catch (err) {
        console.error('❌ Unexpected error:', err);
    }
}

testConnection();
