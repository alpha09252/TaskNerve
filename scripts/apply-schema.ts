
import { Client } from 'pg'
import dotenv from 'dotenv'
import fs from 'fs'
import path from 'path'

dotenv.config({ path: '.env.local' })

async function applySchema() {
    console.log('🔄 Applying Schema Updates...')

    const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
    if (!connectionString) {
        console.error('❌ No DATABASE_URL or POSTGRES_URL found in .env.local')
        console.error('⚠️  Please run the SQL in supabase/schema_updates.sql MANUALLY in your Supabase Dashboard.')
        process.exit(1)
    }

    const client = new Client({ connectionString })

    try {
        await client.connect()

        const sqlPath = path.join(process.cwd(), 'supabase', 'schema_updates.sql')
        const sql = fs.readFileSync(sqlPath, 'utf8')

        console.log('📝 Executing SQL...')
        await client.query(sql)

        console.log('✅ Schema Applied Successfully!')
    } catch (e) {
        console.error('❌ Failed to apply schema:', e)
        console.error('⚠️  Please run the SQL in supabase/schema_updates.sql MANUALLY.')
        process.exit(1)
    } finally {
        await client.end()
    }
}

applySchema()
